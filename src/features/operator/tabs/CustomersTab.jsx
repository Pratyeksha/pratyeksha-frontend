// Operator screen "customers". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import { SkelTable } from '../OperatorSkeleton.jsx';
import { motion, AnimatePresence } from 'motion/react';
import { UserCheck, User, Star, AlertCircle, Crown, RefreshCw, Search, X, Users } from 'lucide-react';
import { OpDonut, OpVisualGrid } from '../operatorShared.jsx';

export default function CustomersTab({
  csvButton, customerDir, customerLoading, customerProfile, customerSearch, customerSearchTimer,
  customerSegFilter, downloadCsv, fetchCustomerDir, fetchCustomerProfile, setCustomerProfile,
  setCustomerSearch, setCustomerSegFilter
}) {
  return (
    (() => {
  /* ── Premium palette: obsidian, brass, ivory (no red / green / blue) ── */
  const P = {
    gold: '#b8a283', brass: '#d3bfa2', ivory: '#ECDCB9', muted: '#969696', faint: '#8A8A8A',
    line: 'rgba(211,191,162,0.14)', lineSoft: 'rgba(255,255,255,0.05)',
    panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',
    well: '#070707',
    mono: "ui-monospace, Consolas, monospace",
    serif: "inherit",
  };
  const SEG = {
    all:       { label: 'All',      color: P.brass, bg: 'rgba(211,191,162,0.10)' },
    new:       { label: 'New',      color: P.ivory, bg: 'rgba(240,237,232,0.07)' },
    regular:   { label: 'Regular',  color: P.muted, bg: 'rgba(143,138,128,0.12)' },
    loyal:     { label: 'Loyal',    color: P.gold,  bg: 'rgba(211,191,162,0.14)' },
    'at-risk': { label: 'At risk',  color: '#8A704D', bg: 'rgba(168,149,122,0.14)' },
    champion:  { label: 'Champion', color: P.brass, bg: 'rgba(211,191,162,0.20)' },
  };
  const SEG_ICON = { new: UserCheck, regular: User, loyal: Star, 'at-risk': AlertCircle, champion: Crown };
  const seg = (k) => SEG[k] || SEG.regular;
  const segIcon = (k, size) => { const I = SEG_ICON[k]; return I ? <I size={size} /> : null; };
  const initials = (name) => (String(name || 'Guest').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2) || 'G').toUpperCase();
  const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const lastSeen = (d) => {
    if (d === null || d === undefined || Number.isNaN(Number(d))) return { text: 'No visits yet', alert: false };
    const days = Number(d);
    if (days > 365) return { text: 'Over a year ago', alert: true };
    if (days === 0) return { text: 'Today', alert: false };
    return { text: `${days} day${days === 1 ? '' : 's'} ago`, alert: days > 21 };
  };
  const sum = customerDir.summary || {};
  const rows = customerDir.customers || [];
  const kpis = [
    { key: 'all',      label: 'Total guests', val: sum.total || 0 },
    { key: 'new',      label: 'New',          val: sum.new || 0 },
    { key: 'regular',  label: 'Regular',      val: sum.regular || 0 },
    { key: 'loyal',    label: 'Loyal',        val: sum.loyal || 0 },
    { key: 'at-risk',  label: 'At risk',      val: sum.atRisk || 0 },
    { key: 'champion', label: 'Champions',    val: sum.champion || 0 },
  ];
  const avgPerGuest = sum.total > 0 ? Math.round((sum.totalRevenue || 0) / sum.total) : 0;
  const segLabel = SEG[customerSegFilter]?.label || 'All';
  const pickSegment = (k) => { setCustomerSegFilter(k); fetchCustomerDir(k, customerSearch); };
  const profileDishes = customerProfile?.allDishes || [];
  const topDishCount = Math.max(1, ...profileDishes.slice(0, 5).map(d => Number(d.count) || 0));
  const cols = '2.2fr 1.1fr 0.8fr 1.1fr 1fr 1.2fr 1.4fr';

  return (
    <motion.div key="customers" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '22px', width: '100%', maxWidth: '1180px', margin: '0 auto', paddingBottom: '100px', textAlign: 'left' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: '10px', letterSpacing: '2.4px', textTransform: 'uppercase', color: P.gold, fontWeight: 800 }}>Guest intelligence</div>
          <div style={{ marginTop: '4px', fontSize: '12px', color: P.muted }}>Segments, visit history and lifetime value</div>
        </div>
        {csvButton(() => downloadCsv('guests.csv', ['Name','Phone','Segment','Visits','Total spent (₹)','Average order (₹)','Last visit','Favourite dish'], (customerDir.customers || []).map(c => [c.name, c.phone, c.segment, c.visitCount, c.totalSpend, c.avgOrderValue, c.daysSinceVisit == null ? '' : `${c.daysSinceVisit} days ago`, c.topDish])))}
        <button type="button" onClick={() => fetchCustomerDir(customerSegFilter, customerSearch)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 16px', borderRadius: '10px',
            background: 'transparent', border: `1px solid ${P.line}`, color: P.brass, cursor: 'pointer', fontSize: '11px', fontWeight: 800, letterSpacing: '1px' }}>
          <RefreshCw size={13} /> REFRESH
        </button>
      </div>

      {/* ── LIFETIME VALUE HERO ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: '14px' }}>
        <div style={{ background: 'linear-gradient(150deg, rgba(211,191,162,0.16) 0%, rgba(211,191,162,0.03) 60%, #090909 100%)',
          border: `1px solid ${P.line}`, borderRadius: '18px', padding: '24px 26px', boxShadow: '0 18px 40px rgba(0,0,0,0.35)' }}>
          <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: P.muted, fontWeight: 800 }}>Lifetime guest revenue</div>
          <div style={{ marginTop: '10px', fontFamily: P.mono, fontSize: '34px', fontWeight: 800, color: P.brass, letterSpacing: '-0.5px' }}>
            {money(sum.totalRevenue)}
          </div>
          <div style={{ marginTop: '6px', fontSize: '12px', color: P.muted }}>
            Average {money(avgPerGuest)} per guest across {sum.total || 0} {sum.total === 1 ? 'profile' : 'profiles'}
          </div>
        </div>
      </div>

      {/* ── SEGMENT VISUALS (Bklit) ── */}
      {Number(sum.total) > 0 && (
        <OpVisualGrid mb={0}>
          <OpDonut title="Guest segments" sub="How your guests split" size={140} centerValue={sum.total} centerLabel="GUESTS"
            rows={[{ label: 'New', value: sum.new }, { label: 'Regular', value: sum.regular }, { label: 'Loyal', value: sum.loyal }, { label: 'Champion', value: sum.champion }, { label: 'At risk', value: sum.atRisk }]} />
        </OpVisualGrid>
      )}

      {/* ── TOOLBAR ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {Object.entries(SEG).map(([k, meta]) => {
            const on = customerSegFilter === k;
            return (
              <button type="button" key={k} onClick={() => pickSegment(k)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 13px', borderRadius: '999px', cursor: 'pointer',
                  border: `1px solid ${on ? P.gold : 'rgba(255,255,255,0.06)'}`, background: on ? P.gold : P.well,
                  color: on ? '#0c0c0c' : P.muted, fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                {k !== 'all' && segIcon(k, 11)}
                {meta.label}
                <span style={{ fontFamily: P.mono, fontSize: '10px', opacity: 0.7 }}>{(kpis.find(x => x.key === k) || {}).val ?? 0}</span>
              </button>
            );
          })}
        </div>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <Search size={14} color={P.muted} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
          <input value={customerSearch} placeholder="Search by name or phone"
            onChange={e => {
              const v = e.target.value;
              setCustomerSearch(v);
              // Debounced: one directory request after typing pauses, not one per keystroke.
              if (customerSearchTimer.current) clearTimeout(customerSearchTimer.current);
              customerSearchTimer.current = setTimeout(() => fetchCustomerDir(customerSegFilter, v), 300);
            }}
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px 36px 10px 38px', background: P.well, border: `1px solid ${P.line}`,
              borderRadius: '11px', color: P.ivory, fontSize: '13px', outline: 'none', fontFamily: 'inherit' }} />
          {customerSearch && (
            <button type="button" aria-label="Clear search"
              onClick={() => { setCustomerSearch(''); if (customerSearchTimer.current) clearTimeout(customerSearchTimer.current); fetchCustomerDir(customerSegFilter, ''); }}
              style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: P.muted, cursor: 'pointer', padding: '4px' }}>
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── DIRECTORY ── */}
      {customerLoading ? (
        <SkelTable rows={8} cols={5} label="Loading guests" />
      ) : (
        <div style={{ background: P.panel, border: `1px solid ${P.line}`, borderRadius: '18px', overflow: 'hidden', boxShadow: '0 18px 40px rgba(0,0,0,0.3)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: cols, gap: '12px', padding: '13px 20px', borderBottom: `1px solid ${P.line}`, background: 'rgba(255,255,255,0.02)' }}>
            {['Guest', 'Segment', 'Visits', 'Total spent', 'Avg order', 'Last visit', 'Favourite dish'].map(h => (
              <div key={h} style={{ fontSize: '9.5px', letterSpacing: '1.5px', textTransform: 'uppercase', color: P.muted, fontWeight: 800 }}>{h}</div>
            ))}
          </div>

          <div style={{ maxHeight: '520px', overflowY: 'auto' }} className="custom-scroll">
            {rows.length === 0 ? (
              <div style={{ padding: '56px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(211,191,162,0.08)', border: `1px solid ${P.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={24} color={P.gold} />
                </div>
                <div style={{ fontFamily: P.serif, fontSize: '18px', color: P.ivory }}>No guests found</div>
                <div style={{ fontSize: '12px', color: P.muted, maxWidth: '360px' }}>
                  {customerSearch ? `Nothing matches "${customerSearch}"${customerSegFilter === 'all' ? '' : ` in ${segLabel.toLowerCase()} guests`}. Try a different name or phone.` : (customerSegFilter === 'all' ? 'No guests yet. Guests appear here after their first order.' : `No ${segLabel.toLowerCase()} guests yet. They appear here once they match this segment.`)}
                </div>
              </div>
            ) : rows.map((c, i) => {
              const t = seg(c.segment);
              const ls = lastSeen(c.daysSinceVisit);
              return (
                <div key={c._id} onClick={() => fetchCustomerProfile(c.phone)} role="button" tabIndex={0}
                  onKeyDown={e => { if (e.key === 'Enter') fetchCustomerProfile(c.phone); }}
                  style={{ display: 'grid', gridTemplateColumns: cols, gap: '12px', alignItems: 'center', padding: '13px 20px', cursor: 'pointer',
                    borderBottom: '1px solid rgba(255,255,255,0.035)', background: i % 2 ? 'rgba(255,255,255,0.012)' : 'transparent', transition: 'background .15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(211,191,162,0.06)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = i % 2 ? 'rgba(255,255,255,0.012)' : 'transparent'; }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '11px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: t.bg, border: `1px solid ${t.color}40`, color: t.color, fontSize: '11px', fontWeight: 800, letterSpacing: '0.5px' }}>
                      {initials(c.name)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: P.ivory, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name || 'Guest'}</div>
                      <div style={{ marginTop: '2px', fontFamily: P.mono, fontSize: '11px', color: P.muted }}>{c.phone}</div>
                    </div>
                  </div>
                  <div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '999px',
                      background: t.bg, border: `1px solid ${t.color}40`, color: t.color, fontSize: '10px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                      {segIcon(c.segment, 11)}{t.label}
                    </span>
                  </div>
                  <div style={{ fontFamily: P.mono, fontSize: '13px', fontWeight: 700, color: P.brass }}>{c.visitCount ?? 0}</div>
                  <div style={{ fontFamily: P.mono, fontSize: '13px', fontWeight: 700, color: P.brass }}>{money(c.totalSpend)}</div>
                  <div style={{ fontFamily: P.mono, fontSize: '12px', color: P.muted }}>{money(c.avgOrderValue)}</div>
                  <div style={{ fontSize: '12px', color: ls.alert ? P.gold : P.ivory }}>{ls.text}</div>
                  <div style={{ fontSize: '12px', color: P.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.topDish || '-'}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── GUEST PROFILE PANEL ── */}
      <AnimatePresence>
        {customerProfile && (
          <>
            <motion.div key="cust-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setCustomerProfile(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)', zIndex: 1000 }} />
            <motion.aside key="cust-panel" initial={{ x: 460 }} animate={{ x: 0 }} exit={{ x: 460 }} transition={{ type: 'tween', duration: 0.26 }}
              style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: '440px', maxWidth: '100vw', zIndex: 1001, display: 'flex', flexDirection: 'column',
                background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderLeft: `1px solid ${P.line}`, boxShadow: '-30px 0 60px rgba(0,0,0,0.5)' }}>
              {(() => {
                const cust = customerProfile.customer || {};
                const t = seg(cust.segment);
                const ls = lastSeen(customerProfile.daysSinceVisit);
                return (
                  <>
                    <div style={{ padding: '26px 26px 20px', borderBottom: `1px solid ${P.line}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                          <div style={{ width: '52px', height: '52px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            background: t.bg, border: `1px solid ${t.color}55`, color: t.color, fontSize: '15px', fontWeight: 800 }}>{initials(cust.name)}</div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontFamily: P.serif, fontSize: '20px', color: P.ivory, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cust.name || 'Guest'}</div>
                            <div style={{ marginTop: '3px', fontFamily: P.mono, fontSize: '12px', color: P.muted }}>{cust.phone}</div>
                            {cust.segment && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '8px', padding: '3px 10px', borderRadius: '999px',
                                background: t.bg, border: `1px solid ${t.color}40`, color: t.color, fontSize: '10px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                                {segIcon(cust.segment, 11)}{t.label}
                              </span>
                            )}
                          </div>
                        </div>
                        <button type="button" aria-label="Close" onClick={() => setCustomerProfile(null)}
                          style={{ width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0, background: 'transparent', border: `1px solid ${P.line}`, color: P.muted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <X size={15} />
                        </button>
                      </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '22px 26px 40px' }} className="custom-scroll">
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '22px' }}>
                        {[
                          { l: 'Visits', v: cust.visitCount ?? 0 },
                          { l: 'Total spent', v: money(cust.totalSpend) },
                          { l: 'Average order', v: money(customerProfile.avgOrderValue) },
                          { l: 'Last visit', v: ls.text },
                        ].map(s => (
                          <div key={s.l} style={{ padding: '14px', borderRadius: '13px', background: P.well, border: `1px solid ${P.lineSoft}` }}>
                            <div style={{ fontFamily: P.mono, fontSize: s.l === 'Last visit' ? '13px' : '18px', fontWeight: 800, color: P.brass }}>{s.v}</div>
                            <div style={{ marginTop: '5px', fontSize: '9.5px', letterSpacing: '1.2px', textTransform: 'uppercase', color: P.muted, fontWeight: 700 }}>{s.l}</div>
                          </div>
                        ))}
                      </div>

                      {profileDishes.length > 0 && (
                        <div style={{ marginBottom: '24px' }}>
                          <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: P.gold, fontWeight: 800, marginBottom: '12px' }}>Favourite dishes</div>
                          {profileDishes.slice(0, 5).map((d, i) => (
                            <div key={d.name} style={{ marginBottom: '12px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: P.ivory, marginBottom: '6px' }}>
                                <span>{d.name}</span>
                                <span style={{ fontFamily: P.mono, color: P.muted }}>{d.count}×</span>
                              </div>
                              <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${Math.round(((Number(d.count) || 0) / topDishCount) * 100)}%`, borderRadius: '3px',
                                  background: i === 0 ? `linear-gradient(90deg, ${P.gold}, ${P.brass})` : 'rgba(211,191,162,0.35)' }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {(customerProfile.recentOrders || []).length === 0 && profileDishes.length === 0 && (
                        <div style={{ padding: '26px 18px', textAlign: 'center', borderRadius: '14px', background: P.well, border: `1px solid ${P.lineSoft}` }}>
                          <div style={{ fontFamily: P.serif, fontSize: '16px', color: P.ivory }}>No visits recorded yet</div>
                          <div style={{ marginTop: '6px', fontSize: '12px', color: P.muted }}>Visit history and favourite dishes appear after the first settled bill.</div>
                        </div>
                      )}
                      {(customerProfile.recentOrders || []).length > 0 && (
                        <div>
                          <div style={{ fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: P.gold, fontWeight: 800, marginBottom: '12px' }}>Recent visits</div>
                          {customerProfile.recentOrders.slice(0, 6).map(o => {
                            const d = new Date(o.createdAt);
                            const dateText = Number.isNaN(d.getTime()) ? '-' : d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
                            return (
                              <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '13px 14px', marginBottom: '8px',
                                borderRadius: '12px', background: P.well, border: `1px solid ${P.lineSoft}` }}>
                                <div>
                                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: P.ivory }}>{/^\d+$/.test(String(o.tableNumber)) ? `Table ${o.tableNumber}` : String(o.tableNumber || 'Counter')} · {o.items?.length || 0} {(o.items?.length || 0) === 1 ? 'item' : 'items'}</div>
                                  <div style={{ marginTop: '3px', fontSize: '11px', color: P.muted }}>{dateText}</div>
                                </div>
                                <div style={{ fontFamily: P.mono, fontWeight: 800, color: P.brass, fontSize: '13px' }}>{money(o.billDetails?.grandTotal)}</div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
})()
  );
}
