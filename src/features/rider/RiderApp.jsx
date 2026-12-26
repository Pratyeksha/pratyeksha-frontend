import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Bike, Phone, Navigation, MapPin, Package, CheckCircle2, LogOut, Wallet, ChevronRight, ChevronLeft, X, Loader2, RefreshCw, History, IndianRupee, Radio, Briefcase, Clock3, Route, UtensilsCrossed, Power } from 'lucide-react';
import { io } from 'socket.io-client';
import { API_BASE_URL, SOCKET_BASE_URL } from '../../shared/lib/apiBase.js';
import { LIVE_SOCKET_OPTS, onWake } from '../../shared/lib/realtime.js';
import { useFullBleed } from '../../shared/lib/fullBleed.js';
import { fx } from '../guest/customerFx.jsx';
import { unlockAudio, startRing, stopRing, enableAlerts, alertsSupported, alertsPermission, showJobNotification } from './riderAlert.js';
import './rider.css';

const KEY = 'px_rider_session';
const money = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const errText = (e) => e?.response?.data?.error || (e?.code === 'ERR_NETWORK' ? 'No internet. Check your connection.' : 'Something went wrong. Try again.');
const readSess = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
const mapsDir = (a) => (Number.isFinite(a?.lat) && Number.isFinite(a?.lng) ? `https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a?.line || '')}`);

