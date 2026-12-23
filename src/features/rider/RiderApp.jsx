import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Bike, Phone, Navigation, MapPin, Package, CheckCircle2, LogOut, Wallet, ChevronRight, X, Loader2, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../../shared/lib/apiBase.js';
import './rider.css';

const KEY = 'px_rider_session';
const money = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const errText = (e) => e?.response?.data?.error || (e?.code === 'ERR_NETWORK' ? 'No internet. Check your connection.' : 'Something went wrong. Try again.');
const readSess = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
const mapsDir = (a) => (Number.isFinite(a?.lat) && Number.isFinite(a?.lng) ? `https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a?.line || '')}`);

export default function RiderApp({ initialTenant = '' }) {
  const [sess, setSess] = useState(readSess);
  const http = useRef(axios.create({ baseURL: `${API_BASE_URL}/rider` }));
  useEffect(() => {
    const id = http.current.interceptors.request.use((c) => { const s = readSess(); if (s?.token) c.headers.Authorization = `Bearer ${s.token}`; return c; });
    const rid = http.current.interceptors.response.use((r) => r, (e) => { if (e?.response?.status === 401 && readSess()) { try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ } setSess(null); } return Promise.reject(e); });
    return () => { http.current.interceptors.request.eject(id); http.current.interceptors.response.eject(rid); };
  }, []);
  useEffect(() => { document.title = 'Pratyeksha Rider'; }, []);
  return <div className="rd-app">{sess ? <Home http={http.current} sess={sess} onOut={() => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } setSess(null); }} /> : <Login http={http.current} initialTenant={initialTenant} onIn={(s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } setSess(s); }} />}</div>;
}

