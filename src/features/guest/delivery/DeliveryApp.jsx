import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Radio, ArrowLeft, MapPin, Crosshair, Search, Plus, Minus, ShoppingBag, Phone, X, Clock, Bike, CheckCircle2, ChefHat, Package, Home, Briefcase, Trash2, Wallet, Smartphone, Loader2, AlertTriangle, ChevronRight, Coffee, UtensilsCrossed } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { io } from 'socket.io-client';
import { API_BASE_URL, SOCKET_BASE_URL } from '../../../shared/lib/apiBase.js';
import { buildUpiLink, appsFor, formatUpiAmount } from '../upi.js';
import { recordActivity, updateActivityStatus } from '../../../shared/lib/guestHistory.js';
import { getLoc, setLoc, getAddrs, saveAddr, removeAddr, getCust, setCust, getHistory, addHistory, getCart, setCart, money, newId } from './deliveryStore.js';
import { useFullBleed } from '../../../shared/lib/fullBleed.js';
import DeliveryReceipt from './DeliveryReceipt.jsx';
import { fx, ThemeToggle } from '../customerFx.jsx';
import './delivery.css';
import { fmtMin } from '../../../shared/lib/ist.js';

const http = axios.create({ baseURL: `${API_BASE_URL}/delivery`, timeout: 15000 });
export const errText = (e) => e?.response?.data?.error || (e?.code === 'ERR_NETWORK' ? 'No internet. Check your connection.' : 'Something went wrong. Try again.');
const parseLatLng = (text) => {
  const s = String(text || '');
  for (const p of [/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /[?&](?:q|ll|query)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)\s*$/]) {
    const m = p.exec(s); if (m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) return { lat: +m[1], lng: +m[2] };
  }
  return null;
};
const pinIcon = (cls) => L.divIcon({ className: '', html: `<span class="dl-pin ${cls || ''}"></span>`, iconSize: [26, 26], iconAnchor: [13, 24] });

export default function DeliveryApp() {
  const { tenantId, code } = useParams();
  useEffect(() => { document.title = 'Pratyeksha · Home delivery'; }, []);
  // Old /delivery/<restaurant> links open the same menu app as everything else.
  useEffect(() => { if (tenantId && !code) window.location.replace(`/${encodeURIComponent(tenantId)}?entry=home&service=delivery`); }, [tenantId, code]);
  useFullBleed('#0a0a0b');
  return <div className="dl-app">{code ? <Track code={code} /> : tenantId ? null : <Browse />}</div>;
}

