// Owner → Home Delivery → rider pay: monthly payroll table, one rider's statement (pay rates, payments, adjustments) and full delivery history.
import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const GOLD = '#d3bfa2';
const inp = { padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(0,0,0,0.25)', color: 'inherit', fontSize: 13, minWidth: 0, width: '100%', boxSizing: 'border-box' };
const btn = (primary, danger) => ({ padding: '9px 14px', borderRadius: 10, border: `1px solid ${danger ? 'rgba(224,120,100,.6)' : primary ? GOLD : 'rgba(255,255,255,0.2)'}`, background: primary ? GOLD : 'transparent', color: primary ? '#14110c' : danger ? '#f0b0a2' : 'inherit', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', whiteSpace: 'nowrap' });
const lab = { fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.65, fontWeight: 800, marginBottom: 6, display: 'block' };
const money = (n) => `₹${(Math.round((Number(n) || 0) * 100) / 100).toLocaleString('en-IN')}`;
const errText = (e) => e?.response?.data?.error || 'Something went wrong. Try again.';
const istMonth = (d = new Date()) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 7);
const monthLabel = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const shiftMonth = (m, d) => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + d, 1)).toISOString().slice(0, 7); };
const KIND = { salary: 'Salary paid', advance: 'Advance paid', bonus: 'Bonus', deduction: 'Deduction' };
const dshort = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

function MonthBar({ month, setMonth }) {
  const cur = istMonth();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <button type="button" style={btn(false)} aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>‹</button>
      <b style={{ minWidth: 130, textAlign: 'center' }}>{monthLabel(month)}</b>
      <button type="button" style={{ ...btn(false), opacity: month >= cur ? 0.35 : 1 }} disabled={month >= cur} aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}>›</button>
    </div>
  );
}

