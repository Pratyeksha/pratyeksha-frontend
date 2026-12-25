// Operator screen "pending". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import './counterQueue.css';
import axios from 'axios';
import API_BASE_URL from '../../../shared/lib/apiBase.js';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutGrid, CheckCircle2, Link2, SquarePen, Users, X, CalendarClock, ReceiptText, ChefHat, Timer, UserCheck, ShoppingBag, Clock3, CircleDot, RefreshCw, Search, Hourglass, UtensilsCrossed, TableProperties, UserX, PackageCheck, Store, Banknote, Smartphone, CreditCard, ChevronLeft, ChevronRight } from 'lucide-react';
import { BASE_URL, BellRing, EditedTag, OpDonut, OpVisualGrid, formatDuration } from '../operatorShared.jsx';

export default function PendingTab({
  ORDER_STATUS_RING, activeTableTicket, avgWaitData, cancelReservation, changeTables,
  completeWaiterRequest, complianceItems, confirmJoinTables, draggingTable, equipmentData,
  fetchAnalytics, fetchCounterQueue, fetchInitialData, filteredOrders, floorEditMode, floorLayout,
  generateBill, getJoinedGroup, getTableOrderStatus, getTableOrders, hasServiceCall, isSettlingPickup,
  joinMode, localFloorLayout, markOrdersServed, orders, payables, pendingJoinSelection, pickupEntries,
  pickupFiringRef, pickupPaymentMethod, pickupPaymentModal, pickupSplit, queueSearch, queueTab,
  quickReserveDraft, quickReserveTable, releaseTableLock, reservationEntries, reservationViewDate,
  revenueColor, saveFloorLayout, setActiveTab, setActiveTableTicket, setAssignTableModal,
  setConfirmModal, setDraggingTable, setFloorEditMode, setIsSettlingPickup, setJoinMode,
  setLocalFloorLayout, setPendingJoinSelection, setPickupPaymentMethod, setPickupPaymentModal,
  setPickupSplit, setQueueSearch, setQueueTab, setQuickReserveDraft, setQuickReserveTable,
  setReservationEditModal, setReservationViewDate, showNotif, submitQuickReserve,
  tableOccupancyBreakdown, tableRevenueData, tablesBusy, tenantConfig, tenantId, toggleJoinSelection,
  turnTimeData, unjoinTable, waiterRequests, waitlistEntries
}) {
  return (
    <motion.div key="pending" initial={false} animate={{ opacity: 1 }}
  style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>


{/* ── DUE THIS WEEK: reminders from the registers, each one opens its tab ── */}
{(() => {
  const nowMs = Date.now(), day = 864e5;
  const billsDue = (payables?.bills || []).filter(b => b.status === 'unpaid' && new Date(b.dueDate).getTime() <= nowMs + 7 * day);
  const billsOverdue = billsDue.filter(b => new Date(b.dueDate).getTime() < nowMs);
  const licences = (complianceItems || []).filter(i => { const n = (new Date(i.expiresOn).getTime() - nowMs) / day; return n <= 30; });
  const services = (equipmentData.items || []).filter(e => { if (!e.lastServicedOn) return true; const due = new Date(e.lastServicedOn).getTime() + e.serviceEveryDays * day; return due <= nowMs + 14 * day; });
  const chips = [
    billsDue.length && { tab: 'payables', tone: billsOverdue.length > 0, text: `${billsDue.length} vendor ${billsDue.length === 1 ? 'bill' : 'bills'} due${billsOverdue.length ? ` · ${billsOverdue.length} overdue` : ''}` },
    licences.length && { tab: 'compliance', tone: licences.some(i => new Date(i.expiresOn).getTime() < nowMs), text: `${licences.length} ${licences.length === 1 ? 'licence' : 'licences'} to renew` },
    services.length && { tab: 'equipment', tone: services.some(e => !e.lastServicedOn), text: `${services.length} ${services.length === 1 ? 'service' : 'services'} due` },
  ].filter(Boolean);
  if (chips.length === 0) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', padding: '0 2px' }}>
      <span style={{ fontSize: '0.56rem', letterSpacing: '1.6px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' }}>Due this week</span>
      {chips.map(c => (
        <button key={c.tab} type="button" onClick={() => setActiveTab(c.tab)} style={{ padding: '6px 12px', borderRadius: '999px', cursor: 'pointer', fontSize: '0.6rem', fontWeight: '800', whiteSpace: 'nowrap',
          background: c.tone ? '#d3bfa2' : 'transparent', color: c.tone ? '#0c0c0c' : '#d3bfa2', border: `1px solid ${c.tone ? '#d3bfa2' : 'rgba(211,191,162,0.3)'}` }}>{c.text} →</button>
      ))}
    </div>
  );
})()}
      {/* ── LIVE STRIP: one figure per fact, two rows, nothing repeated ── */}
{(() => {
  const now = Date.now();
  const b = tableOccupancyBreakdown;
  const dine = waitlistEntries.length;
  const longest = dine ? Math.max(...waitlistEntries.map(e => Math.floor((now - new Date(e.createdAt)) / 60000))) : 0;
  const cooking = pickupEntries.filter(e => e.kitchenFired && e.status !== 'pickup-ready').length;
  const ready = pickupEntries.filter(e => e.status === 'pickup-ready').length;
  const toConfirm = reservationEntries.filter(r => r.status === 'pending').length;
  const covers = reservationEntries.filter(r => r.status === 'pending').reduce((n, r) => n + (Number(r.partySize) || 0), 0);
  const rows = [
    { title: 'Floor', tiles: [
      { label: 'Free tables', value: b.free, sub: `of ${b.total}`, hot: false },
      { label: 'Occupied', value: b.occupied, sub: 'guests seated', hot: false },
      { label: 'Bill pending', value: b.bill_pending, sub: 'awaiting payment', hot: b.bill_pending > 0 },
      { label: 'Held for booking', value: b.reserved, sub: 'confirmed tables', hot: false },
    ] },
    { title: 'Queue', tiles: [
      { label: 'Dine-in waiting', value: dine, sub: dine ? `longest ${formatDuration(longest)}` : 'nobody waiting', hot: dine > 0 },
      { label: 'Pickups cooking', value: cooking, sub: 'in the kitchen', hot: false },
      { label: 'Ready to collect', value: ready, sub: 'call the guest', hot: ready > 0 },
      { label: 'To confirm', value: toConfirm, sub: toConfirm ? `${covers} ${covers === 1 ? 'cover' : 'covers'} waiting` : 'all confirmed', hot: toConfirm > 0 },
    ] },
  ];
  const turn = turnTimeData?.today?.avg;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '0 0 4px', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 2px' }}>
        <span style={{ fontSize: '0.56rem', letterSpacing: '1.8px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' }}>Service now</span>
        {turn != null && <span style={{ fontSize: '0.6rem', color: '#8a8a8a', fontWeight: '700' }}>Average table turn today <span style={{ fontFamily: 'monospace', color: '#d3bfa2' }}>~{turn}m</span></span>}
      </div>
      <style>{`@media (max-width: 760px){.op-svc-row{grid-template-columns:repeat(2,minmax(0,1fr))!important}.op-svc-t{grid-column:1/-1;padding:2px 2px 0}}`}</style>
      {rows.map(row => (
        <div key={row.title} className="op-svc-row" style={{ display: 'grid', gridTemplateColumns: '84px repeat(4, minmax(0, 1fr))', gap: '8px', alignItems: 'stretch' }}>
          <div className="op-svc-t" style={{ display: 'flex', alignItems: 'center', fontSize: '0.56rem', letterSpacing: '1.4px', textTransform: 'uppercase', color: '#8a704d', fontWeight: '900' }}>{row.title}</div>
          {row.tiles.map(t => (
            <div key={t.label} style={{
              padding: '9px 12px', borderRadius: '12px',
              background: t.hot ? 'linear-gradient(160deg, rgba(211,191,162,0.14), rgba(211,191,162,0.03))' : 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',
              border: `1px solid ${t.hot ? 'rgba(211,191,162,0.32)' : 'rgba(211,191,162,0.1)'}`,
              boxShadow: '0 12px 26px rgba(0,0,0,0.3)',
            }}>
              <div style={{ fontSize: '0.56rem', letterSpacing: '1.3px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' }}>{t.label}</div>
              <div style={{ marginTop: '5px', display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: '900', color: t.hot ? '#d3bfa2' : '#ECDCB9', lineHeight: 1 }}>{t.value}</span>
                <span style={{ fontSize: '0.6rem', color: '#8a8a8a', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.sub}</span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
})()}


{/* ── SERVICE PULSE (Bklit rings / donut / bars) ── */}
{(() => {
  const live = (orders || []).filter(o => ['pending', 'ready', 'served'].includes(o.status));
  const by = (s) => live.filter(o => o.status === s).length;
  if (live.length === 0) return null;
  return (
    <OpVisualGrid mb={0} min={300}>
      <OpDonut title="Order pipeline" sub="Open orders right now" size={140} centerValue={live.length} centerLabel="OPEN ORDERS"
        rows={[{ label: 'In the kitchen', value: by('pending') }, { label: 'Ready to serve', value: by('ready') }, { label: 'Served, unsettled', value: by('served') }]} />
    </OpVisualGrid>
  );
})()}

{/* ══════════════════════════════════════════════════
    LIVE FLOOR MAP — revenue heat + status ring + service calls + joins
══════════════════════════════════════════════════ */}
<div style={{ background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius:'18px', border:'1px solid rgba(211,191,162,0.07)', padding:'18px 20px' }}>
  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px', flexWrap:'wrap', gap:'8px' }}>
    <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
      <div style={{ width:'28px', height:'28px', borderRadius:'8px', background:'rgba(211,191,162,0.06)', border:'1px solid rgba(211,191,162,0.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <LayoutGrid size={13} color="#d3bfa2" />
      </div>
      <span style={{ fontSize:'0.58rem', fontWeight:'900', color:'#c2c2c2', letterSpacing:'2.5px', textTransform:'uppercase' }}>Floor Map · Live</span>
    </div>
    <div style={{ display:'flex', gap:'8px', alignItems:'center', flexWrap:'wrap' }}>
      <div style={{ display:'flex', alignItems:'center', gap:'4px', border:'1px solid rgba(211,191,162,0.2)', borderRadius:'7px', padding:'2px' }}>
        <button type="button" disabled={tablesBusy || (tenantConfig?.tableCount || 0) <= 1} onClick={() => changeTables('remove')} title="Remove the last table" aria-label="Remove a table"
          style={{ width:'26px', height:'26px', borderRadius:'5px', border:'none', background:'transparent', color:'#d3bfa2', fontSize:'1rem', fontWeight:'900', cursor:'pointer', opacity:(tablesBusy || (tenantConfig?.tableCount || 0) <= 1) ? 0.4 : 1 }}>&minus;</button>
        <span style={{ fontSize:'0.58rem', fontWeight:'900', color:'#d3bfa2', letterSpacing:'1px', minWidth:'58px', textAlign:'center' }}>{tenantConfig?.tableCount || 0} TABLES</span>
        <button type="button" disabled={tablesBusy} onClick={() => changeTables('add')} title="Add a table" aria-label="Add a table"
          style={{ width:'26px', height:'26px', borderRadius:'5px', border:'none', background:'transparent', color:'#d3bfa2', fontSize:'1rem', fontWeight:'900', cursor:'pointer', opacity:tablesBusy ? 0.4 : 1 }}>+</button>
      </div>
      <button type="button" onClick={releaseTableLock} title="Free a table whose ordering guest can no longer order"
        style={{ padding:'7px 10px', borderRadius:'7px', border:'1px solid rgba(211,191,162,0.2)', background:'transparent', color:'#d3bfa2', fontSize:'0.59rem', fontWeight:'900', cursor:'pointer', letterSpacing:'0.5px' }}>UNLOCK TABLE</button>
      {joinMode && (
        <button type="button" onClick={confirmJoinTables}
          style={{ display:'flex', alignItems:'center', gap:'5px', padding:'7px 12px', borderRadius:'7px', border:'1px solid rgba(236,220,185,0.35)', background:'rgba(236,220,185,0.1)', color:'#ecdcb9', fontSize:'0.58rem', fontWeight:'900', cursor:'pointer' }}>
          <CheckCircle2 size={11}/> JOIN ({pendingJoinSelection.length})
        </button>
      )}
      <button type="button"
        onClick={() => { setJoinMode(p => !p); setPendingJoinSelection([]); }}
        style={{ display:'flex', alignItems:'center', gap:'5px', padding:'7px 12px', borderRadius:'7px', border:`1px solid ${joinMode ? 'rgba(211,191,162,0.35)' : 'rgba(211,191,162,0.2)'}`, background: joinMode ? 'rgba(211,191,162,0.08)' : 'transparent', color: joinMode ? '#d3bfa2' : '#888', fontSize:'0.58rem', fontWeight:'900', cursor:'pointer' }}>
        <Link2 size={11}/> {joinMode ? 'CANCEL' : 'JOIN TABLES'}
      </button>
      <button type="button"
        onClick={() => {
          if (floorEditMode) { saveFloorLayout(localFloorLayout || floorLayout); }
          else { setLocalFloorLayout(floorLayout); }
          setFloorEditMode(p => !p);
        }}
        style={{ display:'flex', alignItems:'center', gap:'5px', padding:'7px 12px', borderRadius:'7px', border:`1px solid ${floorEditMode ? 'rgba(236,220,185,0.35)' : 'rgba(211,191,162,0.2)'}`, background: floorEditMode ? 'rgba(236,220,185,0.1)' : 'transparent', color: floorEditMode ? '#ecdcb9' : '#888', fontSize:'0.58rem', fontWeight:'900', cursor:'pointer' }}>
        {floorEditMode ? <><CheckCircle2 size={11}/> SAVE LAYOUT</> : <><SquarePen size={11}/> ARRANGE</>}
      </button>
    </div>
  </div>

  {floorEditMode && (
    <div style={{ fontSize:'0.62rem', color:'#b4b4b4', marginBottom:'10px', fontWeight:'700' }}>
      Drag tables to match your real floor plan, then tap Save Layout.
    </div>
  )}
  {joinMode && (
    <div style={{ fontSize:'0.62rem', color:'#b4b4b4', marginBottom:'10px', fontWeight:'700' }}>
      Tap tables to select a party sitting across them, then tap Join.
    </div>
  )}

  <div
    onMouseMove={(e) => {
      if (!draggingTable) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.max(2, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(2, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
      setLocalFloorLayout(prev => (prev || floorLayout).map(t => t.tableNumber === draggingTable ? { ...t, x, y } : t));
    }}
    onMouseUp={() => setDraggingTable(null)}
    onMouseLeave={() => setDraggingTable(null)}
    style={{ position:'relative', width:'100%', height: 'clamp(230px, 28vw, 300px)', background:'repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 32px), repeating-linear-gradient(90deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 32px)', border:'1px solid rgba(211,191,162,0.12)', borderRadius:'12px', overflow:'hidden' }}>

    {/* Connector lines between joined tables */}
    <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none' }}>
      {floorLayout.filter(t => t.groupId).map(t => {
        const partners = floorLayout.filter(o => o.groupId === t.groupId && o.tableNumber > t.tableNumber);
        return partners.map(p => (
          <line key={`${t.tableNumber}-${p.tableNumber}`}
            x1={`${t.x}%`} y1={`${t.y}%`} x2={`${p.x}%`} y2={`${p.y}%`}
            stroke="rgba(211,191,162,0.4)" strokeWidth="2" strokeDasharray="4,3" />
        ));
      })}
    </svg>

    {floorLayout.map(t => {
      const colors = revenueColor(t.tableNumber);
      const rev = (tableRevenueData.revenueByTable || {})[t.tableNumber] || 0;
      const orderStatus = getTableOrderStatus(t.tableNumber);
      const serviceCall = hasServiceCall(t.tableNumber);
      const isJoined = !!t.groupId;
      const isSelectedForJoin = pendingJoinSelection.includes(t.tableNumber);
      const isReserved = (reservationEntries || []).some(r => r.status === 'confirmed' && r.assignedTable?.toString() === t.tableNumber);
      const tileStatus = orderStatus ? String(orderStatus).replace(/_/g, ' ') : isReserved ? 'Reserved' : 'Free';

      return (
        <div key={t.tableNumber}
          onMouseDown={() => floorEditMode && setDraggingTable(t.tableNumber)}
          onClick={() => {
            if (floorEditMode) return;
            if (joinMode) { toggleJoinSelection(t.tableNumber); return; }
            setActiveTableTicket(t.tableNumber);
          }}
          title={`Table ${t.tableNumber}${t.seats ? ` · ${t.seats} seats` : ''} — ₹${rev.toLocaleString()} today`}
          style={{
            position:'absolute', left:`clamp(44px, ${t.x}%, calc(100% - 44px))`, top:`clamp(44px, ${t.y}%, calc(100% - 44px))`, transform:'translate(-50%,-50%)',
            width: 'clamp(66px, 8vw, 80px)', height: 'clamp(66px, 8vw, 80px)', borderRadius:'16px', padding:'6px',
            background: colors.bg,
            border: `2.5px solid ${isSelectedForJoin ? '#d3bfa2' : orderStatus ? ORDER_STATUS_RING[orderStatus] : isReserved ? '#8a704d' : colors.border}`,
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
            cursor: floorEditMode ? 'grab' : 'pointer', userSelect:'none',
            transition: draggingTable === t.tableNumber ? 'none' : 'background 0.3s, border-color 0.3s, transform 0.15s',
            boxShadow: isSelectedForJoin ? '0 0 0 4px rgba(211,191,162,0.25), 0 8px 20px rgba(0,0,0,0.4)' : floorEditMode ? '0 0 0 1px rgba(211,191,162,0.15)' : '0 6px 16px rgba(0,0,0,0.35)'
          }}>
          {/* Service call pulse */}
          {serviceCall && (
            <span style={{ position:'absolute', top:-6, right:-6, width:14, height:14, borderRadius:'50%', background:'#c9aa88', boxShadow:'0 0 0 3px rgba(211,191,162,0.1)' }}>
              <span style={{ position:'absolute', inset:0, borderRadius:'50%', background:'#c9aa88', animation:'pulseDot 1.4s ease-out infinite' }} />
            </span>
          )}
          {/* Joined-table link icon */}
          {isJoined && !floorEditMode && (
            <Link2 size={11} color="#d3bfa2" style={{ position:'absolute', top:-6, left:-6, background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius:'50%', padding:2 }} />
          )}
          <span style={{ fontFamily:'ui-monospace, Consolas, monospace', fontSize:'1.12rem', fontWeight:'900', color: colors.text, lineHeight:1 }}>{t.tableNumber}</span>
          <span style={{ marginTop:'5px', fontSize:'0.44rem', fontWeight:'900', letterSpacing:'0.9px', textTransform:'uppercase', color: tileStatus === 'Reserved' ? '#8a704d' : colors.text, opacity:0.9, whiteSpace:'nowrap' }}>{tileStatus}</span>
          <span style={{ marginTop:'3px', display:'flex', alignItems:'center', gap:'5px', fontSize:'0.58rem', fontWeight:'800', color: colors.text, opacity:0.75 }}>
            {t.seats > 0 && <span style={{ display:'flex', alignItems:'center', gap:'2px' }}><Users size={8}/>{t.seats}</span>}
            {rev > 0 && <span style={{ fontFamily:'ui-monospace, Consolas, monospace' }}>₹{rev >= 1000 ? `${(rev/1000).toFixed(1)}k` : rev}</span>}
          </span>

          {/* Seats stepper — edit mode only */}
          {floorEditMode && (
            <div onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()} style={{ position:'absolute', bottom:-24, display:'flex', alignItems:'center', gap:'5px' }}>
              <button type="button" onClick={() => setLocalFloorLayout(prev => (prev || floorLayout).map(o => o.tableNumber === t.tableNumber ? { ...o, seats: Math.max(1, (o.seats||2)-1) } : o))}
                style={{ width:18, height:18, fontSize:'0.68rem', lineHeight:1, background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', color:'#888', border:'1px solid rgba(211,191,162,0.16)', borderRadius:4, cursor:'pointer' }}>-</button>
              <span style={{ fontSize:'0.62rem', color:'#888', fontWeight:800 }}>{t.seats || 2}</span>
              <button type="button" onClick={() => setLocalFloorLayout(prev => (prev || floorLayout).map(o => o.tableNumber === t.tableNumber ? { ...o, seats: (o.seats||2)+1 } : o))}
                style={{ width:18, height:18, fontSize:'0.68rem', lineHeight:1, background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', color:'#888', border:'1px solid rgba(211,191,162,0.16)', borderRadius:4, cursor:'pointer' }}>+</button>
            </div>
          )}
        </div>
      );
    })}
  </div>

  <div style={{ display:'flex', alignItems:'center', gap:'14px', marginTop:'14px', flexWrap:'wrap' }}>
    <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
      <span style={{ fontSize:'0.5rem', color:'#969696', fontWeight:'700' }}>SPEND</span>
      <div style={{ width:'50px', height:'6px', borderRadius:'3px', background:'linear-gradient(90deg, rgba(211,191,162,0.06), rgba(211,191,162,0.85))' }} />
    </div>
    {[['#8a8a8a','Free'],['#8a704d','Reserved']].map(([c, label]) => (
      <div key={label} style={{ display:'flex', alignItems:'center', gap:'4px' }}>
        <div style={{ width:'8px', height:'8px', borderRadius:'3px', border:`2px solid ${c}` }} />
        <span style={{ fontSize:'0.55rem', color:'#b4b4b4', fontWeight:'700' }}>{label}</span>
      </div>
    ))}
    {Object.entries(ORDER_STATUS_RING).map(([status, color]) => (
      <div key={status} style={{ display:'flex', alignItems:'center', gap:'4px' }}>
        <div style={{ width:'8px', height:'8px', borderRadius:'3px', border:`2px solid ${color}` }} />
        <span style={{ fontSize:'0.55rem', color:'#b4b4b4', fontWeight:'700', textTransform:'capitalize' }}>{status}</span>
      </div>
    ))}
    <div style={{ display:'flex', alignItems:'center', gap:'4px' }}>
      <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:'#c9aa88' }} />
      <span style={{ fontSize:'0.55rem', color:'#b4b4b4', fontWeight:'700' }}>Service call</span>
    </div>
  </div>
</div>

{/* TABLE TICKET POPOVER — click any table to see its remaining order + quick actions */}
<AnimatePresence>
  {activeTableTicket && (() => {
    const t = floorLayout.find(f => f.tableNumber === activeTableTicket);
    const group = t ? getJoinedGroup(activeTableTicket, floorLayout) : [activeTableTicket];
    const groupOrders = group.flatMap(tn => getTableOrders(tn));
    const activeReservation = (reservationEntries || []).find(r => r.status === 'confirmed' && r.assignedTable?.toString() === activeTableTicket);
    const isReserved = !!activeReservation;
    return (
      <>
        <motion.div initial={false} animate={{ opacity: 0.65 }}
          onClick={() => setActiveTableTicket(null)}
          style={{ position:'fixed', inset:0, background:'#070707', zIndex:9300 }} />
        <div onClick={() => setActiveTableTicket(null)}
          style={{ position:'fixed', inset:0, zIndex:9301, display:'flex', alignItems:'center', justifyContent:'center', padding:20, overflowY:'auto' }}>
          <motion.div onClick={e => e.stopPropagation()}
            initial={false} animate={{ scale:1, opacity:1, y:0 }}
            transition={{ type:'spring', stiffness:320, damping:28 }}
            style={{ width:400, maxWidth:'92vw', maxHeight:'calc(85vh - 40px)', overflowY:'auto', background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border:'1px solid rgba(211,191,162,0.15)', borderRadius:16, margin:'auto', boxShadow:'0 30px 80px rgba(0,0,0,0.6)' }}>
            <div style={{ padding:'16px 18px', borderBottom:'1px solid rgba(211,191,162,0.08)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontSize:'0.85rem', fontWeight:900, color:'#fff' }}>
                  Table {group.join(' + ')} {t?.seats ? <span style={{ color:'#b4b4b4', fontWeight:700, fontSize:'0.65rem' }}>· {t.seats} seats</span> : ''}
                </div>
                <div style={{ fontSize:'0.55rem', color:'#b4b4b4', fontWeight:700, marginTop:2 }}>
                  {groupOrders.length === 0 ? 'No active order' : `${groupOrders.reduce((a,o)=>a+(o.items?.length||0),0)} item(s) on the ticket`}
                </div>
              </div>
              <button type="button" onClick={() => setActiveTableTicket(null)} style={{ background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border:'1px solid rgba(211,191,162,0.1)', color:'#888', padding:6, borderRadius:8, cursor:'pointer', display:'flex' }}>
                <X size={13}/>
              </button>
            </div>

            <div style={{ padding:'14px 18px' }}>
              {groupOrders.length === 0 ? (
                <div style={{ textAlign:'center', padding:'30px 10px', color:'#969696', fontSize:'0.7rem', fontWeight:700 }}>
                  Table is free right now.
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:16 }}>
                  {groupOrders.map(o => (o.items || []).map((it, i) => (
                    <div key={`${o._id}-${i}`} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 10px', background:'#070707', borderRadius:8, border:'1px solid rgba(211,191,162,0.12)' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ width:6, height:6, borderRadius:'50%', background: ORDER_STATUS_RING[o.status] || '#555' }} />
                        <span style={{ fontSize:'0.7rem', fontWeight:800, color:'#ddd' }}>{it.name}</span>
                        {['pending','ready','served'].includes(o.status) && <span style={{ fontSize:'0.45rem', fontWeight:900, padding:'1px 6px', borderRadius:4, letterSpacing:'0.5px', background: o.status==='served' ? 'rgba(184,164,127,0.18)' : o.status==='ready' ? '#ecdcb9' : 'rgba(184,162,131,0.15)', color: o.status==='ready' ? '#111' : '#b8a47f' }}>{o.status==='ready' ? 'READY TO SERVE' : o.status==='served' ? 'SERVED' : 'COOKING'}</span>}
                        {it.portion && it.portion !== 'Single' && <span style={{ fontSize:'0.55rem', color:'#b4b4b4' }}>({it.portion})</span>}
                        {o.isModified && !it.isExtraItem && <span style={{ fontSize:'0.45rem', fontWeight:900, padding:'1px 5px', borderRadius:4, background:'#c9aa88', color:'#fff', letterSpacing:'0.4px' }}>{it.modChange === 'new' ? 'REPLACED · NEW' : it.modChange === 'qty' ? 'REPLACED · QTY' : 'REPLACED'}</span>}
                      </div>
                      <span style={{ fontSize:'0.65rem', fontWeight:900, color:'#888' }}>×{it.quantity}</span>
                    </div>
                  )))}
                </div>
              )}

              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {groupOrders.some(o => o.status === 'ready') && (
                  <button type="button" onClick={() => markOrdersServed(groupOrders.filter(o => o.status === 'ready'))}
                    style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:7, padding:'12px 0', borderRadius:10, border:'none', background:'linear-gradient(135deg,#e6d6b8,#c9aa88)', color:'#111', fontWeight:900, fontSize:'0.68rem', letterSpacing:'1px', cursor:'pointer' }}>
                    <CheckCircle2 size={14}/> MARK SERVED
                  </button>
                )}
                {t?.groupId && (
                  <button type="button" onClick={() => { unjoinTable(activeTableTicket); setActiveTableTicket(null); }}
                    style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'10px 0', borderRadius:9, border:'1px solid rgba(211,191,162,0.15)', background:'transparent', color:'#888', fontSize:'0.62rem', fontWeight:900, cursor:'pointer' }}>
                    <Link2 size={12}/> UNJOIN TABLE
                  </button>
                )}
                {isReserved && activeReservation && (
                  <div style={{ padding:'10px 12px', borderRadius:9, border:'1px solid rgba(138,112,77,0.25)', background:'rgba(138,112,77,0.06)', display:'flex', flexDirection:'column', gap:8 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.6rem', fontWeight:900, color:'#8a704d' }}>
                      <CalendarClock size={11}/> RESERVED · {activeReservation.customerName || 'Walk-in'}
                      {activeReservation.partySize ? ` · ${activeReservation.partySize} guests` : ''}
                    </div>
                    <button type="button" onClick={() => { const rid = activeReservation._id; setActiveTableTicket(null); setConfirmModal({ show: true, title: 'Cancel this reservation?', subtitle: 'The guest is marked cancelled and the table is released.', onConfirm: () => cancelReservation(rid) }); }}
                      style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'8px 0', borderRadius:8, border:'1px solid rgba(201,170,136,0.3)', background:'rgba(201,170,136,0.08)', color:'#c9aa88', fontSize:'0.58rem', fontWeight:900, cursor:'pointer' }}>
                      <X size={11}/> CANCEL RESERVATION
                    </button>
                  </div>
                )}
                {!isReserved && groupOrders.length === 0 && (
                  <button type="button" onClick={() => { setQuickReserveTable(activeTableTicket); setActiveTableTicket(null); }}
                    style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'10px 0', borderRadius:9, border:'1px solid rgba(138,112,77,0.35)', background:'rgba(138,112,77,0.1)', color:'#8a704d', fontSize:'0.62rem', fontWeight:900, cursor:'pointer' }}>
                    <CalendarClock size={12}/> RESERVE THIS TABLE
                  </button>
                )}
                {groupOrders.length > 0 && (
                  <button type="button" onClick={() => { generateBill(activeTableTicket); setActiveTableTicket(null); }}
                    style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'10px 0', borderRadius:9, border:'1px solid rgba(236,220,185,0.35)', background:'rgba(236,220,185,0.1)', color:'#ecdcb9', fontSize:'0.62rem', fontWeight:900, cursor:'pointer' }}>
                    <ReceiptText size={12}/> OPEN BILLING
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </>
    );
  })()}
</AnimatePresence>

{/* QUICK RESERVE MODAL */}
<AnimatePresence>
  {quickReserveTable && (
    <>
      <motion.div initial={false} animate={{ opacity: 0.65 }}
        onClick={() => setQuickReserveTable(null)}
        style={{ position:'fixed', inset:0, background:'#070707', zIndex:9400 }} />
      <div onClick={() => setQuickReserveTable(null)}
        style={{ position:'fixed', inset:0, zIndex:9401, display:'flex', alignItems:'center', justifyContent:'center', padding:20, overflowY:'auto' }}>
        <motion.div onClick={e => e.stopPropagation()}
          initial={false} animate={{ scale:1, opacity:1, y:0 }}
          transition={{ type:'spring', stiffness:320, damping:28 }}
          style={{ width:360, maxWidth:'92vw', maxHeight:'calc(85vh - 40px)', overflowY:'auto', background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border:'1px solid rgba(138,112,77,0.3)', borderRadius:16, margin:'auto', padding:20, boxShadow:'0 30px 80px rgba(0,0,0,0.6)' }}>
          <div style={{ fontSize:'0.8rem', fontWeight:900, color:'#fff', marginBottom:4 }}>Reserve Table {quickReserveTable}</div>
          <div style={{ fontSize:'0.58rem', color:'#b4b4b4', fontWeight:700, marginBottom:16 }}>Quick walk-in-style reservation</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            <input placeholder="Customer name" value={quickReserveDraft.customerName}
              onChange={e => setQuickReserveDraft(p => ({ ...p, customerName: e.target.value }))}
              style={{ padding:'10px 12px', background:'#070707', border:'1px solid rgba(211,191,162,0.16)', color:'#fff', borderRadius:8, fontSize:'0.75rem', outline:'none' }} />
            <input placeholder="Phone (optional)" value={quickReserveDraft.customerPhone}
              onChange={e => setQuickReserveDraft(p => ({ ...p, customerPhone: e.target.value }))}
              style={{ padding:'10px 12px', background:'#070707', border:'1px solid rgba(211,191,162,0.16)', color:'#fff', borderRadius:8, fontSize:'0.75rem', outline:'none' }} />
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:'0.65rem', color:'#888', fontWeight:800 }}>Party size</span>
              <button type="button" onClick={() => setQuickReserveDraft(p => ({ ...p, partySize: Math.max(1, p.partySize-1) }))}
                style={{ width:26, height:26, background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', color:'#888', border:'none', borderRadius:6, cursor:'pointer' }}>-</button>
              <span style={{ fontSize:'0.75rem', color:'#fff', fontWeight:900 }}>{quickReserveDraft.partySize}</span>
              <button type="button" onClick={() => setQuickReserveDraft(p => ({ ...p, partySize: p.partySize+1 }))}
                style={{ width:26, height:26, background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', color:'#888', border:'none', borderRadius:6, cursor:'pointer' }}>+</button>
            </div>
            <button type="button" onClick={submitQuickReserve}
              style={{ marginTop:6, padding:'12px 0', borderRadius:9, border:'none', background:'#8a704d', color:'#0c0c0c', fontSize:'0.68rem', fontWeight:900, cursor:'pointer' }}>
              CONFIRM RESERVATION
            </button>
          </div>
        </motion.div>
      </div>
    </>
  )}
</AnimatePresence>

  {/* ══════════════════════════════════════════════════
      ROW 1 — KITCHEN TICKETS + SERVICE CALLS
  ══════════════════════════════════════════════════ */}
  <div style={{
    display: 'grid', gridTemplateColumns: '1.4fr 1px 1fr',
    background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius: '18px',
    border: '1px solid rgba(211,191,162,0.07)', overflow: 'hidden'
  }} className="p-kds-row">

    {/* ── KITCHEN TICKETS ── */}
    <div style={{ display: 'flex', flexDirection: 'column', padding: '18px 20px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexShrink: 0 }}>
        <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(211,191,162,0.06)', border: '1px solid rgba(211,191,162,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChefHat size={13} color="#d3bfa2" />
        </div>
        <span style={{ fontSize: '0.58rem', fontWeight: '900', color: '#c2c2c2', letterSpacing: '2.5px', textTransform: 'uppercase', flex: 1 }}>Kitchen Tickets</span>
        <div style={{
          fontSize: '0.6rem', fontWeight: '900', minWidth: '24px', height: '24px',
          borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: filteredOrders.length > 0 ? 'rgba(211,191,162,0.1)' : '#0d0d0d',
          color: filteredOrders.length > 0 ? '#d3bfa2' : '#8a8a8a',
          border: filteredOrders.length > 0 ? '1px solid rgba(211,191,162,0.2)' : '1px solid rgba(211,191,162,0.12)',
          fontFamily: 'monospace'
        }}>
          {filteredOrders.length}
        </div>
      </div>

      {/* Ticket list */}
      <div style={{ overflowY: 'auto', maxHeight: '340px', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '2px' }} className="custom-scroll kds-scroll">
        {filteredOrders.length > 0 ? filteredOrders.map(order => {
          const mins = Math.floor((new Date() - new Date(order.createdAt)) / 60000);
          const tier = mins >= 20 ? 'over' : mins >= 10 ? 'warn' : 'ok';
          const accentColor = tier === 'over' ? 'rgba(211,191,162,0.7)' : tier === 'warn' ? 'rgba(138,112,77,0.5)' : 'rgba(211,191,162,0.12)';

          // Source label
          const SRC = {
            swiggy: { label: 'SWIGGY', color: '#fc8019', bg: 'rgba(252,128,25,0.1)', border: 'rgba(252,128,25,0.25)' },
            zomato: { label: 'ZOMATO', color: '#cb202d', bg: 'rgba(203,32,45,0.1)', border: 'rgba(203,32,45,0.25)' },
            waitlist: { label: 'WAITLIST', color: '#8a704d', bg: 'rgba(138,112,77,0.08)', border: 'rgba(138,112,77,0.2)' },
            reservation: { label: 'RESV', color: '#8a704d', bg: 'rgba(138,112,77,0.08)', border: 'rgba(138,112,77,0.2)' },
            'counter-pickup': { label: 'PICKUP', color: '#bda88a', bg: 'rgba(189,168,138,0.08)', border: 'rgba(189,168,138,0.2)' },
            takeaway: { label: 'PARCEL', color: '#bda88a', bg: 'rgba(189,168,138,0.08)', border: 'rgba(189,168,138,0.2)' },
          };
          const srcMeta = SRC[order.source];

          const isParcel = order.source === 'counter-pickup' || order.source === 'takeaway' || order.tableNumber?.toLowerCase() === 'takeaway';
          const tableLabel = isParcel ? 'PRCEL' : (order.source === 'swiggy' || order.source === 'zomato') ? order.source.slice(0,3).toUpperCase() : `T${order.tableNumber}`;

          const items = (order.items || []).filter(i => !i.isExtraItem && i.extraItemId == null);

          return (
            <div key={order._id} style={{
              display: 'flex', alignItems: 'stretch', gap: '0',
              background: tier === 'over' ? 'rgba(211,191,162,0.025)' : '#0d0d0d',
              borderRadius: '11px',
              border: `1px solid ${tier === 'over' ? 'rgba(211,191,162,0.14)' : 'rgba(211,191,162,0.12)'}`,
              overflow: 'hidden', flexShrink: 0,
              transition: 'border-color 0.2s'
            }}>
              {/* Left accent bar */}
              <div style={{ width: '3px', background: accentColor, flexShrink: 0 }} />

              {/* Table badge */}
              <div style={{
                width: '44px', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRight: '1px solid rgba(211,191,162,0.12)',
                fontFamily: 'monospace', fontWeight: '900',
                fontSize: tableLabel.length > 3 ? '0.52rem' : '0.78rem',
                color: tier === 'over' ? '#d3bfa2' : '#c2c2c2',
                padding: '10px 4px'
              }}>
                {tableLabel}
              </div>

              {/* Info */}
              <div style={{ flex: 1, padding: '10px 12px', minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {srcMeta && (
                    <span style={{ fontSize: '0.44rem', fontWeight: '900', padding: '1px 5px', borderRadius: '4px', letterSpacing: '0.5px', background: srcMeta.bg, color: srcMeta.color, border: `1px solid ${srcMeta.border}`, textTransform: 'uppercase' }}>
                      {srcMeta.label}
                    </span>
                  )}
                  <span style={{ fontSize: '0.58rem', color: '#969696', fontFamily: 'monospace' }}>{items.length} item{items.length !== 1 ? 's' : ''}</span>
                </div>
                <div style={{ fontSize: '0.64rem', color: '#777', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.4 }}>
                  {items.map(it => `${it.quantity}× ${it.name}`).join(' · ')}
                </div>
                {items.some(it => it.suggestion?.trim()) && (
                  <div style={{ fontSize: '0.54rem', color: '#5a4a30', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {items.find(it => it.suggestion?.trim())?.suggestion}
                  </div>
                )}
              </div>

              {/* Timer */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px 12px', gap: '3px', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Timer size={11} color={tier === 'over' ? '#d3bfa2' : tier === 'warn' ? '#8a704d' : '#969696'} />
                  <span style={{ fontSize: '0.72rem', fontWeight: '900', color: tier === 'over' ? '#d3bfa2' : tier === 'warn' ? '#8a704d' : '#969696', fontFamily: 'monospace' }}>{mins}m</span>
                </div>
                {tier !== 'ok' && (
                  <span style={{ fontSize: '0.42rem', fontWeight: '900', letterSpacing: '0.8px', color: tier === 'over' ? 'rgba(211,191,162,0.5)' : 'rgba(138,112,77,0.5)', textTransform: 'uppercase' }}>
                    {tier === 'over' ? 'OVERDUE' : 'DELAYED'}
                  </span>
                )}
              </div>
            </div>
          );
        }) : (
          <div style={{ textAlign: 'center', padding: '44px 20px', background: '#070707', borderRadius: '12px', border: '1px dashed rgba(211,191,162,0.06)' }}>
            <ChefHat size={22} color="#0c0c0c" style={{ marginBottom: '10px' }} />
            <div style={{ fontSize: '0.62rem', color: '#8a8a8a', fontWeight: '700', letterSpacing: '0.5px' }}>Kitchen is clear</div>
          </div>
        )}
      </div>
    </div>

    {/* ── DIVIDER ── */}
    <div style={{ background: 'linear-gradient(180deg,transparent,rgba(211,191,162,0.07) 20%,rgba(211,191,162,0.07) 80%,transparent)', width: '1px' }} className="p-service-divider" />

    {/* ── SERVICE CALLS ── */}
    <div style={{ display: 'flex', flexDirection: 'column', padding: '18px 20px' }} className="p-service-col">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexShrink: 0 }}>
        <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: waiterRequests.length > 0 ? 'rgba(211,191,162,0.06)' : 'rgba(255,255,255,0.02)', border: waiterRequests.length > 0 ? '1px solid rgba(211,191,162,0.15)' : '1px solid rgba(211,191,162,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <BellRing size={13} color={waiterRequests.length > 0 ? '#d3bfa2' : '#8a8a8a'} />
        </div>
        <span style={{ fontSize: '0.58rem', fontWeight: '900', color: waiterRequests.length > 0 ? '#c2c2c2' : '#8a8a8a', letterSpacing: '2.5px', textTransform: 'uppercase', flex: 1 }}>Service Calls</span>
        {waiterRequests.length > 0 && (
          <div style={{ fontSize: '0.6rem', fontWeight: '900', minWidth: '24px', height: '24px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(211,191,162,0.1)', color: '#d3bfa2', border: '1px solid rgba(211,191,162,0.2)', fontFamily: 'monospace' }}>
            {waiterRequests.length}
          </div>
        )}
      </div>

      <div style={{ overflowY: 'auto', maxHeight: '340px', display: 'flex', flexDirection: 'column', gap: '6px', paddingRight: '2px' }} className="custom-scroll">
        {waiterRequests.length > 0 ? [...waiterRequests].reverse().map(req => (
          <motion.div initial={{ x: 10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} key={req._id}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', padding: '11px 13px', borderRadius: '11px', border: '1px solid rgba(211,191,162,0.08)', borderLeft: '3px solid rgba(211,191,162,0.25)', flexShrink: 0 }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(211,191,162,0.04)', border: '1px solid rgba(211,191,162,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <BellRing size={11} color="#8a704d" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: '900', color: '#d3bfa2', fontSize: '0.7rem', marginBottom: '2px', fontFamily: 'monospace' }}>T-{req.tableNumber}</div>
              <div style={{ fontSize: '0.6rem', color: '#b4b4b4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.serviceRequest}</div>
            </div>
            <button type="button" onClick={() => completeWaiterRequest(req._id)} style={{ padding: '5px 10px', background: 'transparent', border: '1px solid rgba(211,191,162,0.15)', color: '#8a704d', borderRadius: '7px', fontSize: '0.52rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.5px', flexShrink: 0, transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(211,191,162,0.08)'; e.currentTarget.style.color = '#d3bfa2'; e.currentTarget.style.borderColor = 'rgba(211,191,162,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8a704d'; e.currentTarget.style.borderColor = 'rgba(211,191,162,0.15)'; }}>
              DONE
            </button>
          </motion.div>
        )) : (
          <div style={{ textAlign: 'center', padding: '44px 20px', background: '#070707', borderRadius: '12px', border: '1px dashed rgba(211,191,162,0.06)' }}>
            <BellRing size={20} color="#0c0c0c" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '0.6rem', color: '#8a8a8a', fontWeight: '700', letterSpacing: '0.5px' }}>No pending calls</div>
          </div>
        )}
      </div>
    </div>
  </div>


  {/* ══════════════════════════════════════════════════
      ROW 2 — COUNTER QUEUE PANEL
  ══════════════════════════════════════════════════ */}
  <div className="cq" style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius: '18px', border: '1px solid rgba(211,191,162,0.07)', overflow: 'hidden' }}>

    {/* Panel header */}
    <div className="cq-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid rgba(211,191,162,0.05)', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'rgba(211,191,162,0.05)', border: '1px solid rgba(211,191,162,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Users size={14} color="#d3bfa2" />
        </div>
        <div>
          <div style={{ fontSize: '0.65rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '1px' }}>COUNTER QUEUE</div>
          <div style={{ fontSize: '0.52rem', color: '#969696', fontWeight: '700', marginTop: '2px', letterSpacing: '0.5px' }}>Waitlist · Pickup · Reservations</div>
        </div>
        {/* Queue count chips */}
        <div style={{ display: 'flex', gap: '5px', marginLeft: '4px' }}>
          {[
            { icon: <UserCheck size={9} />, count: waitlistEntries.length, label: 'waiting' },
            { icon: <ShoppingBag size={9} />, count: pickupEntries.length, label: 'pickup' },
            { icon: <CalendarClock size={9} />, count: reservationEntries.filter(r => r.status === 'pending').length, label: 'pending' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '3px 9px', background: s.count > 0 ? 'rgba(211,191,162,0.05)' : '#0d0d0d', border: s.count > 0 ? '1px solid rgba(211,191,162,0.12)' : '1px solid rgba(211,191,162,0.12)', borderRadius: '20px' }}>
              <span style={{ color: s.count > 0 ? '#8a704d' : '#8a8a8a' }}>{s.icon}</span>
              <span style={{ fontSize: '0.52rem', fontWeight: '900', color: s.count > 0 ? '#8a704d' : '#8a8a8a', fontFamily: 'monospace' }}>{s.count} {s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {avgWaitData && (
          <div style={{ display: 'flex', gap: '16px' }}>
            {[
              { label: 'AVG WAIT', val: `${avgWaitData.avgWait || 0}m`, icon: <Clock3 size={9} color="#969696" /> },
              { label: 'TABLES', val: `${avgWaitData.tablesOccupied}/${avgWaitData.totalTables}`, icon: <CircleDot size={9} color="#969696" /> },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'right' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'flex-end', marginBottom: '2px' }}>
                  {s.icon}
                  <span style={{ fontSize: '0.44rem', color: '#969696', fontWeight: '900', letterSpacing: '1px', textTransform: 'uppercase' }}>{s.label}</span>
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: '900', color: '#b4b4b4', fontFamily: 'monospace' }}>{s.val}</div>
              </div>
            ))}
          </div>
        )}
        <button type="button" onClick={fetchCounterQueue} style={{ width: '28px', height: '28px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#969696', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#d3bfa2'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#969696'; }}>
          <RefreshCw size={12} />
        </button>
      </div>
    </div>

    {/* Tab bar + Search */}
    <div className="cq-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderBottom: '1px solid rgba(211,191,162,0.04)' }}>
      <div style={{ display: 'flex' }}>
        {[
          { id: 'waitlist',     label: 'Dine-in',      icon: <UserCheck size={11} />,    count: waitlistEntries.length },
          { id: 'pickup',       label: 'Pickup',        icon: <ShoppingBag size={11} />,  count: pickupEntries.length },
          { id: 'reservations', label: 'Reservations',  icon: <CalendarClock size={11} />, count: reservationEntries.filter(r => r.status === 'pending').length },
        ].map(tab => (
          <button type="button" key={tab.id} className={`cq-tab${queueTab === tab.id ? ' on' : ''}`} onClick={() => { setQueueTab(tab.id); setQueueSearch(''); }} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '14px 16px', background: 'transparent', border: 'none',
            cursor: 'pointer', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.4px',
            color: queueTab === tab.id ? '#d3bfa2' : '#969696',
            borderBottom: `2px solid ${queueTab === tab.id ? '#b8a283' : 'transparent'}`,
            transition: 'all 0.15s', marginBottom: '-1px'
          }}>
            <span style={{ color: queueTab === tab.id ? '#8a704d' : '#0c0c0c' }}>{tab.icon}</span>
            {tab.label}
            <span style={{ fontSize: '0.56rem', padding: '1px 5px', borderRadius: '8px', fontWeight: '900', fontFamily: 'monospace', background: tab.count > 0 ? (queueTab === tab.id ? 'rgba(211,191,162,0.1)' : 'rgba(211,191,162,0.03)') : '#0f0f0f', color: tab.count > 0 ? (queueTab === tab.id ? '#d3bfa2' : '#969696') : '#0c0c0c', border: tab.count > 0 ? '1px solid rgba(211,191,162,0.08)' : '1px solid rgba(211,191,162,0.12)' }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', background: '#070707', border: '1px solid rgba(211,191,162,0.12)', borderRadius: '8px', padding: '6px 11px', margin: '7px 0' }}>
        <Search size={10} color="#969696" />
        <input type="text" placeholder="Search name or phone" value={queueSearch} onChange={e => setQueueSearch(e.target.value)}
          style={{ background: 'transparent', border: 'none', color: '#B4B4B4', outline: 'none', fontSize: '0.74rem', width: '200px' }} />
        {queueSearch && (
          <button type="button" onClick={() => setQueueSearch('')} style={{ background: 'transparent', border: 'none', color: '#969696', cursor: 'pointer', padding: 0, display: 'flex' }}>
            <X size={10} />
          </button>
        )}
      </div>
    </div>

    {/* Queue content */}
    <div className="cq-body" style={{ padding: '18px 20px 24px', textAlign: 'left' }}>

      {/* ══ DINE-IN WAITLIST ══ */}
      {queueTab === 'waitlist' && (() => {
        const filtered = waitlistEntries.filter(e => !queueSearch || e.customerName?.toLowerCase().includes(queueSearch.toLowerCase()) || String(e.customerPhone || '').includes(queueSearch.replace(/\D/g, '') || '\u0000')); // phone search too (staff are usually given a number at the counter)
        return filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '52px 20px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <UserCheck size={18} color="#0c0c0c" />
            </div>
            <div style={{ fontSize: '0.68rem', color: '#8a8a8a', fontWeight: '700', letterSpacing: '0.3px' }}>
              {queueSearch ? `No results for "${queueSearch}"` : 'No one in the waitlist'}
            </div>
            <div style={{ fontSize: '0.64rem', color: '#8a8a8a', marginTop: '5px' }}>
              {!queueSearch && 'Customers joining from the counter page appear here'}
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '14px' }} className="p-queue-grid">
            {filtered.map(entry => {
              const waitMins = Math.floor((Date.now() - new Date(entry.createdAt)) / 60000);
              const urgency = waitMins > 60 ? 'critical' : waitMins > 30 ? 'high' : waitMins > 15 ? 'medium' : 'low';
              const accentTop = { critical: 'rgba(211,191,162,0.55)', high: 'rgba(138,112,77,0.45)', medium: 'rgba(106,90,58,0.3)', low: 'rgba(211,191,162,0.08)' }[urgency];
              const accentText = { critical: '#d3bfa2', high: '#8a704d', medium: '#6a5a3a', low: '#3a3228' }[urgency];

              return (
                <div key={entry._id} className="cq-card cq-wait" data-u={urgency} style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius: '18px', boxShadow: '0 16px 34px rgba(0,0,0,0.35)', border: `1px solid ${urgency === 'critical' ? 'rgba(211,191,162,0.12)' : 'rgba(211,191,162,0.12)'}`, borderTop: `2px solid ${accentTop}`, overflow: 'hidden' }}>

                  {/* Card header */}
                  <div style={{ padding: '13px 15px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {/* Position badge */}
                      <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(211,191,162,0.04)', border: `1px solid ${accentTop}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: '900', color: accentText, fontFamily: 'monospace' }}>#{entry.waitlistPosition}</span>
                      </div>
                      <div>
                        <div style={{ fontWeight: '900', fontSize: '0.95rem', color: '#ECDCB9', letterSpacing: '0.2px' }}>{entry.customerName}<EditedTag e={entry} /></div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                          <Users size={9} color="#969696" />
                          <span style={{ fontSize: '0.64rem', color: '#a6a6a6', fontWeight: '700', fontFamily: 'monospace' }}>{entry.partySize} pax</span>
                          {entry.customerPhone && <span style={{ fontSize: '0.62rem', color: '#969696', fontFamily: 'monospace' }}>{entry.customerPhone}</span>}
                        </div>
                      </div>
                    </div>
                    {/* Wait timer pill */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 9px', borderRadius: '7px', background: urgency === 'critical' ? 'rgba(211,191,162,0.06)' : '#0d0d0d', border: `1px solid ${urgency !== 'low' ? accentTop : 'rgba(211,191,162,0.12)'}`, flexShrink: 0 }}>
                      <Hourglass size={9} color={accentText} />
                      <span style={{ fontSize: '0.66rem', fontWeight: '900', color: accentText, fontFamily: 'monospace' }}>{formatDuration(waitMins)}</span>
                    </div>
                  </div>

                  {/* Pre-order items */}
                  {entry.items?.length > 0 && (
                    <div style={{ margin: '0 15px 10px', padding: '8px 10px', background: '#070707', borderRadius: '9px', border: '1px solid rgba(211,191,162,0.05)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '5px' }}>
                        <UtensilsCrossed size={8} color="#969696" />
                        <span style={{ fontSize: '0.54rem', color: '#969696', fontWeight: '900', letterSpacing: '1.2px', textTransform: 'uppercase' }}>Pre-order</span>
                        <span style={{ marginLeft: 'auto', fontSize: '0.62rem', fontWeight: '900', color: '#8a704d', fontFamily: 'monospace' }}>₹{entry.totalAmount?.toLocaleString()}</span>
                      </div>
                      <div style={{ fontSize: '0.61rem', color: '#b4b4b4', lineHeight: 1.55 }}>
                        {entry.items.slice(0, 3).map(it => `${it.quantity}× ${it.name}`).join(' · ')}
                        {entry.items.length > 3 && <span style={{ color: '#969696' }}> +{entry.items.length - 3}</span>}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ padding: '0 15px 14px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" onClick={() => setAssignTableModal(entry)} style={{ flex: 1, padding: '9px', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg,#d3bfa2,#bda88a)', color: '#0c0c0c', fontWeight: '900', fontSize: '0.58rem', cursor: 'pointer', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'opacity 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.opacity = '0.85'} onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                        <TableProperties size={11} /> ASSIGN TABLE
                      </button>
                      <button type="button" onClick={() => setConfirmModal({ show: true, title: `No-Show — ${entry.customerName}?`, subtitle: `Mark as no-show and remove from queue.`, onConfirm: async () => {
  try {
    await axios.patch(`${BASE_URL}/waitlist/${entry._id}/no-show`, { tenantId });
    fetchCounterQueue();
    showNotif(`${entry.customerName} — marked no-show`);
  } catch (err) {
    showNotif(err.response?.data?.error || 'Failed to mark no-show', 'error');
  }
 } })}
                        style={{ width: '36px', height: '36px', borderRadius: '9px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#969696', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', flexShrink: 0 }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.2)'; e.currentTarget.style.color = '#8a704d'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#969696'; }}>
                        <UserX size={12} />
                      </button>
                    </div>
                    {/* Re-notify */}
                    <button type="button" onClick={async () => { try { await axios.post(`${BASE_URL}/waitlist/${entry._id}/notify`, { title: 'Almost ready!', body: `Hi ${entry.customerName}! Your table will be ready soon. Please stay nearby.`, tenantId }); showNotif(`${entry.customerName} — notified`); } catch { showNotif('Notification failed', 'error'); } }}
                      style={{ width: '100%', padding: '7px', background: 'transparent', border: '1px solid rgba(211,191,162,0.07)', color: '#969696', borderRadius: '8px', fontSize: '0.62rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.2)'; e.currentTarget.style.color = '#8a704d'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.07)'; e.currentTarget.style.color = '#969696'; }}>
                      <BellRing size={10} /> NOTIFY CUSTOMER
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* ══ PICKUP QUEUE ══ */}
      {queueTab === 'pickup' && (() => {
        const filtered = pickupEntries.filter(e => !queueSearch || e.customerName?.toLowerCase().includes(queueSearch.toLowerCase()) || String(e.customerPhone || '').includes(queueSearch.replace(/\D/g, '') || '\u0000'));
        return filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '52px 20px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <ShoppingBag size={18} color="#0c0c0c" />
            </div>
            <div style={{ fontSize: '0.68rem', color: '#8a8a8a', fontWeight: '700' }}>
              {queueSearch ? `No results for "${queueSearch}"` : 'No pickup orders'}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filtered.map(entry => {
              const isKitchenFired = entry.kitchenFired;
              const isReady = entry.status === 'pickup-ready';

              // Step indicator
              const step = !isKitchenFired ? 0 : !isReady ? 1 : 2;
              const stepLabels = ['Awaiting Kitchen', 'Preparing', 'Ready for Pickup'];
              const stepColors = ['rgba(211,191,162,0.2)', 'rgba(138,112,77,0.5)', 'rgba(211,191,162,0.8)'];

              return (
                <div key={entry._id} className="cq-card cq-pick" style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius: '18px', boxShadow: '0 16px 34px rgba(0,0,0,0.35)', border: `1px solid ${isReady ? 'rgba(211,191,162,0.2)' : 'rgba(211,191,162,0.12)'}`, borderLeft: `3px solid ${stepColors[step]}`, overflow: 'hidden' }}>
                  <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                    {/* Customer info */}
                    <div className="cq-info" style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <div style={{ width: '26px', height: '26px', borderRadius: '6px', background: 'rgba(211,191,162,0.04)', border: '1px solid rgba(211,191,162,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <ShoppingBag size={11} color="#8a704d" />
                        </div>
                        <span style={{ fontWeight: '900', fontSize: '0.95rem', color: '#ECDCB9' }}>{entry.customerName}<EditedTag e={entry} /></span>
                        {entry.customerPhone && <span style={{ fontSize: '0.64rem', color: '#969696', fontFamily: 'monospace' }}>{entry.customerPhone}</span>}
                      </div>

                      {/* Items */}
                      {entry.items?.length > 0 && (
                        <div style={{ fontSize: '0.6rem', color: '#b4b4b4', lineHeight: 1.55, marginBottom: '8px', paddingLeft: '34px' }}>
                          {entry.items.slice(0, 3).map(it => `${it.quantity}× ${it.name}`).join(' · ')}
                          {entry.items.length > 3 && <span style={{ color: '#969696' }}> +{entry.items.length - 3}</span>}
                        </div>
                      )}

                      {/* Step progress */}
                      <div className="cq-steps" style={{ display: 'flex', gap: '4px', paddingLeft: '34px', marginBottom: '10px' }}>
                        {stepLabels.map((s, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: i <= step ? stepColors[step] : '#171717', transition: 'background 0.3s', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.44rem', fontWeight: '900', color: i === step ? '#8a704d' : i < step ? '#969696' : '#0c0c0c', letterSpacing: '0.5px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{s}</span>
                            {i < 2 && <div style={{ width: '12px', height: '1px', background: i < step ? 'rgba(211,191,162,0.2)' : '#101010', marginLeft: '2px' }} />}
                          </div>
                        ))}
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', paddingLeft: '34px' }}>
                        {/* Step 1 — Send to Kitchen */}
                        {!isKitchenFired && (
                          <button type="button" onClick={async () => {
                            // A second click while the first request was in flight created a SECOND kitchen ticket for the same pickup order.
                            if (pickupFiringRef.current.has(entry._id)) return;
                            pickupFiringRef.current.add(entry._id);
                            let ticketCreated = false;
                            try {
                              const orderItems = (entry.items || []).map(i => ({ menuItemId: i.menuItemId || null, name: i.name, quantity: Number(i.quantity) || 1, portion: i.portion || 'Single', pricePerUnit: Number(i.price || i.pricePerUnit) || 0, subtotal: Number(i.subtotal) || 0, suggestion: '' }));
                              const itemsTotal = orderItems.reduce((a, i) => a + i.subtotal, 0);
                              await axios.post(`${BASE_URL}/orders`, { tenantId, tableNumber: 'Counter', items: orderItems, source: 'counter-pickup', sessionId: entry.sessionId, waitlistId: entry._id, status: 'pending', billDetails: { itemsTotal, grandTotal: itemsTotal } });
                              ticketCreated = true;
                              await axios.patch(`${BASE_URL}/waitlist/${entry._id}/kitchen-fired`, { tenantId });
                              fetchCounterQueue(); fetchInitialData();
                              showNotif(`${entry.customerName} — ticket sent to kitchen`, 'success');
                            } catch (err) {
                              // If only the "fired" flag failed, the ticket already exists: retrying this button would have created a duplicate.
                              if (ticketCreated) { fetchCounterQueue(); fetchInitialData(); showNotif(`${entry.customerName} — ticket IS in the kitchen, but the queue status did not update. Refresh before retrying.`, 'error'); }
                              else showNotif(err.response?.data?.error || 'Failed', 'error');
                            } finally { pickupFiringRef.current.delete(entry._id); }
                          }} style={{ padding: '9px 14px', borderRadius: '9px', background: 'rgba(138,112,77,0.07)', border: '1px solid rgba(138,112,77,0.22)', color: '#8a704d', fontWeight: '900', fontSize: '0.6rem', cursor: 'pointer', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(138,112,77,0.14)'; e.currentTarget.style.color = '#d3bfa2'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(138,112,77,0.07)'; e.currentTarget.style.color = '#8a704d'; }}>
                            <ChefHat size={12} /> SEND TO KITCHEN
                          </button>
                        )}
                        {/* Step 2 — Mark ready */}
                        {isKitchenFired && !isReady && (
                          <button type="button" onClick={async () => { try { await axios.patch(`${BASE_URL}/waitlist/${entry._id}/pickup-ready`, { tenantId }); fetchCounterQueue(); showNotif(`${entry.customerName} — customer notified, pickup ready`); } catch (err) { showNotif(err.response?.data?.error || 'Could not mark ready', 'error'); } }}
                            style={{ padding: '9px 14px', borderRadius: '9px', background: 'rgba(211,191,162,0.06)', border: '1px solid rgba(211,191,162,0.18)', color: '#d3bfa2', fontWeight: '900', fontSize: '0.6rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(211,191,162,0.12)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(211,191,162,0.06)'; }}>
                            <PackageCheck size={12} /> MARK READY — NOTIFY CUSTOMER
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Right: Amount + actions, one row */}
                    <div className="cq-pay" style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', flexShrink: 0, maxWidth: '420px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.54rem', color: '#969696', fontWeight: '900', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '3px' }}>AMOUNT</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: '900', color: '#d3bfa2', fontFamily: 'monospace' }}>₹{entry.totalAmount?.toLocaleString()}</div>
                      </div>
                      <button type="button" onClick={() => {
  setPickupPaymentMethod('cash');
  setPickupPaymentModal(entry);
}}
                        disabled={!isKitchenFired}
                        style={{ padding: '8px 14px', borderRadius: '9px', background: isReady ? 'linear-gradient(135deg,#d3bfa2,#bda88a)' : isKitchenFired ? 'rgba(211,191,162,0.05)' : '#0f0f0f', border: isReady ? 'none' : isKitchenFired ? '1px solid rgba(211,191,162,0.15)' : '1px solid #121212', color: isReady ? '#0c0c0c' : isKitchenFired ? '#8a704d' : '#8a8a8a', fontWeight: '900', fontSize: '0.58rem', cursor: isKitchenFired ? 'pointer' : 'not-allowed', opacity: !isKitchenFired ? 0.4 : 1, display: 'flex', alignItems: 'center', gap: '5px', transition: 'all 0.15s' }}>
                        <Store size={11} /> SETTLE
                      </button>
                      {/* Cancel */}
                      {!['served','settled','cancelled'].includes(entry.status) && (
                        <button type="button" onClick={() => setConfirmModal({ show: true, title: `Cancel Pickup — ${entry.customerName}?`, subtitle: entry.kitchenFired ? 'The kitchen has already received this order. Cancelling only removes it from the queue, so tell the kitchen to stop cooking.' : 'This will remove the order.', onConfirm: async () => { try { await axios.delete(`${BASE_URL}/waitlist/${entry._id}`, { data: { tenantId } }); fetchCounterQueue(); showNotif(`${entry.customerName} — cancelled`); } catch (err) { showNotif(err.response?.data?.error || 'Cancel failed', 'error'); } } })}
                          style={{ padding: '5px 10px', background: 'transparent', border: '1px solid rgba(211,191,162,0.12)', color: '#8a8a8a', borderRadius: '7px', fontSize: '0.5rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.15)'; e.currentTarget.style.color = '#8a704d'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.12)'; e.currentTarget.style.color = '#8a8a8a'; }}>
                          <X size={9} /> CANCEL
                        </button>
                      )}
                      {isReady && (
                        <button type="button" onClick={async () => { try { await axios.post(`${BASE_URL}/waitlist/${entry._id}/notify`, { title: 'Your pickup order is ready!', body: `Hi ${entry.customerName}! Please collect your order from the counter.`, tag: 'pickup-ready-reminder', tenantId }); showNotif(`${entry.customerName} — re-notified`); } catch { showNotif('Notification failed', 'error'); } }}
                          style={{ padding: '5px 10px', background: 'transparent', border: '1px solid rgba(211,191,162,0.1)', color: 'rgba(211,191,162,0.4)', borderRadius: '7px', fontSize: '0.5rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#d3bfa2'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.1)'; e.currentTarget.style.color = 'rgba(211,191,162,0.4)'; }}>
                          <BellRing size={9} /> RE-NOTIFY
                        </button>
                      )}
                      {isReady && (
                        <button type="button" onClick={async () => { try { await axios.post(`${API_BASE_URL}/admin/waitlist-collected/${encodeURIComponent(tenantId)}/${entry._id}`); fetchCounterQueue(); showNotif(`${entry.customerName} collected the order`); } catch (err) { showNotif(err.response?.data?.error || 'Could not mark collected', 'error'); } }}
                          style={{ padding: '5px 12px', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.35)', color: '#34d399', borderRadius: '7px', fontSize: '0.5rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <CheckCircle2 size={9} /> COLLECTED
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}

{/* ══ PICKUP PAYMENT MODAL ══ */}
{pickupPaymentModal && (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 9000,
    background: 'rgba(8,8,10,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '20px'
  }} onClick={() => setPickupPaymentModal(null)}>
    <div
      onClick={e => e.stopPropagation()}
      style={{
        background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.2)',
        borderRadius: '18px', padding: '24px', width: '100%', maxWidth: '380px'
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '0.62rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '2px', marginBottom: '4px' }}>
          SETTLE PICKUP ORDER
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: '900', color: '#fff' }}>
          {pickupPaymentModal.customerName}
        </div>
        <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>
          {pickupPaymentModal.items?.length || 0} items
        </div>
      </div>

      {/* Amount */}
      <div style={{
        padding: '14px 16px', background: 'rgba(211,191,162,0.05)',
        border: '1px solid rgba(211,191,162,0.15)', borderRadius: '12px',
        marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', fontWeight: '700' }}>AMOUNT TO COLLECT</span>
        <span style={{ fontSize: '1.3rem', fontWeight: '900', color: '#d3bfa2', fontFamily: 'monospace' }}>
          ₹{pickupPaymentModal.totalAmount?.toLocaleString()}
        </span>
      </div>

      {/* Payment method selector */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '0.5rem', fontWeight: '900', color: 'rgba(255,255,255,0.2)', letterSpacing: '2px', marginBottom: '10px' }}>
          PAYMENT METHOD
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
          {[
            { value: 'cash', label: 'Cash',  icon: <Banknote size={14} strokeWidth={1.8} /> },
            { value: 'upi',  label: 'UPI',   icon: <Smartphone size={14} strokeWidth={1.8} /> },
            { value: 'card', label: 'Card',  icon: <CreditCard size={14} strokeWidth={1.8} /> },
          ].map(({ value, label, icon }) => {
            const active = pickupPaymentMethod === value;
            return (
              <button type="button"
                key={value}
                onClick={() => setPickupPaymentMethod(value)}
                style={{
                  padding: '12px 8px',
                  borderRadius: '10px',
                  border: `1px solid ${active ? 'rgba(211,191,162,0.45)' : 'rgba(255,255,255,0.07)'}`,
                  background: active ? 'rgba(211,191,162,0.12)' : 'rgba(255,255,255,0.02)',
                  color: active ? '#d3bfa2' : 'rgba(255,255,255,0.3)',
                  cursor: 'pointer', outline: 'none',
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: '6px',
                  transition: 'all 0.15s',
                  fontFamily: 'Poppins, sans-serif'
                }}
              >
                {icon}
                <span style={{ fontSize: '0.58rem', fontWeight: '900', letterSpacing: '0.5px' }}>{label}</span>
              </button>
            );
          })}
        </div>
        {/* Split the bill across more than one payment method (cash + UPI + card). The three amounts must add up to the bill. */}
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: '0.62rem', color: 'rgba(255,255,255,0.55)', cursor: 'pointer' }}>
          <input type="checkbox" checked={pickupSplit.on} onChange={e => setPickupSplit(s => ({ ...s, on: e.target.checked }))} /> Split between cash, UPI and card
        </label>
        {pickupSplit.on && (() => {
          const total = Number(pickupPaymentModal.totalAmount) || 0;
          const sum = ['cash', 'upi', 'card'].reduce((a, k) => a + (Number(pickupSplit[k]) || 0), 0);
          const left = Math.round((total - sum) * 100) / 100;
          return (
            <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
              {['cash', 'upi', 'card'].map(k => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 44, fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)' }}>{k}</span>
                  <input type="number" min="0" step="0.01" placeholder="0" value={pickupSplit[k]} onChange={e => setPickupSplit(s => ({ ...s, [k]: e.target.value }))}
                    style={{ flex: 1, padding: '8px 10px', borderRadius: 8, background: '#090909', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
                </div>
              ))}
              <div style={{ fontSize: '0.62rem', color: Math.abs(left) <= 0.01 ? '#7bd88f' : '#e0a458' }}>
                {Math.abs(left) <= 0.01 ? 'Amounts match the bill' : left > 0 ? `₹${left.toFixed(2)} still to allocate` : `₹${Math.abs(left).toFixed(2)} over the bill`}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="button"
          onClick={() => setPickupPaymentModal(null)}
          style={{
            flex: 1, padding: '12px', borderRadius: '10px',
            background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.3)', fontSize: '0.62rem', fontWeight: '800',
            cursor: 'pointer', outline: 'none', fontFamily: 'Poppins, sans-serif'
          }}
        >
          CANCEL
        </button>
        <button type="button"
          disabled={isSettlingPickup}
          onClick={async () => {
            if (isSettlingPickup || pickupFiringRef.current.has('pickup-settle')) return; // state is async: two taps in one tick both passed
            pickupFiringRef.current.add('pickup-settle');
            setIsSettlingPickup(true);
            try {
              await axios.patch(
                `${BASE_URL}/waitlist/${pickupPaymentModal._id}/settle`,
                pickupSplit.on
                  ? { paymentMethods: { cash: Number(pickupSplit.cash) || 0, upi: Number(pickupSplit.upi) || 0, card: Number(pickupSplit.card) || 0 }, finalAmount: pickupPaymentModal.totalAmount, tenantId }
                  : { paymentMethod: pickupPaymentMethod, finalAmount: pickupPaymentModal.totalAmount, tenantId }
              );
              setPickupPaymentModal(null);
              fetchCounterQueue();
              fetchAnalytics();
              showNotif(`${pickupPaymentModal.customerName} — settled via ${pickupSplit.on ? 'SPLIT PAYMENT' : pickupPaymentMethod.toUpperCase()}`); setPickupSplit({ on: false, cash: '', upi: '', card: '' });
            } catch (err) {
              showNotif(err.response?.data?.error || 'Settlement failed', 'error');
            } finally {
              pickupFiringRef.current.delete('pickup-settle');
              setIsSettlingPickup(false);
            }
          }}
          style={{
            flex: 2, padding: '12px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #d3bfa2, #bda88a)',
            border: 'none', color: '#0c0c0c',
            fontSize: '0.62rem', fontWeight: '900', letterSpacing: '1px',
            cursor: isSettlingPickup ? 'not-allowed' : 'pointer', outline: 'none',
            fontFamily: 'Poppins, sans-serif', opacity: isSettlingPickup ? 0.55 : 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
          }}
        >
          <Store size={13} strokeWidth={2} />
          {isSettlingPickup ? 'SAVING…' : 'CONFIRM SETTLEMENT'}
        </button>
      </div>
    </div>
  </div>
)}

      {/* ══ RESERVATIONS ══ */}
      {queueTab === 'reservations' && (() => {
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

            {/* Date nav + stats */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                {[
                  { onClick: () => { const d = new Date(reservationViewDate); d.setUTCDate(d.getUTCDate() - 1); setReservationViewDate(d.toISOString().split('T')[0]); }, icon: <ChevronLeft size={13} /> },
                ].map((btn, i) => (
                  <button type="button" key={i} onClick={btn.onClick} style={{ width: '30px', height: '30px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#a6a6a6', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#d3bfa2'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#a6a6a6'; }}>
                    {btn.icon}
                  </button>
                ))}
                <div style={{ padding: '7px 16px', background: '#070707', border: '1px solid rgba(211,191,162,0.12)', borderRadius: '9px', fontSize: '0.7rem', fontWeight: '900', color: '#d3bfa2', minWidth: '140px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {new Date(reservationViewDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' })}
                </div>
                <button type="button" onClick={() => { const d = new Date(reservationViewDate); d.setUTCDate(d.getUTCDate() + 1); setReservationViewDate(d.toISOString().split('T')[0]); }} style={{ width: '30px', height: '30px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#a6a6a6', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#d3bfa2'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#a6a6a6'; }}>
                  <ChevronRight size={13} />
                </button>
                <button type="button" onClick={() => { const d = new Date(Date.now() + 330 * 60000) /* IST wall-clock as UTC fields: re-parsing toLocaleString as local time gave yesterday's date 00:00-05:30 IST */; setReservationViewDate(d.toISOString().split('T')[0]); }} style={{ padding: '7px 12px', background: 'transparent', border: '1px solid rgba(211,191,162,0.12)', color: '#8a704d', borderRadius: '8px', fontSize: '0.64rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.5px', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.12)'; }}>
                  TODAY
                </button>
                <button type="button" onClick={() => fetchCounterQueue()} style={{ width: '30px', height: '30px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#969696', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#d3bfa2'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#969696'; }}>
                  <RefreshCw size={11} />
                </button>
              </div>

              {/* Stats pills */}
              <div style={{ display: 'flex', gap: '6px' }}>
                {[
                  { label: 'BOOKINGS (DAY)', val: reservationEntries.length, c: '#d3bfa2' },
                  { label: 'CONFIRMED', val: reservationEntries.filter(r => r.status === 'confirmed').length, c: '#8a704d' },
                  { label: 'PENDING', val: reservationEntries.filter(r => r.status === 'pending').length, c: '#b4b4b4' },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center', padding: '7px 12px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.06)', borderRadius: '10px' }}>
                    <div style={{ fontSize: '1rem', fontWeight: '900', color: s.c, fontFamily: 'monospace', lineHeight: 1 }}>{s.val}</div>
                    <div style={{ fontSize: '0.54rem', color: '#969696', fontWeight: '900', marginTop: '3px', letterSpacing: '0.8px', textTransform: 'uppercase' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reservation list */}
            {reservationEntries.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '52px 20px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <CalendarClock size={18} color="#0c0c0c" />
                </div>
                <div style={{ fontSize: '0.68rem', color: '#8a8a8a', fontWeight: '700' }}>No reservations for this date</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[...reservationEntries].sort((a, b) => new Date(a.reservationTime) - new Date(b.reservationTime)).map(entry => {
                  const resTime = new Date(entry.reservationTime);
                  const now = new Date();
                  const minsUntil = Math.round((resTime - now) / 60000);
                  const isUpcoming = minsUntil > 0 && minsUntil <= 60;
                  const isOverdue = minsUntil < -15 && entry.status !== 'seated' && entry.status !== 'cancelled';
                  const isDone = ['seated', 'cancelled', 'no-show'].includes(entry.status);

                  const statusMeta = {
                    pending:   { color: '#8a704d', label: 'PENDING',   accent: 'rgba(138,112,77,0.35)' },
                    confirmed: { color: '#d3bfa2', label: 'CONFIRMED', accent: 'rgba(211,191,162,0.5)' },
                    seated:    { color: '#a6a6a6',    label: 'SEATED',    accent: '#0c0c0c' },
                    cancelled: { color: '#969696', label: 'CANCELLED', accent: '#0c0c0c' },
                    'no-show': { color: '#969696', label: 'NO-SHOW',   accent: '#0c0c0c' },
                  };
                  const sm = statusMeta[entry.status] || statusMeta.pending;

                  return (
                    <div key={entry._id} className="cq-card cq-res" data-s={entry.status} style={{ background: isDone ? '#0d0d0d' : isOverdue ? 'rgba(211,191,162,0.02)' : '#0f0f0f', border: `1px solid ${isOverdue ? 'rgba(211,191,162,0.15)' : isDone ? 'rgba(211,191,162,0.12)' : 'rgba(211,191,162,0.07)'}`, borderLeft: `3px solid ${isUpcoming ? 'rgba(211,191,162,0.6)' : sm.accent}`, borderRadius: '13px', overflow: 'hidden', opacity: isDone ? 0.45 : 1, transition: 'opacity 0.2s' }}>
                      <div style={{ padding: '13px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>

                        {/* Time + info */}
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flex: 1 }}>
                          {/* Time block */}
                          <div style={{ textAlign: 'center', padding: '8px 12px', background: 'rgba(211,191,162,0.04)', border: '1px solid rgba(211,191,162,0.08)', borderRadius: '10px', flexShrink: 0, minWidth: '64px' }}>
                            <div style={{ fontSize: '1rem', fontWeight: '900', color: '#d3bfa2', fontFamily: 'monospace', lineHeight: 1 }}>
                              {resTime.toLocaleTimeString([], { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true })}
                            </div>
                            {isUpcoming && <div style={{ fontSize: '0.44rem', color: '#8a704d', fontWeight: '900', marginTop: '4px', letterSpacing: '0.5px' }}>in {minsUntil}m</div>}
                            {isOverdue && <div style={{ fontSize: '0.44rem', color: '#8a704d', fontWeight: '900', marginTop: '4px', letterSpacing: '0.5px' }}>{Math.abs(minsUntil)}m ago</div>}
                          </div>

                          {/* Guest details */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: '900', fontSize: '0.85rem', color: '#ECDCB9', marginBottom: '4px' }}>{entry.customerName}<EditedTag e={entry} /></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Users size={9} color="#969696" />
                                <span style={{ fontSize: '0.58rem', color: '#a6a6a6', fontWeight: '700', fontFamily: 'monospace' }}>{entry.partySize} pax</span>
                              </div>
                              {entry.customerPhone && <span style={{ fontSize: '0.64rem', color: '#969696', fontFamily: 'monospace' }}>{entry.customerPhone}</span>}
                              {entry.tablePreference && (
                                <span style={{ fontSize: '0.60rem', padding: '1px 6px', background: 'rgba(211,191,162,0.05)', border: '1px solid rgba(211,191,162,0.1)', borderRadius: '4px', color: '#8a704d', fontWeight: '800' }}>T-{entry.tablePreference}</span>
                              )}
                            </div>
                            {entry.specialRequests && (
                              <div style={{ fontSize: '0.64rem', color: '#a6a6a6', fontStyle: 'italic', background: '#070707', padding: '5px 8px', borderRadius: '6px', border: '1px solid rgba(211,191,162,0.04)', marginBottom: '6px' }}>
                                "{entry.specialRequests}"
                              </div>
                            )}
                            {entry.items?.length > 0 && (
                              <div style={{ fontSize: '0.64rem', color: '#b4b4b4' }}>
                                Pre-order: {entry.items.slice(0, 2).map(it => `${it.quantity}× ${it.name}`).join(' · ')}{entry.items.length > 2 ? ` +${entry.items.length - 2}` : ''}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right: status + actions */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(104px, auto))', justifyContent: 'end', gap: '7px', flexShrink: 0, maxWidth: '240px' }}>
                          <span style={{ gridColumn: '1 / -1', justifySelf: 'end', fontSize: '0.5rem', fontWeight: '900', padding: '3px 8px', borderRadius: '6px', background: `${sm.color}15`, color: sm.color, border: `1px solid ${sm.color}30`, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                            {sm.label}
                          </span>

                          {/* Action row */}
                          <div style={{ display: 'flex', gap: '5px', gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
                            {/* Confirm */}
                            {entry.status === 'pending' && (
                              <button type="button" onClick={async () => { try { await axios.patch(`${BASE_URL}/reservations/${entry._id}`, { status: 'confirmed', tenantId }); fetchCounterQueue(); showNotif(`${entry.customerName} — confirmed`); } catch (err) { showNotif(err.response?.data?.error || 'Could not confirm reservation', 'error'); } }}
                                style={{ padding: '6px 11px', background: 'linear-gradient(135deg,#d3bfa2,#bda88a)', border: 'none', color: '#0c0c0c', borderRadius: '7px', fontSize: '0.62rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.3px' }}>
                                CONFIRM
                              </button>
                            )}
                            {/* Seat */}
                            {entry.status === 'confirmed' && (
                              <button type="button" onClick={() => setAssignTableModal({ ...entry, _fromReservation: true })}
                                style={{ padding: '6px 11px', background: 'linear-gradient(135deg,#d3bfa2,#bda88a)', border: 'none', color: '#0c0c0c', borderRadius: '7px', fontSize: '0.62rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <TableProperties size={10} /> SEAT
                              </button>
                            )}
                            {/* Change table */}
                            {entry.status === 'seated' && (
                              <button type="button" onClick={() => setAssignTableModal({ ...entry, _fromReservation: true })}
                                style={{ padding: '5px 9px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#a6a6a6', borderRadius: '7px', fontSize: '0.60rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.15s' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#d3bfa2'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#a6a6a6'; }}>
                                <TableProperties size={9} /> CHANGE T
                              </button>
                            )}
                            {/* Edit */}
                            <button type="button" onClick={() => setReservationEditModal(entry)}
                              style={{ width: '28px', height: '28px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#a6a6a6', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#d3bfa2'; }}
                              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#a6a6a6'; }}>
                              <SquarePen size={11} />
                            </button>
                            {/* No-show */}
                            {['pending', 'confirmed'].includes(entry.status) && (
                              <button type="button" onClick={() => setConfirmModal({ show: true, title: `No-Show — ${entry.customerName}?`, subtitle: 'Mark this reservation as no-show and free the slot.', onConfirm: async () => { try { await axios.patch(`${BASE_URL}/reservations/${entry._id}`, { status: 'no-show', tenantId }); fetchCounterQueue(); showNotif(`${entry.customerName} — marked no-show`); } catch (err) { showNotif(err.response?.data?.error || 'Could not mark no-show', 'error'); } } })}
                                style={{ width: '28px', height: '28px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#969696', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.2)'; e.currentTarget.style.color = '#8a704d'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#969696'; }}>
                                <UserX size={11} />
                              </button>
                            )}
                          </div>

                          {/* Cancel + Notify — stacked */}
                          {['pending', 'confirmed'].includes(entry.status) && (
                            <div style={{ display: 'flex', flexDirection: 'row', gap: '5px', gridColumn: '1 / -1', width: '100%' }}>
                              <button type="button" onClick={() => setConfirmModal({ show: true, title: `Cancel Reservation — ${entry.customerName}?`, subtitle: `${entry.partySize} pax · ${resTime.toLocaleTimeString([], { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true })} · Cannot be undone.`, onConfirm: async () => { try { await axios.patch(`${BASE_URL}/reservations/${entry._id}`, { status: 'cancelled', tenantId }); fetchCounterQueue(); showNotif(`${entry.customerName} — reservation cancelled`); } catch (err) { showNotif(err.response?.data?.error || 'Cancel failed', 'error'); } } })}
                                style={{ padding: '5px 10px', background: 'transparent', border: '1px solid rgba(211,191,162,0.12)', color: '#8a8a8a', borderRadius: '7px', fontSize: '0.5rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', transition: 'all 0.15s' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.15)'; e.currentTarget.style.color = '#8a704d'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.12)'; e.currentTarget.style.color = '#8a8a8a'; }}>
                                <X size={9} /> CANCEL
                              </button>
                              <button type="button" onClick={async () => { try { const fmtTime = resTime.toLocaleTimeString([], { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }); const fmtDate = resTime.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' }); await axios.post(`${BASE_URL}/reservations/${entry._id}/notify`, { title: entry.status === 'confirmed' ? 'Reservation Confirmed!' : 'Reservation Update', body: entry.status === 'confirmed' ? `Hi ${entry.customerName}! Your table for ${entry.partySize} is confirmed for ${fmtDate} at ${fmtTime}.` : `Hi ${entry.customerName}! Your reservation for ${fmtDate} at ${fmtTime} is being processed.`, tag: 'reservation-notify', tenantId }); showNotif(`${entry.customerName} — notified`, 'success'); } catch { showNotif('Notification failed', 'error'); } }}
                                style={{ padding: '5px 10px', background: 'rgba(211,191,162,0.03)', border: '1px solid rgba(211,191,162,0.08)', color: 'rgba(211,191,162,0.35)', borderRadius: '7px', fontSize: '0.5rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', transition: 'all 0.15s' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.22)'; e.currentTarget.style.color = '#d3bfa2'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.08)'; e.currentTarget.style.color = 'rgba(211,191,162,0.35)'; }}>
                                <BellRing size={9} /> {entry.status === 'confirmed' ? 'NOTIFY CONFIRMED' : 'NOTIFY UPDATE'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

    </div>
  </div>

</motion.div>
  );
}