/* ───────────── location picker (map + current location + pasted link) ───────────── */
export function LocationSheet({ initial, onClose, onPick, askDetails = false }) {
  const box = useRef(null); const map = useRef(null); const marker = useRef(null);
  const [pt, setPt] = useState(initial && Number.isFinite(initial.lat) ? { lat: initial.lat, lng: initial.lng } : null);
  const [line, setLine] = useState(initial?.line || ''); const [landmark, setLandmark] = useState(initial?.landmark || '');
  const [label, setLabel] = useState(initial?.label || 'Home'); const [link, setLink] = useState(''); const [msg, setMsg] = useState('');
  const place = useCallback((p, fly) => { setPt(p); if (marker.current) marker.current.setLatLng([p.lat, p.lng]); if (fly && map.current) map.current.setView([p.lat, p.lng], Math.max(map.current.getZoom(), 16)); }, []);
  useEffect(() => {
    if (!box.current || map.current) return undefined;
    const start = pt || { lat: 16.705, lng: 74.243 };
    const m = L.map(box.current, { zoomControl: false, attributionControl: true }).setView([start.lat, start.lng], pt ? 16 : 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(m);
    const mk = L.marker([start.lat, start.lng], { draggable: true, icon: pinIcon('me') }).addTo(m);
    mk.on('dragend', () => { const ll = mk.getLatLng(); setPt({ lat: +ll.lat.toFixed(6), lng: +ll.lng.toFixed(6) }); });
    m.on('click', (e) => { mk.setLatLng(e.latlng); setPt({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }); });
    map.current = m; marker.current = mk; if (!pt) mk.setOpacity(0.0001);
    setTimeout(() => m.invalidateSize(), 250);
    return () => { m.remove(); map.current = null; marker.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (pt && marker.current) marker.current.setOpacity(1); }, [pt]);
  const here = () => {
    if (!navigator.geolocation) return setMsg('This browser cannot share your location. Tap the map to drop the pin.');
    setMsg('Finding you…');
    navigator.geolocation.getCurrentPosition((p) => { setMsg(''); place({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }, true); },
      () => setMsg('Could not get your location. Allow location access or tap the map to drop the pin.'), { enableHighAccuracy: true, timeout: 12000 });
  };
  const fromLink = (v) => { setLink(v); const p = parseLatLng(v); if (p) { place(p, true); setMsg(''); } };
  const ok = pt && (!askDetails || line.trim().length >= 6);
  return (
    <div className="dl-sheet-bg" onClick={onClose}>
      <div className="dl-sheet tall" role="dialog" aria-modal="true" aria-label="Delivery location" onClick={(e) => e.stopPropagation()}>
        <div className="dl-row"><b>{askDetails ? 'Delivery address' : 'Where should we deliver?'}</b><span className="dl-sp" /><button className="dl-ic" aria-label="Close" onClick={onClose}><X size={16} /></button></div>
        <div className="dl-map" ref={box} />
        <div className="dl-row" style={{ gap: 8 }}>
          <button className="dl-ghost" onClick={here}><Crosshair size={15} /> My location</button>
          <input className="dl-input" placeholder="Paste a Google Maps link" value={link} onChange={(e) => fromLink(e.target.value)} />
        </div>
        <p className="dl-hint">{msg || (pt ? 'Drag the pin to your door or gate. Delivery distance is measured from this pin.' : 'Tap the map to drop the pin where we should deliver.')}</p>
        {askDetails && <>
          <div className="dl-seg3">{[['Home', Home], ['Work', Briefcase], ['Other', MapPin]].map(([l, I]) => <button key={l} className={label === l ? 'on' : ''} onClick={() => setLabel(l)}><I size={14} /> {l}</button>)}</div>
          <label>Full address<textarea className="dl-input" rows={2} maxLength={200} value={line} onChange={(e) => setLine(e.target.value)} placeholder="Flat / house no., building, street, area" /></label>
          <label>Landmark (optional)<input className="dl-input" maxLength={80} value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Near…" /></label>
        </>}
        <button className="dl-primary" disabled={!ok} onClick={() => onPick({ id: initial?.id || newId(), label, line: line.trim(), landmark: landmark.trim(), lat: pt.lat, lng: pt.lng })}>{askDetails ? 'Save address' : 'Confirm location'}</button>
      </div>
    </div>
  );
}

/* ───────────── browse restaurants ───────────── */
function Browse() {
  const nav = useNavigate();
  const [loc, setL] = useState(getLoc); const [sheet, setSheet] = useState(false);
  const [places, setPlaces] = useState(null); const [err, setErr] = useState('');
  const hist = useMemo(() => getHistory().slice(0, 3), []);
  useEffect(() => {
    let off = false; setPlaces(null); setErr('');
    http.get('/places', { params: loc ? { lat: loc.lat, lng: loc.lng } : {} }).then((r) => { if (!off) setPlaces(r.data.places || []); }).catch((e) => { if (!off) setErr(errText(e)); });
    return () => { off = true; };
  }, [loc]);
  return (
    <>
      <header className="dl-head"><button className="dl-ic" aria-label="Back" onClick={() => nav('/')}><ArrowLeft size={18} /></button><div><small>Pratyeksha</small><b className="dl-title">Home delivery</b></div><ThemeToggle size={16} /></header>
      <section className="dl-hero0">
        <small>Delivered to your door</small>
        <h1>What are you craving today?</h1>
        <button type="button" className="dl-locpill" onClick={() => { fx.open(); setSheet(true); }}><MapPin size={17} /><span>{loc ? (loc.label || 'Pinned location') : 'Set delivery location'}</span><em>{loc ? 'Change' : 'Set'}</em></button>
      </section>
      {hist.length > 0 && <section className="dl-sec"><h3>Your latest order</h3>{hist.slice(0, 1).map((h) => (
        <button key={h.code + h.tenantId} className="dl-hist" onClick={() => nav(`/delivery/track/${h.code}?tenantId=${encodeURIComponent(h.tenantId)}&token=${encodeURIComponent(h.token)}`)}><Package size={16} /><span><b>{h.name}</b><small>#{h.code} · {money(h.total)}</small></span><ChevronRight size={16} /></button>))}</section>}
      <section className="dl-sec">
        <h3>{loc ? 'Restaurants that deliver to you' : 'Restaurants with home delivery'}</h3>
        {!loc && <p className="dl-hint">Set your location to see only the places that can reach you, with the exact fee.</p>}
        {err && <div className="dl-err" role="alert">{err}</div>}
        {!places && !err && <div className="dl-skel"><i /><i /><i /></div>}
        {places && places.length === 0 && <div className="dl-empty"><Bike size={30} />{loc ? 'No restaurant delivers to this location yet.' : 'No restaurants are offering delivery yet.'}</div>}
        {places && places.map((p) => (
          <button key={p.tenantId} className={`dl-place${p.open ? '' : ' off'}`} onClick={() => window.location.assign(`/${encodeURIComponent(p.tenantId)}?entry=home&service=delivery`)}>
            <span className="dl-logo">{p.logoUrl ? <img src={p.logoUrl} alt="" loading="lazy" /> : (String(p.type).toLowerCase() === 'cafe' || /\bcaf[eé]s?\b|\bcoffee\b/i.test(p.name)) ? <Coffee size={22} strokeWidth={1.7} /> : <UtensilsCrossed size={22} strokeWidth={1.7} />}</span>
            <span className="dl-pt"><b>{p.name}</b><small>{p.area || 'Kolhapur'}{p.distanceKm != null ? ` · ${p.distanceKm} km` : ''}</small>
              <span className="dl-tags"><i>Min {money(p.minOrder)}</i>{p.fee != null && <i>{money(p.fee)} delivery</i>}{p.freeAbove > 0 && <i>Free above {money(p.freeAbove)}</i>}</span></span>
            <span className={`dl-state ${p.open ? 'on' : ''}`}>{p.open ? 'Open' : 'Closed'}</span>
          </button>))}
      </section>
      {sheet && <LocationSheet initial={loc} onClose={() => setSheet(false)} onPick={(a) => { const v = { lat: a.lat, lng: a.lng, label: 'Pinned location' }; setLoc(v); setL(v); setSheet(false); }} />}
    </>
  );
}

/* ───────────── one restaurant: menu → cart → checkout ───────────── */
function Restaurant({ tenantId }) {
  const nav = useNavigate();
  const [info, setInfo] = useState(null); const [menu, setMenu] = useState(null); const [cats, setCats] = useState([]); const [err, setErr] = useState('');
  const [cart, setC] = useState(() => getCart(tenantId)); const [q, setQ] = useState(''); const [cat, setCat] = useState('all');
  const [loc, setL] = useState(getLoc); const [step, setStep] = useState(null); const [locSheet, setLocSheet] = useState(false);
  useEffect(() => {
    let off = false;
    Promise.all([http.get(`/${encodeURIComponent(tenantId)}/info`), axios.get(`${API_BASE_URL}/menu/${encodeURIComponent(tenantId)}`), axios.get(`${API_BASE_URL}/categories/${encodeURIComponent(tenantId)}`)])
      .then(([i, m, c]) => { if (off) return; setInfo(i.data); setMenu(m.data || []); setCats(c.data || []); })
      .catch((e) => { if (!off) setErr(errText(e)); });
    return () => { off = true; };
  }, [tenantId]);
  useEffect(() => { setCart(tenantId, cart); }, [cart, tenantId]);
  const byId = useMemo(() => new Map((menu || []).map((m) => [String(m._id), m])), [menu]);
  const priceOf = (m, portion) => { const p = (v) => (Number(v) > 0 ? Number(v) : null); return portion === 'Half' ? (p(m.priceHalf) ?? p(m.price) ?? p(m.priceFull)) : portion === 'Full' ? (p(m.priceFull) ?? p(m.price)) : (p(m.price) ?? p(m.priceFull)); };
  const hasPortions = (m) => Number(m.priceHalf) > 0 && Number(m.priceFull) > 0;
  const qty = (id, portion) => cart.find((c) => c.menuItemId === id && c.portion === portion)?.quantity || 0;
  const bump = (m, portion, d) => setC((cur) => {
    const id = String(m._id); const i = cur.findIndex((c) => c.menuItemId === id && c.portion === portion);
    if (i < 0) return d > 0 ? [...cur, { menuItemId: id, portion, quantity: 1 }] : cur;
    const n = Math.max(0, Math.min(30, cur[i].quantity + d)); const next = cur.slice(); if (n === 0) next.splice(i, 1); else next[i] = { ...cur[i], quantity: n }; return next;
  });
  const itemsTotal = cart.reduce((a, c) => { const m = byId.get(c.menuItemId); return a + (m ? (priceOf(m, c.portion) || 0) * c.quantity : 0); }, 0);
  const count = cart.reduce((a, c) => a + c.quantity, 0);
  const list = useMemo(() => (menu || []).filter((m) => m.isAvailable !== false && (cat === 'all' || String(m.categoryId) === cat) && (!q || m.name.toLowerCase().includes(q.toLowerCase()))), [menu, cat, q]);
  const orderable = info?.open && info?.enabled;

  if (err) return <><Top title="Delivery" onBack={() => nav('/delivery')} /><div className="dl-err" role="alert">{err}</div></>;
  if (!info || !menu) return <><Top title="Delivery" onBack={() => nav('/delivery')} /><div className="dl-skel"><i /><i /><i /></div></>;
  return (
    <>
      <Top title={info.name} sub={`Delivers up to ${info.radiusKm} km · Min ${money(info.minOrder)}`} onBack={() => nav('/delivery')} />
      {!info.enabled && <div className="dl-banner"><AlertTriangle size={16} /> Delivery is not available here yet.</div>}
      {info.enabled && !info.open && <div className="dl-banner"><Clock size={16} /> {info.why || 'Delivery is closed right now.'} You can browse the menu.</div>}
      {(!info.enabled || !info.open) && <NearbyOutlets tenantId={tenantId} loc={loc} />}
      {info.notes && info.open && <div className="dl-banner soft">{info.notes}</div>}
      <div className="dl-sticky">
        <div className="dl-search"><Search size={15} /><input placeholder="Search dishes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search dishes" /></div>
        <div className="dl-cats" role="tablist">
          <button role="tab" aria-selected={cat === 'all'} className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>All</button>
          {cats.map((c) => <button key={c._id || c.name} role="tab" aria-selected={cat === String(c._id)} className={cat === String(c._id) ? 'on' : ''} onClick={() => setCat(String(c._id))}>{c.name}</button>)}
        </div>
      </div>
      <main className="dl-menu">
        {list.length === 0 && <div className="dl-empty"><Search size={26} />No dishes match.</div>}
        {list.map((m) => (
          <article key={m._id || m.name} className={`dl-dish${!hasPortions(m) && !m.imageUrl ? ' single' : ''}`}>
            <div className="dl-di"><span className={`dl-veg ${m.isVeg === false ? 'nv' : ''}`} aria-label={m.isVeg === false ? 'Non-veg' : 'Veg'} /><b>{m.name}</b>
              {m.description ? <p>{m.description}</p> : null}
              {!hasPortions(m) && <span className="dl-pr">{money(priceOf(m, 'Single'))}</span>}</div>
            {m.imageUrl ? <img className="dl-img" src={m.imageUrl} alt="" loading="lazy" /> : null}
            <div className="dl-add">
              {(hasPortions(m) ? ['Half', 'Full'] : ['Single']).map((pt) => (
                <div key={pt} className="dl-add-row">
                  {hasPortions(m) && <span>{pt} · {money(priceOf(m, pt))}</span>}
                  {qty(String(m._id), pt) > 0
                    ? <span className="dl-step"><button aria-label="Remove one" onClick={() => bump(m, pt, -1)}><Minus size={14} /></button><b>{qty(String(m._id), pt)}</b><button aria-label="Add one" onClick={() => bump(m, pt, 1)}><Plus size={14} /></button></span>
                    : <button className="dl-addbtn" disabled={!orderable} onClick={() => bump(m, pt, 1)}>ADD</button>}
                </div>))}
            </div>
          </article>))}
      </main>
      {count > 0 && <button className="dl-cartbar" onClick={() => setStep('cart')}><ShoppingBag size={18} /><span>{count} item{count > 1 ? 's' : ''}</span><b>{money(itemsTotal)}</b><span className="dl-sp" />View cart <ChevronRight size={16} /></button>}
      {step && <CartCheckout tenantId={tenantId} info={info} byId={byId} cart={cart} setC={setC} bump={bump} loc={loc} setLoc={(v) => { setLoc(v); setL(v); }} step={step} setStep={setStep} onDone={(c, t) => { setC([]); nav(`/delivery/track/${c}?tenantId=${encodeURIComponent(tenantId)}&token=${encodeURIComponent(t)}`, { replace: true }); }} priceOf={priceOf} openLoc={() => setLocSheet(true)} />}
      {locSheet && <LocationSheet initial={loc} onClose={() => setLocSheet(false)} onPick={(a) => { const v = { lat: a.lat, lng: a.lng, label: 'Pinned location' }; setLoc(v); setL(v); setLocSheet(false); }} />}
    </>
  );
}
function Top({ title, sub, onBack }) {
  return <header className="dl-head"><button className="dl-ic" aria-label="Back" onClick={onBack}><ArrowLeft size={18} /></button><div><small>{sub || 'Home delivery'}</small><b className="dl-title">{title}</b></div><ThemeToggle size={16} /></header>;
}

function CartCheckout({ tenantId, info, byId, cart, setC, bump, loc, setLoc: setLocation, step, setStep, onDone, priceOf, openLoc }) {
  const [quote, setQuote] = useState(null); const [qerr, setQerr] = useState(''); const [busy, setBusy] = useState(false);
  const [addrs, setAddrs] = useState(getAddrs); const [sel, setSel] = useState(() => getAddrs()[0]?.id || ''); const [addrSheet, setAddrSheet] = useState(null);
  const [cust, setCu] = useState(getCust); const [notes, setNotes] = useState(''); const [pay, setPay] = useState('');
  const [consent, setConsent] = useState(false); const [err, setErr] = useState('');
  const idem = useRef(`${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`);
  const addr = addrs.find((a) => a.id === sel) || null;
  const point = step === 'checkout' ? addr : loc;
  const payOpts = [info.pay.cod && ['cod', 'Cash on delivery', 'Pay the rider in cash', Wallet], info.pay.upiOnDelivery && ['upi_delivery', 'UPI on delivery', 'Pay by UPI when it arrives', Smartphone], info.pay.upiNow && ['upi_now', 'Pay by UPI now', 'Pay right after you order', Smartphone]].filter(Boolean);
  useEffect(() => { if (!pay && payOpts.length) setPay(payOpts[0][0]); }, [pay, payOpts]);
  useEffect(() => {
    let off = false; setQerr('');
    if (!cart.length) { setQuote(null); return undefined; }
    const items = cart.map((c) => ({ menuItemId: c.menuItemId, portion: c.portion, quantity: c.quantity }));
    const h = setTimeout(() => {
      http.post(`/${encodeURIComponent(tenantId)}/quote`, { items, lat: point?.lat, lng: point?.lng }).then((r) => { if (!off) setQuote(r.data); }).catch((e) => { if (!off) { setQuote(null); setQerr(errText(e)); } });
    }, 250);
    return () => { off = true; clearTimeout(h); };
  }, [cart, point?.lat, point?.lng, tenantId]);
  useEffect(() => { if (!cart.length) setStep(null); }, [cart.length, setStep]);

  const place = async () => {
    setBusy(true); setErr('');
    try {
      setCust(cust);
      const r = await http.post(`/${encodeURIComponent(tenantId)}/orders`, { items: cart.map((c) => ({ menuItemId: c.menuItemId, portion: c.portion, quantity: c.quantity })), lat: addr.lat, lng: addr.lng,
        customer: { name: cust.name, phone: cust.phone }, address: { line: addr.line, landmark: addr.landmark, lat: addr.lat, lng: addr.lng }, notes, paymentMethod: pay, consent, idempotencyKey: idem.current });
      if (r.data.token) {
        recordActivity({ id: `d${r.data.code}`, kind: 'delivery', tenantId, tenantName: info.name, status: 'placed', itemsCount: cart.reduce((n, c) => n + c.quantity, 0), total: r.data.order?.money?.grandTotal || quote?.grandTotal || 0, link: `/delivery/track/${r.data.code}?tenantId=${encodeURIComponent(tenantId)}&token=${encodeURIComponent(r.data.token)}` });
        addHistory({ code: r.data.code, token: r.data.token, tenantId, name: info.name, total: r.data.order?.money?.grandTotal || quote?.grandTotal || 0, at: Date.now() }); onDone(r.data.code, r.data.token); }
      else setErr('This order was already placed. Check “Your recent orders”.');
    } catch (e) { setErr(errText(e)); idem.current = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`; } finally { setBusy(false); }
  };
  const canPlace = quote?.deliverable && addr && consent && /^\d{10}$/.test(cust.phone) && cust.name.trim() && pay && !busy;

  return (
    <div className="dl-sheet-bg" onClick={() => setStep(null)}>
      <div className="dl-sheet tall" role="dialog" aria-modal="true" aria-label={step === 'cart' ? 'Your cart' : 'Checkout'} onClick={(e) => e.stopPropagation()}>
        <div className="dl-row">{step === 'checkout' && <button className="dl-ic" aria-label="Back to cart" onClick={() => setStep('cart')}><ArrowLeft size={16} /></button>}<b>{step === 'cart' ? 'Your cart' : 'Checkout'}</b><span className="dl-sp" /><button className="dl-ic" aria-label="Close" onClick={() => setStep(null)}><X size={16} /></button></div>
        {step === 'cart' && <>
          <div className="dl-lines">{cart.map((c) => { const m = byId.get(c.menuItemId); if (!m) return null; return (
            <div key={c.menuItemId + c.portion} className="dl-line"><span className={`dl-veg ${m.isVeg === false ? 'nv' : ''}`} /><span className="dl-ln"><b>{m.name}</b>{c.portion !== 'Single' && <small>{c.portion}</small>}</span>
              <span className="dl-step"><button aria-label="Remove one" onClick={() => bump(m, c.portion, -1)}><Minus size={14} /></button><b>{c.quantity}</b><button aria-label="Add one" onClick={() => bump(m, c.portion, 1)}><Plus size={14} /></button></span>
              <span className="dl-lp">{money((priceOf(m, c.portion) || 0) * c.quantity)}</span></div>); })}</div>
          <button className="dl-locrow" onClick={openLoc}><MapPin size={16} /><span><small>Delivering to</small><b>{loc ? (loc.label || 'Pinned location') : 'Set your location'}</b></span><ChevronRight size={16} /></button>
          <Bill quote={quote} err={qerr} needLoc={!loc} />
          <button className="dl-primary" disabled={!quote?.deliverable} onClick={() => setStep('checkout')}>Continue · {quote ? money(quote.grandTotal) : '…'}</button>
        </>}
        {step === 'checkout' && <>
          <section><h4>Delivery address</h4>
            {addrs.map((a) => <div key={a.id} className={`dl-addr${sel === a.id ? ' on' : ''}`}><button className="dl-addr-b" onClick={() => setSel(a.id)}><span className="dl-radio" /><span><b>{a.label}</b><small>{a.line}{a.landmark ? ` · ${a.landmark}` : ''}</small></span></button>
              <button className="dl-ic" aria-label={`Edit ${a.label}`} onClick={() => setAddrSheet(a)}><ChevronRight size={14} /></button><button className="dl-ic" aria-label={`Delete ${a.label}`} onClick={() => { const l = removeAddr(a.id); setAddrs(l); if (sel === a.id) setSel(l[0]?.id || ''); }}><Trash2 size={14} /></button></div>)}
            <button className="dl-ghost" onClick={() => setAddrSheet({ new: true, ...(loc ? { lat: loc.lat, lng: loc.lng } : {}) })}><Plus size={15} /> {addrs.length ? 'Add another address' : 'Add delivery address'}</button>
          </section>
          <section><h4>Your details</h4>
            <input className="dl-input" placeholder="Name" maxLength={60} value={cust.name} onChange={(e) => setCu({ ...cust, name: e.target.value })} autoComplete="name" />
            <input className="dl-input" placeholder="Mobile number (10 digits)" inputMode="numeric" maxLength={10} value={cust.phone} onChange={(e) => setCu({ ...cust, phone: e.target.value.replace(/\D/g, '') })} autoComplete="tel" />
            <input className="dl-input" placeholder="Note for the restaurant or rider (optional)" maxLength={200} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </section>
          <section><h4>Payment</h4>
            {payOpts.map(([id, t, s, I]) => <button key={id} className={`dl-pay${pay === id ? ' on' : ''}`} onClick={() => setPay(id)}><I size={17} /><span><b>{t}</b><small>{s}</small></span><span className="dl-radio" /></button>)}
          </section>
          <Bill quote={quote} err={qerr} />
          <label className="dl-consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to the <a href="/privacy" target="_blank" rel="noreferrer">privacy notice</a> and that the restaurant may call me about this order.</label>
          {err && <div className="dl-err" role="alert">{err}</div>}
          <button className="dl-primary" disabled={!canPlace} onClick={place}>{busy ? <Loader2 className="spin" size={16} /> : `Place order · ${quote ? money(quote.grandTotal) : ''}`}</button>
        </>}
      </div>
      {addrSheet && <LocationSheet askDetails initial={addrSheet.new ? { lat: addrSheet.lat, lng: addrSheet.lng } : addrSheet} onClose={() => setAddrSheet(null)} onPick={(a) => { const l = saveAddr(a); setAddrs(l); setSel(a.id); setLocation({ lat: a.lat, lng: a.lng, label: a.label }); setAddrSheet(null); }} />}
    </div>
  );
}
export function Bill({ quote, err, needLoc, bare = false }) {
  if (err) return <div className="dl-err" role="alert">{err}</div>;
  if (!quote) return <div className="dl-bill"><div className="dl-skel"><i /></div></div>;
  return (
    <div className="dl-bill">
      <div><span>Items</span><b>{money(quote.itemsTotal)}</b></div>
      <div><span>Delivery{quote.distanceKm != null ? ` (${quote.distanceKm} km)` : ''}{quote.feeParts?.zone ? ` · ${quote.feeParts.zone}` : ''}</span><b>{quote.distanceKm == null ? '—' : quote.freeDelivery && !(quote.feeParts?.surge > 0) ? 'FREE' : money(quote.feeParts?.surge > 0 ? quote.feeParts.base : quote.deliveryFee)}</b></div>
      {quote.feeParts?.surge > 0 && <div className="dl-surge"><span>{quote.feeParts.surgeLabel || 'Busy-time charge'}</span><b>{money(quote.feeParts.surge)}</b></div>}
      {quote.packaging > 0 && <div><span>Packaging</span><b>{money(quote.packaging)}</b></div>}
      <div><span>Taxes</span><b>{money(quote.tax)}</b></div>
      <div className="tot"><span>To pay</span><b>{money(quote.grandTotal)}</b></div>
      {quote.etaMin != null && !bare && <p className="dl-eta"><Clock size={13} /> Estimated {fmtMin(quote.etaMin)}</p>}
      {!quote.deliverable && <p className="dl-warn"><AlertTriangle size={14} /> {needLoc ? 'Set your delivery location to see the fee.' : quote.reason}</p>}
    </div>
  );
}

/* ───────────── rate the food and the rider (once delivered) ───────────── */
function StarRow({ label, value, onChange }) {
  return (
    <div className="dl-rate-row"><span>{label}</span>
      <div role="radiogroup" aria-label={label}>{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} className={n <= value ? 'on' : ''} onClick={() => { fx.select(); onChange(n); }}>★</button>)}</div>
    </div>
  );
}
function RateCard({ o, code, tenantId, token, onDone }) {
  const [food, setFood] = useState(0); const [rider, setRider] = useState(0); const [tip, setTip] = useState(0); const [text, setText] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  if (o.rated) return <section className="dl-rate done"><CheckCircle2 size={16} /> Thanks for your feedback{o.tip > 0 ? ` and the ₹${o.tip} tip` : ''}.</section>;
  const send = async () => {
    setBusy(true); setErr('');
    try { await http.post(`/track/${encodeURIComponent(code)}/rate`, { tenantId, token, food, rider: o.rider ? rider : undefined, tip, comment: text }); fx.success(); await onDone(); }
    catch (e) { fx.error(); setErr(errText(e)); } finally { setBusy(false); }
  };
  return (
    <section className="dl-rate">
      <b>How was it?</b>
      <StarRow label="The food" value={food} onChange={setFood} />
      {o.rider && <StarRow label={`${o.rider.name} (rider)`} value={rider} onChange={setRider} />}
      {o.rider && (
        <div className="dl-rate-row"><span>Tip the rider</span>
          <div className="dl-tips">{[0, 10, 20, 50].map((t) => <button type="button" key={t} className={tip === t ? 'on' : ''} onClick={() => { fx.select(); setTip(t); }}>{t === 0 ? 'No tip' : `₹${t}`}</button>)}</div>
        </div>
      )}
      {tip > 0 && <small className="dl-rate-note">Pay the tip to the rider directly (cash or UPI). We only record it for them.</small>}
      <textarea placeholder="Anything to add? (optional)" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
      {err && <div className="dl-err" role="alert">{err}</div>}
      <button type="button" className="dl-primary" disabled={busy || (!food && !rider)} onClick={send}>{busy ? 'Sending…' : 'Send feedback'}</button>
    </section>
  );
}


/* ───────────── something went wrong with a delivered order ───────────── */
const ISSUES = [['missing_item', 'An item was missing'], ['wrong_item', 'Wrong item delivered'], ['quality', 'Food quality or temperature'], ['spilled', 'Spilled or damaged'], ['late', 'Very late'], ['not_received', 'I did not receive it'], ['other', 'Something else']];
function IssueCard({ o, code, tenantId, token, onDone }) {
  const [open, setOpen] = useState(false); const [reason, setReason] = useState(''); const [text, setText] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const i = o.issue;
  if (i) {
    const done = i.status === 'resolved';
    const msg = !done ? 'We have told the restaurant about your problem. They will get back to you.'
      : i.resolution === 'refund' ? `The restaurant recorded a refund of ${money(i.refund)}. They will return it to you by cash or UPI.`
      : i.resolution === 'credit' ? `The restaurant gave you a credit of ${money(i.refund)} for your next order.` : 'The restaurant reviewed your problem. Please call them if you still need help.';
    return <section className="dl-rate done dl-issue-done"><CheckCircle2 size={16} /> {msg}</section>;
  }
  if (!open) return <button type="button" className="dl-ghost dl-issue-open" onClick={() => { fx.tap?.(); setOpen(true); }}>Something wrong with this order?</button>;
  const send = async () => {
    setBusy(true); setErr('');
    try { await http.post(`/track/${encodeURIComponent(code)}/issue`, { tenantId, token, reason, note: text }); fx.success(); await onDone(); }
    catch (e) { fx.error(); setErr(errText(e)); } finally { setBusy(false); }
  };
  return (
    <section className="dl-rate">
      <b>What went wrong?</b>
      <div className="dl-issue-opts" role="radiogroup" aria-label="What went wrong">
        {ISSUES.map(([k, l]) => <button type="button" role="radio" aria-checked={reason === k} key={k} className={reason === k ? 'on' : ''} onClick={() => { fx.select(); setReason(k); }}>{l}</button>)}
      </div>
      <textarea placeholder="Tell us more (optional)" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
      {err && <div className="dl-err" role="alert">{err}</div>}
      <div className="dl-issue-act"><button type="button" className="dl-ghost" onClick={() => setOpen(false)}>Cancel</button><button type="button" className="dl-primary" disabled={busy || !reason} onClick={send}>{busy ? 'Sending…' : 'Report problem'}</button></div>
    </section>
  );
}

/* ───────────── ask the restaurant to delete my personal details ───────────── */
function ForgetMe({ tenantId }) {
  const [open, setOpen] = useState(false); const [phone, setPhone] = useState(() => String(getCust()?.phone || '').replace(/\D/g, '').slice(-10));
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false); const [err, setErr] = useState('');
  if (done) return <p className="dl-forget-note"><CheckCircle2 size={13} /> Request sent. The restaurant will remove your name, phone and address from their records.</p>;
  if (!open) return <button type="button" className="dl-linkbtn" onClick={() => setOpen(true)}>Delete my personal data</button>;
  const send = async () => {
    setBusy(true); setErr('');
    try { await axios.post(`${API_BASE_URL}/customers/erase`, { tenantId, phone, name: getCust()?.name || '', note: 'Requested from a delivery order' }, { timeout: 15000 }); setDone(true); }
    catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  };
  return (
    <section className="dl-forget">
      <small>We remove your name, phone number and address from this restaurant's records. They keep the order amounts for tax records.</small>
      <input inputMode="numeric" maxLength={10} placeholder="Your 10-digit phone number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} aria-label="Your phone number" />
      {err && <div className="dl-err" role="alert">{err}</div>}
      <div className="dl-issue-act"><button type="button" className="dl-ghost" onClick={() => setOpen(false)}>Cancel</button><button type="button" className="dl-primary" disabled={busy || phone.length !== 10} onClick={send}>{busy ? 'Sending…' : 'Send request'}</button></div>
    </section>
  );
}

/* ───────────── other outlets of the same restaurant that can deliver to you ───────────── */
function NearbyOutlets({ tenantId, loc }) {
  const nav = useNavigate(); const [d, setD] = useState(null);
  useEffect(() => {
    let off = false;
    http.get(`/${encodeURIComponent(tenantId)}/siblings`, { params: loc ? { lat: loc.lat, lng: loc.lng } : {} }).then((r) => { if (!off) setD(r.data); }).catch(() => { if (!off) setD(null); });
    return () => { off = true; };
  }, [tenantId, loc?.lat, loc?.lng]);
  const ok = (d?.outlets || []).filter((x) => x.deliverable);
  if (!ok.length) return null;
  return (
    <section className="dl-near"><b>{d.groupName ? `${d.groupName} nearby` : 'Another outlet can deliver to you'}</b>
      {ok.slice(0, 3).map((x) => (
        <button type="button" key={x.tenantId} onClick={() => { fx.tap?.(); nav(`/delivery/${encodeURIComponent(x.tenantId)}`); }}>
          <span><b>{x.name}</b><small>{x.area ? `${x.area} · ` : ''}{x.distanceKm != null ? `${x.distanceKm} km` : ''} · delivery {x.fee != null ? money(x.fee) : '—'}</small></span><ChevronRight size={16} />
        </button>))}
    </section>
  );
}

/* ───────────── live tracking ───────────── */
const STEPS = [['placed', 'Order placed', Package], ['accepted', 'Accepted', CheckCircle2], ['preparing', 'Being cooked', ChefHat], ['picked_up', 'On the way', Bike], ['delivered', 'Delivered', Home]];
function stepIndex(o) { if (o.status === 'delivered') return 4; if (o.status === 'picked_up') return 3; if (o.stage === 'preparing' || o.stage === 'ready' || o.stage === 'assigned_ready' || o.status === 'assigned') return 2; if (o.status === 'accepted') return 1; return 0; }

function Track({ code }) {
  const nav = useNavigate(); const [sp] = useSearchParams();
  const tenantId = sp.get('tenantId') || ''; const token = sp.get('token') || '';
  const [o, setO] = useState(null); const [err, setErr] = useState(''); const [gone, setGone] = useState(false); const [busy, setBusy] = useState(false); const [utr, setUtr] = useState('');
  const [live, setLive] = useState(null); const [online, setOnline] = useState(false);
  const prevSt = useRef(null);
  const load = useCallback(async () => {
    try {
      const r = await http.get(`/track/${encodeURIComponent(code)}`, { params: { tenantId, token } }); setO(r.data); setErr('');
      const d = r.data;
      if (prevSt.current && prevSt.current !== d.status) { if (d.status === 'delivered') fx.success(); else if (['cancelled', 'rejected', 'failed'].includes(d.status)) fx.error(); else fx.select(); }
      prevSt.current = d.status; updateActivityStatus(`d${d.code}`, d.status === 'picked_up' ? 'on the way' : d.status === 'failed' ? 'failed' : (d.status === 'accepted' || d.status === 'assigned') ? (d.stage === 'preparing' ? 'preparing' : 'confirmed') : d.status);
    } catch (e) { if (e?.response?.status === 404) setGone(true); else setErr(errText(e)); }
  }, [code, tenantId, token]);
  // Real-time: the server tells this page when anything changes and streams the rider's position. Polling stays as a slow safety net
  // (the kitchen marking "ready" is the one change that does not push), so it runs every 12 s while the socket is up and every 6 s when it is not.
  useEffect(() => {
    const t0 = setTimeout(load, 0);
    let sock = null;
    if (tenantId && token) {
      sock = io(SOCKET_BASE_URL, { transports: ['websocket', 'polling'], reconnection: true, reconnectionDelayMax: 8000 });
      const join = () => { setOnline(true); sock.emit('join_delivery', { code, tenantId, token }); load(); };
      sock.on('connect', join); sock.on('disconnect', () => setOnline(false)); sock.on('connect_error', () => setOnline(false));
      sock.on('delivery_track', () => load());
      sock.on('delivery_loc', (p) => { if (p && p.code === String(code).toUpperCase()) setLive({ lat: p.lat, lng: p.lng, at: p.at }); });
    }
    const t = setInterval(() => { if (!document.hidden) load(); }, sock?.connected ? 12000 : 6000);
    return () => { clearTimeout(t0); clearInterval(t); try { sock?.disconnect(); } catch { /* ignore */ } };
  }, [load, code, tenantId, token]);
  const cancel = async () => { if (!window.confirm('Cancel this order?')) return; setBusy(true); try { await http.post(`/track/${encodeURIComponent(code)}/cancel`, { tenantId, token }); await load(); } catch (e) { setErr(errText(e)); } finally { setBusy(false); } };
  const claim = async () => { setBusy(true); try { await http.post(`/track/${encodeURIComponent(code)}/paid`, { tenantId, token, utr }); await load(); } catch (e) { setErr(errText(e)); } finally { setBusy(false); } };

  if (gone) return <><Top title="Order not found" onBack={() => nav('/delivery')} /><div className="dl-empty"><AlertTriangle size={28} />This tracking link is not valid. Open it again from the same phone you ordered on.</div></>;
  if (!o) return <><Top title="Your order" onBack={() => nav('/delivery')} />{err ? <div className="dl-err" role="alert">{err}</div> : <div className="dl-skel"><i /><i /></div>}</>;
  const closed = ['rejected', 'cancelled', 'failed'].includes(o.status);
  const idx = stepIndex(o);
  const headline = closed ? (o.status === 'failed' ? 'We could not deliver this order' : o.status === 'rejected' ? 'The restaurant could not take this order' : 'Order cancelled')
    : o.status === 'delivered' ? 'Delivered. Enjoy your meal!' : o.status === 'picked_up' ? 'Your order is on the way' : o.stage === 'ready' || o.stage === 'assigned_ready' ? 'Packed and waiting for the rider' : o.stage === 'preparing' || o.status === 'assigned' ? 'The kitchen is cooking your order' : o.status === 'accepted' ? 'Order accepted' : 'Waiting for the restaurant to accept';
  const needUpi = !closed && o.payment.method === 'upi_now' && o.payment.status === 'unpaid' && o.payInfo?.enabled;
  return (
    <>
      <Top title={`Order #${o.code}`} sub={o.restaurant} onBack={() => nav('/delivery')} />
      <section className={`dl-hero${closed ? ' bad' : ''}`}><b>{headline}</b>
        {['placed', 'accepted', 'assigned'].includes(o.status) && o.etaMin != null && <small><Clock size={13} /> Usually about {fmtMin(o.etaMin)} from when it is accepted</small>}
        {closed && o.reason ? <small>{o.reason}</small> : null}</section>
      {!closed && <ol className="dl-steps">{STEPS.map(([k, l, I], i) => <li key={k} className={i < idx ? 'done' : i === idx ? 'now' : ''}><span><I size={15} /></span><em>{l}</em></li>)}</ol>}
      {o.status === 'picked_up' && o.otp && <section className="dl-otp"><small>Handover code</small><b>{o.otp}</b><p>Tell this code to the rider only when they reach your door.</p></section>}
      {o.rider && !closed && <section className="dl-rider"><span className="dl-avatar"><Bike size={18} /></span><span><b>{o.rider.name}</b><small>Your delivery partner</small></span><a className="dl-call" href={`tel:${o.rider.phone}`} aria-label={`Call ${o.rider.name}`}><Phone size={15} /> Call</a></section>}
      {['accepted', 'assigned', 'picked_up'].includes(o.status) && o.dest && <LiveMap origin={o.origin} dest={o.dest} rider={o.status === 'picked_up' ? (live || o.riderLoc || null) : null} riderName={o.rider?.name} online={online} />}
      {needUpi && <UpiNow o={o} utr={utr} setUtr={setUtr} onClaim={claim} busy={busy} />}
      {o.payment.status === 'claimed' && !closed && <div className="dl-banner soft"><CheckCircle2 size={15} /> You told us you paid. The restaurant will confirm it.</div>}
      {err && <div className="dl-err" role="alert">{err}</div>}
      {o.status === 'delivered' && <RateCard o={o} code={code} tenantId={tenantId} token={token} onDone={load} />}
      {o.status === 'delivered' && <IssueCard o={o} code={code} tenantId={tenantId} token={token} onDone={load} />}
      <DeliveryReceipt o={o} />
      {['delivered', 'cancelled', 'rejected', 'failed'].includes(o.status) && <ForgetMe tenantId={tenantId} />}
      <div className="dl-foot">
        {o.status === 'placed' && <button className="dl-ghost" disabled={busy} onClick={cancel}>Cancel order</button>}
        {o.restaurantPhone && !['delivered'].includes(o.status) && <a className="dl-ghost" href={`tel:${o.restaurantPhone}`}><Phone size={15} /> Call restaurant</a>}
        <button className="dl-ghost" onClick={() => window.location.assign(`/${encodeURIComponent(o.tenantId)}?entry=home&service=delivery`)}>Order again</button>
      </div>
    </>
  );
}
const hav = (a, b) => { const R = 6371, r = (x) => (x * Math.PI) / 180; const dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))) * 1.25; };
// Free routing: the public OpenStreetMap-based OSRM demo server. If it is slow or unreachable we draw a straight dashed line instead.
async function osrmRoute(a, b) {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`, { signal: ctl.signal });
    const j = await r.json(); const rt = j?.routes?.[0]; if (!rt) return null;
    return { pts: rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]), km: rt.distance / 1000, min: rt.duration / 60 };
  } catch { return null; } finally { clearTimeout(to); }
}
function LiveMap({ origin, dest, rider, riderName, online }) {
  const box = useRef(null); const map = useRef(null); const L2 = useRef({}); const touched = useRef(false); const lastRoute = useRef({ at: 0, p: null });
  const [info, setInfo] = useState(null); const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (!box.current || map.current) return undefined;
    const m = L.map(box.current, { zoomControl: false, attributionControl: true }).setView([dest.lat, dest.lng], 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(m);
    m.on('dragstart zoomstart', () => { touched.current = true; });
    L2.current.me = L.marker([dest.lat, dest.lng], { icon: pinIcon('me') }).addTo(m);
    if (origin) L2.current.kitchen = L.marker([origin.lat, origin.lng], { icon: pinIcon('kitchen') }).addTo(m);
    L2.current.line = L.polyline([], { color: '#bda88a', weight: 5, opacity: 0.9 }).addTo(m);
    L2.current.trail = L.polyline([], { color: '#f1e4c8', weight: 3, opacity: 0.6, dashArray: '2 8' }).addTo(m);
    map.current = m; setTimeout(() => m.invalidateSize(), 250);
    return () => { m.remove(); map.current = null; L2.current = {}; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // rider marker + trail
  useEffect(() => {
    const m = map.current; if (!m) return;
    if (rider && Number.isFinite(rider.lat)) {
      const ll = [rider.lat, rider.lng];
      if (!L2.current.rider) L2.current.rider = L.marker(ll, { icon: pinIcon('rider'), zIndexOffset: 500 }).addTo(m); else L2.current.rider.setLatLng(ll);
      const tr = L2.current.trail; const pts = tr.getLatLngs(); const lastP = pts[pts.length - 1];
      if (!lastP || Math.abs(lastP.lat - ll[0]) + Math.abs(lastP.lng - ll[1]) > 0.00003) tr.addLatLng(ll);
    } else if (L2.current.rider) { L2.current.rider.remove(); L2.current.rider = null; }
  }, [rider?.lat, rider?.lng]);
  // route (kitchen→you before pickup, rider→you after) and arrival estimate
  useEffect(() => {
    const m = map.current; if (!m) return undefined; let off = false;
    const from = rider && Number.isFinite(rider.lat) ? { lat: rider.lat, lng: rider.lng } : origin; if (!from) return undefined;
    const prev = lastRoute.current; const moved = prev.p ? hav(prev.p, from) : 99; const age = Date.now() - prev.at;
    const fit = (pts) => { if (!touched.current) { try { m.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 16 }); } catch { /* ignore */ } } };
    const straight = [[from.lat, from.lng], [dest.lat, dest.lng]];
    if (prev.p && moved < 0.15 && age < 20000) return undefined;
    lastRoute.current = { at: Date.now(), p: from };
    { const km0 = hav(from, dest); setInfo((cur) => cur || { km: km0, min: (km0 / 20) * 60 }); } // instant estimate while the road route loads
    (async () => {
      const r = await osrmRoute(from, dest); if (off || !map.current) return;
      if (r) { L2.current.line.setStyle({ dashArray: null }).setLatLngs(r.pts); setInfo({ km: r.km, min: r.min }); fit(r.pts); }
      else { const km = hav(from, dest); L2.current.line.setStyle({ dashArray: '6 8' }).setLatLngs(straight); setInfo({ km, min: (km / 20) * 60 }); fit(straight); }
    })();
    return () => { off = true; };
  }, [rider?.lat, rider?.lng, origin?.lat, origin?.lng, dest.lat, dest.lng]);
  const ago = rider?.at ? Math.max(0, Math.round((Date.now() - new Date(rider.at).getTime()) / 1000)) : null;
  const stale = ago != null && ago > 90;
  return (
    <div className="dl-rmap">
      <div ref={box} />
      <div className="dl-rmeta">
        {rider ? <>
          <span className={`dl-live${stale ? ' stale' : ''}`}><Radio size={12} /> {stale ? 'Signal weak' : 'Live'}</span>
          <b>{info ? `Arriving in about ${fmtMin(Math.max(1, Math.round(info.min)))}` : `${riderName || 'Your rider'} is on the way`}</b>
          <small>{info ? `${info.km < 1 ? `${Math.round(info.km * 1000)} m` : `${info.km.toFixed(1)} km`} away` : ''}{ago != null ? `${info ? ' · ' : ''}updated ${ago < 10 ? 'just now' : ago < 90 ? `${ago}s ago` : `${Math.round(ago / 60)} min ago`}` : ''}</small>
        </> : <>
          <span className={`dl-live${online ? '' : ' stale'}`}><Radio size={12} /> {online ? 'Live updates on' : 'Reconnecting…'}</span>
          <small>Route from the restaurant to you. The rider appears here once the order is picked up.</small>
        </>}
      </div>
    </div>
  );
}
function UpiNow({ o, utr, setUtr, onClaim, busy }) {
  const pi = o.payInfo; const amt = o.money.grandTotal;
  const params = { upiId: pi.upiId, payeeName: pi.payeeName, amount: amt, note: `Order ${o.code}`, merchantCode: pi.merchant ? pi.mcc : '', txnRef: pi.merchant ? `DEL${o.code.replace(/\W/g, '')}` : '' };
  let link = ''; let qr = '';
  try { link = buildUpiLink('any', params); qr = buildUpiLink('any', params, 'desktop'); } catch { /* invalid UPI details on the restaurant side */ }
  if (!link) return <div className="dl-banner"><AlertTriangle size={15} /> UPI payment is not available. Please choose cash on delivery by calling the restaurant.</div>;
  return (
    <section className="dl-upi"><h4><Smartphone size={15} /> Pay {money(amt)} by UPI</h4>
      <p className="dl-hint">Pay {pi.payeeName}. The kitchen starts once the restaurant confirms your payment.</p>
      <div className="dl-apps">{appsFor().map((a) => { let h = ''; try { h = buildUpiLink(a.id, params); } catch { /* skip */ } return h ? <a key={a.id} href={h} className="dl-ghost">{a.label}</a> : null; })}<a className="dl-ghost" href={link}>Any UPI app</a></div>
      <div className="dl-qr"><QRCodeSVG value={qr} size={132} includeMargin /><small>Scan from another phone · ₹{formatUpiAmount(amt)} to {pi.upiId}</small></div>
      <input className="dl-input" placeholder="UPI reference no. (optional)" maxLength={30} value={utr} onChange={(e) => setUtr(e.target.value)} />
      <button className="dl-primary" disabled={busy} onClick={onClaim}>I have paid</button>
    </section>
  );
}
