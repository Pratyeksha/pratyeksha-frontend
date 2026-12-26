/**
 * Advertiser portal (/advertiser): the person or shop whose ad runs on Pratyeksha signs in with an access code
 * from the platform admin and sees only their own campaigns: views, clicks, click rate, spend and what is left of the budget.
 */
import { LayoutDashboard, LineChart, Megaphone, RefreshCw, LogOut, KeyRound, ArrowRight, Wallet, BarChart3, ShieldCheck, Eye, MousePointerClick, Percent, Layers } from 'lucide-react';
import AdvertiserLegal, { LegalLinks } from './AdvertiserLegal.jsx';
import SupportContact from '../auth/SupportContact.jsx';
import PwaInstallButton from '../../shared/ui/PwaInstallButton.jsx';
import ProductGuide, { openGuide } from '../../shared/guide/ProductGuide.jsx';
import { CircleHelp } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { API_BASE_URL } from '../../shared/lib/apiBase.js';
import './advertiser.css';

const LOGO = '/pratyeksha-logo.png';
const TOKEN_KEY = 'px_advertiser_token';
const inr = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;
const inr2 = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const n0 = (n) => Number(n || 0).toLocaleString('en-IN');
const STATUS = { live: ['Live', 'gold'], scheduled: ['Scheduled', 'sand'], paused: ['Paused', 'copper'], ended: ['Ended', 'grey'], budget_reached: ['Budget used up', 'copper'] };
const store = { get: () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } }, set: (v) => { try { v ? localStorage.setItem(TOKEN_KEY, v) : localStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked */ } } };
const dayLabel = (ymd) => { const d = new Date(`${ymd}T12:00:00+05:30`); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
const niceDate = (ymd) => (ymd ? dayLabel(ymd) + ', ' + ymd.slice(0, 4) : '');

// Our animated logo (the same clip the customer app opens with), full width at the top of the sidebar / page.
function BrandVideo() {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); } else { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } } catch { /* poster stays */ }
  }, []);
  return (
    <div className="adv-brand">
      <video ref={ref} className="adv-brand-vid" src="/pratyeksha-logo.mp4" poster={LOGO} autoPlay loop muted playsInline preload="auto" controls={false} disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-label="Pratyeksha" onContextMenu={(e) => e.preventDefault()} />
    </div>
  );
}

const NAV = [['overview', 'Overview', LayoutDashboard], ['performance', 'Performance', LineChart], ['campaigns', 'Campaigns', Megaphone]];

function Logo({ sub }) {
  const [bad, setBad] = useState(false);
  return (
    <div className="adv-logo">
      <span className="adv-logo-chip">{bad ? <b>Pratyeksha</b> : <img src={LOGO} alt="Pratyeksha" onError={() => setBad(true)} />}</span>
      {sub ? <span className="adv-logo-sub">{sub}</span> : null}
    </div>
  );
}

