// Operator screen "delivery". Home-delivery orders: accept / reject, assign a rider, follow the trip, confirm UPI, settle the bill.
import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Bike, Phone, MapPin, RefreshCw, Check, X, Navigation, ListChecks, BarChart3, MessageSquareWarning } from 'lucide-react';
import { motion } from 'framer-motion';
import DeliveryInsightsPanel from '../../../shared/delivery/DeliveryInsightsPanel.jsx';
import { BASE_URL } from '../operatorShared.jsx';

const GOLD = '#d3bfa2';
const card = { background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.14)', borderRadius: 16, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 };
const btn = (primary, danger) => ({ minHeight: 38, padding: '0 14px', borderRadius: 11, border: primary ? 'none' : `1px solid ${danger ? 'rgba(224,120,100,.55)' : 'rgba(211,191,162,.3)'}`, background: primary ? 'linear-gradient(135deg,#e2d3ba,#bda88a)' : 'transparent', color: primary ? '#14110c' : danger ? '#f0b0a2' : GOLD, fontWeight: 800, fontSize: '0.72rem', letterSpacing: '.4px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const LABEL = { placed: 'New', accepted: 'Preparing', assigned: 'Rider assigned', picked_up: 'On the way', delivered: 'Delivered', rejected: 'Rejected', cancelled: 'Cancelled', failed: 'Failed' };
const PAY = { cod: 'Cash on delivery', upi_delivery: 'UPI on delivery', upi_now: 'UPI (pay now)' };


/** Guest problem reports on delivered orders. A refund here is a record: the manager returns the money by cash or UPI and notes it. */
function IssuesCard({ base, issues, onDone, showNotif }) {
  const [open, setOpen] = useState(''); const [amt, setAmt] = useState(''); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  const act = async (i, action) => {
    setBusy(true);
    try { await axios.patch(`${base}/orders/${i.id}/issue`, { action, amount: Number(amt || i.total), note }); showNotif?.(action === 'no_action' ? 'Marked as reviewed' : `Recorded ${action} of ${inr(amt || i.total)}`, 'success'); setOpen(''); setAmt(''); setNote(''); onDone(); }
    catch (e) { showNotif?.(e?.response?.data?.error || 'Could not save this', 'error'); } finally { setBusy(false); }
  };
  return (
    <section aria-label="Guest problems" style={{ ...card, borderColor: 'rgba(224,164,90,.45)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#e0a45a', fontWeight: 800, fontSize: '.8rem' }}><MessageSquareWarning size={16} /> Guest problems · {issues.length}</div>
      {issues.map((i) => (
        <div key={i.id} style={{ borderTop: '1px solid rgba(211,191,162,.12)', paddingTop: 10, display: 'grid', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <b style={{ fontFamily: 'monospace' }}>#{i.code}</b><span style={{ color: '#a6a6a6', fontSize: '.72rem' }}>{i.customer}{i.phone ? ` · ${i.phone}` : ''} · {inr(i.total)}</span>
          </div>
          <div style={{ fontSize: '.8rem', color: '#fff', fontWeight: 700 }}>{i.reason}</div>
          {i.note && <div style={{ fontSize: '.74rem', color: '#d9d9d9' }}>“{i.note}”</div>}
          {i.items.length > 0 && <div style={{ fontSize: '.68rem', color: '#8a8a8a' }}>{i.items.join(' · ')}</div>}
          {open === i.id ? (
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input type="number" min="1" max={i.total} inputMode="decimal" aria-label="Amount" placeholder={`Amount (up to ${i.total})`} value={amt} onChange={(e) => setAmt(e.target.value)} style={{ flex: '1 1 130px', minHeight: 38, borderRadius: 10, border: '1px solid rgba(211,191,162,.3)', background: '#070707', color: '#fff', padding: '0 10px' }} />
                <input aria-label="Note" maxLength={300} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} style={{ flex: '2 1 180px', minHeight: 38, borderRadius: 10, border: '1px solid rgba(211,191,162,.3)', background: '#070707', color: '#fff', padding: '0 10px' }} />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" disabled={busy} style={btn(true)} onClick={() => act(i, 'refund')}>Record refund</button>
                <button type="button" disabled={busy} style={btn(false)} onClick={() => act(i, 'credit')}>Give credit</button>
                <button type="button" disabled={busy} style={btn(false)} onClick={() => act(i, 'no_action')}>No action needed</button>
                <button type="button" style={btn(false)} onClick={() => setOpen('')}>Close</button>
              </div>
              <small style={{ color: '#8a8a8a' }}>Pratyeksha records this. Return the money to the guest yourself (cash or UPI).</small>
            </div>
          ) : <div><button type="button" style={btn(false)} onClick={() => { setOpen(i.id); setAmt(''); setNote(''); }}>Resolve</button></div>}
        </div>))}
    </section>
  );
}

export default function DeliveryTab({ tenantId, showNotif, onCount }) {
  const [scope, setScope] = useState('active');
  const [orders, setOrders] = useState([]); const [riders, setRiders] = useState([]); const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true); const [prep, setPrep] = useState({});
  const [ctl, setCtl] = useState(null); const [alerts, setAlerts] = useState([]); const [issues, setIssues] = useState([]); const [view, setView] = useState('orders');
  const getJson = useCallback((url, params) => axios.get(url, { params }), []);
  const alive = useRef(true);
  const base = `${BASE_URL}/admin/delivery/${encodeURIComponent(tenantId)}`;
  const load = useCallback(async () => {
    try {
      const [o, r] = await Promise.all([axios.get(`${base}/orders`, { params: { scope } }), axios.get(`${base}/riders`)]);
      if (!alive.current) return;
      setOrders(o.data.orders || []); setRiders(r.data.riders || []);
      try { const st = await axios.get(`${base}/state`); if (alive.current) setCtl(st.data); } catch { /* controls are optional */ }
      try { const is = await axios.get(`${base}/issues`); if (alive.current) setIssues(is.data || []); } catch { /* optional */ }
      try { const al = await axios.get(`${base}/alerts`); if (alive.current) setAlerts(al.data.alerts || []); } catch { /* alerts are optional */ }
      onCount?.((o.data.orders || []).filter((x) => x.status === 'placed').length);
    } catch { if (alive.current) showNotif?.('Could not load delivery orders', 'error'); } finally { if (alive.current) setLoading(false); }
  }, [base, scope, onCount, showNotif]);
  useEffect(() => { alive.current = true; load(); const t = setInterval(() => { if (!document.hidden) load(); }, 15000); const h = () => load(); window.addEventListener('px:delivery-changed', h); return () => { alive.current = false; clearInterval(t); window.removeEventListener('px:delivery-changed', h); }; }, [load]);

  const act = async (id, fn, ok) => { setBusy(id); try { await fn(); if (ok) showNotif?.(ok); await load(); } catch (e) { showNotif?.(e?.response?.data?.error || 'Action failed', 'error'); } finally { setBusy(''); } };
  const decide = (o, decision) => {
    let reason = '';
    if (decision === 'reject') { reason = window.prompt('Reason for rejecting (shown to the guest)', 'Sorry, we cannot take this order right now.'); if (reason == null) return; }
    act(o._id, () => axios.patch(`${base}/orders/${o._id}/decision`, { decision, prepTime: Number(prep[o._id]) || 25, reason }), decision === 'accept' ? 'Order accepted. Sent to the kitchen.' : 'Order rejected');
  };
  const assign = (o, riderId) => riderId && act(o._id, () => axios.patch(`${base}/orders/${o._id}/assign`, { riderId }), 'Rider assigned');
  const setStatus = (o, status) => { if (status === 'failed' && !window.confirm('Mark this delivery as failed?')) return; act(o._id, () => axios.patch(`${base}/orders/${o._id}/status`, { status }), 'Updated'); };
  const confirmPay = (o) => act(o._id, () => axios.patch(`${base}/orders/${o._id}/payment`, {}), 'Payment confirmed');
  const settle = (o) => {
    const m = PAY[o.payment?.method] ? (o.payment.method === 'cod' ? 'cash' : 'upi') : 'cash';
    const method = window.prompt('Settle bill as (cash / upi / card)', m); if (!method) return;
    const k = method.trim().toLowerCase(); if (!['cash', 'upi', 'card'].includes(k)) { showNotif?.('Use cash, upi or card', 'error'); return; }
    act(o._id, () => axios.patch(`${BASE_URL}/admin/settle/${encodeURIComponent(tenantId)}/${encodeURIComponent(o.tableNumber || `DEL-${o.code}`)}`, { finalAmount: o.money.grandTotal, paymentMethods: { method: k } }), 'Bill settled');
  };
  const onDuty = riders.filter((r) => r.active && r.onDuty);
  const setCtlVal = async (patch) => {
    setBusy('ctl');
    try { await axios.patch(`${base}/state`, patch); setCtl((c) => ({ ...(c || {}), ...patch })); showNotif?.(patch.accepting === false ? 'Delivery switched OFF. Guests see it as closed.' : patch.accepting === true ? 'Delivery switched ON.' : patch.autoAccept ? 'New delivery orders now go straight to the kitchen.' : 'New delivery orders now wait for you to accept.'); load(); }
    catch (e) { showNotif?.(e?.response?.data?.error || 'Could not change this', 'error'); } finally { setBusy(''); }
  };
  const Switch = ({ on, label, sub, onClick }) => (
    <button type="button" role="switch" aria-checked={on} disabled={busy === 'ctl'} onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', padding: '10px 14px', borderRadius: 14, cursor: 'pointer', color: '#f6ecd8', background: on ? 'rgba(211,191,162,0.12)' : 'rgba(255,255,255,0.03)', border: `1px solid ${on ? 'rgba(211,191,162,0.5)' : 'rgba(211,191,162,0.18)'}`, flex: '1 1 220px', minHeight: 56 }}>
      <span style={{ width: 42, height: 24, borderRadius: 99, flex: 'none', position: 'relative', background: on ? 'linear-gradient(135deg,#e6d6b8,#b99f78)' : 'rgba(255,255,255,0.12)' }}>
        <span style={{ position: 'absolute', top: 3, left: on ? 21 : 3, width: 18, height: 18, borderRadius: '50%', background: on ? '#14110c' : '#8a8a8a', transition: 'left .18s' }} />
      </span>
      <span><b style={{ display: 'block', fontSize: '.8rem' }}>{label}</b><small style={{ color: '#a6a6a6', fontSize: '.66rem' }}>{sub}</small></span>
    </button>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 100, width: '100%', textAlign: 'left' }}>
      {view === 'orders' && issues.length > 0 && <IssuesCard base={base} issues={issues} onDone={load} showNotif={showNotif} />}
      {view === 'orders' && alerts.length > 0 && (
        <div role="status" style={{ display: 'grid', gap: 6 }}>
          {alerts.slice(0, 4).map((a, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '9px 12px', borderRadius: 12, fontSize: '0.74rem', fontWeight: 700, border: `1px solid ${a.sev === 'high' ? 'rgba(240,168,152,.5)' : 'rgba(224,164,90,.45)'}`, background: a.sev === 'high' ? 'rgba(240,168,152,.1)' : 'rgba(224,164,90,.09)', color: a.sev === 'high' ? '#f0b0a2' : '#f0c98f' }}>
              <b style={{ fontFamily: 'monospace', minWidth: 78 }}>{a.code ? `#${a.code}` : 'CASH'}</b><span>{a.text}</span>
            </div>))}
          {alerts.length > 4 && <small style={{ opacity: 0.6 }}>+{alerts.length - 4} more</small>}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', paddingBottom: 16, borderBottom: '1px solid rgba(211,191,162,0.12)' }}>
        <div><div style={{ fontSize: '0.58rem', color: '#b4b4b4', fontWeight: 900, letterSpacing: 2, marginBottom: 6 }}>HOME DELIVERY</div>
          <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900, color: '#fff' }}>{view === 'insights' ? 'DELIVERY INSIGHTS' : 'DELIVERY ORDERS'}</h2>
          <p style={{ margin: '5px 0 0', fontSize: '0.7rem', color: '#a6a6a6' }}>{onDuty.length} rider{onDuty.length === 1 ? '' : 's'} on duty · accepted orders go straight to the kitchen screen.</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div role="tablist" aria-label="Delivery view" style={{ position: 'relative', display: 'inline-flex', padding: 3, borderRadius: 99, border: '1px solid rgba(211,191,162,.25)', background: 'rgba(255,255,255,.03)' }}>
            {[['orders', 'Orders', ListChecks], ['insights', 'Insights', BarChart3]].map(([k, l, I]) => (
              <button key={k} role="tab" aria-selected={view === k} onClick={() => setView(k)} style={{ position: 'relative', minHeight: 34, padding: '0 14px', border: 0, borderRadius: 99, background: 'transparent', color: view === k ? '#14110c' : '#d3bfa2', fontWeight: 800, fontSize: '.72rem', display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                {view === k && <motion.span layoutId="dl-view-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} style={{ position: 'absolute', inset: 0, borderRadius: 99, background: 'linear-gradient(135deg,#e6d6b8,#d3bfa2 45%,#b99f78)' }} />}
                <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6 }}><I size={14} />{l}</span>
              </button>))}
          </div>
          {view === 'orders' && [['active', 'Active'], ['today', 'Today']].map(([k, l]) => <button key={k} style={{ ...btn(scope === k), minHeight: 34 }} onClick={() => setScope(k)}>{l}</button>)}
          <button style={{ ...btn(false), minHeight: 34 }} aria-label="Refresh" onClick={load}><RefreshCw size={14} /></button>
        </div>
      </div>
      {view === 'insights' ? <DeliveryInsightsPanel get={getJson} insightsUrl={`${base}/insights`} alertsUrl={`${base}/alerts`} /> : (<>
      {ctl && (ctl.enabled ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Switch on={ctl.accepting} label={ctl.accepting ? 'Delivery is ON' : 'Delivery is OFF'} sub={ctl.accepting ? (ctl.open ? 'Guests can order now' : (ctl.why || 'Closed by opening hours')) : 'Guests see it as closed'} onClick={() => setCtlVal({ accepting: !ctl.accepting })} />
          <Switch on={ctl.autoAccept} label="Auto-accept orders" sub={ctl.autoAccept ? 'New orders go straight to the kitchen' : 'You accept each order first'} onClick={() => setCtlVal({ autoAccept: !ctl.autoAccept })} />
        </div>
      ) : <div style={{ ...card, color: '#a6a6a6', fontSize: '.76rem' }}>Home delivery is not switched on. The owner can enable it in Home Delivery settings.</div>)}
      {loading && <div style={{ color: '#a6a6a6', fontSize: '.8rem' }}>Loading…</div>}
      {!loading && orders.length === 0 && <div style={{ ...card, alignItems: 'center', padding: 36, color: '#a6a6a6', fontSize: '.84rem' }}><Bike size={28} color={GOLD} />No delivery orders {scope === 'active' ? 'right now' : 'today'}.</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
        {orders.map((o) => {
          const dishes = (o.items || []).filter((i) => !i.isCharge);
          const loadingThis = busy === o._id;
          const unpaidUpi = o.payment?.method === 'upi_now' && o.payment?.status !== 'paid';
          return (
            <article key={o._id} style={{ ...card, borderColor: o.status === 'placed' ? 'rgba(211,191,162,.6)' : undefined }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <b style={{ color: '#fff' }}>#{o.code}</b>
                <span style={{ fontSize: '.6rem', fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', padding: '4px 10px', borderRadius: 99, background: o.status === 'placed' ? GOLD : 'rgba(211,191,162,.12)', color: o.status === 'placed' ? '#14110c' : GOLD }}>{LABEL[o.status] || o.status}</span>
              </div>
              <div style={{ fontSize: '.8rem', color: '#e5e5e5' }}>{dishes.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</div>
              <div style={{ fontSize: '.74rem', color: '#a6a6a6', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span>{o.customer?.name} · <a href={`tel:${o.customer?.phone}`} style={{ color: GOLD }}><Phone size={11} /> {o.customer?.phone}</a></span>
                <span><MapPin size={11} /> {o.address?.line}{o.address?.landmark ? ` · ${o.address.landmark}` : ''} · {o.distanceKm} km {o.address?.lat != null && <a href={`https://www.google.com/maps/search/?api=1&query=${o.address.lat},${o.address.lng}`} target="_blank" rel="noreferrer" style={{ color: GOLD }}><Navigation size={11} /> map</a>}</span>
                {o.notes ? <span style={{ color: '#e0a45a' }}>Note: {o.notes}</span> : null}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.8rem', borderTop: '1px dashed rgba(211,191,162,.2)', paddingTop: 8 }}>
                <span style={{ color: '#a6a6a6' }}>{PAY[o.payment?.method]} · {o.payment?.status}{o.payment?.utr ? ` · ${o.payment.utr}` : ''}</span><b style={{ color: '#fff' }}>{inr(o.money?.grandTotal)}</b>
              </div>
              {o.riderName && <div style={{ fontSize: '.74rem', color: GOLD }}><Bike size={12} /> {o.riderName} · {o.riderPhone}</div>}

              {o.status === 'placed' && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ fontSize: '.66rem', color: '#a6a6a6', display: 'flex', alignItems: 'center', gap: 6 }}>Prep
                  <input type="number" min="5" max="120" value={prep[o._id] ?? 25} onChange={(e) => setPrep({ ...prep, [o._id]: e.target.value })} style={{ width: 56, minHeight: 36, background: '#070707', border: '1px solid rgba(211,191,162,.25)', color: '#fff', borderRadius: 9, padding: '0 8px' }} /> min</label>
                <button style={btn(true)} disabled={loadingThis} onClick={() => decide(o, 'accept')}><Check size={14} /> Accept</button>
                <button style={btn(false, true)} disabled={loadingThis} onClick={() => decide(o, 'reject')}><X size={14} /> Reject</button>
              </div>}
              {unpaidUpi && !['rejected', 'cancelled', 'failed'].includes(o.status) && <button style={btn(false)} disabled={loadingThis} onClick={() => confirmPay(o)}>Confirm UPI payment received</button>}
              {['accepted', 'assigned'].includes(o.status) && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <select aria-label="Assign rider" disabled={loadingThis} value={o.riderId || ''} onChange={(e) => assign(o, e.target.value)} style={{ minHeight: 38, flex: 1, minWidth: 140, background: '#070707', color: '#fff', border: '1px solid rgba(211,191,162,.3)', borderRadius: 11, padding: '0 10px', colorScheme: 'dark' }}>
                  <option value="">{o.riderId ? 'Change rider…' : 'Assign a rider…'}</option>
                  {riders.filter((r) => r.active).map((r) => <option key={r._id} value={r._id}>{r.name}{r.onDuty ? '' : ' (off duty)'} · {r.activeJobs || 0} active</option>)}
                </select>
                <button style={btn(false)} disabled={loadingThis} onClick={() => setStatus(o, 'picked_up')}>Mark picked up</button>
              </div>}
              {o.status === 'picked_up' && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button style={btn(true)} disabled={loadingThis} onClick={() => setStatus(o, 'delivered')}>Mark delivered</button>
                <button style={btn(false, true)} disabled={loadingThis} onClick={() => setStatus(o, 'failed')}>Failed</button>
              </div>}
              {o.status === 'delivered' && o.kitchenStatus !== 'settled' && <button style={btn(true)} disabled={loadingThis} onClick={() => settle(o)}>Settle bill · {inr(o.money?.grandTotal)}</button>}
            </article>
          );
        })}
      </div>
      </>)}
    </div>
  );
}
