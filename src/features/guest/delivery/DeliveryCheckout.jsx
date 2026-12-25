import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { ArrowLeft, MapPin, Plus, Trash2, Wallet, Smartphone, Loader2, Pencil, Bike, Clock } from 'lucide-react';
import { API_BASE_URL } from '../../../shared/lib/apiBase.js';
import { recordActivity } from '../../../shared/lib/guestHistory.js';
import { getAddrs, saveAddr, removeAddr, addHistory, money } from './deliveryStore.js';
import { LocationSheet, Bill, errText } from './DeliveryApp.jsx';
import { fmtMin } from '../../../shared/lib/ist.js';
import { fx } from '../customerFx.jsx';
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
  const closed = info.open === false;
  const ready = !!(!closed && quote?.deliverable && addr && consent && phoneOk && customer.name?.trim() && pay && !busy);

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
      fx.success();
      onPlaced(r.data.code, r.data.token);
    } catch (e) { fx.error(); setErr(errText(e)); idem.current = newKey(); } finally { setBusy(false); onBusy?.(false); }
  };

  return (
    <div className="dl-app dl-embed">
      <section>
        <h4>{mr ? 'डिलिव्हरीचा पत्ता' : 'Delivery address'}</h4>
        {addrs.map((a) => (
          <div key={a.id} className={`dl-addr${sel === a.id ? ' on' : ''}`}>
            <button type="button" className="dl-addr-b" onClick={() => setSel(a.id)}><span className="dl-radio" /><span><b>{a.label}</b><small>{a.line}</small></span></button>
            <button type="button" className="dl-ic" aria-label={`Edit ${a.label}`} onClick={() => setSheet(a)}><Pencil size={14} /></button>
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
        <input className="dl-input" placeholder={mr ? 'रायडरसाठी सूचना (ऐच्छिक)' : 'Note for rider (optional)'} maxLength={200} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </section>
      {quote?.etaBreakdown && quote.deliverable && (
        <div className="dl-eta"><Clock size={15} /><span><b>{mr ? 'सुमारे' : 'Arrives in about'} {fmtMin(quote.etaBreakdown.low, language)}{quote.etaBreakdown.high > quote.etaBreakdown.low ? ` – ${fmtMin(quote.etaBreakdown.high, language)}` : ''}</b>
          <small>{[`${mr ? 'किचन' : 'Kitchen'} ${fmtMin(quote.etaBreakdown.prep + quote.etaBreakdown.kitchenWait, language)}`, `${mr ? 'प्रवास' : 'Ride'} ${fmtMin(quote.etaBreakdown.travel, language)}${quote.distanceKm != null ? ` (${quote.distanceKm} km)` : ''}`, quote.etaBreakdown.riderWait ? (mr ? 'रायडरची वाट' : 'rider availability') + ` +${quote.etaBreakdown.riderWait}` : ''].filter(Boolean).join(' · ')}</small></span></div>
      )}
      <Bill bare quote={quote} err={qerr} needLoc={!addr} />
      {err && <div className="dl-err" role="alert">{err}</div>}
      {closed && <p className="dl-warn" role="alert"><Clock size={14} /> {info.why || (mr ? 'डिलिव्हरी सध्या बंद आहे.' : 'Delivery is closed right now.')}</p>}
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

// Centre-of-screen square shown when the restaurant is not taking delivery orders right now.
export function DeliveryClosedCard({ info, language, onOther, onBrowse }) {
  const mr = language === 'mr';
  return createPortal(
    <div className="dl-app dl-portal">
      <div className="dl-closed-bg" role="dialog" aria-modal="true" aria-label={mr ? 'डिलिव्हरी बंद' : 'Delivery closed'}>
        <div className="dl-closed">
          <span className="dl-closed-ico"><Clock size={26} strokeWidth={1.7} /></span>
          <small>{info.name}</small>
          <h2>{mr ? 'डिलिव्हरी सध्या बंद आहे' : 'Not delivering right now'}</h2>
          <p>{info.why || (mr ? 'थोड्या वेळाने पुन्हा प्रयत्न करा.' : 'Please check back a little later.')}</p>
          {info.notes ? <p className="dl-closed-note">{info.notes}</p> : null}
          <button type="button" className="dl-primary" onClick={onOther}>{mr ? 'दुसरा पर्याय निवडा' : 'Choose another option'}</button>
          <button type="button" className="dl-ghost" onClick={onBrowse}>{mr ? 'फक्त मेनू पहा' : 'Just browse the menu'}</button>
        </div>
      </div>
    </div>, document.body);
}

// In the cart the guest only sees dishes and this button. Address, payment and the bill live on the next screen.
export function DeliveryProceed({ onPlaced, ...props }) {
  const [open, setOpen] = useState(false);
  const mr = props.language === 'mr';
  const count = props.items.reduce((n, i) => n + i.quantity, 0);
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  return (
    <>
      <button type="button" className="dl-proceed" disabled={!count} onClick={() => { fx.open(); setOpen(true); }}>
        <Bike size={17} /> {mr ? 'पुढे जा' : 'PROCEED'} <span>· {count} {mr ? 'वस्तू' : count === 1 ? 'item' : 'items'}</span>
      </button>
      {open && createPortal(
        <div className="dl-app dl-portal">
          <div className="dl-full" role="dialog" aria-modal="true" aria-label={mr ? 'डिलिव्हरी तपशील' : 'Delivery details'}>
            <header className="dl-fullhead">
              <button type="button" className="dl-ic" aria-label={mr ? 'मागे' : 'Back to cart'} onClick={() => setOpen(false)}><ArrowLeft size={18} /></button>
              <div><small>{props.info.name}</small><b>{mr ? 'डिलिव्हरी तपशील व पेमेंट' : 'Delivery details & payment'}</b></div>
            </header>
            <div className="dl-fullbody"><DeliveryCheckout {...props} onPlaced={(c, t) => { setOpen(false); onPlaced(c, t); }} /></div>
          </div>
        </div>, document.body)}
    </>
  );
}