function Login({ http, initialTenant, onIn }) {
  const [f, setF] = useState({ tenantId: initialTenant || (() => { try { return localStorage.getItem('px_rider_tenant') || ''; } catch { return ''; } })(), phone: '', pin: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const r = await http.post('/login', { tenantId: f.tenantId.trim().toLowerCase(), phone: f.phone, pin: f.pin }); try { localStorage.setItem('px_rider_tenant', f.tenantId.trim().toLowerCase()); } catch { /* ignore */ } onIn({ token: r.data.token, name: r.data.rider.name, restaurant: r.data.restaurant, tenantId: f.tenantId.trim().toLowerCase() }); }
    catch (e2) { setErr(errText(e2)); } finally { setBusy(false); }
  };
  return (
    <form className="rd-login" onSubmit={go}>
      <div className="rd-logo"><Bike size={26} /></div>
      <h1>Rider sign in</h1>
      <p>Use the restaurant ID, your mobile number and the PIN the owner gave you.</p>
      <label>Restaurant ID<input value={f.tenantId} onChange={(e) => setF({ ...f, tenantId: e.target.value })} autoCapitalize="none" autoComplete="off" required /></label>
      <label>Mobile number<input value={f.phone} inputMode="numeric" maxLength={10} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} autoComplete="tel" required /></label>
      <label>PIN<input value={f.pin} type="password" inputMode="numeric" maxLength={6} onChange={(e) => setF({ ...f, pin: e.target.value.replace(/\D/g, '') })} autoComplete="current-password" required /></label>
      {err && <div className="rd-err" role="alert">{err}</div>}
      <button className="rd-primary" disabled={busy || f.phone.length !== 10 || f.pin.length < 4 || !f.tenantId.trim()}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

function Home({ http, sess, onOut }) {
  const [me, setMe] = useState(null);
  const [jobs, setJobs] = useState({ mine: [], open: [], done: [] });
  const [tab, setTab] = useState('mine');
  const [toast, setToast] = useState('');
  const [sheet, setSheet] = useState(null); // { job, kind:'deliver'|'fail' }
  const [busy, setBusy] = useState('');
  const flash = (t) => { setToast(t); window.setTimeout(() => setToast(''), 4000); };

  const load = useCallback(async () => {
    try { const [m, j] = await Promise.all([http.get('/me'), http.get('/jobs')]); setMe(m.data); setJobs(j.data); } catch (e) { if (e?.response?.status !== 401) flash(errText(e)); }
  }, [http]);
  useEffect(() => { const t0 = setTimeout(load, 0); const t = setInterval(() => { if (!document.hidden) load(); }, 8000); return () => { clearTimeout(t0); clearInterval(t); }; }, [load]);

  // share the live position while on duty and carrying an order, so the guest sees the rider coming
  const carrying = jobs.mine.some((j) => j.status === 'picked_up');
  useEffect(() => {
    if (!me?.onDuty || !carrying || !navigator.geolocation) return undefined;
    const send = (p) => http.post('/me/location', { lat: p.coords.latitude, lng: p.coords.longitude }).catch(() => {});
    const id = navigator.geolocation.watchPosition(send, () => {}, { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
    return () => navigator.geolocation.clearWatch(id);
  }, [me?.onDuty, carrying, http]);

  const act = async (job, verb, body) => {
    setBusy(job._id + verb);
    try { const r = await http.post(`/jobs/${job._id}/${verb}`, body || {}); setSheet(null); if (verb === 'deliver' && r.data.collected > 0) flash(`Collected ${money(r.data.collected)} cash`); await load(); return true; }
    catch (e) { flash(errText(e)); await load(); return false; } finally { setBusy(''); }
  };
  const duty = async () => { try { const r = await http.patch('/me/duty', { onDuty: !me.onDuty }); setMe({ ...me, onDuty: r.data.onDuty }); load(); } catch (e) { flash(errText(e)); } };

  const list = jobs[tab] || [];
  return (
    <>
      <header className="rd-head">
        <div><small>{me?.restaurant || sess.restaurant}</small><b>{me?.name || sess.name}</b></div>
        <button className={`rd-duty${me?.onDuty ? ' on' : ''}`} onClick={duty} aria-pressed={!!me?.onDuty}>{me?.onDuty ? 'On duty' : 'Off duty'}</button>
        <button className="rd-icon" aria-label="Sign out" onClick={onOut}><LogOut size={17} /></button>
      </header>
      <div className="rd-stats">
        <div><b>{me?.today?.deliveries ?? 0}</b><small>Delivered today</small></div>
        <div><b>{me?.today?.km ?? 0} km</b><small>Distance</small></div>
        <div className={me?.cashHeld > 0 ? 'warn' : ''}><b>{money(me?.cashHeld)}</b><small>Cash with you</small></div>
      </div>
      <nav className="rd-tabs" role="tablist">
        {[['mine', 'My jobs', jobs.mine.length], ['open', 'Ready to claim', jobs.open.length], ['done', 'Done today', jobs.done.length]].map(([k, l, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{n > 0 && <i>{n}</i>}</button>
        ))}
        <button className="rd-icon" aria-label="Refresh" onClick={load}><RefreshCw size={15} /></button>
      </nav>
      {!me?.onDuty && tab === 'open' && <p className="rd-hint">Switch on duty to see orders you can claim.</p>}
      <main className="rd-list">
        {list.length === 0 && <div className="rd-empty"><Package size={28} />{tab === 'mine' ? 'No deliveries assigned to you.' : tab === 'open' ? 'Nothing waiting right now.' : 'Nothing delivered yet today.'}</div>}
        {list.map((j) => <Job key={j._id} j={j} tab={tab} busy={busy} onAct={act} onSheet={(kind) => setSheet({ job: j, kind })} />)}
      </main>
      {sheet && <Sheet sheet={sheet} busy={busy} onClose={() => setSheet(null)} onAct={act} />}
      {toast && <div className="rd-toast" role="status">{toast}</div>}
    </>
  );
}

function Job({ j, tab, busy, onAct, onSheet }) {
  const a = j.address || {};
  const done = tab === 'done';
  return (
    <article className="rd-card">
      <div className="rd-row"><b>#{j.code}</b><span className={`rd-chip ${j.status}`}>{j.status === 'accepted' ? 'Cooking' : j.status === 'assigned' ? (j.kitchenReady ? 'Ready to pick up' : 'Being cooked') : j.status === 'picked_up' ? 'On the way' : j.status === 'delivered' ? 'Delivered' : 'Failed'}</span><span className="rd-sp" />{j.distanceKm != null && <small>{j.distanceKm} km</small>}</div>
      <div className="rd-who"><b>{j.customer?.name}</b>
        {!done && <a className="rd-call" href={`tel:${j.customer?.phone}`} aria-label={`Call ${j.customer?.name}`}><Phone size={14} /> Call</a>}</div>
      <p className="rd-addr"><MapPin size={14} />{a.line}{a.landmark ? ` · ${a.landmark}` : ''}</p>
      {j.notes ? <p className="rd-note">“{j.notes}”</p> : null}
      <ul className="rd-items">{j.items.map((i, k) => <li key={k}><span>{i.quantity}×</span>{i.name}</li>)}</ul>
      {j.collect > 0 && !done && <div className="rd-collect"><Wallet size={15} /> Collect <b>{money(j.collect)}</b> {j.payment.method === 'upi_delivery' ? '(cash or UPI)' : 'cash'}</div>}
      {j.collect === 0 && !done && <div className="rd-paid"><CheckCircle2 size={15} /> {j.payment.status === 'paid' ? 'Already paid' : 'Payment handled online'}</div>}
      {!done && (
        <div className="rd-actions">
          {tab === 'open' && <button className="rd-primary" disabled={!!busy} onClick={() => onAct(j, 'claim')}>{busy === j._id + 'claim' ? <Loader2 className="spin" size={16} /> : 'Claim this delivery'}</button>}
          {tab === 'mine' && j.status === 'assigned' && <>
            <button className="rd-primary" disabled={!!busy || !j.kitchenReady} onClick={() => onAct(j, 'pickup')}>{j.kitchenReady ? 'Picked up from kitchen' : 'Waiting for kitchen…'}</button>
            <button className="rd-ghost" disabled={!!busy} onClick={() => onAct(j, 'release')}>Give back</button></>}
          {tab === 'mine' && j.status === 'picked_up' && <>
            <a className="rd-ghost" href={mapsDir(a)} target="_blank" rel="noreferrer"><Navigation size={15} /> Navigate</a>
            <button className="rd-primary" onClick={() => onSheet('deliver')}>Deliver <ChevronRight size={16} /></button>
            <button className="rd-ghost" onClick={() => onSheet('fail')}>Can’t deliver</button></>}
          {tab === 'mine' && j.status === 'assigned' && <a className="rd-ghost" href={mapsDir(a)} target="_blank" rel="noreferrer"><Navigation size={15} /> Route</a>}
        </div>
      )}
    </article>
  );
}

function Sheet({ sheet, busy, onClose, onAct }) {
  const { job, kind } = sheet;
  const [otp, setOtp] = useState(''); const [reason, setReason] = useState(''); const [paidBy, setPaidBy] = useState('upi');
  const upi = job.payment.method === 'upi_delivery' && job.payment.status !== 'paid';
  return (
    <div className="rd-sheet-bg" onClick={onClose}>
      <div className="rd-sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="rd-row"><b>{kind === 'deliver' ? `Deliver #${job.code}` : `Couldn’t deliver #${job.code}`}</b><span className="rd-sp" /><button className="rd-icon" aria-label="Close" onClick={onClose}><X size={16} /></button></div>
        {kind === 'deliver' ? (
          <>
            <label>Handover code from the customer<input className="rd-otp" value={otp} inputMode="numeric" maxLength={4} autoFocus onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} placeholder="••••" /></label>
            {job.collect > 0 && <div className="rd-collect"><Wallet size={15} /> Collect <b>{money(job.collect)}</b></div>}
            {upi && <div className="rd-seg" role="radiogroup" aria-label="How did the customer pay?"><button className={paidBy === 'upi' ? 'on' : ''} onClick={() => setPaidBy('upi')}>Paid by UPI</button><button className={paidBy === 'cash' ? 'on' : ''} onClick={() => setPaidBy('cash')}>Paid cash</button></div>}
            <button className="rd-primary" disabled={otp.length !== 4 || !!busy} onClick={() => onAct(job, 'deliver', { otp, paidBy: upi ? paidBy : undefined })}>{busy ? 'Saving…' : 'Confirm delivery'}</button>
          </>
        ) : (
          <>
            <label>What happened?<select value={reason} onChange={(e) => setReason(e.target.value)}><option value="">Choose…</option><option>Customer not reachable</option><option>Customer refused the order</option><option>Wrong or incomplete address</option><option>Customer not at home</option><option>Vehicle problem</option><option>Other</option></select></label>
            <button className="rd-primary danger" disabled={!reason || !!busy} onClick={() => onAct(job, 'fail', { reason })}>Mark as not delivered</button>
          </>
        )}
      </div>
    </div>
  );
}
