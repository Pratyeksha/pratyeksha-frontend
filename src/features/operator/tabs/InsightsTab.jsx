// Operator screen "insights". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import RollText from '../../../shared/ui/RollText.jsx';
import axios from 'axios';
import { BkArea } from '../../owner/ownerCharts.jsx';
import { motion } from 'motion/react';
import { Sparkles, Flame, ReceiptIndianRupee, Clock3, AlertTriangle, Package, CheckCircle2, ReceiptText, Lightbulb, TrendingUp, Activity, Timer, Award, Zap, Users, UserCheck, ShoppingBag, ArrowUp, ArrowDown, Calendar, CalendarClock, Percent, Star, Repeat, Puzzle, XCircle, Layers, Truck, Trash2, TrendingDown, User, Globe, Wallet, CreditCard, ClipboardCheck } from 'lucide-react';
import { BASE_URL, OpDonut, styles } from '../operatorShared.jsx';
import { fmtMin } from '../../../shared/lib/ist.js';

export default function InsightsTab({
  SectionHeader, _cgstPct, _sgstPct, _totalGstPct, advancedStats, aggregatorAnalytics, aiBrain,
  analytics, categoryRankings, currentMonthAnalytics, dailyRows, extraAnalytics, fetchMonthlySalary,
  filteredStaff, hourlyAnalytics, insightsData, inventory, istTodayStr, monthlySalaryRecords,
  profitabilityData, renderMonthHeatmap, showNotif, staffEfficiency, stats, tenantId, trendsData,
  viewDate, waitlistAnalytics, wastageAnalytics
}) {
  return (
    <motion.div
  key="insights"
  initial={false}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
  style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '100px', width: '100%' }}
>

