import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { MapPin, Plus, Trash2, Wallet, Smartphone, Loader2, ChevronRight, Bike } from 'lucide-react';
import { API_BASE_URL } from '../../../shared/lib/apiBase.js';
import { recordActivity } from '../../../shared/lib/guestHistory.js';
import { getAddrs, saveAddr, removeAddr, addHistory, money } from './deliveryStore.js';
import { LocationSheet, Bill, errText } from './DeliveryApp.jsx';
import './delivery.css';

const http = axios.create({ baseURL: `${API_BASE_URL}/delivery`, timeout: 15000 });
const newKey = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

// Delivery block shown inside the menu app's own cart drawer: address, payment, live fee quote, place order.
// The menu, cart and customer details all stay the menu app's; only delivery-specific bits live here.
export default function DeliveryCheckout({ tenantId, info, items, customer, consent, language, onPlaced, onBusy }) {
  const mr = language === 'mr';
  const [addrs, setAddrs] = useState(getAddrs);
  const [sel, setSel] = useState(() => getAddrs()[0]?.id || '');
  const [sheet, setSheet] = useState(null);
  const [pay, setPay] = useState('');
  const [notes, setNotes] = useState('');
  const [quote, setQuote] = useState(null);
  const [qerr, setQerr] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const idem = useRef(newKey());
  const addr = addrs.find((a) => a.id === sel) || null;
  const payOpts = [
    info.pay?.cod && ['cod', mr ? 'रोख रक्कम' : 'Cash on delivery', mr ? 'रायडरला रोख द्या' : 'Pay the rider in cash', Wallet],
    info.pay?.upiOnDelivery && ['upi_delivery', mr ? 'डिलिव्हरीवर UPI' : 'UPI on delivery', mr ? 'ऑर्डर आल्यावर UPI ने द्या' : 'Pay by UPI when it arrives', Smartphone],
    info.pay?.upiNow && ['upi_now', mr ? 'आत्ता UPI ने द्या' : 'Pay now by UPI', mr ? 'ऑर्डर नंतर UPI अ‍ॅप उघडेल' : 'Opens your UPI app after you order', Smartphone],
  ].filter(Boolean);
  useEffect(() => { if (!pay && payOpts.length) setPay(payOpts[0][0]); }, [pay, payOpts]);

  const key = items.map((i) => `${i.menuItemId}:${i.portion}:${i.quantity}`).join('|');
  useEffect(() => {
    let off = false; setQerr('');
    if (!items.length) { setQuote(null); return undefined; }
    const h = setTimeout(() => {
      http.post(`/${encodeURIComponent(tenantId)}/quote`, { items, lat: addr?.lat, lng: addr?.lng })
        .then((r) => { if (!off) setQuote(r.data); }).catch((e) => { if (!off) { setQuote(null); setQerr(errText(e)); } });
    }, 250);
    return () => { off = true; clearTimeout(h); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, addr?.lat, addr?.lng, tenantId]);

  const phoneOk = /^\d{10}$/.test(String(customer.phone || '').replace(/\D/g, ''));
  const ready = !!(quote?.deliverable && addr && consent && phoneOk && customer.name?.trim() && pay && !busy);

  const place = async () => {
    if (!ready) return;
    setBusy(true); onBusy?.(true); setErr('');
    try {
      const r = await http.post(`/${encodeURIComponent(tenantId)}/orders`, {
        items, lat: addr.lat, lng: addr.lng,
        customer: { name: customer.name.trim(), phone: String(customer.phone).replace(/\D/g, '') },
        address: { line: addr.line, landmark: addr.landmark, lat: addr.lat, lng: addr.lng },
        notes, paymentMethod: pay, consent: true, idempotencyKey: idem.current,
      });
      if (!r.data.token) { setErr(mr ? 'हा ऑर्डर आधीच दिला आहे.' : 'This order was already placed. Check your Activity.'); return; }
      const total = r.data.order?.money?.grandTotal || quote?.grandTotal || 0;
      try {
        recordActivity({ id: `d${r.data.code}`, kind: 'delivery', tenantId, tenantName: info.name, status: 'placed', itemsCount: items.reduce((n, c) => n + c.quantity, 0), total, link: `/delivery/track/${r.data.code}?tenantId=${encodeURIComponent(tenantId)}&token=${encodeURIComponent(r.data.token)}` });
      } catch { /* history is a convenience */ }
      addHistory({ code: r.data.code, token: r.data.token, tenantId, name: info.name, total, at: Date.now() });
      onPlaced(r.data.code, r.data.token);
    } catch (e) { setErr(errText(e)); idem.current = newKey(); } finally { setBusy(false); onBusy?.(false); }
  };

  return (
    <div className="dl-app dl-embed">
      <section>
        <h4>{mr ? 'डिलिव्हरीचा पत्ता' : 'Delivery address'}</h4>
        {addrs.map((a) => (
          <div key={a.id} className={`dl-addr${sel === a.id ? ' on' : ''}`}>
            <button type="button" className="dl-addr-b" onClick={() => setSel(a.id)}><span className="dl-radio" /><span><b>{a.label}</b><small>{a.line}</small></span></button>
            <button type="button" className="dl-ic" aria-label={`Edit ${a.label}`} onClick={() => setSheet(a)}><ChevronRight size={14} /></button>
            <button type="button" className="dl-ic" aria-label={`Delete ${a.label}`} onClick={() => { const l = removeAddr(a.id); setAddrs(l); if (sel === a.id) setSel(l[0]?.id || ''); }}><Trash2 size={14} /></button>
          </div>
        ))}
        <button type="button" className="dl-ghost" onClick={() => setSheet({ new: true })}><Plus size={15} /> {addrs.length ? (mr ? 'दुसरा पत्ता जोडा' : 'Add another address') : (mr ? 'पत्ता जोडा / नकाशावर पिन करा' : 'Add address · pin on map')}</button>
      </section>
      <section>
        <h4>{mr ? 'पेमेंट' : 'Payment'}</h4>
        {payOpts.map(([id, t, s, I]) => (
          <button type="button" key={id} className={`dl-pay${pay === id ? ' on' : ''}`} onClick={() => setPay(id)}><I size={17} /><span><b>{t}</b><small>{s}</small></span><span className="dl-radio" /></button>
        ))}
        <input className="dl-input" placeholder={mr ? 'रेस्टॉरंट/रायडरसाठी सूचना (ऐच्छिक)' : 'Note for the restaurant or rider (optional)'} maxLength={200} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </section>
      <Bill quote={quote} err={qerr} needLoc={!addr} />
      {err && <div className="dl-err" role="alert">{err}</div>}
      {!consent && <p className="dl-hint">{mr ? 'पुढे जाण्यासाठी आधी संमती द्या.' : 'Accept the privacy consent on the previous screen to place the order.'}</p>}
      <button type="button" className="dl-primary" disabled={!ready} onClick={place}>
        {busy ? <Loader2 className="spin" size={16} /> : <Bike size={16} />} {mr ? 'डिलिव्हरी ऑर्डर द्या' : 'PLACE DELIVERY ORDER'}{quote ? ` · ${money(quote.grandTotal)}` : ''}
      </button>
      {sheet && createPortal(
        <div className="dl-app dl-portal">
          <LocationSheet askDetails initial={sheet.new ? undefined : sheet} onClose={() => setSheet(null)}
            onPick={(a) => { const l = saveAddr(a); setAddrs(l); setSel(a.id); setSheet(null); }} />
        </div>, document.body)}
    </div>
  );
}
