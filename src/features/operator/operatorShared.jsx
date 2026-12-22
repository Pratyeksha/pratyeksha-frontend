// Module-level helpers and small components used by the operator portal and its screens (moved out of OperatorPortal.jsx unchanged).
import React, { useState, useEffect } from 'react';
import { BkGauge, BkDonut, BkHBars } from '../owner/ownerCharts.jsx';
import API_BASE_URL from '../../shared/lib/apiBase.js';
import SpoonForkIcon from '../../shared/ui/SpoonForkIcon.jsx';
import { Timer, Tag, Percent, Sparkles, Megaphone } from 'lucide-react';

export const BellRing = SpoonForkIcon;

export const Bell = SpoonForkIcon;

// HTML-escape for the document builders below (purchase order, salary slip, invoice). Anything typed by a person must go through this
// before it is placed in a string that is later assigned to innerHTML, or `<img onerror=...>` in a vendor / staff / address field would run.
export const escHtml = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const EditedTag = ({ e }) => (e?.guestEditCount > 0 ? <span title={e.guestEditedAt ? `Changed ${new Date(e.guestEditedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })}` : 'Changed by guest'} style={{ marginLeft: 8, padding: '2px 7px', borderRadius: 6, fontSize: '0.5rem', fontWeight: 900, letterSpacing: '0.1em', background: 'rgba(251,191,36,0.16)', color: '#fbbf24', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>EDITED BY GUEST</span> : null);

export const BASE_URL = API_BASE_URL;

export const asArr = (v) => (Array.isArray(v) ? v : []);

export const getTimeRemaining = (expiresAt) => {
  const diff = new Date(expiresAt) - new Date();
  if (diff <= 0) return null;
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hrs >= 24) {
    const days = Math.floor(hrs / 24);
    return `${days}d ${hrs % 24}h`;
  }
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
};

export const opPanel = { background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.14)', borderRadius: 16, padding: 18, minWidth: 0 };

export const opTitle = { fontSize: '0.6rem', fontWeight: 900, color: '#d3bfa2', letterSpacing: 2, marginBottom: 4, textTransform: 'uppercase' };

export const opSub = { fontSize: '0.58rem', color: 'rgba(255,255,255,0.38)', marginBottom: 10, lineHeight: 1.5 };

export const OpVisualGrid = ({ children, min = 240, mb = 24 }) => {
  // a lone card is capped so it does not stretch across a wide desktop screen
  const single = React.Children.toArray(children).filter(Boolean).length === 1;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: single ? `repeat(auto-fit, minmax(min(100%, 280px), 460px))` : `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, gap: 14, marginBottom: mb }}>{children}</div>
  );
};

export const OpGauge = ({ title, sub, value, centerValue, suffix = '%', label, hint }) => (
  <div style={opPanel}>
    <div style={opTitle}>{title}</div>
    {sub && <div style={opSub}>{sub}</div>}
    <BkGauge value={value} centerValue={centerValue} suffix={suffix} label={label} maxWidth={210} />
    {hint && <div style={{ fontSize: '0.64rem', color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: 8, lineHeight: 1.5 }}>{hint}</div>}
  </div>
);

export const OpDonut = ({ title, sub, rows, centerValue, centerLabel, valueFormat = (v) => v, size = 150, bare = false }) => {
  const data = (rows || []).filter((r) => Number(r.value) > 0);
  const total = data.reduce((a, r) => a + Number(r.value), 0);
  return (
    <div style={bare ? { minWidth: 0 } : opPanel}>
      {!bare && <div style={opTitle}>{title}</div>}
      {!bare && sub && <div style={opSub}>{sub}</div>}
      {total <= 0 ? <div style={{ padding: '30px 0', textAlign: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>No data yet</div> : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          <BkDonut rows={data} valueFormat={valueFormat} centerValue={centerValue} centerLabel={centerLabel} size={size} />
          <div style={{ flex: '1 1 140px', minWidth: 130, display: 'grid', gap: 8 }}>
            {data.map((r, i) => (
              <div key={`${r.label}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.7rem' }}>
                <span style={{ width: 9, height: 9, borderRadius: 3, flex: '0 0 auto', background: `var(--chart-${(i % 5) + 1})` }} />
                <span style={{ flex: 1, minWidth: 0, color: 'rgba(255,255,255,0.65)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
                <span style={{ fontFamily: 'monospace', color: '#ECDCB9', fontWeight: 700 }}>{valueFormat(r.value)}</span>
                <span style={{ fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)', width: 34, textAlign: 'right' }}>{Math.round((Number(r.value) / total) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const OpBars = ({ title, sub, rows, valueFormat = (v) => v, nameWidth = 104 }) => {
  const data = (rows || []).filter((r) => Number(r.value) > 0).slice(0, 6);
  return (
    <div style={opPanel}>
      <div style={opTitle}>{title}</div>
      {sub && <div style={opSub}>{sub}</div>}
      {data.length === 0 ? <div style={{ padding: '30px 0', textAlign: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>No data yet</div> : <BkHBars rows={data} valueFormat={valueFormat} nameWidth={nameWidth} rowHeight={30} />}
    </div>
  );
};

export const OperatorLiveTimer = ({ createdAt }) => {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const calc = () => setElapsed(Math.floor((new Date() - new Date(createdAt)) / 60000));
    calc();
    const interval = setInterval(calc, 30000);
    return () => clearInterval(interval);
  }, [createdAt]);
  const getUrgencyColor = () => elapsed >= 15 ? '#d9c8a6' : '#a6a6a6';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: getUrgencyColor() }}>
      <Timer size={14} />
      <span style={{ fontSize: '0.85rem', fontWeight: '800', letterSpacing: '0.5px' }}>{elapsed}m</span>
    </div>
  );
};

export const __intToWords = (num) => {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const n = ('000000000' + Math.round(num)).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return '';
    if (Math.round(num) === 0) return 'Zero';
    let str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + ' Crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + ' Lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + ' Thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + ' Hundred ' : '';
    str += (n[5] != 0) ? (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + ' ' : '';
    return str.replace(/\s+/g, ' ').trim();
};

export const numberToWords = (num) => {
    const amt = Math.round((Number(num) || 0) * 100) / 100;
    const rupees = Math.floor(amt + 1e-9);
    const paise = Math.round((amt - rupees) * 100);
    if (paise === 0) return `${__intToWords(rupees)} Only`;
    return `${rupees > 0 ? __intToWords(rupees) + ' and ' : ''}${__intToWords(paise)} Paise Only`;
};

// One cached <audio> per URL: `new Audio(url).play()` on every socket event re-requested the file and leaked a node each time.
export const __sfxCache = {};

export const playCachedSound = (url) => {
  try {
    const a = __sfxCache[url] || (__sfxCache[url] = new Audio(url));
    a.currentTime = 0;
    const p = a.play(); if (p && p.catch) p.catch(() => {});
  } catch { /* autoplay blocked / unsupported */ }
};

export const playSFX = (type = 'default') => {
  const sounds = {
    waitlist:    'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',  // chime
    pickup:      'https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3',  // bell
    reservation: 'https://assets.mixkit.co/active_storage/sfx/1862/1862-preview.mp3',  // soft ping
    default:     'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
  };
  playCachedSound(sounds[type] || sounds.default);
};

export const calculateTenure = (joiningDateString) => {
    if (!joiningDateString) return 'N/A';
    const joinDate = new Date(joiningDateString);
    const now = new Date();
    let years = now.getFullYear() - joinDate.getFullYear();
    let months = now.getMonth() - joinDate.getMonth();
    let days = now.getDate() - joinDate.getDate();
    if (days < 0) { months -= 1; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years -= 1; months += 12; }
    const parts = [];
    if (years > 0) parts.push(`${years}y`);
    if (months > 0) parts.push(`${months}m`);
    if (days > 0 || parts.length === 0) parts.push(`${days}d`);
    return parts.join(' ') + ' with us';
};

export const formatDuration = (totalMinutes) => {
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

export const AnnouncementPreviewCard = ({ data }) => {
  const colorMap = {
    gold:  { bg: 'linear-gradient(135deg, rgba(217,200,166,0.15), rgba(217,200,166,0.04))', border: 'rgba(217,200,166,0.35)', text: '#d9c8a6' },
    green: { bg: 'linear-gradient(135deg, rgba(138,154,126,0.15), rgba(138,154,126,0.04))', border: 'rgba(138,154,126,0.35)', text: '#ecdcb9' },
    rose:  { bg: 'linear-gradient(135deg, rgba(201,170,136,0.15), rgba(201,170,136,0.04))', border: 'rgba(201,170,136,0.35)', text: '#c9aa88' },
    blue:  { bg: 'linear-gradient(135deg, rgba(179,160,126,0.15), rgba(179,160,126,0.04))', border: 'rgba(179,160,126,0.35)', text: '#d9ccb4' },
  };
  const c = colorMap[data.accentColor] || colorMap.gold;
  const IconComp = data.type === 'offer' ? Tag : data.type === 'discount' ? Percent : data.type === 'wish' ? Sparkles : Megaphone;

  return (
    <div style={{
      background: '#070707', borderRadius: '16px', padding: '4px',
      border: '1px solid rgba(211,191,162,0.16)'
    }}>
      <div style={{
        background: c.bg, border: `1px solid ${c.border}`, borderRadius: '13px',
        padding: '16px 18px', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: '1px', background: `linear-gradient(90deg,transparent,${c.text},transparent)` }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
            background: 'rgba(255,255,255,0.06)', border: `1px solid ${c.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <IconComp size={16} color={c.text} strokeWidth={1.5} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.86rem', fontWeight: '900', color: '#fff', marginBottom: '4px', lineHeight: 1.3 }}>
              {data.title || 'Your headline appears here'}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>
              {data.message || 'Your message appears here'}
            </div>
            {data.discountValue && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '9px',
                padding: '4px 11px', borderRadius: '20px',
                background: 'rgba(255,255,255,0.08)', border: `1px solid ${c.border}`
              }}>
                <span style={{ fontSize: '0.78rem', fontWeight: '900', color: c.text, fontFamily: 'monospace' }}>
                  {data.discountType === 'percent' ? `${data.discountValue}% OFF` : `₹${data.discountValue} OFF`}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// GET /api/admin/analytics returns `salesData` with ONE ROW PER BILL ({_id: date, revenue, count: 1, cash, upi, card, discount, source}).
// Several screens treated each row as a whole day: the calendar heatmap showed a single bill per date (and coloured profit/loss from
// it), the daily-revenue chart plotted one point per bill, and the Excel "daily" / GST date-summary sheets listed bills as days with
// per-bill rounding. This folds the rows into one entry per date (sorted); totals are unchanged.
export const rollupByDate = (rows) => {
  const m = new Map();
  (rows || []).forEach(r => {
    if (!r || !r._id) return;
    const t = m.get(r._id) || { _id: r._id, revenue: 0, count: 0, cash: 0, upi: 0, card: 0, discount: 0 };
    t.revenue += Number(r.revenue) || 0; t.count += Number(r.count) || 0;
    t.cash += Number(r.cash) || 0; t.upi += Number(r.upi) || 0; t.card += Number(r.card) || 0; t.discount += Number(r.discount) || 0;
    m.set(r._id, t);
  });
  return [...m.values()].sort((a, b) => String(a._id).localeCompare(String(b._id)));
};

// Announcement times are entered, stored and shown as IST. The quick presets used the DEVICE clock (setHours / getFullYear /
// toTimeString), so on a tablet or laptop not set to IST "Tonight 7PM" landed at the wrong hour once parsed as IST.
export const istShift = (d) => new Date(d.getTime() + 330 * 60000);

export const istFields = (d) => { const iso = istShift(d).toISOString(); return { date: iso.slice(0, 10), time: iso.slice(11, 16) }; };

export const istDayStr = (offsetDays = 0) => istShift(new Date(Date.now() + offsetDays * 86400000)).toISOString().slice(0, 10);

export const istAt = (dateStr, hh, mm = 0) => new Date(`${dateStr}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00+05:30`);

export const istDow = () => istShift(new Date()).getUTCDay();

// One source of truth for the amount payable after a discount. The same maths was copy-pasted four times (settle confirm,
// final settle, amount-in-words, bill total) and had drifted: the two on-screen copies let a >100% discount show a NEGATIVE
// total while the settle handlers clamped it, and none of them stopped a negative discount from INCREASING the bill.
// Quantity actually used for one portion once trimming / cooking loss is counted (yield 80 = only 80% of what is used reaches the plate).
export const rowNeed = (r) => { const q = Number(r?.quantityUsed) || 0; const y = Number(r?.yieldPct); return y >= 10 && y <= 300 ? (q * 100) / y : q; };

export const billFinalAmount = (bill, discountType, discount) => {
  // Mirrors the settle route step for step (same order of rounding), so the total the cashier sees, the split payment they enter and
  // the amount the server stores are the same number to the paisa. Rounding once at the end differed from the server by a paisa or two,
  // which made exact split payments fail the server's check.
  const r2 = (n) => Math.round(n * 100) / 100;
  const subtotal = Number(bill?.subtotal) || 0;
  const cgstPct = (parseFloat(bill?.cgstPct) || 0) / 100;
  const sgstPct = (parseFloat(bill?.sgstPct) || 0) / 100;
  const taxPct = cgstPct + sgstPct;
  // Service charge (restaurant setting) is added on the discounted food subtotal and taxed with it; the cashier can waive it (bill.scWaived).
  const scFrac = bill?.scWaived ? 0 : Math.max(0, (Number(bill?.serviceChargePct) || 0) / 100);
  const d = Math.max(0, Number(discount) || 0);
  let sub;
  if (discountType === 'percent') {
    sub = subtotal * (1 - Math.min(100, d) / 100);
  } else {
    const afterFlat = Math.max(0, subtotal * (1 + scFrac) * (1 + taxPct) - d);
    const taxableAll = taxPct > 0 ? afterFlat / (1 + taxPct) : afterFlat;
    sub = scFrac > 0 ? taxableAll / (1 + scFrac) : taxableAll;
  }
  sub = r2(sub);
  const sc = r2(sub * scFrac);
  const taxable = r2(sub + sc);
  return r2(taxable + r2(taxable * cgstPct) + r2(taxable * sgstPct));
};

// What the guest pays on the bill split into its parts (for the on-screen rows): food, service charge, GST, total.
export const billBreakdown = (bill, discountType, discount) => {
  const r2 = (n) => Math.round(n * 100) / 100;
  const total = billFinalAmount(bill, discountType, discount);
  const scFrac = bill?.scWaived ? 0 : Math.max(0, (Number(bill?.serviceChargePct) || 0) / 100);
  const tax = ((parseFloat(bill?.cgstPct) || 0) + (parseFloat(bill?.sgstPct) || 0)) / 100;
  const taxable = r2(total / (1 + tax));
  const sc = scFrac > 0 ? r2(taxable - taxable / (1 + scFrac)) : 0;
  return { total, taxable, serviceCharge: sc, food: r2(taxable - sc), gst: r2(total - taxable) };
};

export const styles = {
  dashboard:{display:'flex',width:'100vw',height:'100vh',background:'radial-gradient(1100px 520px at 12% -8%, rgba(211,191,162,0.09), transparent 62%), radial-gradient(900px 480px at 100% 105%, rgba(211,191,162,0.05), transparent 60%), #060606',color:'#f7f3eb',position:'fixed',top:0,left:0,fontFamily:"'Inter', sans-serif"},
  sidebar:{width:'272px',background:'linear-gradient(180deg, rgba(20,20,20,0.94), rgba(9,9,9,0.97))',backdropFilter:'blur(14px)',display:'flex',flexDirection:'column',border:'1px solid rgba(211,191,162,0.16)',margin:'12px 0 12px 12px',borderRadius:'24px',boxShadow:'0 24px 60px -24px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.05)',overflow:'hidden'},
  
  logoWrapper:{marginBottom:'40px',paddingLeft:'10px'},
  sidebarLogo:{width:'140px',filter:'brightness(1.5)'},
  navStack:{display:'flex',flexDirection:'column',gap:'8px'},
  navBtn:{padding:'14px 20px',background:'transparent',border:'none',color:'#a6a6a6',textAlign:'left',cursor:'pointer',borderRadius:'12px',fontWeight:'bold',fontSize:'0.78rem',display:'flex',alignItems:'center',transition:'0.3s'},
  activeTab:{padding:'14px 20px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',textAlign:'left',borderRadius:'12px',fontWeight:'900',fontSize:'0.78rem',display:'flex',alignItems:'center'},
  sidebarBottom:{padding:'25px',borderTop:'1px solid rgba(211,191,162,0.12)'},
  operatorCard:{display:'flex',alignItems:'center',gap:'12px',marginBottom:'20px',padding:'15px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',borderRadius:'12px',border:'1px solid rgba(211,191,162,0.16)'},
  logoutBtn:{padding:'15px',width:'100%',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#969696',borderRadius:'10px',fontSize:'0.7rem',fontWeight:'900',cursor:'pointer'},
  mainContent:{flex:1,display:'flex',flexDirection:'column',overflow:'hidden'},
  topHeader:{height:'84px',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 36px',background:'rgba(22,22,25,0.55)',backdropFilter:'blur(14px)',borderBottom:'1px solid rgba(211,191,162,0.14)',flexShrink:0},
  pageTitle:{fontSize:'1.2rem',fontWeight:'900',letterSpacing:'1px'},
  zoneControl:{display:'flex',gap:'10px',background:'#070707',padding:'5px',borderRadius:'12px',border:'1px solid rgba(211,191,162,0.16)'},
  zoneBtn:{padding:'8px 18px',background:'transparent',border:'none',color:'#969696',fontSize:'0.7rem',fontWeight:'bold',cursor:'pointer'},
  activeZoneBtn:{padding:'8px 18px',background:'#d3bfa215',border:'none',color:'#d3bfa2',fontSize:'0.7rem',fontWeight:'900',borderRadius:'8px'},
  searchWrapper:{position:'relative',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',padding:'10px 20px',borderRadius:'30px',border:'1px solid rgba(211,191,162,0.16)',display:'flex',alignItems:'center',gap:'10px'},
  searchInput:{background:'transparent',border:'none',color:'#fff',outline:'none',width:'220px',fontSize:'0.8rem'},
  // ── KEY FIX: scrollArea fills remaining height and scrolls independently
  scrollArea:{flex:1,padding:'32px 36px',overflowY:'auto',overflowX:'hidden'},
  orderRow:{display:'flex',alignItems:'center',gap:'25px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',padding:'25px',borderRadius:'20px',border:'1px solid rgba(211,191,162,0.16)',marginBottom:'15px'},
  tableCircle:{width:'45px',height:'45px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',borderRadius:'12px',border:'1px solid rgba(211,191,162,0.16)',display:'flex',alignItems:'center',justifyContent:'center',color:'#d3bfa2',fontSize:'1.1rem',fontWeight:'900'},
  tableGrid:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'12px'},
  tableBtn:{padding:'30px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',color:'#8a8a8a',borderRadius:'15px',fontWeight:'900',cursor:'pointer',position:'relative'},
  receipt:{width:'380px',maxWidth:'100%',boxSizing:'border-box',background:'#fff',color:'#000',padding:'20px 22px',borderRadius:'2px',boxShadow:'0 30px 90px rgba(0,0,0,0.6)',margin:'0 auto',flexShrink:0,maxHeight:'calc(100vh - 200px)',overflowY:'auto'},
  receiptRow:{display:'flex',justifyContent:'space-between',marginBottom:'4px',fontSize:'0.7rem'},
  discountInput:{width:'50px',padding:'8px',border:'1px solid #ddd',textAlign:'center',borderRadius:'4px',fontWeight:'bold'},
  settleBtn:{width:'100%',padding:'20px',background:'#000',color:'#fff',border:'none',fontWeight:'900',letterSpacing:'1px',cursor:'pointer'},
  insightsWrapper:{maxWidth:'1000px',margin:'0 auto'},
  statsRow:{display:'flex',gap:'20px',marginBottom:'40px'},
  glassStat:{flex:1,padding:'30px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',borderRadius:'24px',border:'1px solid rgba(211,191,162,0.16)'},
  statLabel:{color:'#9b9b9b',fontWeight:'800',fontSize:'0.65rem',letterSpacing:'0.4px'},
  statVal:{fontSize:'2rem',fontWeight:'900',margin:'8px 0 0'},
  heatmapCard:{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',padding:'40px',borderRadius:'30px',border:'1px solid rgba(211,191,162,0.16)'},
  calendarGridHeader:{display:'grid',gridTemplateColumns:'repeat(7,1fr)',textAlign:'center',marginBottom:'25px'},
  dayHeader:{fontSize:'0.6rem',fontWeight:'900',color:'#8a8a8a',letterSpacing:'1px'},
  calendarGrid:{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:'10px'},
  heatSquare:{height:'70px',borderRadius:'10px',display:'flex',alignItems:'center',justifyContent:'center',position:'relative',cursor:'pointer',transition:'0.2s'},
  heatSquareEmpty:{height:'70px'},
  heatmapLegend:{display:'flex',alignItems:'center',justifyContent:'center',gap:'10px',marginTop:'40px',fontSize:'0.6rem',fontWeight:'bold'},
  marketingLayout:{display:'flex',gap:'30px',justifyContent:'center'},
  botCard:{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',padding:'40px',borderRadius:'30px',border:'1px solid rgba(211,191,162,0.16)',width:'100%',maxWidth:'450px',textAlign:'center'},
  cardHeaderSmall:{display:'flex',alignItems:'center',gap:'10px',justifyContent:'center',marginBottom:'20px',fontWeight:'900',fontSize:'0.8rem',color:'#d3bfa2'},
  qrContainer:{marginTop:'30px',padding:'30px',background:'#fff',borderRadius:'20px',display:'inline-block'},
  loginOverlay:{width:'100vw',height:'100vh',background:'radial-gradient(900px 520px at 50% -10%, rgba(211,191,162,0.11), transparent 62%), radial-gradient(700px 420px at 90% 110%, rgba(211,191,162,0.06), transparent 60%), #060606',display:'flex',justifyContent:'center',alignItems:'center'},
  loginBox:{width:'440px',maxWidth:'92vw',background:'linear-gradient(165deg, rgba(38,38,42,0.92), rgba(22,22,25,0.96))',padding:'52px 44px',borderRadius:'32px',textAlign:'center',border:'1px solid rgba(211,191,162,0.22)',boxShadow:'0 40px 90px -30px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)'},
  input:{width:'100%',padding:'16px 18px',background:'linear-gradient(165deg, #0d0d0d 0%, #0d0d0d 100%)',border:'1px solid rgba(255,255,255,0.09)',color:'#fff',borderRadius:'14px',marginBottom:'20px',fontSize:'0.85rem',outline:'none',boxSizing:'border-box',transition:'border-color 0.15s, box-shadow 0.15s'},
  mainBtn:{width:'100%',padding:'20px',background:'#d3bfa2',color:'#0c0c0c',border:'none',borderRadius:'14px',fontWeight:'900',cursor:'pointer'},
  toast:{position:'fixed',bottom:'40px',right:'40px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',padding:'18px 30px',borderRadius:'16px',border:'1px solid rgba(211,191,162,0.16)',display:'flex',alignItems:'center',gap:'15px',zIndex:9999,fontWeight:'900',fontSize:'0.85rem',color:'#d3bfa2',boxShadow:'0 16px 40px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.02)'},
  modalBackdrop:{position:'fixed',top:0,left:0,width:'100vw',height:'100vh',background:'rgba(8,8,10,0.7)',backdropFilter:'blur(10px)',display:'flex',justifyContent:'center',alignItems:'center',zIndex:9000,padding:'20px',overflowY:'auto',boxSizing:'border-box'},
  confirmBox:{width:'380px',maxWidth:'100%',background:'linear-gradient(165deg, #101010 0%, #0d0d0d 100%)',padding:'50px',borderRadius:'35px',textAlign:'center',border:'1px solid rgba(255,255,255,0.08)',boxShadow:'0 30px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)'},
  confirmBtn:{flex:1,padding:'18px',background:'linear-gradient(165deg, #ddc9a8 0%, #d3bfa2 100%)',color:'#0c0c0c',border:'none',borderRadius:'12px',fontWeight:'900',fontSize:'0.8rem',letterSpacing:'0.5px',cursor:'pointer',boxShadow:'0 8px 20px rgba(211,191,162,0.18)',transition:'transform 0.1s'},
  cancelBtn:{flex:1,padding:'18px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',color:'#c2c2c2',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'12px',fontWeight:'800',fontSize:'0.8rem',letterSpacing:'0.5px',cursor:'pointer',transition:'color 0.15s, border-color 0.15s'},
  premiumCard:{background:'linear-gradient(165deg, #101010 0%, #0d0d0d 100%)',padding:'26px',borderRadius:'22px',border:'1px solid rgba(255,255,255,0.07)',boxShadow:'0 10px 26px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.03)'},
  ghostBtn:{flex:1,padding:'12px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',borderRadius:'10px',fontSize:'0.7rem',fontWeight:'bold',cursor:'pointer'},
  toggleShowBtn:{flex:1,padding:'12px',background:'#d3bfa2',color:'#0c0c0c',border:'none',borderRadius:'10px',fontWeight:'900',fontSize:'0.7rem',cursor:'pointer'},
  toggleHideBtn:{flex:1,padding:'12px',background:'#171717',color:'#969696',border:'none',borderRadius:'10px',fontWeight:'900',fontSize:'0.7rem',cursor:'pointer'},
  fullWidthGrid:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(min(100%, 280px), 1fr))',gap:'25px'},
  gridLabel:{color:'#8a8a8a',fontSize:'0.7rem',fontWeight:'900',marginBottom:'20px',letterSpacing:'1.5px'},
  specialModeRow:{display:'flex',gap:'15px',marginBottom:'30px'},
  specBtn:{flex:1,padding:'18px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#969696',borderRadius:'15px',fontWeight:'900',display:'flex',alignItems:'center',justifyContent:'center',gap:'12px',fontSize:'0.8rem',cursor:'pointer'},
  activeSpecBtn:{flex:1,padding:'18px',background:'#d3bfa2',border:'none',color:'#0c0c0c',borderRadius:'15px',fontWeight:'900',display:'flex',alignItems:'center',justifyContent:'center',gap:'12px',fontSize:'0.8rem',cursor:'pointer'},
  waiterRequestRow:{display:'flex',alignItems:'center',gap:'20px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',padding:'15px 20px',borderRadius:'15px',border:'1px solid #d9c8a6',marginBottom:'12px'},
  goldCircle:{width:'40px',height:'40px',background:'#d4af3715',borderRadius:'10px',border:'1px solid #d9c8a6',display:'flex',alignItems:'center',justifyContent:'center',color:'#d9c8a6'},
  doneBtn:{background:'#d3bfa2',color:'#0c0c0c',border:'none',padding:'8px 15px',borderRadius:'8px',fontWeight:'900',fontSize:'0.7rem',cursor:'pointer'},
  biCard:{background:'linear-gradient(165deg, #101010 0%, #0d0d0d 100%)',padding:'26px',borderRadius:'20px',border:'1px solid rgba(211,191,162,0.09)',boxShadow:'0 12px 32px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.02)'},
  biTitle:{fontSize:'0.75rem',fontWeight:'900',color:'#c2c2c2',marginBottom:'20px',display:'flex',alignItems:'center',gap:'10px',letterSpacing:'1.2px',textTransform:'uppercase'},
  sourceRow:{display:'flex',alignItems:'center',gap:'15px',marginBottom:'12px',fontSize:'0.8rem',color:'#999'},
  progressBg:{flex:1,height:'6px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',borderRadius:'10px',overflow:'hidden'},
  progressFill:{height:'100%',background:'linear-gradient(90deg,#8a704d,#d3bfa2)',borderRadius:'10px'},
  headerMonthSelector:{display:'flex',alignItems:'center',gap:'12px',background:'#070707',padding:'5px 15px',borderRadius:'12px',border:'1px solid rgba(211,191,162,0.16)'},
  headerMonthNav:{background:'transparent',border:'none',color:'#a6a6a6',cursor:'pointer',display:'flex',alignItems:'center'},
  headerMonthDisplay:{display:'flex',alignItems:'center',gap:'8px',minWidth:'100px',justifyContent:'center'},
  miniTab:{flex:1,padding:'10px',border:'none',background:'transparent',fontSize:'0.7rem',fontWeight:'900',cursor:'pointer',color:'#888',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'},
  activeMiniTab:{flex:1,padding:'10px',border:'none',background:'#fff',borderRadius:'8px',fontSize:'0.7rem',fontWeight:'900',boxShadow:'0 4px 12px rgba(0,0,0,0.08)',color:'#000',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'},
  billInput:{width:'100px',padding:'10px',border:'1px solid #eee',background:'#fafafa',borderRadius:'8px',textAlign:'right',fontWeight:'900',color:'#000',outline:'none'},
  modeBtn:{padding:'15px 5px',background:'#f9f9f9',border:'1px solid #eee',borderRadius:'12px',display:'flex',flexDirection:'column',alignItems:'center',gap:'8px',fontSize:'0.65rem',fontWeight:'900',color:'#999',cursor:'pointer'},
  activeModeBtn:{padding:'15px 5px',background:'#000',border:'1px solid #000',borderRadius:'12px',display:'flex',flexDirection:'column',alignItems:'center',gap:'8px',fontSize:'0.65rem',fontWeight:'900',color:'#fff',cursor:'pointer'},
  hudCountersRow:{display:'flex',alignItems:'center',gap:'0',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',padding:'8px 0',borderRadius:'12px',border:'1px solid rgba(211,191,162,0.16)',marginRight:'20px',boxShadow:'inset 0 2px 8px rgba(0,0,0,0.8)'},
  hudStatBox:{padding:'4px 18px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',minWidth:'110px'},
  hudStatLabel:{fontSize:'0.58rem',fontWeight:'800',color:'#a6a6a6',letterSpacing:'1.5px',textTransform:'uppercase',marginBottom:'4px',textAlign:'center'},
  hudStatValue:{fontSize:'1.4rem',fontWeight:'900',fontFamily:'JetBrains Mono, monospace',color:'#ffffff',lineHeight:'1.1',letterSpacing:'-0.5px'},
sidebarTop: { 
  padding: '30px 20px', 
  flex: 1, 
  overflowY: 'auto',
  scrollbarWidth: 'thin',
  scrollbarColor: '#8a8a8a transparent'
},

};