{/* ════════════════════════════════════════
    SECTION HEADER COMPONENT (inline helper)
════════════════════════════════════════ */}
{(() => {
  // Reusable premium section header used throughout this tab
  const SH = ({ icon, title, sub }) => (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      margin: '36px 0 18px', paddingBottom: '14px',
      borderBottom: '1px solid rgba(211,191,162,0.1)'
    }}>
      <div style={{
        width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
        background: 'rgba(211,191,162,0.07)', border: '1px solid rgba(211,191,162,0.18)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d3bfa2'
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: '0.72rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '2px' }}>{title}</div>
        {sub && <div style={{ fontSize: '0.52rem', color: 'rgba(255,255,255,0.25)', marginTop: '2px', fontWeight: '500' }}>{sub}</div>}
      </div>
    </div>
  );

  // Reusable stat card
  const SC = ({ label, value, sub, c = '#fff', accent = false }) => (
    <div style={{
      background: accent ? 'linear-gradient(165deg, rgba(211,191,162,0.1) 0%, rgba(211,191,162,0.04) 100%)' : 'linear-gradient(165deg, #0f0f0f 0%, #070707 100%)',
      border: `1px solid ${accent ? 'rgba(211,191,162,0.28)' : 'rgba(255,255,255,0.07)'}`,
      borderRadius: '13px', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '5px',
      boxShadow: accent ? '0 6px 18px rgba(211,191,162,0.06), inset 0 1px 0 rgba(255,255,255,0.03)' : 'inset 0 1px 0 rgba(255,255,255,0.02)',
      transition: 'transform 0.15s, border-color 0.15s'
    }}>
      <div style={{ fontSize: '0.46rem', fontWeight: '900', color: 'rgba(255,255,255,0.24)', letterSpacing: '2px', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: '1.32rem', fontWeight: '900', color: c, fontFamily: 'monospace', letterSpacing: '-0.5px', lineHeight: 1.05 }}><RollText text={value} /></div>
      {sub && <div style={{ fontSize: '0.48rem', color: 'rgba(255,255,255,0.22)', fontWeight: '500' }}>{sub}</div>}
    </div>
  );

  // Reusable biCard container
  const BC = ({ children, style = {} }) => (
    <div style={{
      background: 'linear-gradient(165deg, #0d0d0d 0%, #070707 100%)', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '16px', padding: '20px', boxShadow: '0 8px 24px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.02)', ...style
    }}>{children}</div>
  );

  // Reusable biTitle
  const BT = ({ icon, children, right }) => (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: '18px', paddingBottom: '13px',
      borderBottom: '1px solid rgba(255,255,255,0.06)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d3bfa2' }}>
        {icon}
        <span style={{ fontSize: '0.6rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '2px', textTransform: 'uppercase' }}>{children}</span>
      </div>
      {right && <div style={{ fontSize: '0.5rem', color: 'rgba(255,255,255,0.2)', fontWeight: '700' }}>{right}</div>}
    </div>
  );

  // "Today" is a fixed, unambiguous concept — it must never move just because the
  // operator is browsing a different month elsewhere (e.g. picking a payroll month).
  // Computed directly from the full analytics array, not the viewDate-filtered one.
  const todayRev = (analytics || [])
    .filter(d => d._id === istTodayStr)
    .reduce((a, b) => a + (b.revenue || 0), 0);
  const monthOrders = currentMonthAnalytics.reduce((a, b) => a + (b.count || 0), 0);

  return (
    <>

    {/* ════ AI BRAIN PANEL ════ */}
    {aiBrain && (
      <div style={{
        background: 'linear-gradient(135deg, #0d0d0d 0%, #0d0d0d 100%)',
        border: '1px solid rgba(211,191,162,0.2)', borderRadius: '18px',
        padding: '20px', marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(211,191,162,0.08)', border: '1px solid rgba(211,191,162,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={15} color="#d3bfa2" strokeWidth={1.4} />
            </div>
            <div>
<div style={{ fontSize: '0.72rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '2px', textTransform: 'uppercase' }}>Today's forecast</div>
              <div style={{ fontSize: '0.5rem', color: 'rgba(211,191,162,0.6)', marginTop: '3px' }}>{aiBrain.dayOfWeek} · AI-powered daily forecast</div>
            </div>
          </div>
          <div style={{ fontSize: '0.5rem', color: 'rgba(255,255,255,0.18)', fontFamily: 'monospace' }}>
            {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginBottom: '14px' }}>
          {[
            { icon: <Flame size={13} color="#d3bfa2" strokeWidth={1.5} />, label: 'Expected Orders', value: aiBrain.predictedOrders ?? '—' },
            { icon: <ReceiptIndianRupee size={13} color="#d3bfa2" strokeWidth={1.5} />, label: 'Est. Revenue', value: `₹${(aiBrain.predictedRevenue || 0).toLocaleString()}` },
            { icon: <Clock3 size={13} color="#d3bfa2" strokeWidth={1.5} />, label: 'Peak Window', value: aiBrain.peakWindow ?? '—' },
          ].map(({ icon, label, value }) => (
            <div key={label} style={{
              background: 'rgba(211,191,162,0.04)', border: '1px solid rgba(211,191,162,0.1)',
              borderRadius: '11px', padding: '13px', textAlign: 'center'
            }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>{icon}</div>
              <div style={{ color: '#d3bfa2', fontWeight: '900', fontSize: '0.92rem', letterSpacing: '-0.3px' }}>{value}</div>
              <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.48rem', marginTop: '3px', letterSpacing: '0.3px' }}>{label}</div>
            </div>
          ))}
        </div>

        {aiBrain.risks?.length > 0 && (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '0.48rem', fontWeight: '900', color: 'rgba(255,255,255,0.2)', letterSpacing: '2px', marginBottom: '7px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <AlertTriangle size={9} color="rgba(201,170,136,0.6)" strokeWidth={2} />
              STOCK RISKS
            </div>
            {aiBrain.risks.slice(0, 3).map(r => (
              <div key={r.itemName} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 12px', marginBottom: '5px',
                background: 'rgba(201,170,136,0.05)', border: '1px solid rgba(201,170,136,0.15)', borderRadius: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <AlertTriangle size={11} color="#c9aa88" strokeWidth={2} />
                  <span style={{ color: '#c9aa88', fontSize: '0.68rem', fontWeight: '700' }}>{r.itemName} may run short</span>
                </div>
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.6rem', fontFamily: 'monospace' }}>
                  {r.required}{r.unit} needed · {r.currentStock}{r.unit} left
                </span>
              </div>
            ))}
          </div>
        )}

        {aiBrain.ingredientRequirements?.length > 0 && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
            <div style={{ fontSize: '0.48rem', color: 'rgba(255,255,255,0.2)', fontWeight: '900', letterSpacing: '2px', marginBottom: '9px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Package size={9} color="rgba(255,255,255,0.2)" strokeWidth={2} />
              TODAY'S PREP ESTIMATES
            </div>
            {aiBrain.ingredientRequirements.slice(0, 5).map(ing => (
              <div key={ing.itemName} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.7rem' }}>{ing.itemName}</span>
                <span style={{ color: '#d3bfa2', fontSize: '0.7rem', fontWeight: '800', fontFamily: 'monospace' }}>{ing.required?.toFixed(1)} {ing.unit}</span>
              </div>
            ))}
          </div>
        )}

        {!aiBrain.risks?.length && !aiBrain.ingredientRequirements?.length && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 12px', background: 'rgba(211,191,162,0.03)', border: '1px solid rgba(211,191,162,0.07)', borderRadius: '8px' }}>
            <CheckCircle2 size={12} color="rgba(211,191,162,0.4)" strokeWidth={2} />
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.66rem' }}>All ingredients sufficient for today's predicted volume.</span>
          </div>
        )}
      </div>
    )}

    {/* ════ KPI STRIP ════ */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: '10px', marginBottom: '24px' }}>
      <SC label="Monthly Revenue"  value={`₹${stats.revenue.toLocaleString()}`}   sub={viewDate.toLocaleString('en-IN',{month:'short',year:'numeric'})} accent c="#d3bfa2" />
      <SC label="Today Revenue"    value={`₹${todayRev.toLocaleString()}`}         sub="Live settlements" />
      <SC label="Total Orders"     value={monthOrders.toLocaleString()}             sub={`Settled bills · ${viewDate.toLocaleString('en-IN',{month:'short',year:'numeric'})}`} />
      <SC label="Total Discount"   value={`₹${currentMonthAnalytics.reduce((a,b)=>a+(b.discount||0),0).toLocaleString()}`} sub={`Given · ${viewDate.toLocaleString('en-IN',{month:'short',year:'numeric'})}`} />
      <SC label="Avg Order Value"  value={`₹${stats.avg}`}                         sub="Per settled bill" />
    </div>

    {/* ════ VISUAL CHARTS ════ */}
    {(() => {
      const GOLD = '#d3bfa2';
      const money = v => v >= 100000 ? `₹${(v/100000).toFixed(1)}L` : v >= 1000 ? `₹${(v/1000).toFixed(1)}k` : `₹${Math.round(v)}`;
      const daily = dailyRows.map(d => ({ date: d._id, revenue: d.revenue || 0 }));
      const card = { background: 'linear-gradient(165deg, #0d0d0d 0%, #070707 100%)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: 18 };
      const ttl = { fontSize: '0.6rem', fontWeight: 900, color: GOLD, letterSpacing: 2, marginBottom: 4 };
      const sub = { fontSize: '0.55rem', color: 'rgba(255,255,255,0.3)', marginBottom: 12 };
      const empty = <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.25)', fontSize: '0.7rem' }}>No data yet</div>;
      return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 14, marginBottom: 24 }}>
          <div style={{ ...card, gridColumn: '1 / -1' }}>
            <div style={ttl}>DAILY REVENUE</div>
            <div style={sub}>{viewDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' })} · settled bills</div>
            {daily.length === 0 ? empty : (
              <BkArea data={daily} yKey="revenue" label="Revenue" valueFormat={(v) => `\u20B9${Math.round(v).toLocaleString('en-IN')}`} axisFormat={money} height={220} />
            )}
          </div>
        </div>
      );
    })()}

    {/* ════ SMART DIGEST ════ */}
    <div style={{
      background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.15)',
      borderLeft: '3px solid #d3bfa2', borderRadius: '14px',
      padding: '18px 20px', marginBottom: '24px',
      display: 'flex', gap: '14px', alignItems: 'flex-start'
    }}>
      <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(211,191,162,0.08)', border: '1px solid rgba(211,191,162,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Sparkles size={14} color="#d3bfa2" strokeWidth={1.5} />
      </div>
      <div>
        <div style={{ fontSize: '0.48rem', fontWeight: '900', color: 'rgba(211,191,162,0.4)', letterSpacing: '2px', marginBottom: '7px' }}>SMART DIGEST</div>
        <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(255,255,255,0.65)', fontWeight: '400', lineHeight: 1.65 }}>{insightsData.digest}</p>
      </div>
    </div>

    {/* ════ GST + P&L ════ */}
    {stats.revenue > 0 && (() => {
      const monthlyRevenue      = stats.revenue;
      const taxableRevenue      = monthlyRevenue / (1 + _totalGstPct);
      const cgst5               = taxableRevenue * _cgstPct;
      const sgst5               = taxableRevenue * _sgstPct;
      const totalGst5           = cgst5 + sgst5;
      const netRevenueAfterGst5 = monthlyRevenue - totalGst5;
      const ingredientCost      = profitabilityData.reduce((a,b)=>a+(b.totalIngredientCost||0),0) + (extraAnalytics?.totalCost||0);
      const monthStr            = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
      const payrollCost         = staffEfficiency.reduce((a,s)=>{
        const rec = monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);
        return a + (Number(rec?.netSalary ?? rec?.baseSalary ?? s.baseSalary)||0);
      },0);
      const grossAfterGst = netRevenueAfterGst5 - ingredientCost;
      const netAfterAll   = grossAfterGst - payrollCost;
      const estimatedAnnual = monthlyRevenue * 12;
      const isCompositionEligible = estimatedAnnual < 15000000;
      const now = new Date();
      const _todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // whole days: a midnight deadline vs the current time hid "due today"
      const nextGstr1  = new Date(now.getFullYear(), now.getMonth()+(now.getDate()>11?1:0), 11);
      const nextGstr3B = new Date(now.getFullYear(), now.getMonth()+(now.getDate()>20?1:0), 20);
      const daysToGstr1  = Math.round((nextGstr1 - _todayMid)/86400000);
      const daysToGstr3B = Math.round((nextGstr3B - _todayMid)/86400000);

      return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '14px', marginBottom: '24px' }}>

          {/* GST Card */}
          <BC>
            <BT icon={<ReceiptText size={14} strokeWidth={1.5}/>} right={viewDate.toLocaleString('en-IN',{month:'short',year:'numeric'}).toUpperCase()}>
              GST LIABILITY
            </BT>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
              {[
                { l:`CGST @ ${(_cgstPct*100).toFixed(2).replace(/\.00$/, '')}%`,  v:Math.round(cgst5),              c:'rgba(255,255,255,0.8)' },
                { l:`SGST @ ${(_sgstPct*100).toFixed(2).replace(/\.00$/, '')}%`,  v:Math.round(sgst5),              c:'rgba(255,255,255,0.8)' },
                { l:'TOTAL GST DUE',v:Math.round(totalGst5),          c:'#fff', bold:true },
                { l:'NET REVENUE',  v:Math.round(netRevenueAfterGst5), c:'rgba(211,191,162,0.7)' },
              ].map(s=>(
                <div key={s.l} style={{ padding:'12px 13px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'10px' }}>
                  <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'6px' }}>{s.l}</div>
                  <div style={{ fontSize: s.bold?'1rem':'0.9rem', fontWeight:'900', color:s.c, fontFamily:'monospace' }}>₹{s.v.toLocaleString()}</div>
                </div>
              ))}
            </div>

            {/* Revenue bar */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display:'flex', height:'7px', borderRadius:'4px', overflow:'hidden', gap:'1px' }}>
                <div style={{ flex:1, background:'rgba(211,191,162,0.35)', borderRadius:'4px 0 0 4px' }} title={`Net: ₹${Math.round(netRevenueAfterGst5).toLocaleString()}`} />
                <div style={{ width:'2.5%', background:'#d9c8a6' }} />
                <div style={{ width:'2.5%', background:'#bda88a', borderRadius:'0 4px 4px 0' }} />
              </div>
              <div style={{ display:'flex', gap:'14px', marginTop:'6px' }}>
                {[{c:'rgba(211,191,162,0.35)',l:'Net Revenue'},{c:'#d9c8a6',l:'CGST'},{c:'#bda88a',l:'SGST'}].map(s=>(
                  <div key={s.l} style={{ display:'flex', alignItems:'center', gap:'4px' }}>
                    <div style={{ width:'7px', height:'7px', borderRadius:'2px', background:s.c, flexShrink:0 }} />
                    <span style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.25)', fontWeight:'600' }}>{s.l}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Filing deadlines */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'12px' }}>
              {[
                { label:'GSTR-1', desc:'Outward supplies', date:nextGstr1.toLocaleDateString('en-IN',{day:'numeric',month:'short'}), days:daysToGstr1 },
                { label:'GSTR-3B', desc:'Summary + payment', date:nextGstr3B.toLocaleDateString('en-IN',{day:'numeric',month:'short'}), days:daysToGstr3B },
              ].map(s=>(
                <div key={s.label} style={{ padding:'11px 13px', background: s.days<=5?'rgba(201,170,136,0.05)':'rgba(255,255,255,0.02)', border:`1px solid ${s.days<=5?'rgba(201,170,136,0.2)':'rgba(255,255,255,0.06)'}`, borderRadius:'10px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'4px' }}>
                    <span style={{ fontSize:'0.65rem', fontWeight:'900', color: s.days<=5?'#c9aa88':'#d3bfa2' }}>{s.label}</span>
                    <span style={{ fontSize:'0.48rem', fontWeight:'900', padding:'2px 7px', borderRadius:'4px', background: s.days<=5?'rgba(201,170,136,0.1)':'rgba(211,191,162,0.06)', color: s.days<=5?'#c9aa88':'rgba(211,191,162,0.5)' }}>{s.days}d</span>
                  </div>
                  <div style={{ fontSize:'0.5rem', color:'rgba(255,255,255,0.2)' }}>{s.desc}</div>
                  <div style={{ fontSize:'0.55rem', color:'rgba(255,255,255,0.35)', fontWeight:'700', marginTop:'3px' }}>Due {s.date}</div>
                </div>
              ))}
            </div>

            {/* Composition eligibility */}
            <div style={{ padding:'10px 12px', background: isCompositionEligible?'rgba(211,191,162,0.04)':'rgba(211,191,162,0.03)', border:`1px solid ${isCompositionEligible?'rgba(211,191,162,0.15)':'rgba(211,191,162,0.08)'}`, borderRadius:'8px', display:'flex', gap:'8px', alignItems:'flex-start' }}>
              <Lightbulb size={12} color="rgba(211,191,162,0.5)" strokeWidth={1.8} style={{ marginTop:'1px', flexShrink:0 }} />
              <div>
                <div style={{ fontSize:'0.5rem', color: isCompositionEligible?'#d3bfa2':'rgba(211,191,162,0.5)', fontWeight:'900', marginBottom:'3px' }}>
                  {isCompositionEligible ? 'COMPOSITION SCHEME ELIGIBLE' : 'REGULAR GST REGIME'}
                </div>
                <div style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.3)', lineHeight:1.5 }}>
                  Est. annual ₹{Math.round(estimatedAnnual/100000).toLocaleString()}L ·{' '}
                  {isCompositionEligible ? 'Consult your CA about simplified filing.' : 'Annual turnover exceeds ₹1.5Cr threshold.'}
                </div>
              </div>
            </div>
          </BC>

          {/* P&L Card */}
          <BC>
            <BT icon={<TrendingUp size={14} strokeWidth={1.5}/>}>P&L SUMMARY</BT>
            {[
              { l:'TOTAL REVENUE',            v:monthlyRevenue,           sign:'',  bold:false },
              { l:`— GST PAID (${(_totalGstPct*100).toFixed(2).replace(/\.00$/, '')}%)`,           v:-totalGst5,               sign:'-', bold:false },
              { l:'NET REVENUE',              v:netRevenueAfterGst5,      sign:'',  bold:true  },
              { l:'— INGREDIENT COST',         v:-ingredientCost,          sign:'-', bold:false },
              { l:'GROSS PROFIT',             v:grossAfterGst,            sign:'',  bold:true  },
              ...(payrollCost>0?[
                { l:'— STAFF PAYROLL',         v:-payrollCost,             sign:'-', bold:false },
                { l:'NET PROFIT',             v:netAfterAll,              sign:'',  bold:true, net:true },
              ]:[])
            ].map((s,i)=>(
              <div key={i} style={{
                display:'flex', justifyContent:'space-between', alignItems:'center',
                padding: s.bold?'9px 11px':'6px 11px', marginBottom: s.bold?'4px':'0',
                background: s.bold?'rgba(255,255,255,0.025)':'transparent',
                border: s.bold?'1px solid rgba(255,255,255,0.05)':'none',
                borderRadius: s.bold?'8px':'0',
                borderBottom: !s.bold?'1px solid rgba(255,255,255,0.04)':undefined,
              }}>
                <span style={{ fontSize: s.bold?'0.62rem':'0.6rem', color: s.bold?'rgba(255,255,255,0.5)':'rgba(255,255,255,0.25)', fontWeight:'800', letterSpacing:'0.3px' }}>{s.l}</span>
                <span style={{ fontSize: s.bold?'0.88rem':'0.75rem', fontWeight:'900', fontFamily:'monospace', color: s.net ? (netAfterAll>=0?'#d3bfa2':'rgba(201,170,136,0.8)') : s.bold?'#d3bfa2':'rgba(255,255,255,0.6)' }}>
                  {s.sign&&s.v<0?'-':''}₹{Math.abs(Math.round(s.v)).toLocaleString()}
                </span>
              </div>
            ))}

            {/* Profit & Loss bar */}
            {profitabilityData.length > 0 && (() => {
              const totalRev2 = profitabilityData.reduce((a,b)=>a+(b.totalRevenue||0),0);
              const totalCost2 = profitabilityData.reduce((a,b)=>a+(b.totalIngredientCost||0),0);
              const fcPct = totalRev2>0 ? Math.round((totalCost2/totalRev2)*100) : 0;
              return (
                <div style={{ marginTop:'14px', padding:'12px 13px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'9px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                    <span style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px' }}>FOOD COST RATIO</span>
                    <span style={{ fontSize:'0.55rem', fontWeight:'900', color: fcPct>40?'rgba(211,191,162,0.8)':'rgba(211,191,162,0.7)', fontFamily:'monospace' }}>{fcPct}%</span>
                  </div>
                  <div style={{ height:'5px', background:'rgba(255,255,255,0.06)', borderRadius:'3px', overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${Math.min(fcPct,100)}%`, background: fcPct>40?'rgba(211,191,162,0.6)':'rgba(211,191,162,0.5)', borderRadius:'3px', transition:'width 0.4s ease' }} />
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', marginTop:'4px' }}>
                    <span style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.15)' }}>IDEAL &lt;35%</span>
                    <span style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.15)' }}>HIGH &gt;40%</span>
                  </div>
                </div>
              );
            })()}
          </BC>
        </div>
      );
    })()}

    {/* ════════════════════════════════
        SECTION 1 — TODAY'S PULSE
    ════════════════════════════════ */}
    <SectionHeader
      icon={<Activity size={16}/>}
      title={(() => {
        const istNow = new Date(new Date().getTime() + 330*60*1000);
        const isCurr = viewDate.getFullYear()===istNow.getUTCFullYear() && viewDate.getMonth()===istNow.getUTCMonth();
        return isCurr ? "Today's Pulse" : `${viewDate.toLocaleString('default',{month:'long'})} Pulse`;
      })()}
      subtitle="Live operational signals — act on these now"
    />

    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'14px' }}>

      {/* Peak Hour */}
      <BC>
        <BT icon={<Timer size={14} strokeWidth={1.5}/>}>PEAK HOUR INTENSITY</BT>
        {hourlyAnalytics.hourly.length > 0 ? (() => {
          const maxO = Math.max(...hourlyAnalytics.hourly.map(d=>d.orderCount),1);
          const peak = hourlyAnalytics.hourly.reduce((a,b)=>b.orderCount>a.orderCount?b:a, hourlyAnalytics.hourly[0]);
          const total = hourlyAnalytics.hourly.reduce((a,b)=>a+b.orderCount,0);
          const totalRev = hourlyAnalytics.hourly.reduce((a,b)=>a+b.revenue,0);
          const fmt = h => h===0?'12am':h===12?'12pm':h<12?`${h}am`:`${h-12}pm`;
          const colBar = c => { const r=c/maxO; return r===0?'rgba(255,255,255,0.04)':r<0.25?'rgba(211,191,162,0.15)':r<0.5?'rgba(211,191,162,0.35)':r<0.75?'rgba(211,191,162,0.6)':'#d3bfa2'; };
          const operatingHours = hourlyAnalytics.hourly.filter(h=>h.hour>=8&&h.hour<=23);
          const deadHours = operatingHours.filter(h=>h.orderCount===0);
          const avgRevPerHour = total>0 ? Math.round(totalRev/Math.max(1,operatingHours.filter(h=>h.orderCount>0).length)) : 0;
          const peakRevenue = hourlyAnalytics.hourly.find(h=>h.hour===peak?.hour)?.revenue||0;
          const topHours = [...hourlyAnalytics.hourly].sort((a,b)=>b.revenue-a.revenue).slice(0,3);
          const slowHours = operatingHours.filter(h=>h.orderCount>0&&h.orderCount<(maxO*0.25));

          return (
            <>
              {/* KPI mini strip */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px', marginBottom:'14px' }}>
                {[
                  { l:'TOTAL ORDERS', v:`${total}` },
                  { l:'PEAK HOUR',    v:fmt(peak?.hour||0) },
                  { l:'DEAD HOURS',   v:`${deadHours.length}h`, c: deadHours.length>4?'rgba(211,191,162,0.7)':'rgba(211,191,162,0.7)' }
                ].map(s=>(
                  <div key={s.l} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'9px', padding:'10px 11px' }}>
                    <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1px', marginBottom:'4px' }}>{s.l}</div>
                    <div style={{ fontSize:'0.88rem', fontWeight:'900', color: s.c||'#d3bfa2', fontFamily:'monospace' }}>{s.v}</div>
                  </div>
                ))}
              </div>

              {/* Bar chart */}
              <div style={{ position:'relative', height:'65px', marginBottom:'4px' }}>
                <div style={{ display:'flex', alignItems:'flex-end', gap:'2px', height:'65px' }}>
                  {hourlyAnalytics.hourly.map(d=>(
                    <div key={d.hour} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', height:'100%', justifyContent:'flex-end' }}>
                      <div
                        title={`${fmt(d.hour)}: ${d.orderCount} orders · ₹${d.revenue}`}
                        style={{ width:'100%', minWidth:0, height:`${Math.max(3,Math.round((d.orderCount/maxO)*100))}%`, background:colBar(d.orderCount), borderRadius:'3px 3px 0 0', position:'relative' }}>
                        {d.hour===peak?.hour && (
                          <div style={{ position:'absolute', top:'-14px', left:'50%', transform:'translateX(-50%)', fontSize:'0.44rem', color:'#d3bfa2', fontWeight:'900', whiteSpace:'nowrap' }}>PEAK</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display:'flex', gap:'2px', marginBottom:'14px' }}>
                {hourlyAnalytics.hourly.map(d=>(
                  <div key={d.hour} style={{ flex:1, textAlign:'center', fontSize:'0.42rem', color: d.hour%3===0?'rgba(255,255,255,0.2)':'transparent', minWidth:0 }}>
                    {fmt(d.hour)}
                  </div>
                ))}
              </div>

              {/* Top revenue hours */}
              <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', paddingTop:'13px', marginBottom:'12px' }}>
                <div style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'9px', display:'flex', alignItems:'center', gap:'6px' }}>
                  <Award size={10} color="#d3bfa2" />
                  TOP REVENUE HOURS
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'7px' }}>
                  {topHours.map((h,i)=>(
                    <div key={h.hour} style={{
                      background:'rgba(255,255,255,0.02)',
                      border:`1px solid ${i===0?'rgba(211,191,162,0.3)':'rgba(255,255,255,0.06)'}`,
                      borderTop:`2px solid ${i===0?'#d3bfa2':i===1?'rgba(211,191,162,0.4)':'rgba(255,255,255,0.1)'}`,
                      borderRadius:'9px', padding:'10px'
                    }}>
                      <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', marginBottom:'4px' }}>{i===0?'1ST':i===1?'2ND':'3RD'}</div>
                      <div style={{ fontSize:'0.95rem', fontWeight:'900', color: i===0?'#d3bfa2':'rgba(255,255,255,0.6)', fontFamily:'monospace' }}>{fmt(h.hour)}</div>
                      <div style={{ fontSize:'0.65rem', color:'rgba(211,191,162,0.6)', fontWeight:'800', marginTop:'2px' }}>₹{h.revenue.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>

              {slowHours.length > 0 && (
                <div style={{ padding:'9px 11px', background:'rgba(211,191,162,0.04)', border:'1px solid rgba(211,191,162,0.15)', borderRadius:'8px', display:'flex', gap:'7px', alignItems:'flex-start' }}>
                  <Zap size={11} color="rgba(211,191,162,0.6)" strokeWidth={2} style={{ flexShrink:0, marginTop:'1px' }} />
                  <span style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.3)', lineHeight:1.55 }}>
                    Slow hours: {slowHours.slice(0,3).map(h=>fmt(h.hour)).join(', ')} — consider happy hour promos
                  </span>
                </div>
              )}
            </>
          );
        })() : (
          <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'40px', paddingBottom:'20px' }}>No orders today</div>
        )}
      </BC>

      {/* Counter & Waitlist */}
      <BC>
        <BT icon={<Users size={14} strokeWidth={1.5}/>}>COUNTER & WAITLIST — TODAY</BT>
        {waitlistAnalytics ? (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'12px' }}>
              {[
                { l:'GROUPS TODAY',  v:waitlistAnalytics.today.total,   c:'#d3bfa2',  icon:<Users size={13}/> },
                { l:'SEATED',        v:waitlistAnalytics.today.seated,  c:'rgba(211,191,162,0.7)', icon:<UserCheck size={13}/> },
                { l:'PICKUP',        v:waitlistAnalytics.today.pickup,  c:'rgba(255,255,255,0.5)', icon:<ShoppingBag size={13}/> },
                { l:'STILL WAITING', v:waitlistAnalytics.today.waiting, c:'rgba(211,191,162,0.7)',   icon:<Timer size={13}/> },
              ].map(s=>(
                <div key={s.l} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'11px', padding:'13px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'7px', color:s.c }}>{s.icon}<span style={{ fontSize:'0.44rem', fontWeight:'900', letterSpacing:'1.2px' }}>{s.l}</span></div>
                  <div style={{ fontSize:'1.5rem', fontWeight:'900', color:s.c, lineHeight:1, fontFamily:'monospace' }}><RollText text={s.v} /></div>
                </div>
              ))}
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'12px' }}>
              <div style={{ padding:'11px 13px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'10px' }}>
                <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1px', marginBottom:'5px' }}>WALK-AWAYS</div>
                <div style={{ fontSize:'1.15rem', fontWeight:'900', color: waitlistAnalytics.today.walked>0?'rgba(201,170,136,0.7)':'rgba(211,191,162,0.5)', fontFamily:'monospace' }}>
                  {waitlistAnalytics.today.walked}
                </div>
              </div>
              <div style={{ padding:'11px 13px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'10px' }}>
                <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1px', marginBottom:'5px' }}>AVG WAIT (MONTH)</div>
                <div style={{ fontSize:'1.15rem', fontWeight:'900', fontFamily:'monospace', color: waitlistAnalytics.month.avgWaitMin<15?'rgba(211,191,162,0.7)':waitlistAnalytics.month.avgWaitMin<25?'rgba(255,255,255,0.6)':'rgba(201,170,136,0.6)' }}>
                  {waitlistAnalytics.month.avgWaitMin}m
                </div>
              </div>
            </div>

            {waitlistAnalytics.month.peakHour && (
              <div style={{ padding:'9px 12px', background:'rgba(211,191,162,0.04)', border:'1px solid rgba(211,191,162,0.1)', borderRadius:'8px', fontSize:'0.62rem', color:'rgba(255,255,255,0.3)' }}>
                Peak arrival this month:&nbsp;
                <span style={{ color:'#d3bfa2', fontWeight:'900' }}>
                  {waitlistAnalytics.month.peakHour.hour===0?'12am':waitlistAnalytics.month.peakHour.hour<12?`${waitlistAnalytics.month.peakHour.hour}am`:waitlistAnalytics.month.peakHour.hour===12?'12pm':`${waitlistAnalytics.month.peakHour.hour-12}pm`}
                </span>
                &nbsp;· {waitlistAnalytics.month.peakHour.count} groups
              </div>
            )}
          </>
        ) : (
          <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'40px', paddingBottom:'20px' }}>No waitlist data</div>
        )}
      </BC>
    </div>

    {/* ════════════════════════════════
        SECTION 2 — REVENUE & GROWTH
    ════════════════════════════════ */}
    <SectionHeader icon={<TrendingUp size={16}/>} title="Revenue & Growth" subtitle="How money is moving — month over month" />

    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'14px' }}>

      {/* Revenue Trend */}
      <BC>
        <BT icon={<TrendingUp size={14} strokeWidth={1.5}/>}>REVENUE TREND</BT>
        {trendsData?.revenue ? (() => {
          const { current, previous, growthPct } = trendsData.revenue;
          const isPos = growthPct !== null && Number(growthPct) >= 0;
          const todayRevCalc = hourlyAnalytics.hourly.reduce((a,b)=>a+(b.revenue||0),0);
          return (
            <>
              {[
                { l:'This month',   v:current,      c:'#fff' },
                { l:'Last month',   v:previous,     c:'rgba(255,255,255,0.4)' },
                { l:'Today so far', v:todayRevCalc, c:'#d3bfa2' },
              ].map(s=>(
                <div key={s.l} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize:'0.68rem', color:'rgba(255,255,255,0.3)' }}>{s.l}</span>
                  <span style={{ fontWeight:'900', color:s.c, fontFamily:'monospace' }}>₹{(s.v||0).toLocaleString()}</span>
                </div>
              ))}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', marginBottom:'14px' }}>
                <span style={{ fontSize:'0.68rem', color:'rgba(255,255,255,0.3)' }}>Growth (MoM)</span>
                {growthPct !== null ? (
                  <span style={{ fontSize:'0.82rem', fontWeight:'900', padding:'4px 11px', borderRadius:'6px', display:'inline-flex', alignItems:'center', gap:'5px', background: isPos?'rgba(211,191,162,0.08)':'rgba(201,170,136,0.08)', color: isPos?'#d3bfa2':'rgba(201,170,136,0.8)' }}>
                    {isPos ? <ArrowUp size={12}/> : <ArrowDown size={12}/>} {isPos?'+':''}{growthPct}%
                  </span>
                ) : <span style={{ fontSize:'0.68rem', color:'rgba(255,255,255,0.2)' }}>No prior data</span>}
              </div>

              {/* Payment mode split */}
              {(() => {
                const totalC = analytics.reduce((a,b)=>a+(b.cash||0),0);
                const totalU = analytics.reduce((a,b)=>a+(b.upi||0),0);
                const totalK = analytics.reduce((a,b)=>a+(b.card||0),0);
                const grand = totalC + totalU + totalK;
                if (grand === 0) return null;
                const modes = [
                  { label:'Cash', val:totalC, color:'rgba(211,191,162,0.8)', pct:Math.round((totalC/grand)*100) },
                  { label:'UPI',  val:totalU, color:'rgba(211,191,162,0.5)', pct:Math.round((totalU/grand)*100) },
                  { label:'Card', val:totalK, color:'rgba(211,191,162,0.3)', pct:Math.round((totalK/grand)*100) },
                ];
                return (
                  <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', paddingTop:'13px' }}>
                    <div style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'9px' }}>PAYMENT SPLIT</div>
                    <div style={{ display:'flex', height:'7px', borderRadius:'4px', overflow:'hidden', marginBottom:'10px', gap:'1px' }}>
                      {modes.map(m=><div key={m.label} style={{ width:`${m.pct}%`, background:m.color }}/>)}
                    </div>
                    {modes.map(m=>(
                      <div key={m.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'5px 0' }}>
                        <span style={{ display:'flex', alignItems:'center', gap:'7px', fontSize:'0.66rem', color:'rgba(255,255,255,0.35)' }}>
                          <div style={{ width:'7px', height:'7px', borderRadius:'2px', background:m.color, flexShrink:0 }} /> {m.label}
                        </span>
                        <span style={{ fontSize:'0.7rem', fontWeight:'900', color:'rgba(255,255,255,0.6)', fontFamily:'monospace' }}>₹{m.val.toLocaleString()} <small style={{ color:'rgba(255,255,255,0.2)' }}>({m.pct}%)</small></span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </>
          );
        })() : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'30px' }}>No data yet</div>}
      </BC>

      {/* Weekly Performance */}
      <BC>
        <BT icon={<Calendar size={14} strokeWidth={1.5}/>}>WEEKLY PERFORMANCE</BT>
        {hourlyAnalytics.dayOfWeek.length > 0 ? (() => {
          const maxR = Math.max(...hourlyAnalytics.dayOfWeek.map(d=>d.revenue),1);
          const peak = hourlyAnalytics.dayOfWeek.reduce((a,b)=>b.revenue>a.revenue?b:a, hourlyAnalytics.dayOfWeek[0]);
          const weak = hourlyAnalytics.dayOfWeek.reduce((a,b)=>b.revenue<a.revenue?b:a, hourlyAnalytics.dayOfWeek[0]);
          const totalWeekRev = hourlyAnalytics.dayOfWeek.reduce((a,b)=>a+b.revenue,0);
          const activeDays = hourlyAnalytics.dayOfWeek.filter(d=>d.orders>0).length;
          const avgPerActiveDay = activeDays>0 ? Math.round(totalWeekRev/activeDays) : 0;
          return (
            <>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'7px', marginBottom:'14px' }}>
                {[
                  { l:'BEST DAY',        v:peak.day,                          c:'#d3bfa2' },
                  { l:'AVG / ACTIVE DAY', v:`₹${avgPerActiveDay.toLocaleString()}`, c:'rgba(255,255,255,0.6)' },
                  { l:'SLOWEST DAY',     v:weak.day,                          c:'rgba(255,255,255,0.3)' },
                ].map(s=>(
                  <div key={s.l} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'9px', padding:'10px' }}>
                    <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1px', marginBottom:'4px' }}>{s.l}</div>
                    <div style={{ fontSize:'0.88rem', fontWeight:'900', color:s.c, fontFamily:'monospace' }}>{s.v}</div>
                  </div>
                ))}
              </div>
              {hourlyAnalytics.dayOfWeek.map(d=>{
                const isPk = d.day===peak.day;
                const isWk = d.day===weak.day && d.revenue<peak.revenue;
                const avgOrd = d.orders>0 ? Math.round(d.revenue/d.orders) : 0;
                return (
                  <div key={d.day} style={{ marginBottom:'10px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'3px' }}>
                      <span style={{ width:'30px', fontSize:'0.65rem', color: isPk?'#d3bfa2':isWk?'rgba(255,255,255,0.2)':'rgba(255,255,255,0.35)', fontWeight:'800', flexShrink:0 }}>{d.day}</span>
                      <div style={{ flex:1, height:'7px', background:'rgba(255,255,255,0.05)', borderRadius:'4px', overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${Math.round((d.revenue/maxR)*100)}%`, background: isPk?'#d3bfa2':'rgba(211,191,162,0.25)', borderRadius:'4px', transition:'width 0.5s ease' }} />
                      </div>
                      <span style={{ fontSize:'0.66rem', fontWeight:'900', color: isPk?'#d3bfa2':'rgba(255,255,255,0.5)', minWidth:'65px', textAlign:'right', fontFamily:'monospace' }}>₹{d.revenue.toLocaleString()}</span>
                    </div>
                    <div style={{ display:'flex', paddingLeft:'40px', gap:'12px' }}>
                      <span style={{ fontSize:'0.55rem', color:'rgba(255,255,255,0.2)' }}>{d.orders||0} orders</span>
                      {avgOrd>0 && <span style={{ fontSize:'0.55rem', color:'rgba(255,255,255,0.15)' }}>avg ₹{avgOrd}</span>}
                    </div>
                  </div>
                );
              })}
            </>
          );
        })() : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'40px' }}>No data yet</div>}
      </BC>
    </div>

    {/* Month-end forecast */}
    {currentMonthAnalytics.length > 0 && (() => {
      const today = new Date(new Date().getTime() + 330*60*1000);
      const isCurr = viewDate.getMonth()===today.getUTCMonth() && viewDate.getFullYear()===today.getUTCFullYear();
      if (!isCurr) return null;
      const dayOfMonth = today.getUTCDate();
      const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth()+1, 0).getDate();
      // One entry per DATE. Rows can be split by order source (dine-in / online ...), so per-row values made the daily average and the
      // "best day" too small; today's unfinished day also dragged the average down, so it is left out when earlier days exist.
      const todayKeyFc = today.toISOString().split('T')[0];
      const byDate = new Map();
      currentMonthAnalytics.forEach(d => byDate.set(d._id, (byDate.get(d._id) || 0) + (Number(d.revenue) || 0)));
      let dailyRevenues = [...byDate.entries()].filter(([, v]) => v > 0);
      if (dailyRevenues.some(([k]) => k !== todayKeyFc)) dailyRevenues = dailyRevenues.filter(([k]) => k !== todayKeyFc);
      dailyRevenues = dailyRevenues.map(([, v]) => v);
      if (!dailyRevenues.length) return null;
      const avgDaily = dailyRevenues.reduce((a,b)=>a+b,0)/dailyRevenues.length;
      const projected = stats.revenue + (avgDaily*(daysInMonth-dayOfMonth));
      const bestDay = Math.max(...dailyRevenues);
      const bestCase = stats.revenue + (bestDay*(daysInMonth-dayOfMonth));
      const daysLeft = daysInMonth - dayOfMonth;
      const progressPct = Math.round((dayOfMonth/daysInMonth)*100);
      return (
        <BC style={{ marginBottom:'14px', borderLeft:'3px solid rgba(211,191,162,0.4)' }}>
          <BT icon={<TrendingUp size={14} strokeWidth={1.5}/>} right={`${daysLeft}d remaining`}>MONTH-END FORECAST</BT>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px', marginBottom:'14px' }}>
            {[
              { l:'CURRENT', v:`₹${stats.revenue.toLocaleString()}`, sub:`Day ${dayOfMonth}/${daysInMonth}` },
              { l:'PROJECTED', v:`₹${Math.round(projected).toLocaleString()}`, sub:`avg ₹${Math.round(avgDaily).toLocaleString()}/day`, accent:true },
              { l:'BEST CASE', v:`₹${Math.round(bestCase).toLocaleString()}`, sub:'if best day repeats' },
            ].map(s=>(
              <div key={s.l} style={{ padding:'12px 13px', background: s.accent?'rgba(211,191,162,0.06)':'rgba(255,255,255,0.02)', border:`1px solid ${s.accent?'rgba(211,191,162,0.18)':'rgba(255,255,255,0.06)'}`, borderRadius:'10px' }}>
                <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'5px' }}>{s.l}</div>
                <div style={{ fontSize:'0.95rem', fontWeight:'900', color: s.accent?'#d3bfa2':'rgba(255,255,255,0.7)', fontFamily:'monospace' }}>{s.v}</div>
                <div style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.2)', marginTop:'3px' }}>{s.sub}</div>
              </div>
            ))}
          </div>
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'5px' }}>
              <span style={{ fontSize:'0.5rem', color:'rgba(255,255,255,0.2)' }}>Month progress</span>
              <span style={{ fontSize:'0.5rem', color:'rgba(211,191,162,0.6)', fontWeight:'900' }}>{progressPct}% complete</span>
            </div>
            <div style={{ height:'5px', background:'rgba(255,255,255,0.06)', borderRadius:'3px', overflow:'hidden' }}>
              <div style={{ height:'100%', width:`${progressPct}%`, background:'linear-gradient(90deg, rgba(211,191,162,0.3), rgba(211,191,162,0.7))', borderRadius:'3px' }} />
            </div>
          </div>
        </BC>
      );
    })()}

    {/* Daily Heatmap */}
    <BC style={{ marginBottom:'14px' }}>
      <BT icon={<CalendarClock size={14} strokeWidth={1.5}/>} right={viewDate.toLocaleString('en-IN',{month:'long',year:'numeric'}).toUpperCase()}>
        DAILY REVENUE HEATMAP
      </BT>
      <div style={styles.calendarGridHeader}>{['S','M','T','W','T','F','S'].map((d,i)=><div key={i} style={styles.dayHeader}>{d}</div>)}</div>
      <div style={styles.calendarGrid}>{renderMonthHeatmap()}</div>
      <div style={styles.heatmapLegend}>
        <span>Less</span>
        <div style={{...styles.heatSquare,width:'12px',height:'12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b'}}/>
        <div style={{...styles.heatSquare,width:'12px',height:'12px',background:'rgba(211,191,162,0.4)'}}/>
        <div style={{...styles.heatSquare,width:'12px',height:'12px',background:'rgba(211,191,162,1)'}}/>
        <span>More</span>
      </div>
    </BC>

    {/* ════════════════════════════════
        SECTION 3 — MENU INTELLIGENCE
    ════════════════════════════════ */}
    <SectionHeader icon={<Percent size={16}/>} title="Menu Intelligence" subtitle="Profitability, popularity, and pricing decisions" />

    {/* Dish Profitability */}
    <BC style={{ marginBottom:'14px' }}>
      <BT icon={<Percent size={14} strokeWidth={1.5}/>}>DISH PROFITABILITY</BT>
      {profitabilityData.length > 0 ? (() => {
        // costed dishes only (uncosted ones carry a fabricated 100% margin)
        const costedP = profitabilityData.filter(d => d.hasRecipe);
        const totalGP  = costedP.reduce((a,b)=>a+(b.grossProfit||0),0);
        const totalRev2 = costedP.reduce((a,b)=>a+(b.totalRevenue||0),0);
        const totalCost2= costedP.reduce((a,b)=>a+(b.totalIngredientCost||0),0);
        const ovMargin = totalRev2>0?Math.round((totalGP/totalRev2)*100):0;
        return (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px', marginBottom:'16px' }}>
              {[
                { l:'TOTAL REVENUE',   v:`₹${totalRev2.toLocaleString()}` },
                { l:'INGREDIENT COST', v:`₹${totalCost2.toLocaleString()}`, dim:true },
                { l:'GROSS PROFIT',    v:`₹${totalGP.toLocaleString()}`,    accent:true },
              ].map(s=>(
                <div key={s.l} style={{ padding:'12px 13px', background:'rgba(255,255,255,0.02)', border:`1px solid ${s.accent?'rgba(211,191,162,0.18)':'rgba(255,255,255,0.06)'}`, borderRadius:'10px', textAlign:'center' }}>
                  <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'5px' }}>{s.l}</div>
                  <div style={{ fontSize:'0.95rem', fontWeight:'900', color: s.accent?'#d3bfa2':s.dim?'rgba(255,255,255,0.35)':'rgba(255,255,255,0.7)', fontFamily:'monospace' }}>{s.v}</div>
                </div>
              ))}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 380px), 1fr))', gap:'0 32px' }}>
              {profitabilityData.slice(0,8).map((d,idx)=>(
                <div key={d._id} style={{ padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px', alignItems:'center' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                      <span style={{ fontSize:'0.55rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', minWidth:'16px' }}>#{idx+1}</span>
                      <span style={{ color:'#fff', fontSize:'0.75rem', fontWeight:'700' }}>{d.name}</span>
                      {!d.hasRecipe && <span style={{ fontSize:'0.46rem', padding:'1px 5px', background:'rgba(255,255,255,0.03)', color:'rgba(255,255,255,0.2)', borderRadius:'3px', border:'1px solid rgba(255,255,255,0.06)' }}>NO RECIPE</span>}
                    </div>
                    <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
                      <span style={{ fontSize:'0.62rem', color:'rgba(255,255,255,0.25)' }}>{d.totalQtySold||0} sold</span>
                      <span style={{ fontWeight:'900', fontSize:'0.75rem', color: d.grossProfit>0?'#d3bfa2':'rgba(255,255,255,0.3)' }}>{d.realizedMarginPct??d.marginPct}%</span>
                    </div>
                  </div>
                  <div style={{ height:'3px', background:'rgba(255,255,255,0.05)', borderRadius:'2px', overflow:'hidden', marginBottom:'5px' }}>
                    <div style={{ height:'100%', width:`${Math.max(0,Math.min(100,d.marginPct))}%`, background: d.grossProfit<0?'rgba(255,255,255,0.1)':d.marginPct>60?'rgba(211,191,162,0.7)':'rgba(211,191,162,0.35)' }} />
                  </div>
                  {d.hasRecipe && (
                    <div style={{ display:'flex', gap:'14px', flexWrap:'wrap' }}>
                      <span style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.35)' }}>Sell ₹{d.sellingPrice}</span>
                      <span style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.2)' }}>Cost ₹{d.ingredientCostPerServing}</span>
                      <span style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.2)' }}>→ ₹{d.profit}/serving</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        );
      })() : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'30px', paddingBottom:'10px' }}>Link recipes to compute margins</div>}
    </BC>

    {/* Menu Engineering Matrix */}
    {profitabilityData.length > 0 && (() => {
      const matrixSet = profitabilityData.filter(d => d.hasRecipe);
      const avgSold = matrixSet.length ? matrixSet.reduce((a,b)=>a+(b.totalQtySold||0),0)/matrixSet.length : 0;
      const avgMargin = matrixSet.length ? matrixSet.reduce((a,b)=>a+(b.marginPct||0),0)/matrixSet.length : 0;
      const quadrants = { STAR:[], PLOWHORSE:[], PUZZLE:[], DOG:[] };
      matrixSet.forEach(d=>{
        const hs=(d.totalQtySold||0)>=avgSold, hm=(d.marginPct||0)>=avgMargin;
        if(hs&&hm) quadrants.STAR.push(d);
        else if(hs&&!hm) quadrants.PLOWHORSE.push(d);
        else if(!hs&&hm) quadrants.PUZZLE.push(d);
        else quadrants.DOG.push(d);
      });
      return (
        <BC style={{ marginBottom:'14px' }}>
          <BT icon={<Sparkles size={14} strokeWidth={1.5}/>}>MENU ENGINEERING MATRIX</BT>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
            {[
              { key:'STAR',      label:'STARS',      icon:<Star size={13}/>,    color:'rgba(211,191,162,0.9)', desc:'High popularity + High margin' },
              { key:'PLOWHORSE', label:'PLOWHORSES', icon:<Repeat size={13}/>,  color:'rgba(255,255,255,0.5)', desc:'High popularity + Low margin'  },
              { key:'PUZZLE',    label:'PUZZLES',    icon:<Puzzle size={13}/>,  color:'rgba(211,191,162,0.5)', desc:'Low popularity + High margin'  },
              { key:'DOG',       label:'DOGS',       icon:<XCircle size={13}/>, color:'rgba(255,255,255,0.25)', desc:'Low popularity + Low margin'  },
            ].map(({ key, label, icon, color, desc })=>(
              <div key={key} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderTop:`2px solid ${color}`, borderRadius:'12px', padding:'14px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'6px' }}>
                  <span style={{ fontSize:'0.65rem', fontWeight:'900', color, display:'flex', alignItems:'center', gap:'6px' }}>{icon} {label}</span>
                  <span style={{ fontSize:'0.48rem', padding:'2px 7px', borderRadius:'4px', background:'rgba(255,255,255,0.04)', color:'rgba(255,255,255,0.3)', fontWeight:'900', border:'1px solid rgba(255,255,255,0.06)' }}>{quadrants[key]?.length||0}</span>
                </div>
                <div style={{ fontSize:'0.52rem', color:'rgba(255,255,255,0.2)', marginBottom:'9px', lineHeight:1.4 }}>{desc}</div>
                {(quadrants[key]||[]).slice(0,4).map((d,i)=>(
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px solid rgba(255,255,255,0.04)', fontSize:'0.68rem' }}>
                    <span style={{ color:'rgba(255,255,255,0.55)' }}>{d.name}</span>
                    <div style={{ display:'flex', gap:'8px' }}>
                      <span style={{ color:'rgba(255,255,255,0.2)', fontSize:'0.62rem' }}>{d.totalQtySold||0} sold</span>
                      <span style={{ color, fontWeight:'800', fontSize:'0.62rem' }}>{d.marginPct||0}%</span>
                    </div>
                  </div>
                ))}
                {(quadrants[key]?.length||0)>4 && <div style={{ fontSize:'0.52rem', color:'rgba(255,255,255,0.15)', marginTop:'5px' }}>+{quadrants[key].length-4} more</div>}
              </div>
            ))}
          </div>
        </BC>
      );
    })()}

    {/* Dead menu items */}
    {profitabilityData.length > 0 && (() => {
      const dead = profitabilityData.filter(d=>!d.totalQtySold||d.totalQtySold===0);
      if (!dead.length) return null;
      return (
        <BC style={{ marginBottom:'14px', borderLeft:'3px solid rgba(255,255,255,0.15)' }}>
          <BT icon={<XCircle size={14} strokeWidth={1.5}/>}>DEAD MENU ITEMS — ZERO SALES</BT>
          <p style={{ fontSize:'0.62rem', color:'rgba(255,255,255,0.2)', marginTop:'-10px', marginBottom:'13px', lineHeight:1.55 }}>
            {dead.length} item{dead.length>1?'s':''} sold 0 units this period. Review pricing or remove from menu.
          </p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
            {dead.map(d=>(
              <span key={d._id} style={{ fontSize:'0.62rem', padding:'4px 10px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'6px', color:'rgba(255,255,255,0.4)', fontWeight:'700' }}>
                {d.name} {d.sellingPrice?`· ₹${d.sellingPrice}`:''}
              </span>
            ))}
          </div>
        </BC>
      );
    })()}

    {/* Category Rankings */}
    {Object.keys(categoryRankings).length > 0 && (
      <BC style={{ marginBottom:'14px' }}>
        <BT icon={<Layers size={14} strokeWidth={1.5}/>}>CATEGORY PERFORMANCE</BT>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 280px), 1fr))', gap:'12px' }}>
          {Object.entries(categoryRankings).map(([cat,m])=>(
            <div key={cat} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'12px', padding:'15px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px', paddingBottom:'10px', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontWeight:'900', fontSize:'0.72rem', color:'#d3bfa2', textTransform:'uppercase', letterSpacing:'0.5px' }}>
                  {cat.replace('cat_','').replace('CAT_','')}
                </span>
                <span style={{ fontSize:'0.52rem', padding:'2px 8px', borderRadius:'4px', background:'rgba(211,191,162,0.06)', color:'rgba(211,191,162,0.5)', border:'1px solid rgba(211,191,162,0.12)', fontWeight:'800' }}>
                  {m.totalSoldInCategory} units
                </span>
              </div>
              <div style={{ marginBottom:'10px' }}>
                <div style={{ fontSize:'0.46rem', color:'rgba(211,191,162,0.4)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'6px', display:'flex', alignItems:'center', gap:'4px' }}>
                  <ArrowUp size={9}/> TOP PERFORMERS
                </div>
                {(m.topDishes||[]).map((d,i)=>(
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'0.7rem', padding:'4px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
                      <span style={{ fontSize:'0.55rem', color:'rgba(211,191,162,0.35)', minWidth:'14px' }}>#{i+1}</span>
                      <span style={{ color:'rgba(255,255,255,0.65)', fontWeight:'700' }}>{d.name}</span>
                    </div>
                    <span style={{ color:'rgba(211,191,162,0.6)', fontWeight:'900', fontSize:'0.65rem' }}>{d.sold} sold</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize:'0.46rem', color:'rgba(255,255,255,0.15)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'6px', display:'flex', alignItems:'center', gap:'4px' }}>
                  <ArrowDown size={9}/> NEEDS ATTENTION
                </div>
                {(m.bottomDishes||[]).map((d,i)=>(
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'0.68rem', padding:'4px 0', borderBottom:'1px solid rgba(255,255,255,0.03)' }}>
                    <span style={{ color:'rgba(255,255,255,0.2)' }}>{d.name}</span>
                    <span style={{ color:'rgba(255,255,255,0.15)', fontSize:'0.62rem' }}>{d.sold} sold</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </BC>
    )}

    {/* Extra Items */}
    {extraAnalytics && extraAnalytics.totalSold > 0 && (
      <BC style={{ marginBottom:'14px' }}>
        <BT icon={<ShoppingBag size={14} strokeWidth={1.5}/>}>EXTRA ITEMS REVENUE</BT>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'8px', marginBottom:'16px' }}>
          {[
            { l:'REVENUE',      v:`₹${(extraAnalytics.totalRevenue||0).toLocaleString()}`, accent:true },
            { l:'COST',         v:`₹${(extraAnalytics.totalCost||0).toLocaleString()}` },
            { l:'GROSS PROFIT', v:`₹${(extraAnalytics.totalProfit||0).toLocaleString()}` },
            { l:'UNITS SOLD',   v:extraAnalytics.totalSold||0 },
          ].map(s=>(
            <div key={s.l} style={{ padding:'11px 12px', background: s.accent?'rgba(211,191,162,0.06)':'rgba(255,255,255,0.02)', border:`1px solid ${s.accent?'rgba(211,191,162,0.15)':'rgba(255,255,255,0.06)'}`, borderRadius:'10px', textAlign:'center' }}>
              <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'5px' }}>{s.l}</div>
              <div style={{ fontSize:'0.9rem', fontWeight:'900', color: s.accent?'#d3bfa2':'rgba(255,255,255,0.6)', fontFamily:'monospace' }}>{s.v}</div>
            </div>
          ))}
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ fontSize:'0.46rem', color:'rgba(255,255,255,0.2)', borderBottom:'1px solid rgba(255,255,255,0.06)', textTransform:'uppercase', letterSpacing:'1.5px' }}>
                {['Item','Category','Price','Margin','Sold','Revenue','Profit'].map(h=>(
                  <th key={h} style={{ padding:'0 12px 9px 0', textAlign:'left', fontWeight:'900' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(extraAnalytics.items||[]).filter(i=>i.totalSold>0).sort((a,b)=>b.profit-a.profit).map(item=>(
                <tr key={item._id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', fontSize:'0.72rem' }}>
                  <td style={{ padding:'9px 12px 9px 0', fontWeight:'800', color:'rgba(255,255,255,0.7)' }}>{item.name}</td>
                  <td style={{ color:'rgba(255,255,255,0.25)', paddingRight:'12px' }}>{item.category}</td>
                  <td style={{ color:'rgba(211,191,162,0.7)', fontWeight:'800', paddingRight:'12px', fontFamily:'monospace' }}>₹{item.price}</td>
                  <td style={{ paddingRight:'12px' }}>
                    <span style={{ fontSize:'0.6rem', padding:'2px 7px', borderRadius:'4px', fontWeight:'900', background: item.margin>40?'rgba(211,191,162,0.07)':'rgba(255,255,255,0.03)', color: item.margin>40?'rgba(211,191,162,0.8)':'rgba(255,255,255,0.35)', border:`1px solid ${item.margin>40?'rgba(211,191,162,0.18)':'rgba(255,255,255,0.07)'}` }}>
                      {item.margin}%
                    </span>
                  </td>
                  <td style={{ color:'rgba(255,255,255,0.4)', paddingRight:'12px' }}>{item.totalSold}</td>
                  <td style={{ color:'rgba(211,191,162,0.6)', fontWeight:'800', paddingRight:'12px', fontFamily:'monospace' }}>₹{(item.revenue||0).toLocaleString()}</td>
                  <td style={{ fontWeight:'900', fontFamily:'monospace', color: item.profit>0?'rgba(211,191,162,0.8)':'rgba(255,255,255,0.25)' }}>₹{(item.profit||0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BC>
    )}

    {/* Aggregator */}
    {aggregatorAnalytics?.enabled && (aggregatorAnalytics.swiggy || aggregatorAnalytics.zomato) && (
      <BC style={{ marginBottom:'14px' }}>
        <BT icon={<Truck size={14} strokeWidth={1.5}/>}>ONLINE AGGREGATOR REVENUE</BT>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px', marginBottom:'16px' }}>
          {[
            { l:'COMBINED REVENUE', v:`₹${(aggregatorAnalytics.combinedRevenue||0).toLocaleString()}`, accent:true },
            { l:'SWIGGY ORDERS',    v:aggregatorAnalytics.swiggy?.orderCount||0 },
            { l:'ZOMATO ORDERS',    v:aggregatorAnalytics.zomato?.orderCount||0 },
            // Shown only once a commission % is set for a platform (config.commissionSwiggyPct / commissionZomatoPct).
            ...((aggregatorAnalytics.combinedCommission||0) > 0 ? [
              { l:'PLATFORM COMMISSION', v:`- ₹${(aggregatorAnalytics.combinedCommission||0).toLocaleString()}` },
              { l:'NET OF COMMISSION',   v:`₹${(aggregatorAnalytics.combinedNetRevenue||0).toLocaleString()}`, accent:true },
            ] : []),
          ].map(s=>(
            <div key={s.l} style={{ padding:'12px 13px', background: s.accent?'rgba(211,191,162,0.06)':'rgba(255,255,255,0.02)', border:`1px solid ${s.accent?'rgba(211,191,162,0.15)':'rgba(255,255,255,0.06)'}`, borderRadius:'10px' }}>
              <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'5px' }}>{s.l}</div>
              <div style={{ fontSize:'0.95rem', fontWeight:'900', color: s.accent?'#d3bfa2':'rgba(255,255,255,0.6)', fontFamily:'monospace' }}>{s.v}</div>
            </div>
          ))}
        </div>
        <div style={{ display:'grid', gridTemplateColumns: aggregatorAnalytics.swiggyEnabled&&aggregatorAnalytics.zomatoEnabled?'1fr 1fr':'1fr', gap:'12px' }}>
          {aggregatorAnalytics.swiggyEnabled && (
            <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(211,191,162,0.15)', borderTop:'2px solid rgba(211,191,162,0.5)', borderRadius:'12px', padding:'14px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'10px' }}>
                <span style={{ fontSize:'0.75rem', fontWeight:'900', color:'rgba(252,128,25,0.8)' }}>SWIGGY</span>
                <span style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.25)' }}>{aggregatorAnalytics.swiggy?.orderCount||0} orders</span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'7px' }}>
                {[{l:'REVENUE',v:`₹${(aggregatorAnalytics.swiggy?.revenue||0).toLocaleString()}`},{l:'AVG ORDER',v:`₹${aggregatorAnalytics.swiggy?.avgOrderValue||0}`}].map(s=>(
                  <div key={s.l} style={{ padding:'9px', background:'rgba(255,255,255,0.03)', borderRadius:'8px' }}>
                    <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', marginBottom:'4px' }}>{s.l}</div>
                    <div style={{ fontSize:'0.85rem', fontWeight:'900', color:'rgba(255,255,255,0.65)', fontFamily:'monospace' }}>{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {aggregatorAnalytics.zomatoEnabled && (
            <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(203,32,45,0.15)', borderTop:'2px solid rgba(203,32,45,0.5)', borderRadius:'12px', padding:'14px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'10px' }}>
                <span style={{ fontSize:'0.75rem', fontWeight:'900', color:'rgba(203,32,45,0.8)' }}>ZOMATO</span>
                <span style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.25)' }}>{aggregatorAnalytics.zomato?.orderCount||0} orders</span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'7px' }}>
                {[{l:'REVENUE',v:`₹${(aggregatorAnalytics.zomato?.revenue||0).toLocaleString()}`},{l:'AVG ORDER',v:`₹${aggregatorAnalytics.zomato?.avgOrderValue||0}`}].map(s=>(
                  <div key={s.l} style={{ padding:'9px', background:'rgba(255,255,255,0.03)', borderRadius:'8px' }}>
                    <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', marginBottom:'4px' }}>{s.l}</div>
                    <div style={{ fontSize:'0.85rem', fontWeight:'900', color:'rgba(255,255,255,0.65)', fontFamily:'monospace' }}>{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </BC>
    )}

    {/* ════════════════════════════════
        SECTION 4 — OPERATIONS
    ════════════════════════════════ */}
    <SectionHeader icon={<Layers size={16}/>} title="Operations & Resources" subtitle="Tables, staff, and inventory health" />

    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'14px' }}>
      {/* Table Performance */}
      <BC>
        <BT icon={<Layers size={14} strokeWidth={1.5}/>}>TABLE PERFORMANCE</BT>
        {trendsData?.tables?.performance?.length > 0 ? trendsData.tables.performance.slice(0,5).map(t=>{
          const mx = trendsData.tables.performance[0]?.revenue||1;
          const pct = Math.round((t.revenue/mx)*100);
          return (
            <div key={t.table} style={{ padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'5px' }}>
                <span style={{ color:'rgba(255,255,255,0.65)', fontWeight:'800', fontSize:'0.72rem' }}>Table {t.table}</span>
                <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
                  <span style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.25)' }}>{t.turns} turns</span>
                  <span style={{ color:'rgba(211,191,162,0.7)', fontWeight:'900', fontSize:'0.72rem', fontFamily:'monospace' }}>₹{t.revenue.toLocaleString()}</span>
                </div>
              </div>
              <div style={{ height:'4px', background:'rgba(255,255,255,0.05)', borderRadius:'2px', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${pct}%`, background:'rgba(211,191,162,0.35)', borderRadius:'2px' }} />
              </div>
            </div>
          );
        }) : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'30px' }}>No data yet</div>}
      </BC>

      {/* Dwell + Cost per Cover */}
      <BC>
        <BT icon={<Timer size={14} strokeWidth={1.5}/>}>AVG DWELL TIME</BT>
        {trendsData?.tables ? (
          <>
            {[
              { l:'AVG DWELL',  v: trendsData.tables.overallAvgDwell>0?fmtMin(trendsData.tables.overallAvgDwell):'—' },
              { l:'FASTEST',    v: trendsData.tables.fastest?`T${trendsData.tables.fastest.table} · ${trendsData.tables.fastest.avgDwell}m`:'—' },
              { l:'SLOWEST',    v: trendsData.tables.slowest?`T${trendsData.tables.slowest.table} · ${trendsData.tables.slowest.avgDwell}m`:'—' },
            ].map(s=>(
              <div key={s.l} style={{ display:'flex', justifyContent:'space-between', padding:'9px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.25)', fontWeight:'900' }}>{s.l}</span>
                <span style={{ fontSize:'0.75rem', fontWeight:'900', color:'rgba(255,255,255,0.6)', fontFamily:'monospace' }}>{s.v}</span>
              </div>
            ))}
            {profitabilityData.length>0 && trendsData?.customers?.total>0 && (() => {
              const totalCostCP = profitabilityData.reduce((a,b)=>a+(b.totalIngredientCost||0),0);
              const cpc = Math.round(totalCostCP/trendsData.customers.total);
              return (
                <div style={{ marginTop:'12px', padding:'10px 12px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'9px', display:'flex', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.25)', fontWeight:'900' }}>COST PER COVER</span>
                  <span style={{ fontSize:'0.75rem', fontWeight:'900', color:'rgba(211,191,162,0.7)', fontFamily:'monospace' }}>₹{cpc}</span>
                </div>
              );
            })()}
          </>
        ) : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'30px' }}>No data</div>}
      </BC>
    </div>

    {/* Staff Efficiency */}
    {staffEfficiency.length > 0 && (
      <BC style={{ marginBottom:'14px' }}>
        <BT icon={<Zap size={14} strokeWidth={1.5}/>} right={viewDate.toLocaleString('en-IN',{month:'short',year:'numeric'}).toUpperCase()}>
          STAFF EFFICIENCY
        </BT>
        {(() => {
          const monthStr = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
          const totalHrs = staffEfficiency.reduce((a,s)=>a+(s.totalHours||0),0);
          const paidCount = staffEfficiency.filter(s=>{
            const rec = monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);
            return (rec?.status||s.salaryStatus)==='Paid';
          }).length;
          const pendingPay = filteredStaff.reduce((acc,m)=>{
            const rec = monthlySalaryRecords.find(r=>r.staffId?.toString()===m._id?.toString()&&r.monthStr===monthStr);
            return (rec?.status||'Unpaid')==='Paid'?acc:acc+(Number(rec?.baseSalary||m.baseSalary)||0);
          },0);
          return (
            <>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'8px', marginBottom:'16px' }}>
                {[
                  { l:'TOTAL STAFF',    v:staffEfficiency.length },
                  { l:'HOURS LOGGED',   v:`${totalHrs.toFixed(1)}h` },
                  { l:'SALARIES PAID',  v:`${paidCount}/${staffEfficiency.length}`, accent: paidCount===staffEfficiency.length },
                  { l:'PENDING PAYROLL',v:`₹${pendingPay.toLocaleString()}`, warn: pendingPay>0 },
                ].map(s=>(
                  <div key={s.l} style={{ padding:'11px 12px', background: s.accent?'rgba(211,191,162,0.06)':'rgba(255,255,255,0.02)', border:`1px solid ${s.accent?'rgba(211,191,162,0.15)':s.warn?'rgba(211,191,162,0.15)':'rgba(255,255,255,0.06)'}`, borderRadius:'10px' }}>
                    <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1px', marginBottom:'5px' }}>{s.l}</div>
                    <div style={{ fontSize:'0.88rem', fontWeight:'900', fontFamily:'monospace', color: s.accent?'#d3bfa2':s.warn?'rgba(211,191,162,0.7)':'rgba(255,255,255,0.6)' }}>{s.v}</div>
                  </div>
                ))}
              </div>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead>
                    <tr style={{ fontSize:'0.46rem', color:'rgba(255,255,255,0.2)', borderBottom:'1px solid rgba(255,255,255,0.06)', textTransform:'uppercase', letterSpacing:'1.5px' }}>
                      {['Name','Role','Attendance','Hours','Rev/Hr','Salary','Status'].map(h=>(
                        <th key={h} style={{ padding:'0 12px 9px 0', textAlign:'left', fontWeight:'900' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {staffEfficiency.map(s=>{
                      const rec = monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);
                      const status = rec?.status||s.salaryStatus||'Unpaid';
                      const isPaid = status==='Paid';
                      const attPct = Math.round((s.daysPresent/26)*100);
                      return (
                        <tr key={s._id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', fontSize:'0.7rem' }}>
                          <td style={{ padding:'10px 12px 10px 0', fontWeight:'800', color:'rgba(255,255,255,0.7)' }}>{s.name}</td>
                          <td style={{ color:'rgba(255,255,255,0.3)', paddingRight:'12px' }}>{s.role}</td>
                          <td style={{ paddingRight:'12px' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:'7px' }}>
                              <span style={{ color:'rgba(211,191,162,0.7)', fontWeight:'800', fontFamily:'monospace' }}>{s.daysPresent}d</span>
                              <div style={{ flex:1, height:'4px', background:'rgba(255,255,255,0.06)', borderRadius:'2px', overflow:'hidden', minWidth:'36px' }}>
                                <div style={{ height:'100%', width:`${Math.min(100,attPct)}%`, background:'rgba(211,191,162,0.4)', borderRadius:'2px' }} />
                              </div>
                            </div>
                          </td>
                          <td style={{ color:'rgba(255,255,255,0.4)', paddingRight:'12px' }}>{s.totalHours}h</td>
                          <td style={{ fontWeight:'800', color: s.revenuePerHour>0?'rgba(211,191,162,0.6)':'rgba(255,255,255,0.2)', fontFamily:'monospace', paddingRight:'12px' }}>
                            {s.revenuePerHour>0?`₹${s.revenuePerHour.toLocaleString()}`:'—'}
                          </td>
                          <td style={{ color:'rgba(255,255,255,0.5)', paddingRight:'12px', fontFamily:'monospace' }}>₹{Number(rec?.baseSalary||s.baseSalary).toLocaleString()}</td>
                          <td>
                            <select value={status}
                              onChange={async e=>{
                                const newStatus = e.target.value;
                                // Paying from here skipped the amount and work-day calculation the payroll screen records.
                                if (newStatus === 'Paid') { showNotif('Mark salaries as paid from Management → Payroll so the amount is recorded', 'error'); return; }
                                try {
                                  await axios.patch(`${BASE_URL}/staff/salary/${tenantId}/${s._id}/${monthStr}`,{status:newStatus});
                                  fetchMonthlySalary(monthStr);
                                  showNotif(`${s.name} — ${monthStr} marked ${newStatus}`);
                                } catch (err) {
                                  showNotif(err?.response?.data?.error || 'Could not update salary status', 'error');
                                }
                              }}
                              style={{ background:'rgba(255,255,255,0.03)', color: isPaid?'rgba(211,191,162,0.8)':'rgba(255,255,255,0.3)', border:`1px solid ${isPaid?'rgba(211,191,162,0.2)':'rgba(255,255,255,0.07)'}`, padding:'5px 9px', borderRadius:'6px', fontSize:'0.58rem', fontWeight:'900', outline:'none', cursor:'pointer' }}>
                              <option value="Unpaid">UNPAID</option>
                              <option value="Paid">PAID</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          );
        })()}
      </BC>
    )}

    {/* Inventory Health */}
    {inventory.length > 0 && (() => {
      const totalItems = inventory.length;
      const lowItems = inventory.filter(i=>i.currentStock<=i.minThreshold).length;
      const depleted = inventory.filter(i=>i.currentStock<=0).length;
      const healthy  = totalItems - lowItems;
      const score    = Math.round((healthy/totalItems)*100);
      const criticals= inventory.filter(i=>i.currentStock<=i.minThreshold).sort((a,b)=>a.currentStock-b.currentStock).slice(0,4);
      const stockVal = inventory.reduce((a,i)=>a+Math.max(0,Math.round(i.currentStock*(i.weightedAvgCost||i.costPrice||0))),0);
      return (
        <BC style={{ marginBottom:'14px', borderLeft:`3px solid rgba(211,191,162,${score>80?'0.6':score>50?'0.3':'0.15'})` }}>
          <BT icon={<Layers size={14} strokeWidth={1.5}/>}>INVENTORY HEALTH</BT>
          <div style={{ display:'grid', gridTemplateColumns:'auto 1fr', gap:'16px', alignItems:'center', marginBottom:'14px' }}>
            <div style={{ textAlign:'center', padding:'16px 20px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'12px' }}>
              <div style={{ fontSize:'2rem', fontWeight:'900', color: score>80?'#d3bfa2':score>50?'rgba(211,191,162,0.7)':'rgba(255,255,255,0.3)', fontFamily:'monospace', lineHeight:1 }}>{score}%</div>
              <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', marginTop:'4px', letterSpacing:'1px' }}>HEALTH SCORE</div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'7px' }}>
              {[
                { l:'TOTAL ITEMS', v:totalItems },
                { l:'HEALTHY',     v:healthy,    c:'rgba(211,191,162,0.8)' },
                { l:'LOW STOCK',   v:lowItems,   c: lowItems>0?'rgba(211,191,162,0.7)':'rgba(255,255,255,0.3)' },
                { l:'DEPLETED',    v:depleted,   c: depleted>0?'rgba(255,255,255,0.4)':'rgba(255,255,255,0.3)' },
              ].map(s=>(
                <div key={s.l} style={{ padding:'10px 11px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'9px' }}>
                  <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', marginBottom:'4px' }}>{s.l}</div>
                  <div style={{ fontSize:'0.9rem', fontWeight:'900', color: s.c||'rgba(255,255,255,0.55)', fontFamily:'monospace' }}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', padding:'9px 12px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'9px', marginBottom: criticals.length>0?'12px':0 }}>
            <span style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.25)', fontWeight:'900' }}>TOTAL STOCK VALUE</span>
            <span style={{ fontSize:'0.72rem', fontWeight:'900', color:'rgba(211,191,162,0.6)', fontFamily:'monospace' }}>₹{stockVal.toLocaleString()}</span>
          </div>
          {criticals.length > 0 && (
            <div style={{ padding:'13px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'10px' }}>
              <div style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.3)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'9px', display:'flex', alignItems:'center', gap:'5px' }}>
                <AlertTriangle size={10} color="rgba(255,255,255,0.3)" strokeWidth={2} /> NEEDS RESTOCK
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'7px' }}>
                {criticals.map(item=>(
                  <div key={item._id} style={{ padding:'9px 11px', background:'rgba(255,255,255,0.02)', borderRadius:'8px', border:'1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize:'0.68rem', fontWeight:'800', color:'rgba(255,255,255,0.6)' }}>{item.itemName}</div>
                    <div style={{ fontSize:'0.58rem', color: item.currentStock<=0?'rgba(255,255,255,0.35)':'rgba(211,191,162,0.6)', marginTop:'2px' }}>
                      {item.currentStock<=0 ? 'Out of stock' : `${item.currentStock} ${item.unit} left`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </BC>
      );
    })()}

    {/* Wastage */}
    {wastageAnalytics && (
      <BC style={{ marginBottom:'14px' }}>
        <BT icon={<Trash2 size={14} strokeWidth={1.5}/>} right={wastageAnalytics.monthLabel}>WASTAGE INTELLIGENCE</BT>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px', marginBottom:'14px' }}>
          {(() => {
            const totalRev2 = profitabilityData.reduce((a,b)=>a+(b.totalRevenue||0),0) + (extraAnalytics?.totalRevenue||0);
            const wastagePct = totalRev2>0 ? ((wastageAnalytics.totalCost||0)/totalRev2*100).toFixed(1) : 0;
            return [
              { l:'COST LOST',        v:`₹${(wastageAnalytics.totalCost||0).toLocaleString()}` },
              { l:'ENTRIES',          v:wastageAnalytics.totalEntries||0 },
              { l:'% OF REVENUE',     v:`${wastagePct}%` },
            ].map(s=>(
              <div key={s.l} style={{ padding:'11px 12px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'10px', textAlign:'center' }}>
                <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'5px' }}>{s.l}</div>
                <div style={{ fontSize:'0.9rem', fontWeight:'900', color:'rgba(255,255,255,0.6)', fontFamily:'monospace' }}>{s.v}</div>
              </div>
            ));
          })()}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
          {/* Top wasted */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'11px', padding:'14px' }}>
            <div style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'10px', display:'flex', alignItems:'center', gap:'5px' }}>
              <TrendingDown size={10} color="rgba(255,255,255,0.2)" /> TOP WASTED
            </div>
            {(wastageAnalytics.topWasted||[]).length > 0 ? wastageAnalytics.topWasted.map((item,i)=>(
              <div key={item.name} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'7px' }}>
                  <span style={{ fontSize:'0.55rem', color:'rgba(255,255,255,0.2)', minWidth:'14px' }}>#{i+1}</span>
                  <div>
                    <div style={{ fontSize:'0.7rem', fontWeight:'700', color:'rgba(255,255,255,0.6)' }}>{item.name}</div>
                    <div style={{ fontSize:'0.52rem', color:'rgba(255,255,255,0.2)' }}>{item.count} entries</div>
                  </div>
                </div>
                <span style={{ fontSize:'0.68rem', fontWeight:'900', color:'rgba(255,255,255,0.4)', fontFamily:'monospace' }}>
                  {item.cost>0?`₹${item.cost.toFixed(0)}`:`×${item.count}`}
                </span>
              </div>
            )) : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.12)', fontSize:'0.62rem', paddingTop:'20px' }}>No wastage logged</div>}
          </div>
          {/* By reason */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'11px', padding:'14px' }}>
            <div style={{ fontSize:'0.48rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1.5px', marginBottom:'10px', display:'flex', alignItems:'center', gap:'5px' }}>
              <AlertTriangle size={10} color="rgba(255,255,255,0.2)" /> BY REASON
            </div>
            {Object.keys(wastageAnalytics.byReason||{}).length > 0 ? (() => {
              const total2 = wastageAnalytics.totalEntries||1;
              return Object.entries(wastageAnalytics.byReason).sort((a,b)=>b[1].cost-a[1].cost).map(([reason,data])=>{
                const pct = Math.round((data.count/total2)*100);
                return (
                  <div key={reason} style={{ marginBottom:'9px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                      <span style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.4)', fontWeight:'700' }}>{reason}</span>
                      <span style={{ fontSize:'0.58rem', fontWeight:'900', color:'rgba(255,255,255,0.35)', fontFamily:'monospace' }}>
                        {data.cost>0?`₹${data.cost.toFixed(0)}`:`${data.count}×`} <span style={{ color:'rgba(255,255,255,0.2)' }}>({pct}%)</span>
                      </span>
                    </div>
                    <div style={{ height:'4px', background:'rgba(255,255,255,0.05)', borderRadius:'2px', overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:'rgba(211,191,162,0.3)', borderRadius:'2px' }} />
                    </div>
                  </div>
                );
              });
            })() : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.12)', fontSize:'0.62rem', paddingTop:'20px' }}>No data</div>}
          </div>
        </div>
      </BC>
    )}

    {/* ════════════════════════════════
        SECTION 5 — CUSTOMERS & CHANNELS
    ════════════════════════════════ */}
    <SectionHeader icon={<Users size={16}/>} title="Customers & Channels" subtitle="Retention, acquisition, and revenue sources" />

    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'14px' }}>
      <BC>
        <BT icon={<User size={14} strokeWidth={1.5}/>}>REPEAT vs NEW CUSTOMERS</BT>
        {trendsData?.customers?.total > 0 ? (
          <>
            <div style={{ marginBottom: '12px' }}>
              <OpDonut bare size={132} centerValue={trendsData.customers.total} centerLabel="CUSTOMERS"
                rows={[{ label: `Repeat visitors (${trendsData.customers.repeatPct}%)`, value: trendsData.customers.repeat }, { label: 'New customers', value: trendsData.customers.new }]} />
            </div>
            {[
              { l:'AVG VISITS',      v:`${trendsData.customers.avgVisits}×` },
            ].map(s=>(
              <div key={s.l} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.25)', fontWeight:'900' }}>{s.l}</span>
                <span style={{ fontSize:'0.72rem', fontWeight:'900', color: s.c||'rgba(255,255,255,0.55)', fontFamily:'monospace' }}>{s.v}</span>
              </div>
            ))}
          </>
        ) : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.68rem', paddingTop:'30px', lineHeight:1.6 }}>Capture customer phone numbers at billing to unlock retention metrics.</div>}
      </BC>

      <BC>
        <BT icon={<Globe size={14} strokeWidth={1.5}/>}>REVENUE SOURCES</BT>
        {Object.entries(advancedStats.sources).length > 0 ? (() => {
          const total3 = Object.values(advancedStats.sources).reduce((a,b)=>a+b,0)||1;
          return Object.entries(advancedStats.sources).map(([src,val])=>{
            const pct = Math.round((val/total3)*100);
            return (
              <div key={src} style={{ marginBottom:'10px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                  <span style={{ fontSize:'0.65rem', color:'rgba(255,255,255,0.45)', textTransform:'capitalize', fontWeight:'700' }}>{src}</span>
                  <span style={{ fontSize:'0.65rem', fontWeight:'900', color:'rgba(255,255,255,0.55)', fontFamily:'monospace' }}>₹{val.toLocaleString()}</span>
                </div>
                <div style={{ height:'5px', background:'rgba(255,255,255,0.05)', borderRadius:'3px', overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${pct}%`, background:'rgba(211,191,162,0.35)', borderRadius:'3px' }} />
                </div>
              </div>
            );
          });
        })() : <div style={{ textAlign:'center', color:'rgba(255,255,255,0.15)', fontSize:'0.7rem', paddingTop:'30px' }}>No source data</div>}
      </BC>
    </div>

    {/* ════════════════════════════════
        SECTION 6 — FINANCIAL HEALTH
    ════════════════════════════════ */}
    <SectionHeader icon={<Wallet size={16}/>} title="Financial Health" subtitle="Cash flow, profitability, and break-even" />

    {/* Payment mode intelligence */}
    {analytics.length > 0 && (() => {
      const totalC = analytics.reduce((a,b)=>a+(b.cash||0),0);
      const totalU = analytics.reduce((a,b)=>a+(b.upi||0),0);
      const totalK = analytics.reduce((a,b)=>a+(b.card||0),0);
      const grand  = totalC + totalU + totalK;
      if (!grand) return null;
      const digitalPct = Math.round(((totalU+totalK)/grand)*100);
      const modes = [
        { label:'Cash', val:totalC, pct:Math.round((totalC/grand)*100) },
        { label:'UPI',  val:totalU, pct:Math.round((totalU/grand)*100) },
        { label:'Card', val:totalK, pct:Math.round((totalK/grand)*100) },
      ];
      return (
        <BC style={{ marginBottom:'14px' }}>
          <BT icon={<CreditCard size={14} strokeWidth={1.5}/>}>PAYMENT MODE INTELLIGENCE</BT>
          <div style={{ marginBottom: '14px' }}>
            <OpDonut bare size={132} rows={modes.map(m => ({ label: m.label, value: m.val }))} valueFormat={(v) => `\u20B9${Math.round(v).toLocaleString('en-IN')}`}
              centerValue={`\u20B9${Math.round(grand / 1000).toLocaleString('en-IN')}k`} centerLabel="COLLECTED" />
          </div>
          <div style={{ padding:'9px 12px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'9px', display:'flex', justifyContent:'space-between', marginBottom:'10px' }}>
            <span style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.25)', fontWeight:'900' }}>DIGITAL ADOPTION (UPI+CARD)</span>
            <span style={{ fontSize:'0.7rem', fontWeight:'900', color: digitalPct>60?'rgba(211,191,162,0.7)':'rgba(255,255,255,0.35)', fontFamily:'monospace' }}>{digitalPct}%</span>
          </div>
          <div style={{ padding:'10px 12px', background:'rgba(211,191,162,0.04)', border:'1px solid rgba(211,191,162,0.1)', borderRadius:'8px', display:'flex', gap:'8px', alignItems:'flex-start' }}>
            <Lightbulb size={12} color="rgba(211,191,162,0.5)" strokeWidth={1.8} style={{ flexShrink:0, marginTop:'1px' }} />
            <span style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.3)', lineHeight:1.55 }}>
              {totalU>totalC ? 'UPI dominates — enable UPI QR at every table for faster settlement.' : totalC>totalU ? 'Cash is primary — keep sufficient change ready, especially during peak hours.' : 'Balanced payment mix — good for cash flow predictability.'}
            </span>
          </div>
        </BC>
      );
    })()}

    {/* Break-even tracker */}
    {profitabilityData.length>0 && staffEfficiency.length>0 && currentMonthAnalytics.length>0 && (() => {
      const monthStr = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
      const payroll = staffEfficiency.reduce((a,s)=>{
        const rec = monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);
        return a + (Number(rec?.netSalary ?? rec?.baseSalary ?? s.baseSalary)||0);
      },0);
      const totalRev4 = profitabilityData.reduce((a,b)=>a+(b.totalRevenue||0),0)+(extraAnalytics?.totalRevenue||0);
      const totalCost4= profitabilityData.reduce((a,b)=>a+(b.totalIngredientCost||0),0)+(extraAnalytics?.totalCost||0);
      const fcPct4 = totalRev4>0 ? (totalCost4/totalRev4) : 0.3;
      const cmPct4 = 1 - fcPct4;
      const beRev = cmPct4>0 ? payroll/cmPct4 : 0;
      const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth()+1, 0).getDate();
      const bePerDay = beRev/daysInMonth;
      const progressPct = beRev>0 ? Math.min(100, Math.round((totalRev4/beRev)*100)) : 0;
      return (
        <BC style={{ marginBottom:'14px', borderLeft:`3px solid ${progressPct>=100?'rgba(211,191,162,0.6)':'rgba(255,255,255,0.2)'}` }}>
          <BT icon={<Activity size={14} strokeWidth={1.5}/>}>BREAK-EVEN TRACKER</BT>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'8px', marginBottom:'14px' }}>
            {[
              { l:'MONTHLY PAYROLL',      v:`₹${Math.round(payroll).toLocaleString()}` },
              { l:'CONTRIBUTION MARGIN',  v:`${Math.round(cmPct4*100)}%` },
              { l:'BREAK-EVEN REVENUE',   v:`₹${Math.round(beRev).toLocaleString()}` },
              { l:'BREAK-EVEN / DAY',     v:`₹${Math.round(bePerDay).toLocaleString()}` },
            ].map(s=>(
              <div key={s.l} style={{ padding:'11px 12px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'10px' }}>
                <div style={{ fontSize:'0.44rem', color:'rgba(255,255,255,0.2)', fontWeight:'900', letterSpacing:'1px', marginBottom:'5px' }}>{s.l}</div>
                <div style={{ fontSize:'0.88rem', fontWeight:'900', color:'rgba(255,255,255,0.6)', fontFamily:'monospace' }}>{s.v}</div>
              </div>
            ))}
          </div>
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'5px' }}>
              <span style={{ fontSize:'0.5rem', color:'rgba(255,255,255,0.2)' }}>Progress to break-even</span>
              <span style={{ fontSize:'0.5rem', color: progressPct>=100?'rgba(211,191,162,0.7)':'rgba(255,255,255,0.3)', fontWeight:'900' }}>{progressPct}%</span>
            </div>
            <div style={{ height:'5px', background:'rgba(255,255,255,0.06)', borderRadius:'3px', overflow:'hidden' }}>
              <div style={{ height:'100%', width:`${progressPct}%`, background: progressPct>=100?'rgba(211,191,162,0.6)':'linear-gradient(90deg,rgba(211,191,162,0.2),rgba(211,191,162,0.5))', borderRadius:'3px' }} />
            </div>
            {progressPct>=100 && (
              <div style={{ marginTop:'8px', fontSize:'0.6rem', color:'rgba(211,191,162,0.6)', fontWeight:'800', display:'flex', alignItems:'center', gap:'5px' }}>
                <ClipboardCheck size={12} /> Break-even achieved for this month
              </div>
            )}
          </div>
        </BC>
      );
    })()}

    </>
  );
})()}

</motion.div>
  );
}
