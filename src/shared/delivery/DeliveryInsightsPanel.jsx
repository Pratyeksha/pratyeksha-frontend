import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { Bike, Clock3, IndianRupee, Star, Timer, TriangleAlert, Wallet, CheckCircle2, XCircle, Gift, Flame, Undo2, MessageSquareWarning } from 'lucide-react';

/**
 * Delivery stats and insights, shared by the operator portal and the owner app.
 * `get(url, params)` must resolve to an axios-like response ({ data }). Both apps pass their own authenticated client.
 */
const money = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const hLabel = (h) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'a' : 'p'}`;

function CountUp({ to, format = (v) => Math.round(v).toLocaleString('en-IN'), dur = 0.9 }) {
  const calm = useReducedMotion();
  const mv = useMotionValue(calm ? to : 0);
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => { if (calm) { mv.set(to); return undefined; } const c = animate(mv, Number(to) || 0, { duration: dur, ease: [0.2, 0.8, 0.2, 1] }); return () => c.stop(); }, [to, calm, dur, mv]);
  return <motion.span>{text}</motion.span>;
}

function Ring({ pct, size = 46 }) {
  const r = (size - 7) / 2; const c = 2 * Math.PI * r; const v = pct == null ? 0 : Math.max(0, Math.min(100, pct));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label={pct == null ? 'No data' : `${pct}% on time`} role="img">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="4" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#d3bfa2" strokeWidth="4" strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v / 100) }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="800" fill="#f1e4c8">{pct == null ? '—' : `${pct}%`}</text>
    </svg>
  );
}

const CSS = `
.dix{display:flex;flex-direction:column;gap:14px;text-align:left;color:#f7f3eb}
.dix *{box-sizing:border-box}
.dix-card{padding:16px;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.012)),#0b0b0c;border:1px solid rgba(211,191,162,.16);box-shadow:0 16px 36px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.05)}
.dix-h{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.dix-h>span{width:32px;height:32px;border-radius:11px;display:grid;place-items:center;background:rgba(211,191,162,.1);border:1px solid rgba(211,191,162,.25);color:#d3bfa2;flex:none}
.dix-h b{font-size:.84rem;font-weight:900;letter-spacing:.2px;color:#f1e4c8}
.dix-h small{display:block;font-size:.64rem;font-weight:700;color:rgba(247,243,235,.5);margin-top:1px}
.dix-seg{position:relative;display:inline-flex;padding:4px;border-radius:99px;background:rgba(255,255,255,.04);border:1px solid rgba(211,191,162,.18);align-self:flex-start}
.dix-seg button{position:relative;z-index:1;height:34px;padding:0 16px;border:0;background:transparent;color:rgba(247,243,235,.6);font-weight:800;font-size:.74rem;cursor:pointer;border-radius:99px}
.dix-seg button.on{color:#14110c}
.dix-seg i{position:absolute;top:4px;bottom:4px;border-radius:99px;background:linear-gradient(135deg,#e6d6b8,#d3bfa2 45%,#b99f78)}
.dix-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
@media (min-width:900px){.dix>div>.dix-kpis,.dix .dix-kpis:first-child{grid-template-columns:repeat(5,1fr)}}
@media (max-width:420px){.dix-kpis{grid-template-columns:1fr 1fr}.dix-kpi b{font-size:1.25rem}}
.dix-kpi{position:relative;padding:13px 14px;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.015)),#0e0e0f;border:1px solid rgba(211,191,162,.17);overflow:hidden}
.dix-kpi svg{color:#d3bfa2;opacity:.85}
.dix-kpi b{display:block;margin-top:6px;font:700 1.45rem 'Playfair Display',Georgia,serif;color:#f6ecd8;line-height:1.1;white-space:nowrap}
.dix-kpi small{display:block;margin-top:3px;font-size:.6rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:rgba(247,243,235,.5)}
.dix-kpi.warn{border-color:rgba(224,164,90,.5)}
.dix-kpi.warn svg,.dix-kpi.warn b{color:#e0a45a}
.dix-alert{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;font-size:.78rem;font-weight:700;border:1px solid var(--c);background:var(--g);color:var(--t)}
.dix-alert b{font-family:ui-monospace,monospace;min-width:80px}
.dix-ok{display:flex;gap:8px;align-items:center;font-size:.8rem;color:rgba(247,243,235,.6)}
.dix-bars{display:flex;align-items:flex-end;gap:5px;height:120px}
.dix-bar{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px}
.dix-bar i{display:block;width:100%;max-width:34px;border-radius:8px 8px 3px 3px;background:linear-gradient(180deg,#e6d6b8,#b99f78);transform-origin:bottom;min-height:3px}
.dix-bar i.f{background:linear-gradient(180deg,rgba(224,164,90,.9),rgba(224,164,90,.5))}
.dix-bar span{font-size:.54rem;font-weight:800;color:rgba(247,243,235,.5);white-space:nowrap}
.dix-hours{display:grid;grid-template-columns:repeat(24,1fr);gap:3px;align-items:end;height:74px}
.dix-hours i{display:block;border-radius:4px 4px 2px 2px;background:rgba(211,191,162,.35);transform-origin:bottom;min-height:3px}
.dix-hours i.pk{background:linear-gradient(180deg,#e6d6b8,#b99f78)}
.dix-hl{display:flex;justify-content:space-between;font-size:.54rem;font-weight:800;color:rgba(247,243,235,.45);margin-top:4px}
.dix-r{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:12px;border-radius:16px;background:rgba(255,255,255,.03);border:1px solid rgba(211,191,162,.12)}
.dix-rk{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font-weight:900;font-size:.8rem;background:rgba(211,191,162,.1);border:1px solid rgba(211,191,162,.28);color:#d3bfa2}
.dix-r:first-child .dix-rk{background:linear-gradient(135deg,#e6d6b8,#b99f78);color:#14110c;border-color:transparent}
.dix-rn{min-width:0}
.dix-rn b{display:block;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dix-rn small{display:block;font-size:.66rem;color:rgba(247,243,235,.55);margin-top:2px}
.dix-meter{height:5px;border-radius:5px;background:rgba(255,255,255,.07);margin-top:7px;overflow:hidden}
.dix-meter i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#b99f78,#e6d6b8);transform-origin:left}
.dix-chips{display:flex;flex-wrap:wrap;gap:6px}
.dix-chip{padding:5px 11px;border-radius:99px;font-size:.72rem;font-weight:700;background:rgba(255,255,255,.05);border:1px solid rgba(211,191,162,.18)}
.dix-chip b{color:#e0a45a;margin-left:6px}
.dix-rev{padding:11px 12px;border-radius:14px;border:1px solid rgba(211,191,162,.12);background:rgba(255,255,255,.025)}
.dix-rev div{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:.76rem}
.dix-rev p{margin:6px 0 0;font-size:.8rem;color:rgba(247,243,235,.82)}
.dix-star{color:#e6c987;font-weight:800}
.dix-empty{padding:22px 10px;text-align:center;font-size:.8rem;color:rgba(247,243,235,.5)}
.dix-skel{height:84px;border-radius:18px;background:linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.09),rgba(255,255,255,.04));background-size:200% 100%;animation:dixsk 1.3s linear infinite}
@keyframes dixsk{to{background-position:-200% 0}}
.dix-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media (max-width:760px){.dix-two{grid-template-columns:1fr}.dix-r{grid-template-columns:auto 1fr}.dix-r>:last-child{grid-column:1/-1;justify-content:space-between}}
`;

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] } } };

export default function DeliveryInsightsPanel({ get, insightsUrl, alertsUrl, pollMs = 15000 }) {
  const calm = useReducedMotion();
  const [days, setDays] = useState(7);
  const [d, setD] = useState(null); const [err, setErr] = useState(false); const [alerts, setAlerts] = useState([]);
  const load = useCallback(async () => {
    try { const r = await get(insightsUrl, { days }); setD(r.data); setErr(false); } catch { setErr(true); }
  }, [get, insightsUrl, days]);
  const loadAlerts = useCallback(async () => { if (!alertsUrl) return; try { const r = await get(alertsUrl); setAlerts(r.data.alerts || []); } catch { /* quiet */ } }, [get, alertsUrl]);
  useEffect(() => { setD(null); const h = setTimeout(load, 0); const t = setInterval(() => { if (!document.hidden) load(); }, 60000); return () => { clearTimeout(h); clearInterval(t); }; }, [load]);
  useEffect(() => { loadAlerts(); const t = setInterval(() => { if (!document.hidden) loadAlerts(); }, pollMs); return () => clearInterval(t); }, [loadAlerts, pollMs]);

  const p = d?.performance; const t = p?.totals;
  const maxRev = useMemo(() => Math.max(1, ...(p?.byDay || []).map((x) => x.delivered + x.failed)), [p]);
  const maxH = useMemo(() => Math.max(1, ...(p?.byHour || [0])), [p]);
  const peakH = useMemo(() => { const m = Math.max(...(p?.byHour || [0])); return m > 0 ? p.byHour.indexOf(m) : -1; }, [p]);
  const topDel = Math.max(1, ...(p?.riders || []).map((r) => r.delivered));
  const tone = { high: { c: 'rgba(240,168,152,.55)', g: 'rgba(240,168,152,.1)', t: '#f0b0a2' }, med: { c: 'rgba(224,164,90,.5)', g: 'rgba(224,164,90,.09)', t: '#f0c98f' } };
  const dur = calm ? 0 : undefined;

  return (
    <div className="dix">
      <style>{CSS}</style>
      <div className="dix-seg" role="tablist" aria-label="Period">
        {[7, 30].map((n) => (
          <button key={n} role="tab" aria-selected={days === n} className={days === n ? 'on' : ''} onClick={() => setDays(n)}>
            {days === n && <motion.i layoutId="dix-pill" style={{ left: 0, right: 0 }} transition={{ duration: dur ?? 0.3, type: 'spring', stiffness: 420, damping: 34 }} />}
            <span style={{ position: 'relative' }}>Last {n} days</span>
          </button>
        ))}
      </div>

      <AnimatePresence initial={false}>
        {alerts.length > 0 && (
          <motion.section key="al" className="dix-card" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
            <div className="dix-h"><span><TriangleAlert size={16} /></span><div><b>Needs attention now</b><small>Live · updates every {Math.round(pollMs / 1000)} seconds</small></div></div>
            <div style={{ display: 'grid', gap: 6 }}>
              <AnimatePresence>
                {alerts.slice(0, 8).map((a, i) => (
                  <motion.div key={`${a.kind}${a.code}${i}`} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} className="dix-alert" style={{ '--c': tone[a.sev].c, '--g': tone[a.sev].g, '--t': tone[a.sev].t }}>
                    <b>{a.code ? `#${a.code}` : 'CASH'}</b><span>{a.text}</span>
                  </motion.div>))}
              </AnimatePresence>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {!d && !err && <div style={{ display: 'grid', gap: 10 }}><div className="dix-skel" /><div className="dix-skel" /></div>}
      {err && !d && <div className="dix-card dix-empty">Could not load delivery insights. Pull to refresh or try again in a moment.</div>}

      {d && (
        <motion.div key={days} variants={container} initial={calm ? false : 'hidden'} animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <motion.div variants={item} className="dix-kpis">
            <div className="dix-kpi"><Bike size={16} /><b><CountUp to={t.delivered} /></b><small>Delivered</small></div>
            <div className="dix-kpi"><IndianRupee size={16} /><b><CountUp to={t.revenue} format={(v) => money(v)} /></b><small>Delivery sales</small></div>
            <div className="dix-kpi"><Timer size={16} /><b>{t.avgMin == null ? '—' : <CountUp to={t.avgMin} format={(v) => `${Math.round(v)}m`} />}</b><small>Avg time</small></div>
            <div className="dix-kpi"><Clock3 size={16} /><b>{t.onTimePct == null ? '—' : <CountUp to={t.onTimePct} format={(v) => `${Math.round(v)}%`} />}</b><small>On time</small></div>
            <div className="dix-kpi"><Star size={16} /><b>{t.foodRating == null ? '—' : <CountUp to={t.foodRating} format={(v) => v.toFixed(1)} />}</b><small>Food rating{t.foodRatings ? ` · ${t.foodRatings}` : ''}</small></div>
            <div className="dix-kpi"><Gift size={16} /><b><CountUp to={t.tips} format={(v) => money(v)} /></b><small>Rider tips</small></div>
            <div className={`dix-kpi${t.failed ? ' warn' : ''}`}><XCircle size={16} /><b><CountUp to={t.failed} /></b><small>Failed</small></div>
            <div className={`dix-kpi${t.issues ? ' warn' : ''}`}><MessageSquareWarning size={16} /><b><CountUp to={t.issues || 0} /></b><small>Problems reported</small></div>
            <div className="dix-kpi"><Undo2 size={16} /><b><CountUp to={t.refunds || 0} format={(v) => money(v)} /></b><small>Refunds and credits</small></div>
            <div className={`dix-kpi${d.cash.totalHeld > 0 ? ' warn' : ''}`}><Wallet size={16} /><b><CountUp to={d.cash.totalHeld} format={(v) => money(v)} /></b><small>Cash with riders</small></div>
          </motion.div>

          <div className="dix-two">
            <motion.section variants={item} className="dix-card">
              <div className="dix-h"><span><CheckCircle2 size={16} /></span><div><b>Deliveries by day</b><small>Delivered (gold) and failed (amber)</small></div></div>
              {p.byDay.length === 0 ? <div className="dix-empty">No deliveries in this period.</div> : (
                <div className="dix-bars">
                  {p.byDay.slice(-14).map((x, i) => (
                    <div className="dix-bar" key={x.day} title={`${x.day}: ${x.delivered} delivered, ${x.failed} failed, ${money(x.revenue)}`}>
                      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', width: '100%', alignItems: 'center', height: '100%' }}>
                        {x.failed > 0 && <motion.i className="f" initial={{ scaleY: calm ? 1 : 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.15 + i * 0.03, duration: 0.5 }} style={{ height: `${(x.failed / maxRev) * 100}%` }} />}
                        <motion.i initial={{ scaleY: calm ? 1 : 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.1 + i * 0.03, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }} style={{ height: `${(x.delivered / maxRev) * 100}%` }} />
                      </div>
                      <span>{x.day.slice(8)}</span>
                    </div>))}
                </div>
              )}
            </motion.section>
            <motion.section variants={item} className="dix-card">
              <div className="dix-h"><span><Flame size={16} /></span><div><b>Busiest hours</b><small>{peakH >= 0 ? `Peak around ${hLabel(peakH)}m–${hLabel((peakH + 1) % 24)}m` : 'Orders by hour of the day'}</small></div></div>
              <div className="dix-hours" aria-hidden="true">
                {p.byHour.map((n, h) => <motion.i key={h} className={h === peakH ? 'pk' : ''} initial={{ scaleY: calm ? 1 : 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + h * 0.015, duration: 0.45 }} style={{ height: `${Math.max(4, (n / maxH) * 100)}%` }} title={`${hLabel(h)}: ${n}`} />)}
              </div>
              <div className="dix-hl"><span>12a</span><span>6a</span><span>12p</span><span>6p</span><span>11p</span></div>
            </motion.section>
          </div>

          <motion.section variants={item} className="dix-card">
            <div className="dix-h"><span><Bike size={16} /></span><div><b>Rider leaderboard</b><small>Ranked by deliveries. On time = within the promised time + 10 min</small></div></div>
            {p.riders.length === 0 ? <div className="dix-empty">No completed deliveries yet.</div> : (
              <div style={{ display: 'grid', gap: 8 }}>
                {p.riders.map((r, i) => (
                  <motion.div key={r.riderId} className="dix-r" layout initial={calm ? false : { opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06 }}>
                    <span className="dix-rk">{i + 1}</span>
                    <div className="dix-rn"><b>{r.name}</b>
                      <small>{r.delivered} delivered{r.failed ? ` · ${r.failed} failed` : ''} · {r.avgMin != null ? `${r.avgMin} min avg` : 'no timing'} · {r.km} km</small>
                      <div className="dix-meter"><motion.i initial={{ scaleX: calm ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3 + i * 0.06, duration: 0.7 }} style={{ width: `${(r.delivered / topDel) * 100}%` }} /></div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Ring pct={r.onTimePct} />
                      <div style={{ textAlign: 'right', fontSize: '.74rem', lineHeight: 1.5 }}>
                        <div className="dix-star">{r.rating != null ? `★ ${r.rating}` : '—'}</div>
                        <div style={{ opacity: 0.6 }}>{r.tips > 0 ? `${money(r.tips)} tips` : 'no tips'}</div>
                      </div>
                    </div>
                  </motion.div>))}
              </div>
            )}
            {p.failReasons.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <small style={{ fontSize: '.6rem', fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.55 }}>Why deliveries failed</small>
                <div className="dix-chips" style={{ marginTop: 6 }}>{p.failReasons.map((f) => <span key={f.reason} className="dix-chip">{f.reason}<b>{f.n}</b></span>)}</div>
              </div>
            )}
          </motion.section>

          <div className="dix-two">
            <motion.section variants={item} className="dix-card">
              <div className="dix-h"><span><Wallet size={16} /></span><div><b>Cash with riders</b><small>Collected on cash-on-delivery, not yet handed in</small></div></div>
              <div className="dix-kpis" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                <div className="dix-kpi"><b style={{ fontSize: '1.1rem' }}>{money(d.cash.today.collected)}</b><small>Today</small></div>
                <div className="dix-kpi"><b style={{ fontSize: '1.1rem' }}>{money(d.cash.today.cash)}</b><small>Cash</small></div>
                <div className="dix-kpi"><b style={{ fontSize: '1.1rem' }}>{money(d.cash.today.upi)}</b><small>UPI</small></div>
              </div>
              {d.cash.riders.length === 0 ? <div className="dix-ok" style={{ marginTop: 12 }}><CheckCircle2 size={15} /> No cash waiting to be settled.</div> : (
                <div style={{ marginTop: 12, display: 'grid', gap: 6 }}>
                  {d.cash.riders.map((r) => <div key={r._id} className="dix-r" style={{ gridTemplateColumns: '1fr auto' }}><div className="dix-rn"><b>{r.name}</b><small>{r.onDuty ? 'On duty' : 'Off duty'}</small></div><b style={{ color: '#e0a45a' }}>{money(r.held)}</b></div>)}
                </div>
              )}
            </motion.section>
            <motion.section variants={item} className="dix-card">
              <div className="dix-h"><span><Star size={16} /></span><div><b>Guest reviews</b><small>Most recent first</small></div></div>
              {d.reviews.length === 0 ? <div className="dix-empty">No reviews yet. Guests can rate after delivery.</div> : (
                <div style={{ display: 'grid', gap: 8, maxHeight: 360, overflowY: 'auto' }}>
                  {d.reviews.slice(0, 15).map((r, i) => (
                    <motion.div key={r.code} className="dix-rev" initial={calm ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
                      <div><b style={{ fontFamily: 'ui-monospace,monospace' }}>#{r.code}</b><span>Food <span className="dix-star">★ {r.food ?? '—'}</span></span>{r.rider && <span>{r.rider} <span className="dix-star">★ {r.riderStars ?? '—'}</span></span>}{r.tip > 0 && <span style={{ opacity: 0.65 }}>Tip {money(r.tip)}</span>}<span style={{ marginLeft: 'auto', opacity: 0.5 }}>{r.customer}</span></div>
                      {r.comment && <p>“{r.comment}”</p>}
                    </motion.div>))}
                </div>
              )}
            </motion.section>
          </div>
        </motion.div>
      )}
    </div>
  );
}
