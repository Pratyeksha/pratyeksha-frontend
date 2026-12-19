// Operator screen "dayclose". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import RollText from '../../../shared/ui/RollText.jsx';
import DayCloseSaver from '../DayCloseSaver.jsx';
import { OpDonut } from '../operatorShared.jsx';

export default function DaycloseTab({
  analytics, csvButton, dayCloseCounted, dayCloseDay, downloadCsv, istTodayStr, setDayCloseCounted,
  setDayCloseDay, showNotif, tenantId
}) {
  return (
    (() => {
  const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const dayLabel = (id) => {
    const d = new Date(`${id}T00:00:00+05:30`);
    return Number.isNaN(d.getTime()) ? String(id) : d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  };
  const shortDay = (id) => {
    const d = new Date(`${id}T00:00:00+05:30`);
    return Number.isNaN(d.getTime()) ? String(id) : d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' });
  };
  // The analytics feed returns one row per settled bill, so a day has many rows. Add them up per date, as Billing Hub does.
  const dayMap = new Map();
  (analytics || []).forEach(r => {
    const k = String(r._id);
    const acc = dayMap.get(k) || { _id: k, revenue: 0, count: 0, cash: 0, upi: 0, card: 0, discount: 0 };
    acc.revenue += Number(r.revenue) || 0;
    acc.count += Number(r.count) || 0;
    acc.cash += Number(r.cash) || 0;
    acc.upi += Number(r.upi) || 0;
    acc.card += Number(r.card) || 0;
    acc.discount += Number(r.discount) || 0;
    dayMap.set(k, acc);
  });
  const days = [...dayMap.values()].sort((x, y) => y._id.localeCompare(x._id));
  const selectedId = dayCloseDay || (days.find(d => d._id === istTodayStr) ? istTodayStr : days[0]?._id) || null;
  const day = days.find(d => d._id === selectedId) || null;
  const revenue = Number(day?.revenue) || 0;
  const bills = Number(day?.count) || 0;
  const cash = Number(day?.cash) || 0;
  const upi = Number(day?.upi) || 0;
  const card = Number(day?.card) || 0;
  const discount = Number(day?.discount) || 0;
  const unrecorded = Math.max(0, Math.round((revenue - (cash + upi + card)) * 100) / 100);
  const avgBill = bills > 0 ? Math.round(revenue / bills) : 0;
  const counted = dayCloseCounted === '' ? null : Number(dayCloseCounted);
  const variance = counted === null || Number.isNaN(counted) ? null : Math.round((counted - cash) * 100) / 100;
  const verdict = variance === null ? null
    : Math.abs(variance) < 1 ? 'Balanced'
    : variance < 0 ? `Short by ${money(Math.abs(variance))}` : `Over by ${money(variance)}`;
  const pct = (v) => (revenue > 0 ? Math.round((v / revenue) * 100) : 0);
  const panel = { background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.12)', borderRadius: '16px', padding: '20px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)' };
  const label = { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' };
  const tile = (l, v, sub, hot) => (
    <div style={{ ...panel, padding: '16px 18px', background: hot ? 'linear-gradient(160deg, rgba(211,191,162,0.14), rgba(211,191,162,0.03))' : panel.background, border: `1px solid ${hot ? 'rgba(211,191,162,0.32)' : 'rgba(211,191,162,0.12)'}`, textAlign: 'left' }}>
      <div style={label}>{l}</div>
      <div style={{ marginTop: '8px', fontFamily: 'monospace', fontSize: '1.5rem', fontWeight: '900', color: hot ? '#d3bfa2' : '#ECDCB9', lineHeight: 1 }}><RollText text={v} /></div>
      {sub && <div style={{ marginTop: '6px', fontSize: '0.62rem', color: '#8a8a8a', fontWeight: '700' }}>{sub}</div>}
    </div>
  );
  const copySummary = () => {
    const text = [
      `Daily close · ${dayLabel(selectedId)}`,
      `Gross revenue: ${money(revenue)}`,
      `Bills settled: ${bills} (average ${money(avgBill)})`,
      `Discounts given: ${money(discount)}`,
      `Cash ${money(cash)} · UPI ${money(upi)} · Card ${money(card)}`,
      unrecorded > 0 ? `Not recorded by payment mode: ${money(unrecorded)}` : null,
      counted !== null ? `Cash counted: ${money(counted)} · ${verdict}` : 'Cash counted: not entered',
    ].filter(Boolean).join('\n');
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => showNotif('Close summary copied'), () => showNotif('Could not copy', 'error'));
  };

  return (
    <div key="dayclose" style={{ display: 'flex', flexDirection: 'column', gap: '18px', width: '100%', textAlign: 'left' }}>
      {days.length === 0 ? (
        <div style={{ ...panel, textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: '0.8rem', color: '#ECDCB9', fontWeight: '800' }}>No settled bills for this month yet</div>
          <div style={{ marginTop: '6px', fontSize: '0.66rem', color: '#8a8a8a' }}>Each day appears here once its first bill is settled.</div>
        </div>
      ) : (
        <>
          {/* Day picker */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
            {days.slice(0, 14).map(d => {
              const on = d._id === selectedId;
              return (
                <button key={d._id} type="button" onClick={() => { setDayCloseDay(d._id); setDayCloseCounted(''); }}
                  style={{ flex: '0 0 auto', textAlign: 'left', padding: '10px 14px', borderRadius: '12px', cursor: 'pointer',
                    background: on ? 'linear-gradient(160deg, rgba(211,191,162,0.18), rgba(211,191,162,0.04))' : '#090909',
                    border: `1px solid ${on ? 'rgba(211,191,162,0.45)' : 'rgba(211,191,162,0.1)'}` }}>
                  <div style={{ fontSize: '0.62rem', color: on ? '#ECDCB9' : '#969696', fontWeight: '800', letterSpacing: '0.6px' }}>{shortDay(d._id)}{d._id === istTodayStr ? ' · TODAY' : ''}</div>
                  <div style={{ marginTop: '4px', fontFamily: 'monospace', fontSize: '0.78rem', color: on ? '#d3bfa2' : '#B4B4B4', fontWeight: '800' }}>{money(d.revenue)}</div>
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: '0.8rem', color: '#ECDCB9', fontWeight: '800' }}>{dayLabel(selectedId)}</div>

          {/* Headline figures, each shown once */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px' }}>
            {tile('Gross revenue', money(revenue), 'incl. GST, after discounts', true)}
            {tile('Bills settled', bills, bills === 1 ? '1 bill' : `${bills} bills`, false)}
            {tile('Average bill', money(avgBill), 'revenue per bill', false)}
            {tile('Discounts given', money(discount), discount > 0 ? `${pct(discount)}% of revenue` : 'none today', false)}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)', gap: '14px', alignItems: 'start' }}>
            {/* Payment mix */}
            <div style={panel}>
              <div style={label}>Payment mix</div>
              <div style={{ marginTop: '14px' }}>
                <OpDonut bare size={132} valueFormat={money} centerValue={money(cash + upi + card)} centerLabel="RECORDED"
                  rows={[{ label: 'Cash', value: cash }, { label: 'UPI', value: upi }, { label: 'Card', value: card }]} />
              </div>
              {unrecorded > 0 && (
                <div style={{ marginTop: '4px', padding: '11px 13px', borderRadius: '10px', background: 'rgba(211,191,162,0.08)', border: '1px solid rgba(211,191,162,0.22)', display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                  <span style={{ fontSize: '0.66rem', color: '#ECDCB9', fontWeight: '800' }}>Not recorded by payment mode</span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: '#d3bfa2', fontWeight: '900' }}>{money(unrecorded)}</span>
                </div>
              )}
            </div>

            {/* Cash drawer */}
            <div style={panel}>
              <div style={label}>Cash drawer</div>
              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '0.7rem', color: '#969696' }}>Expected cash (cash mode, today)</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.9rem', color: '#ECDCB9', fontWeight: '900' }}>{money(cash)}</span>
              </div>
              <div style={{ marginTop: '14px' }}>
                <label style={{ ...label, display: 'block', marginBottom: '7px' }}>Cash counted</label>
                <input type="number" min="0" placeholder="Enter the drawer total" value={dayCloseCounted}
                  onChange={e => setDayCloseCounted(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.2)', borderRadius: '10px', color: '#ECDCB9', fontFamily: 'monospace', fontSize: '0.9rem', outline: 'none' }} />
              </div>
              <div style={{ marginTop: '16px', padding: '14px', borderRadius: '12px', background: '#070707', border: '1px solid rgba(211,191,162,0.12)' }}>
                <div style={label}>Result</div>
                <div style={{ marginTop: '6px', fontSize: '1rem', fontWeight: '900', color: verdict && verdict !== 'Balanced' ? '#d3bfa2' : '#ECDCB9' }}>
                  {verdict ?? 'Enter the counted cash'}
                </div>
                {verdict === 'Balanced' && <div style={{ marginTop: '4px', fontSize: '0.62rem', color: '#8a8a8a' }}>Drawer matches the day's cash sales.</div>}
              </div>
              <DayCloseSaver key={selectedId} tenantId={tenantId} date={selectedId} counted={dayCloseCounted} />
              <button type="button" onClick={copySummary}
                style={{ marginTop: '14px', width: '100%', padding: '11px', borderRadius: '10px', cursor: 'pointer', background: 'transparent', border: '1px solid rgba(211,191,162,0.25)', color: '#d3bfa2', fontSize: '0.66rem', fontWeight: '900', letterSpacing: '0.8px' }}>
                COPY CLOSE SUMMARY
              </button>
            </div>
          </div>

          {/* Recent days */}
          <div style={panel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div style={label}>This month</div>{csvButton(() => downloadCsv('daily-close-month.csv', ['Date','Bills','Revenue (₹)','Cash','UPI','Card','Discounts'], days.map(d => [d._id, d.count, d.revenue, d.cash, d.upi, d.card, d.discount])))}</div>
            <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: '1.3fr 0.6fr 1fr 1fr 1fr 1fr 1fr', gap: '10px', padding: '8px 10px', borderBottom: '1px solid rgba(211,191,162,0.12)' }}>
              {['Day', 'Bills', 'Revenue', 'Cash', 'UPI', 'Card', 'Discounts'].map(h => <span key={h} style={label}>{h}</span>)}
            </div>
            {days.map(d => {
              const on = d._id === selectedId;
              return (
                <div key={d._id} role="button" tabIndex={0} onClick={() => { setDayCloseDay(d._id); setDayCloseCounted(''); }}
                  style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.6fr 1fr 1fr 1fr 1fr 1fr', gap: '10px', padding: '10px', cursor: 'pointer', fontSize: '0.7rem',
                    color: on ? '#ECDCB9' : '#B4B4B4', background: on ? 'rgba(211,191,162,0.07)' : 'transparent', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <span style={{ fontWeight: '800' }}>{shortDay(d._id)}{d._id === istTodayStr ? ' · today' : ''}</span>
                  <span style={{ fontFamily: 'monospace' }}>{Number(d.count) || 0}</span>
                  <span style={{ fontFamily: 'monospace', color: '#d3bfa2' }}>{money(d.revenue)}</span>
                  <span style={{ fontFamily: 'monospace' }}>{money(d.cash)}</span>
                  <span style={{ fontFamily: 'monospace' }}>{money(d.upi)}</span>
                  <span style={{ fontFamily: 'monospace' }}>{money(d.card)}</span>
                  <span style={{ fontFamily: 'monospace' }}>{money(d.discount)}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
})()
  );
}