function Login({ onDone }) {
  const [legal, setLegal] = useState(null);
  const [code, setCode] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); if (busy) return; setBusy(true); setErr('');
    try {
      const r = await fetch(`${API_BASE_URL}/advertiser/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.token) throw new Error(j.error || 'Could not sign in. Please try again.');
      store.set(j.token); onDone(j.token);
    } catch (x) { setErr(x.message || 'Could not sign in'); } finally { setBusy(false); }
  };
  return (
    <main className="adv-login">
      <div className="adv-login-wrap">
        <form className="adv-login-card" onSubmit={submit} aria-label="Advertiser sign in">
          <BrandVideo />
          <div className="adv-login-eyebrow">Advertiser portal</div>
          <h1>Welcome back</h1>
          <p>See how your ads are doing on Pratyeksha: views, clicks and the budget you have left.</p>
          <label htmlFor="adv-code">Access code</label>
          <div className="adv-field">
            <KeyRound size={18} aria-hidden="true" />
            <input id="adv-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="PX-XXXX-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck="false" inputMode="text" aria-describedby="adv-code-help" />
          </div>
          {err ? <div className="adv-err" role="alert">{err}</div> : null}
          <button type="submit" disabled={busy || code.replace(/[^A-Za-z0-9]/g, '').length < 10}>{busy ? 'Checking…' : <>Open dashboard <ArrowRight size={18} aria-hidden="true" /></>}</button>
          <small id="adv-code-help">Your access code was sent to you by Pratyeksha. Lost it? Ask your contact to issue a new one.</small>
        </form>
        <ul className="adv-perks" aria-label="What you can see">
          <li><Eye size={17} aria-hidden="true" /><span>Views &amp; clicks</span></li>
          <li><Wallet size={17} aria-hidden="true" /><span>Budget left</span></li>
          <li><BarChart3 size={17} aria-hidden="true" /><span>Every campaign</span></li>
        </ul>
        <p className="adv-login-foot"><ShieldCheck size={14} aria-hidden="true" /> Private to you. Only your own campaigns are shown.</p>
        <div className="adv-login-actions"><SupportContact label="Contact Pratyeksha" className="adv-contact-btn" style={{ width: 'auto' }} /><PwaInstallButton kind="advertiser" light /></div>
        <LegalLinks light onOpen={(t) => setLegal(t)} />
        <AdvertiserLegal open={!!legal} tab={legal || 'terms'} onClose={() => setLegal(null)} />
      </div>
    </main>
  );
}

function Chart({ daily }) {
  const ref = useRef(null); const boxRef = useRef(null); const [hover, setHover] = useState(null);
  // Draw at the real pixel width so axis text stays readable on a phone instead of shrinking with the viewBox.
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = boxRef.current; if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([en]) => { const w = Math.round(en.contentRect.width); if (w > 120) setW(w); });
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = W < 480 ? 190 : 220, P = { l: W < 480 ? 34 : 40, r: 10, t: 14, b: 26 };
  const maxI = Math.max(1, ...daily.map((d) => d.imp)); const maxC = Math.max(1, ...daily.map((d) => d.clk));
  const x = (i) => P.l + (daily.length <= 1 ? 0 : (i / (daily.length - 1)) * (W - P.l - P.r));
  const yI = (v) => P.t + (1 - v / maxI) * (H - P.t - P.b);
  const yC = (v) => P.t + (1 - v / maxC) * (H - P.t - P.b);
  const line = (fn, key) => daily.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${fn(d[key]).toFixed(1)}`).join(' ');
  const area = `${line(yI, 'imp')} L${x(daily.length - 1).toFixed(1)},${H - P.b} L${x(0).toFixed(1)},${H - P.b} Z`;
  const move = (e) => {
    const r = ref.current.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (daily.length - 1)); setHover(Math.max(0, Math.min(daily.length - 1, i)));
  };
  const ticks = [0, 0.5, 1];
  const h = hover != null ? daily[hover] : null;
  return (
    <div className="adv-chart" ref={boxRef}>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Daily views and clicks" onMouseMove={move} onMouseLeave={() => setHover(null)} onTouchStart={(e) => move(e.touches[0])} onTouchMove={(e) => move(e.touches[0])} onTouchEnd={() => setHover(null)}>
        <defs><linearGradient id="advArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d3bfa2" stopOpacity=".38" /><stop offset="1" stopColor="#d3bfa2" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((t) => <g key={t}><line x1={P.l} x2={W - P.r} y1={P.t + t * (H - P.t - P.b)} y2={P.t + t * (H - P.t - P.b)} stroke="rgba(255,255,255,.07)" /><text x={P.l - 8} y={P.t + t * (H - P.t - P.b) + 4} textAnchor="end" fontSize="10" fill="rgba(255,255,255,.45)">{n0(Math.round(maxI * (1 - t)))}</text></g>)}
        <path d={area} fill="url(#advArea)" />
        <path d={line(yI, 'imp')} fill="none" stroke="#d3bfa2" strokeWidth="2.2" strokeLinejoin="round" />
        <path d={line(yC, 'clk')} fill="none" stroke="#f4e9cf" strokeWidth="1.8" strokeDasharray="4 4" strokeLinejoin="round" />
        {[0, Math.floor((daily.length - 1) / 2), daily.length - 1].map((i) => daily[i] ? <text key={i} x={x(i)} y={H - 6} fontSize="10" fill="rgba(255,255,255,.45)" textAnchor={i === 0 ? 'start' : i === daily.length - 1 ? 'end' : 'middle'}>{dayLabel(daily[i].day)}</text> : null)}
        {h ? <g><line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="rgba(244,233,207,.4)" /><circle cx={x(hover)} cy={yI(h.imp)} r="4.5" fill="#d3bfa2" stroke="#101012" strokeWidth="2" /></g> : null}
      </svg>
      {h ? <div className="adv-tip" style={{ left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%` }}><b>{dayLabel(h.day)}</b><span>{n0(h.imp)} views</span><span>{n0(h.clk)} clicks</span></div> : null}
      <div className="adv-legend"><span><i className="a" />Views</span><span><i className="b" />Clicks</span></div>
    </div>
  );
}

function Spark({ daily }) {
  const max = Math.max(1, ...daily.map((d) => d.imp)); const w = 120, h = 34;
  const pts = daily.map((d, i) => `${(i / Math.max(1, daily.length - 1) * w).toFixed(1)},${(h - 3 - (d.imp / max) * (h - 6)).toFixed(1)}`).join(' ');
  return <svg viewBox={`0 0 ${w} ${h}`} className="adv-spark" aria-hidden="true"><polyline points={pts} fill="none" stroke="#d3bfa2" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

function Creative({ c }) {
  const [bad, setBad] = useState(false);
  return (
    <div className="adv-ad" aria-label="How your ad looks">
      <span className="adv-ad-img">{c.image && !bad ? <img loading="lazy" decoding="async" src={c.image} alt="" onError={() => setBad(true)} /> : <em>{String(c.title || 'A').charAt(0).toUpperCase()}</em>}</span>
      <span className="adv-ad-txt"><span className="k"><i>Ad</i>Sponsored</span><b>{c.title}</b>{c.text ? <small>{c.text}</small> : null}</span>
      <u>{c.cta || 'Open'} ›</u>
    </div>
  );
}

function Campaign({ c }) {
  const [label, tone] = STATUS[c.status] || [c.status, 'grey'];
  const hasBar = c.total != null && c.total > 0; const usedPct = hasBar ? Math.min(100, Math.round((c.spent / c.total) * 100)) : 0;
  const low = hasBar && c.remainingPct <= 15 && c.status !== 'ended';
  return (
    <article className="adv-camp">
      <header>
        <div><h3>{c.name}</h3><p>{c.placement}</p></div>
        <span className={`adv-pill ${tone}`}>{label}</span>
      </header>
      <Creative c={c.creative} />
      <div className="adv-camp-stats">
        <div><small>Views</small><b>{n0(c.impressions)}</b></div>
        <div><small>Clicks</small><b>{n0(c.clicks)}</b></div>
        <div><small>Click rate</small><b>{c.ctr}%</b></div>
        <div className="spark"><small>Trend</small><Spark daily={c.daily} /></div>
      </div>
      <div className="adv-budget">
        <div className="adv-budget-top">
          <span>{hasBar ? 'Budget' : 'Plan'}</span>
          <b>{hasBar ? `${inr(c.spent)} of ${inr(c.total)} used` : `${inr2(c.spent)} so far`}</b>
        </div>
        {hasBar ? <div className="adv-bar" role="progressbar" aria-valuenow={usedPct} aria-valuemin={0} aria-valuemax={100}><i className={low ? 'low' : ''} style={{ width: `${usedPct}%` }} /></div> : null}
        <div className="adv-budget-bot">
          <span>{c.plan}</span>
          {hasBar ? <span className={low ? 'low' : ''}>{inr(c.remaining)} left · {c.remainingPct}%</span> : <span>{c.model === 'flat' ? 'Billed monthly, no end date' : 'No spending cap'}</span>}
        </div>
      </div>
      <footer>
        <span>{c.startDate ? `From ${niceDate(c.startDate)}` : 'Started on approval'}{c.endDate ? ` · until ${niceDate(c.endDate)}` : ''}</span>
        <span>{c.cities.length ? c.cities.join(', ') : 'All cities'}</span>
      </footer>
    </article>
  );
}

function Dashboard({ token, onExit }) {
  const [days, setDays] = useState(30); const [data, setData] = useState(null); const [err, setErr] = useState(''); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true); setErr('');
    try {
      const r = await fetch(`${API_BASE_URL}/advertiser/me?days=${days}`, { headers: { Authorization: `Bearer ${token}` } });
      if (r.status === 401) { store.set(''); onExit(); return; }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not load your dashboard');
      setData(j);
    } catch (x) { setErr(x.message || 'Could not load'); } finally { setLoading(false); }
  }, [days, token, onExit]);
  useEffect(() => { load(); }, [load]);
  const [section, setSection] = useState('overview');
  const [legal, setLegal] = useState(null);
  const go = (id) => { setSection(id); const el = document.getElementById(`adv-${id}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  useEffect(() => {
    if (!data || typeof IntersectionObserver === 'undefined') return undefined;
    const ids = NAV.map((n) => n[0]); const seen = {};
    const io = new IntersectionObserver((es) => { es.forEach((e) => { seen[e.target.id.slice(4)] = e.isIntersecting ? e.boundingClientRect.top : null; }); const vis = ids.filter((i) => seen[i] != null).sort((x, y) => Math.abs(seen[x]) - Math.abs(seen[y])); if (vis[0]) setSection(vis[0]); }, { rootMargin: '-15% 0px -60% 0px' });
    ids.forEach((i) => { const el = document.getElementById(`adv-${i}`); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [data]);
  const s = data?.summary; const rangeViews = useMemo(() => (data?.daily || []).reduce((a, d) => a + d.imp, 0), [data]);
  const rangeClicks = useMemo(() => (data?.daily || []).reduce((a, d) => a + d.clk, 0), [data]);
  return (
    <div className="adv-shell">
      <div className="adv-wrap">
      <header className="adv-head">
        <div className="adv-eyebrow">Advertiser{data ? <> · <b title={data.advertiser}>{data.advertiser}</b></> : null}</div>
        <div className="adv-head-r">
          <PwaInstallButton kind="advertiser" compact />
          <button type="button" className="adv-ic" onClick={() => openGuide()} aria-label="Help and guide"><CircleHelp size={17} aria-hidden="true" /></button>
          <button type="button" className="adv-ic" onClick={load} disabled={loading} aria-label="Refresh"><RefreshCw size={17} className={loading ? 'spin' : ''} aria-hidden="true" /></button>
          <button type="button" className="adv-ic" onClick={() => { store.set(''); onExit(); }} aria-label="Sign out"><LogOut size={17} aria-hidden="true" /></button>
        </div>
      </header>
      <BrandVideo />
      <div className="adv-toolbar">
        <span>Last {days} days</span>
        <div className="adv-seg" role="group" aria-label="Date range">{[7, 30, 90].map((d) => <button key={d} type="button" className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{d}d</button>)}</div>
      </div>
      <main className="adv-main">
        {err ? <div className="adv-err big" role="alert">{err} <button type="button" onClick={load}>Try again</button></div> : null}
        {!data && loading ? <div className="adv-skel" aria-busy="true" /> : null}
        {data ? (
          <>
            <section className="adv-hero" id="adv-overview">
              <div><small>Welcome</small><h2>{data.advertiser}</h2><p>{s.running ? `${s.running} campaign${s.running > 1 ? 's' : ''} running now` : 'No campaign is running right now'} · figures in India time</p></div>
              <div className="adv-hero-rem">
                <small>Budget remaining</small>
                <b>{s.remaining == null ? 'No cap' : inr(s.remaining)}</b>
                <span>{inr(s.spent)} spent so far</span>
              </div>
            </section>
            <section className="adv-kpis">
              <div><i className="adv-kpi-ic"><Eye size={16} aria-hidden="true" /></i><small>Views (all time)</small><b>{n0(s.impressions)}</b><span>{n0(rangeViews)} in the last {data.range.days} days</span></div>
              <div><i className="adv-kpi-ic"><MousePointerClick size={16} aria-hidden="true" /></i><small>Clicks (all time)</small><b>{n0(s.clicks)}</b><span>{n0(rangeClicks)} in the last {data.range.days} days</span></div>
              <div><i className="adv-kpi-ic"><Percent size={16} aria-hidden="true" /></i><small>Click rate</small><b>{s.ctr}%</b><span>clicks per 100 views</span></div>
              <div><i className="adv-kpi-ic"><Layers size={16} aria-hidden="true" /></i><small>Campaigns</small><b>{s.campaigns}</b><span>{s.running} running</span></div>
            </section>
            <section className="adv-panel" id="adv-performance">
              <div className="adv-panel-h"><h3>Views and clicks per day</h3><span>{dayLabel(data.range.from)} to {dayLabel(data.range.to)}</span></div>
              {rangeViews + rangeClicks === 0 ? <div className="adv-empty">No views yet in this period. Numbers appear as soon as your ad is shown.</div> : <Chart daily={data.daily} />}
            </section>
            <section id="adv-campaigns">
              <div className="adv-panel-h solo"><h3>Your campaigns</h3></div>
              {data.campaigns.length ? <div className="adv-camps">{data.campaigns.map((c) => <Campaign key={c.id} c={c} />)}</div> : <div className="adv-empty">No campaigns on this account yet.</div>}
            </section>
            <footer className="adv-foot">Views count once per visitor per hour. Clicks are counted when someone opens your link from the ad. Questions about billing or changes to a campaign? Contact Pratyeksha.
              <div className="adv-foot-row"><span data-guide="adv-contact"><SupportContact label="Contact Pratyeksha" className="adv-contact-btn" style={{ width: 'auto' }} /></span><LegalLinks onOpen={(t) => setLegal(t)} /></div>
            </footer>
          </>
        ) : null}
      </main>
      </div>
      <ProductGuide role="advertiser" launcher={false} autoOffer={!!data} />
      <AdvertiserLegal open={!!legal} tab={legal || 'terms'} onClose={() => setLegal(null)} />
      <nav className="adv-float" aria-label="Sections">
        {NAV.map(([id, label, Icon]) => <button key={id} type="button" className={section === id ? 'on' : ''} aria-current={section === id ? 'true' : undefined} onClick={() => go(id)}><Icon size={20} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span></button>)}
        <button type="button" className="pri" onClick={load} disabled={loading} aria-label="Refresh numbers"><RefreshCw size={20} strokeWidth={2} className={loading ? 'spin' : ''} aria-hidden="true" /><span>{loading ? 'Loading' : 'Refresh'}</span></button>
      </nav>
    </div>
  );
}

export default function AdvertiserPortal() {
  const [token, setToken] = useState(store.get);
  useEffect(() => { const prev = document.title; document.title = 'Advertiser dashboard · Pratyeksha'; return () => { document.title = prev; }; }, []);
  const exit = useCallback(() => setToken(''), []);
  return token ? <Dashboard token={token} onExit={exit} /> : <Login onDone={setToken} />;
}