export function RiderPayroll({ api, base, ChartCard, StatBlock, flash, openRider, setOpenRider, reloadKey }) {
  const [month, setMonth] = useState(istMonth());
  const [data, setData] = useState(null);
  const load = useCallback(async () => { try { const r = await api.get(`${base}/payroll`, { params: { month } }); setData(r.data); } catch (e) { flash(false, errText(e)); } }, [api, base, month, flash]);
  useEffect(() => { const h = setTimeout(load, 0); return () => clearTimeout(h); }, [load, reloadKey]);
  return (
    <>
      <ChartCard title="Rider pay" hint="Pay = fixed monthly amount + per-delivery + per-km, plus bonuses, minus deductions. Record every payment you make so the balance stays right.">
        <div style={{ marginBottom: 14 }}><MonthBar month={month} setMonth={setMonth} /></div>
        {!data ? <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>Loading…</p> : (
          <>
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))' }}>
              <StatBlock label="Deliveries" value={String(data.totals.trips)} />
              <StatBlock label="Total pay" value={money(data.totals.gross)} />
              <StatBlock label="Paid" value={money(data.totals.paid)} />
              <StatBlock label="Still to pay" value={money(data.totals.due)} tone={data.totals.due > 0 ? 'warning' : undefined} />
            </div>
            <div style={{ marginTop: 14, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 560 }}>
                <thead><tr style={{ textAlign: 'left', opacity: 0.6, fontSize: 10.5, letterSpacing: '.1em', textTransform: 'uppercase' }}>
                  {['Rider', 'Trips', 'Km', 'Fixed', 'Trips pay', 'Bonus / cut', 'Total', 'Paid', 'Due', ''].map((h) => <th key={h} style={{ padding: '6px 8px', fontWeight: 800 }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {data.rows.length === 0 && <tr><td colSpan={10} style={{ padding: 14, opacity: 0.6 }}>Add a rider first.</td></tr>}
                  {data.rows.map((r) => (
                    <tr key={r.rider._id} style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                      <td style={{ padding: '9px 8px' }}><b>{r.rider.name}</b></td>
                      <td style={{ padding: '9px 8px' }}>{r.trips}</td><td style={{ padding: '9px 8px' }}>{r.km}</td>
                      <td style={{ padding: '9px 8px' }}>{money(r.fixed)}</td><td style={{ padding: '9px 8px' }}>{money(r.earned)}</td>
                      <td style={{ padding: '9px 8px' }}>{money(r.bonus - r.deduction)}</td>
                      <td style={{ padding: '9px 8px' }}><b>{money(r.gross)}</b></td><td style={{ padding: '9px 8px' }}>{money(r.paid)}</td>
                      <td style={{ padding: '9px 8px', color: r.due > 0 ? '#e0a45a' : undefined }}><b>{money(r.due)}</b></td>
                      <td style={{ padding: '9px 8px' }}><button type="button" style={btn(false)} onClick={() => setOpenRider(r.rider)}>Open</button></td>
                    </tr>))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </ChartCard>
      {openRider && <RiderLedger api={api} base={base} rider={openRider} month={month} setMonthParent={setMonth} flash={flash} onClose={() => setOpenRider(null)} onChanged={load} />}
    </>
  );
}

function RiderLedger({ api, base, rider, month, setMonthParent, flash, onClose, onChanged }) {
  const [tab, setTab] = useState('pay'); // pay | history
  const [st, setSt] = useState(null);
  const [pay, setPay] = useState({ monthly: rider.pay?.monthly ?? 0, perDelivery: rider.pay?.perDelivery ?? 0, perKm: rider.pay?.perKm ?? 0 });
  const [f, setF] = useState({ kind: 'salary', amount: '', note: '' });
  const [hist, setHist] = useState({ rows: [], page: 0, pages: 1, totals: null, busy: true });
  const loadSt = useCallback(async () => { try { const r = await api.get(`${base}/riders/${rider._id}/statement`, { params: { month } }); setSt(r.data); if (r.data.rider?.pay) setPay((p) => ({ ...p, ...r.data.rider.pay })); } catch (e) { flash(false, errText(e)); } }, [api, base, rider._id, month, flash]);
  useEffect(() => { const h = setTimeout(loadSt, 0); return () => clearTimeout(h); }, [loadSt]);
  const loadHist = useCallback(async (page) => {
    setHist((h) => ({ ...h, busy: true }));
    try { const r = await api.get(`${base}/riders/${rider._id}/history`, { params: { page } }); setHist((h) => ({ rows: page === 0 ? r.data.orders : [...h.rows, ...r.data.orders], page, pages: r.data.pages, totals: r.data.totals, busy: false })); } catch (e) { flash(false, errText(e)); setHist((h) => ({ ...h, busy: false })); }
  }, [api, base, rider._id, flash]);
  useEffect(() => { if (tab === 'history') { const h = setTimeout(() => loadHist(0), 0); return () => clearTimeout(h); } return undefined; }, [tab, loadHist]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);

  const savePay = async () => {
    try { await api.patch(`${base}/riders/${rider._id}`, { pay: { monthly: Number(pay.monthly) || 0, perDelivery: Number(pay.perDelivery) || 0, perKm: Number(pay.perKm) || 0 } }); flash(true, 'Pay rates saved. They apply to deliveries completed from now on.'); loadSt(); onChanged(); } catch (e) { flash(false, errText(e)); }
  };
  const addEntry = async () => {
    try { await api.post(`${base}/riders/${rider._id}/payouts`, { kind: f.kind, amount: Number(f.amount), note: f.note, month }); setF({ ...f, amount: '', note: '' }); flash(true, 'Recorded'); loadSt(); onChanged(); } catch (e) { flash(false, errText(e)); }
  };
  const del = async (p) => { if (!window.confirm('Remove this entry?')) return; try { await api.delete(`${base}/payouts/${p._id}`); loadSt(); onChanged(); } catch (e) { flash(false, errText(e)); } };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${rider.name} pay and history`} onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 720, maxHeight: '92vh', overflowY: 'auto', background: '#121212', color: '#f7f3eb', border: '1px solid rgba(211,191,162,.3)', borderRadius: 18, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1 }}><b style={{ fontSize: 17 }}>{rider.name}</b><div style={{ fontSize: 12, opacity: 0.6 }}>{rider.phone}</div></div>
          <button type="button" style={btn(false)} onClick={onClose}>Close</button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>{[['pay', 'Pay and payments'], ['history', 'Delivery history']].map(([k, l]) => <button key={k} type="button" style={btn(tab === k)} onClick={() => setTab(k)}>{l}</button>)}</div>

        {tab === 'pay' && <>
          <div>
            <span style={lab}>Pay rates</span>
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', alignItems: 'end' }}>
              <label><span style={lab}>Fixed monthly ₹</span><input style={inp} inputMode="decimal" value={pay.monthly} onChange={(e) => setPay({ ...pay, monthly: e.target.value })} /></label>
              <label><span style={lab}>Per delivery ₹</span><input style={inp} inputMode="decimal" value={pay.perDelivery} onChange={(e) => setPay({ ...pay, perDelivery: e.target.value })} /></label>
              <label><span style={lab}>Per km ₹</span><input style={inp} inputMode="decimal" value={pay.perKm} onChange={(e) => setPay({ ...pay, perKm: e.target.value })} /></label>
              <button type="button" style={btn(true)} onClick={savePay}>Save rates</button>
            </div>
          </div>
          <MonthBar month={month} setMonth={setMonthParent} />
          {!st ? <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>Loading…</p> : <>
            <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))' }}>
              {[['Deliveries', st.trips], ['Distance', `${st.km} km`], ['Fixed pay', money(st.fixed)], ['Trip earnings', money(st.earned)], ['Bonus', money(st.bonus)], ['Deductions', money(st.deduction)], ['Total pay', money(st.gross)], ['Paid', money(st.paid)]].map(([l, v]) => (
                <div key={l} style={{ padding: 10, borderRadius: 12, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)' }}><span style={{ ...lab, marginBottom: 2 }}>{l}</span><b>{v}</b></div>))}
              <div style={{ padding: 10, borderRadius: 12, background: 'rgba(211,191,162,.12)', border: `1px solid ${GOLD}` }}><span style={{ ...lab, marginBottom: 2 }}>Still to pay</span><b style={{ fontSize: 16 }}>{money(st.due)}</b></div>
            </div>
            <div>
              <span style={lab}>Record a payment or adjustment</span>
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(120px,1fr) minmax(100px,1fr) minmax(140px,2fr) auto', alignItems: 'end' }}>
                <select style={inp} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })} aria-label="Type">{Object.entries(KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <input style={inp} inputMode="decimal" placeholder="Amount ₹" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/[^\d.]/g, '') })} aria-label="Amount" />
                <input style={inp} maxLength={120} placeholder="Note (optional)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} aria-label="Note" />
                <button type="button" style={btn(true)} disabled={!(Number(f.amount) > 0)} onClick={addEntry}>Add</button>
              </div>
              <div style={{ marginTop: 10, display: 'grid', gap: 4 }}>
                {st.payouts.length === 0 && <p style={{ opacity: 0.55, fontSize: 12.5, margin: 0 }}>Nothing recorded for this month.</p>}
                {st.payouts.map((p) => (
                  <div key={p._id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '7px 0', borderTop: '1px solid rgba(255,255,255,.07)', fontSize: 13 }}>
                    <span style={{ flex: 1 }}>{KIND[p.kind]} · {dshort(p.at)}{p.note ? ` · ${p.note}` : ''}</span><b>{p.kind === 'deduction' ? '−' : ''}{money(p.amount)}</b>
                    <button type="button" style={{ ...btn(false, true), padding: '5px 10px' }} onClick={() => del(p)}>Remove</button>
                  </div>))}
              </div>
            </div>
            {st.days.length > 0 && <div><span style={lab}>Day by day</span>{st.days.slice().reverse().map((d) => <div key={d.day} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderTop: '1px solid rgba(255,255,255,.07)', fontSize: 13 }}><span>{dshort(d.day)} · {d.trips} trip{d.trips === 1 ? '' : 's'} · {d.km} km</span><b>{money(d.earned)}</b></div>)}</div>}
          </>}
        </>}

        {tab === 'history' && <>
          {hist.totals && <p style={{ margin: 0, fontSize: 13, opacity: 0.75 }}>{hist.totals.trips} delivered · {hist.totals.km} km · {money(hist.totals.earned)} trip earnings (all time)</p>}
          <div style={{ display: 'grid', gap: 8 }}>
            {!hist.busy && hist.rows.length === 0 && <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>No deliveries yet.</p>}
            {hist.rows.map((o) => (
              <div key={o._id} style={{ padding: 10, borderRadius: 12, border: '1px solid rgba(255,255,255,.1)', fontSize: 13 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><b>#{o.code}</b><span style={{ opacity: 0.6, fontSize: 12 }}>{o.day}</span><span style={{ flex: 1 }} />
                  <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 99, background: o.status === 'delivered' ? 'rgba(211,191,162,.15)' : 'rgba(224,120,100,.15)', color: o.status === 'delivered' ? GOLD : '#f0b0a2' }}>{o.status === 'delivered' ? 'Delivered' : 'Not delivered'}</span></div>
                <div style={{ opacity: 0.75, marginTop: 4 }}>{o.items.join(', ')}</div>
                <div style={{ opacity: 0.6, fontSize: 12, marginTop: 2 }}>{o.address}{o.distanceKm != null ? ` · ${o.distanceKm} km` : ''}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 12.5 }}><span>{o.customer} · {money(o.total)}{o.collected > 0 ? ` · cash ${money(o.collected)}` : ''}</span><b>{o.status === 'delivered' ? `Earned ${money(o.earned)}` : o.reason}</b></div>
              </div>))}
            {hist.busy && <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>Loading…</p>}
            {!hist.busy && hist.page + 1 < hist.pages && <button type="button" style={btn(false)} onClick={() => loadHist(hist.page + 1)}>Load more</button>}
          </div>
        </>}
      </div>
    </div>, document.body);
}

export default RiderPayroll;