const greet = () => { const h = new Date(Date.now() + 330 * 60000).getUTCHours(); return h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night'; };

function Brand({ small }) {
  return (
    <div className={`rd-brand${small ? ' sm' : ''}`}>
      <span className="rd-logo"><img src="/pratyeksha-logo.png" alt="Pratyeksha" height={small ? 26 : 38} /></span>
      <em>Rider</em>
    </div>
  );
}

export default function RiderApp({ initialTenant = '' }) {
  useFullBleed('#0a0a0a');
  // same tap / success / error sounds as Customer Home (they respect the guest's sound switch)
  useEffect(() => { document.documentElement.setAttribute('data-fxsurface', '1'); return () => document.documentElement.removeAttribute('data-fxsurface'); }, []);
  const [sess, setSess] = useState(readSess);
  const http = useRef(axios.create({ baseURL: `${API_BASE_URL}/rider` }));
  useEffect(() => {
    const id = http.current.interceptors.request.use((c) => { const s = readSess(); if (s?.token) c.headers.Authorization = `Bearer ${s.token}`; return c; });
    const rid = http.current.interceptors.response.use((r) => r, (e) => { if (e?.response?.status === 401 && readSess()) { try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ } setSess(null); } return Promise.reject(e); });
    return () => { http.current.interceptors.request.eject(id); http.current.interceptors.response.eject(rid); };
  }, []);
  useEffect(() => {
    document.title = 'Pratyeksha Rider';
    // Installable as its own app: Pratyeksha branding, dark status bar.
    const add = (tag, attrs) => { const el = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); el.dataset.pxRider = '1'; document.head.appendChild(el); return el; };
    document.querySelectorAll('link[rel="manifest"],meta[name="theme-color"],link[rel="apple-touch-icon"]').forEach((n) => { n.dataset.pxHidden = n.getAttribute('href') || n.getAttribute('content') || ''; n.remove(); });
    add('link', { rel: 'manifest', href: '/rider-manifest.webmanifest' }); add('meta', { name: 'theme-color', content: '#0a0a0a' });
    add('link', { rel: 'apple-touch-icon', href: '/rider-pwa/icon-192.png' }); add('meta', { name: 'apple-mobile-web-app-title', content: 'Pratyeksha Rider' });
    return () => { document.querySelectorAll('[data-px-rider]').forEach((n) => n.remove()); };
  }, []);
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
      <div className="rd-hero"><img src="/pratyeksha-logo.png" alt="Pratyeksha — Visualize. Order. Relish." width="210" /><span><Bike size={13} /> Rider app</span></div>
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
  const [view, setView] = useState('jobs'); // jobs | history | earnings
  const [gps, setGps] = useState('idle');    // idle | live | denied
  const [toast, setToast] = useState('');
  const [sheet, setSheet] = useState(null); // { job, kind:'deliver'|'fail' }
  const [busy, setBusy] = useState('');
  const flash = (t) => { setToast(t); window.setTimeout(() => setToast(''), 4000); };

  const load = useCallback(async () => {
    try { const [m, j] = await Promise.all([http.get('/me'), http.get('/jobs')]); setMe(m.data); setJobs(j.data); } catch (e) { if (e?.response?.status !== 401) flash(errText(e)); }
  }, [http]);
  useEffect(() => { const t0 = setTimeout(load, 0); const t = setInterval(() => { if (!document.hidden) load(); }, 15000); return () => { clearTimeout(t0); clearInterval(t); }; }, [load]); // 15 s is only the safety net; the socket below delivers changes within a second

  // live push: new job to claim, a job assigned to me, an order turning ready, a cancellation. Re-reads once per burst.
  useEffect(() => {
    if (!sess?.token) return undefined;
    let wait = null;
    const kick = () => { if (wait) return; wait = setTimeout(() => { wait = null; load(); }, 350); };
    const sock = io(SOCKET_BASE_URL, LIVE_SOCKET_OPTS);
    const join = () => sock.emit('join_rider', sess.token);
    sock.on('connect', () => { join(); kick(); });
    ['delivery_updated', 'tenant_data_changed'].forEach((ev) => sock.on(ev, kick));
    const off = onWake(() => { if (!sock.connected) sock.connect(); load(); });
    return () => { clearTimeout(wait); off(); sock.removeAllListeners(); sock.disconnect(); };
  }, [sess?.token, load]);

  // share the live position while on duty and carrying an order, so the guest sees the rider coming
  // a job I have not seen before (claimable, or assigned to me) rings for 5 s, vibrates and pops up; the first load only records what is already there
  const seenJobs = useRef(null); const [incoming, setIncoming] = useState(null); const [alertPerm, setAlertPerm] = useState(alertsPermission());
  useEffect(() => {
    if (!me) return;                                   // wait for the first real load, so jobs already waiting do not ring
    const fresh = [...jobs.open, ...jobs.mine.filter((j) => j.status === 'assigned')];
    const ids = new Set(fresh.map((j) => j._id));
    if (seenJobs.current === null) { seenJobs.current = ids; return; }
    const added = fresh.filter((j) => !seenJobs.current.has(j._id));
    seenJobs.current = ids;
    if (!added.length || !me?.onDuty) return;
    const j = added[0];
    setIncoming({ job: j, more: added.length - 1, where: jobs.mine.some((m) => m._id === j._id) ? 'mine' : 'open' });
    startRing(5000);
    if (document.hidden) showJobNotification(j);
  }, [jobs, me]);
  useEffect(() => { const u = () => unlockAudio(); window.addEventListener('pointerdown', u, { once: true }); return () => { window.removeEventListener('pointerdown', u); stopRing(); }; }, []);
  useEffect(() => { if (sess?.token && alertsPermission() === 'granted') enableAlerts(sess.token); }, [sess?.token]);   // keep this phone's push registration fresh
  const turnOnAlerts = async () => { unlockAudio(); const r = await enableAlerts(sess.token); setAlertPerm(alertsPermission()); if (r === 'granted' || r === 'local') flash('Alerts are on. New jobs will ring this phone.'); else if (r === 'denied') flash('Notifications are blocked. Allow them in your browser settings.'); else if (r === 'unsupported') flash('This browser cannot send alerts. Keep the app open to hear new jobs.'); };
  const closeIncoming = (go) => { stopRing(); if (go && incoming) setTab(incoming.where); setIncoming(null); };
  const carrying = jobs.mine.some((j) => j.status === 'picked_up');
  useEffect(() => {
    if (!me?.onDuty || !carrying) { setGps('idle'); return undefined; }
    if (!navigator.geolocation) { setGps('denied'); return undefined; }
    let last = 0; let lock = null; let stopped = false;
    const send = (p) => {
      setGps('live');
      const now = Date.now(); if (now - last < 4000) return; last = now; // at most one update every 4 seconds
      http.post('/me/location', { lat: p.coords.latitude, lng: p.coords.longitude, heading: p.coords.heading, speed: p.coords.speed }).catch(() => {});
    };
    const id = navigator.geolocation.watchPosition(send, (err) => { if (err?.code === 1) setGps('denied'); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
    // keep the screen awake while carrying an order so the guest keeps seeing the rider move
    const hold = async () => { try { if (navigator.wakeLock && !stopped) lock = await navigator.wakeLock.request('screen'); } catch { /* not allowed */ } };
    hold(); const vis = () => { if (!document.hidden) hold(); }; document.addEventListener('visibilitychange', vis);
    return () => { stopped = true; navigator.geolocation.clearWatch(id); document.removeEventListener('visibilitychange', vis); try { lock?.release(); } catch { /* ignore */ } };
  }, [me?.onDuty, carrying, http]);

  const act = async (job, verb, body) => {
    setBusy(job._id + verb);
    try { const r = await http.post(`/jobs/${job._id}/${verb}`, body || {}); setSheet(null); if (verb === 'deliver') fx.success(); else fx.select(); if (verb === 'deliver' && r.data.collected > 0) flash(`Collected ${money(r.data.collected)} cash`); await load(); return true; }
    catch (e) { fx.error(); flash(errText(e)); await load(); return false; } finally { setBusy(''); }
  };
  const duty = async () => { try { const r = await http.patch('/me/duty', { onDuty: !me.onDuty }); setMe({ ...me, onDuty: r.data.onDuty }); fx.select(); load(); } catch (e) { flash(errText(e)); } };

  const list = jobs[tab] || [];
  return (
    <>
      <header className="rd-head">
        <div className="rd-h-top">
          <Brand small />
          <span className="rd-sp" />
          <button className="rd-icon" aria-label="Refresh" onClick={load}><RefreshCw size={15} /></button>
          <button className="rd-icon" aria-label="Sign out" onClick={onOut}><LogOut size={16} /></button>
        </div>
        <div className={`rd-h-me${me?.onDuty ? ' on' : ''}`}>
          <span className="rd-av" aria-hidden="true">{(me?.name || sess.name || 'R').trim().charAt(0).toUpperCase()}</span>
          <div className="rd-h-id">
            <small>{greet()}</small>
            <b>{me?.name || sess.name}</b>
            <span>{me?.restaurant || sess.restaurant}</span>
          </div>
          <button className={`rd-duty${me?.onDuty ? ' on' : ''}`} onClick={duty} aria-pressed={!!me?.onDuty} aria-label={me?.onDuty ? 'Go off duty' : 'Go on duty'}>
            <i aria-hidden="true" /><span>{me?.onDuty ? 'On duty' : 'Off duty'}</span>
          </button>
        </div>
      </header>
      {incoming && (
        <div className="rd-incoming" role="alertdialog" aria-live="assertive" aria-label="New delivery">
          <div className="rd-inc-card">
            <span className="rd-inc-bell" aria-hidden="true"><Bike size={26} /></span>
            <small>NEW DELIVERY{incoming.more > 0 ? ` · +${incoming.more} more` : ''}</small>
            <b>#{incoming.job.code}</b>
            <p><MapPin size={14} /> {incoming.job.address?.line || 'Address inside'}</p>
            <p className="rd-inc-meta">{incoming.job.items?.length || 0} item{(incoming.job.items?.length || 0) === 1 ? '' : 's'}{incoming.job.distanceKm != null ? ` · ${incoming.job.distanceKm} km` : ''}{incoming.job.collect > 0 ? ` · collect ${money(incoming.job.collect)}` : ''}</p>
            <button type="button" className="rd-primary" onClick={() => closeIncoming(true)}>{incoming.where === 'mine' ? 'Open my job' : 'View & claim'}</button>
            <button type="button" className="rd-ghost" onClick={() => closeIncoming(false)}>Later</button>
          </div>
        </div>
      )}
      {alertsSupported() && alertPerm === 'default' && <div className="rd-alertbar"><span>Get a ring and notification for every new job, even when the app is closed.</span><button type="button" onClick={turnOnAlerts}>Turn on</button></div>}
      {gps === 'live' && <div className="rd-gps"><Radio size={14} /> Sharing your live location with the customer</div>}
      {gps === 'denied' && <div className="rd-gps bad"><MapPin size={14} /> Location is blocked. Allow location for this site so the customer can see you.</div>}
      {view === 'jobs' && <>
      <div className="rd-stats">
        <div><CheckCircle2 size={15} /><b>{me?.today?.deliveries ?? 0}</b><small>Delivered today</small></div>
        <div><Route size={15} /><b>{me?.today?.km ?? 0} km</b><small>Distance</small></div>
        <div className={me?.cashHeld > 0 ? 'warn' : ''}><Wallet size={15} /><b>{money(me?.cashHeld)}</b><small>Cash with you</small></div>
      </div>
      <nav className="rd-tabs" role="tablist">
        {[['mine', 'My jobs', jobs.mine.length], ['open', 'To claim', jobs.open.length], ['done', 'Done', jobs.done.length]].map(([k, l, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{n > 0 && <i>{n}</i>}</button>
        ))}
      </nav>
      {!me?.onDuty && tab === 'open' && <p className="rd-hint">Switch on duty to see orders you can claim.</p>}
      <main className="rd-list">
        {list.length === 0 && <div className="rd-empty"><Package size={28} />{tab === 'mine' ? 'No deliveries assigned to you.' : tab === 'open' ? 'Nothing waiting right now.' : 'Nothing delivered yet today.'}</div>}
        {list.map((j) => <Job key={j._id} j={j} tab={tab} busy={busy} onAct={act} onSheet={(kind) => setSheet({ job: j, kind })} />)}
      </main>
      </>}
      {view === 'history' && <HistoryView http={http} />}
      {view === 'earnings' && <EarningsView http={http} />}
      <nav className="rd-bottom" aria-label="Sections">
        {[['jobs', 'Jobs', Briefcase], ['history', 'History', History], ['earnings', 'Earnings', IndianRupee]].map(([k, l, I]) => <button key={k} className={view === k ? 'on' : ''} aria-current={view === k ? 'page' : undefined} onClick={() => setView(k)}><I size={19} /><span>{l}</span></button>)}
      </nav>
      {sheet && <Sheet sheet={sheet} busy={busy} onClose={() => setSheet(null)} onAct={act} />}
      {toast && <div className="rd-toast" role="status">{toast}</div>}
    </>
  );
}

const STEPS = ['Cooking', 'Ready', 'On the way', 'Delivered'];
const stepOf = (j) => (j.status === 'delivered' ? 3 : j.status === 'picked_up' ? 2 : j.status === 'assigned' && j.kitchenReady ? 1 : 0);
const ago = (d) => { if (!d) return ''; const m = Math.max(0, Math.floor((Date.now() - new Date(d)) / 60000)); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m ago` : `${m}m ago`; };

function Job({ j, tab, busy, onAct, onSheet }) {
  const a = j.address || {};
  const done = tab === 'done';
  const st = stepOf(j);
  const label = j.status === 'accepted' ? 'Cooking' : j.status === 'assigned' ? (j.kitchenReady ? 'Ready to pick up' : 'Being cooked') : j.status === 'picked_up' ? 'On the way' : j.status === 'delivered' ? 'Delivered' : 'Failed';
  return (
    <article className={`rd-card s${st}${j.status === 'failed' ? ' failed' : ''}`}>
      <div className="rd-row rd-ch">
        <span className="rd-code"><small>ORDER</small><b>#{j.code}</b></span>
        <span className="rd-sp" />
        <span className={`rd-chip ${j.status}`}>{label}</span>
      </div>
      {!done && j.status !== 'failed' && (
        <ol className="rd-steps" aria-label="Progress">{STEPS.map((x, i) => <li key={x} className={i < st ? 'ok' : i === st ? 'now' : ''}><i /><span>{x}</span></li>)}</ol>
      )}
      <div className="rd-who">
        <span className="rd-cav" aria-hidden="true">{(j.customer?.name || '?').trim().charAt(0).toUpperCase()}</span>
        <div className="rd-wid"><b>{j.customer?.name}</b><small>{ago(j.createdAt)}{j.distanceKm != null ? ` · ${j.distanceKm} km away` : ''}</small></div>
        {!done && <a className="rd-call" href={`tel:${j.customer?.phone}`} aria-label={`Call ${j.customer?.name}`}><Phone size={16} /></a>}
      </div>
      <p className="rd-addr"><MapPin size={15} /><span>{a.line}{a.landmark ? ` · ${a.landmark}` : ''}</span></p>
      {j.notes ? <p className="rd-note">“{j.notes}”</p> : null}
      <ul className="rd-items">{j.items.map((i, k) => <li key={k}><span>{i.quantity}×</span>{i.name}</li>)}</ul>
      {j.collect > 0 && !done && <div className="rd-collect"><Wallet size={16} /><span>Collect</span><b>{money(j.collect)}</b><em>{j.payment.method === 'upi_delivery' ? 'cash or UPI' : 'cash'}</em></div>}
      {j.collect === 0 && !done && <div className="rd-paid"><CheckCircle2 size={15} /> {j.payment.status === 'paid' ? 'Already paid' : 'Payment handled online'}</div>}
      {!done && (
        <div className="rd-actions">
          {tab === 'open' && <button className="rd-primary" disabled={!!busy} onClick={() => onAct(j, 'claim')}>{busy === j._id + 'claim' ? <Loader2 className="spin" size={16} /> : 'Claim this delivery'}</button>}
          {tab === 'mine' && j.status === 'assigned' && <>
            <button className="rd-primary" disabled={!!busy || !j.kitchenReady} onClick={() => onAct(j, 'pickup')}>{j.kitchenReady ? 'Picked up from kitchen' : 'Waiting for kitchen…'}</button>
            <a className="rd-ghost" href={mapsDir(a)} target="_blank" rel="noreferrer"><Navigation size={15} /> Route</a>
            <button className="rd-ghost" disabled={!!busy} onClick={() => onAct(j, 'release')}>Give back</button></>}
          {tab === 'mine' && j.status === 'picked_up' && <>
            <button className="rd-primary" onClick={() => onSheet('deliver')}>Deliver <ChevronRight size={16} /></button>
            <a className="rd-ghost" href={mapsDir(a)} target="_blank" rel="noreferrer"><Navigation size={15} /> Navigate</a>
            <button className="rd-ghost" onClick={() => onSheet('fail')}>Can’t deliver</button></>}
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

const D = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const T = (d) => (d ? new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '');
const ymd = (d) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);
const PAYL = { cod: 'Cash', upi_delivery: 'UPI', upi_now: 'UPI (paid online)' };

function HistoryView({ http }) {
  const [range, setRange] = useState('7'); const [status, setStatus] = useState('');
  const [rows, setRows] = useState([]); const [page, setPage] = useState(0); const [pages, setPages] = useState(1); const [tot, setTot] = useState(null); const [busy, setBusy] = useState(true); const [err, setErr] = useState('');
  const params = useCallback((p) => {
    const q = { page: p }; if (status) q.status = status;
    if (range !== 'all') { const to = new Date(); const from = new Date(Date.now() - (Number(range) - 1) * 864e5); q.from = ymd(from); q.to = ymd(to); }
    return q;
  }, [range, status]);
  const load = useCallback(async (p) => {
    setBusy(true); setErr('');
    try { const r = await http.get('/history', { params: params(p) }); setRows((cur) => (p === 0 ? r.data.orders : [...cur, ...r.data.orders])); setPage(p); setPages(r.data.pages); setTot(r.data.totals); } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  }, [http, params]);
  useEffect(() => { load(0); }, [load]);
  return (
    <section className="rd-sec">
      <div className="rd-chips" role="group" aria-label="Period">{[['1', 'Today'], ['7', '7 days'], ['30', '30 days'], ['all', 'All time']].map(([k, l]) => <button key={k} className={range === k ? 'on' : ''} onClick={() => setRange(k)}>{l}</button>)}</div>
      <div className="rd-chips" role="group" aria-label="Status">{[['', 'All'], ['delivered', 'Delivered'], ['failed', 'Not delivered']].map(([k, l]) => <button key={k} className={status === k ? 'on' : ''} onClick={() => setStatus(k)}>{l}</button>)}</div>
      {tot && <div className="rd-stats"><div><b>{tot.trips}</b><small>Deliveries</small></div><div><b>{tot.km} km</b><small>Distance</small></div><div><b>{money(tot.earned)}</b><small>Trip earnings</small></div></div>}
      {err && <div className="rd-err" role="alert">{err}</div>}
      <div className="rd-list">
        {!busy && rows.length === 0 && !err && <div className="rd-empty"><History size={28} />No deliveries in this period.</div>}
        {rows.map((o) => (
          <article key={o._id} className="rd-card slim">
            <div className="rd-row"><b>#{o.code}</b><span className={`rd-chip ${o.status}`}>{o.status === 'delivered' ? 'Delivered' : 'Not delivered'}</span><span className="rd-sp" /><small>{D(o.createdAt)} · {T(o.deliveredAt || o.createdAt)}</small></div>
            <p className="rd-addr"><MapPin size={14} />{o.address}{o.distanceKm != null ? ` · ${o.distanceKm} km` : ''}</p>
            <p className="rd-mini">{o.items.join(', ')}</p>
            <div className="rd-row rd-fin"><span>{o.customer} · {money(o.total)} · {PAYL[o.paymentMethod] || ''}{o.collected > 0 ? ` (cash ${money(o.collected)})` : ''}</span><span className="rd-sp" />{o.status === 'delivered' ? <b>+{money(o.earned)}</b> : <small>{o.reason || ''}</small>}</div>
          </article>))}
        {busy && <div className="rd-empty"><Loader2 className="spin" size={22} /></div>}
        {!busy && page + 1 < pages && <button className="rd-ghost" onClick={() => load(page + 1)}>Load more</button>}
      </div>
    </section>
  );
}

function EarningsView({ http }) {
  const cur = ymd(new Date()).slice(0, 7);
  const [month, setMonth] = useState(cur); const [st, setSt] = useState(null); const [err, setErr] = useState(''); const [ps, setPs] = useState(null);
  useEffect(() => { let off = false; http.get('/stats').then((r) => { if (!off) setPs(r.data); }).catch(() => {}); return () => { off = true; }; }, [http]);
  useEffect(() => { let off = false; setSt(null); setErr(''); http.get('/earnings', { params: { month } }).then((r) => { if (!off) setSt(r.data); }).catch((e) => { if (!off) setErr(errText(e)); }); return () => { off = true; }; }, [http, month]);
  const shift = (d) => { const [y, m] = month.split('-').map(Number); const n = new Date(Date.UTC(y, m - 1 + d, 1)); const v = n.toISOString().slice(0, 7); if (v <= cur) setMonth(v); };
  const label = new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const KIND = { salary: 'Salary paid', advance: 'Advance', bonus: 'Bonus', deduction: 'Deduction' };
  return (
    <section className="rd-sec">
      <div className="rd-month"><button className="rd-icon" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft size={16} /></button><b>{label}</b><button className="rd-icon" aria-label="Next month" disabled={month >= cur} onClick={() => shift(1)}><ChevronRight size={16} /></button></div>
      {err && <div className="rd-err" role="alert">{err}</div>}
      {!st && !err && <div className="rd-empty"><Loader2 className="spin" size={22} /></div>}
      {ps && ps.delivered + ps.failed > 0 && (
        <div className="rd-score" aria-label="Your last 30 days">
          <div><b>{ps.rating != null ? `★ ${ps.rating}` : '—'}</b><small>{ps.ratings ? `${ps.ratings} rating${ps.ratings === 1 ? '' : 's'}` : 'No ratings yet'}</small></div>
          <div><b>{ps.onTimePct != null ? `${ps.onTimePct}%` : '—'}</b><small>On time</small></div>
          <div><b>{ps.avgMin != null ? `${ps.avgMin}m` : '—'}</b><small>Avg trip</small></div>
          <div><b>{money(ps.tips)}</b><small>Tips (30 days)</small></div>
        </div>
      )}
      {st && <>
        <div className="rd-due"><small>Still to receive</small><b>{money(st.due)}</b><span>{st.trips} deliveries · {st.km} km</span></div>
        <div className="rd-table">
          {st.fixed > 0 && <div><span>Fixed monthly pay</span><b>{money(st.fixed)}</b></div>}
          <div><span>Delivery earnings</span><b>{money(st.earned)}</b></div>
          {st.bonus > 0 && <div><span>Bonus</span><b>+{money(st.bonus)}</b></div>}
          {st.deduction > 0 && <div><span>Deductions</span><b>−{money(st.deduction)}</b></div>}
          <div className="tot"><span>Total for the month</span><b>{money(st.gross)}</b></div>
          <div><span>Already paid to you</span><b>{money(st.paid)}</b></div>
        </div>
        {st.payouts.length > 0 && <><h3>Payments and adjustments</h3><div className="rd-table">{st.payouts.map((p) => <div key={p._id}><span>{KIND[p.kind]} · {D(p.at)}{p.note ? ` · ${p.note}` : ''}</span><b>{p.kind === 'deduction' ? '−' : ''}{money(p.amount)}</b></div>)}</div></>}
        {st.days.length > 0 && <><h3>Day by day</h3><div className="rd-table">{st.days.slice().reverse().map((d) => <div key={d.day}><span>{D(d.day)} · {d.trips} trip{d.trips === 1 ? '' : 's'} · {d.km} km</span><b>{money(d.earned)}</b></div>)}</div></>}
        {st.fixed === 0 && st.earned === 0 && <p className="rd-hint">Your pay rates are set by the restaurant owner. Ask them if earnings look wrong.</p>}
      </>}
    </section>
  );
}
