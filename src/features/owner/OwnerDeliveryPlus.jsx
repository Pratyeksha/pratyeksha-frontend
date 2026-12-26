import React from 'react';
import DeliveryInsightsPanel from '../../shared/delivery/DeliveryInsightsPanel.jsx';

const GOLD = '#d3bfa2';
const AMBER = '#e0a45a';
const inp = { padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(0,0,0,0.25)', color: 'inherit', fontSize: 13, minWidth: 0, width: '100%', boxSizing: 'border-box' };
const btn = (primary, danger) => ({ padding: '9px 14px', borderRadius: 10, border: `1px solid ${danger ? 'rgba(224,120,100,.6)' : primary ? GOLD : 'rgba(255,255,255,0.2)'}`, background: primary ? GOLD : 'transparent', color: primary ? '#14110c' : danger ? '#f0a898' : 'inherit', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' });
const ROW = { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8, alignItems: 'center' };
const CAP = { display: 'block', fontSize: 9.5, letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 800, opacity: .55, marginBottom: 3 };
const Cap = ({ t, flex, children }) => <label style={{ flex, minWidth: 0 }}><span style={CAP}>{t}</span>{children}</label>;
const lab = { fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.65, fontWeight: 800, marginBottom: 6, display: 'block' };
const money = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const istDay = (d = new Date()) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);
const Stars = ({ v }) => (v == null ? <span style={{ opacity: 0.5 }}>—</span> : <span style={{ color: GOLD, fontWeight: 800 }}>★ {v}</span>);

function Sw({ on, onChange, label, sub }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.025)', color: 'inherit', cursor: 'pointer' }}>
      <span style={{ width: 38, height: 22, borderRadius: 99, background: on ? GOLD : 'rgba(255,255,255,0.15)', position: 'relative', flexShrink: 0 }}>
        <span style={{ position: 'absolute', top: 3, left: on ? 19 : 3, width: 16, height: 16, borderRadius: '50%', background: on ? '#14110c' : '#fff', transition: 'left .2s' }} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontSize: 13 }}>{label}</b>{sub && <small style={{ display: 'block', opacity: 0.6, fontSize: 11.5, marginTop: 2 }}>{sub}</small>}</span>
    </button>
  );
}

/** Smart dispatch, delivery zones, peak-hour and rain charges. Edits the same settings object as the rest of the page. */
export function DispatchZonesCard({ s, set, save, saving, ChartCard }) {
  const zones = Array.isArray(s.zones) ? s.zones : [];
  const rules = Array.isArray(s.surgeRules) ? s.surgeRules : [];
  const upd = (key, i, patch) => set(key, (s[key] || []).map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const del = (key, i) => set(key, (s[key] || []).filter((_, k) => k !== i));
  const cell = (v, on, ph) => <Cap t={ph} flex="1 1 84px"><input style={inp} inputMode="decimal" placeholder={ph} value={v ?? ''} onChange={(e) => on(e.target.value)} /></Cap>;
  const n = (v) => (v === '' ? '' : Number(String(v).replace(/[^\d.]/g, '')) || 0);
  return (
    <ChartCard title="Dispatch, zones & peak charges" hint="Send orders to the nearest free rider automatically, price different areas differently, and add a small extra charge at busy hours or in the rain. Guests always see the charge before they order.">
      <div style={{ display: 'grid', gap: 10 }}>
        <Sw on={s.dispatchMode === 'auto'} onChange={(v) => set('dispatchMode', v ? 'auto' : 'manual')} label="Auto-assign riders" sub="When you accept an order, the closest on-duty rider with room in their bag gets it. Two drops close together ride on one trip." />
      </div>
      {s.dispatchMode === 'auto' && (
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', marginTop: 12 }}>
          <label><span style={lab}>Orders per rider at once</span><input style={inp} type="number" min="1" max="5" value={s.maxLoad ?? 2} onChange={(e) => set('maxLoad', Number(e.target.value))} /></label>
          <label><span style={lab}>Batch drops within (km)</span><input style={inp} type="number" min="0" max="5" step="0.5" value={s.batchKm ?? 1.5} onChange={(e) => set('batchKm', Number(e.target.value))} /></label>
        </div>
      )}

      <div style={{ marginTop: 18 }}>
        <span style={lab}>Delivery zones (by distance from the kitchen)</span>
        {zones.length === 0 && <p style={{ margin: '0 0 8px', fontSize: 12, opacity: 0.6 }}>No zones: every address uses the base fee + per-km above.</p>}
        {zones.map((z, i) => (
          <div key={i} style={ROW}>
            <Cap t="Name" flex="2 1 120px"><input style={inp} placeholder="e.g. Near" maxLength={30} value={z.name || ''} onChange={(e) => upd('zones', i, { name: e.target.value })} /></Cap>
            {cell(z.upToKm, (v) => upd('zones', i, { upToKm: n(v) }), 'Up to km')}
            {cell(z.fee, (v) => upd('zones', i, { fee: n(v) }), 'Fee ₹')}
            {cell(z.minOrder, (v) => upd('zones', i, { minOrder: n(v) }), 'Min order ₹')}
            {cell(z.etaAdd, (v) => upd('zones', i, { etaAdd: n(v) }), 'Extra min')}
            <button type="button" aria-label="Remove zone" style={{ ...btn(false, true), flex: 'none', alignSelf: 'flex-end', height: 40 }} onClick={() => del('zones', i)}>✕</button>
          </div>
        ))}
        {zones.length < 8 && <button type="button" style={btn(false)} onClick={() => set('zones', [...zones, { name: '', upToKm: '', fee: '', minOrder: '', etaAdd: '' }])}>+ Add zone</button>}
      </div>

      <div style={{ marginTop: 18 }}>
        <span style={lab}>Peak-hour charges (IST)</span>
        {rules.map((r, i) => (
          <div key={i} style={ROW}>
            <Cap t="Label" flex="2 1 150px"><input style={inp} placeholder="e.g. Dinner rush" maxLength={30} value={r.label || ''} onChange={(e) => upd('surgeRules', i, { label: e.target.value })} /></Cap>
            <Cap t="From" flex="1 1 104px"><input style={inp} type="time" value={r.from || ''} onChange={(e) => upd('surgeRules', i, { from: e.target.value })} /></Cap>
            <Cap t="To" flex="1 1 104px"><input style={inp} type="time" value={r.to || ''} onChange={(e) => upd('surgeRules', i, { to: e.target.value })} /></Cap>
            {cell(r.flat, (v) => upd('surgeRules', i, { flat: n(v) }), 'Extra ₹')}
            <button type="button" aria-label="Remove rule" style={{ ...btn(false, true), flex: 'none', alignSelf: 'flex-end', height: 40 }} onClick={() => del('surgeRules', i)}>✕</button>
          </div>
        ))}
        {rules.length < 6 && <button type="button" style={btn(false)} onClick={() => set('surgeRules', [...rules, { label: '', from: '19:00', to: '22:00', flat: 10 }])}>+ Add peak hours</button>}
      </div>

      <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
        <Sw on={!!s.rainOn} onChange={(v) => set('rainOn', v)} label="Rain surcharge is on" sub="Switch on when the weather slows your riders; switch off when it clears. Shown to guests as “Rain”." />
        {s.rainOn && <label style={{ maxWidth: 200 }}><span style={lab}>Rain charge (₹)</span><input style={inp} type="number" min="0" max="200" value={s.rainFee ?? 0} onChange={(e) => set('rainFee', Number(e.target.value))} /></label>}
      </div>
      <div style={{ marginTop: 16 }}><button type="button" disabled={saving} style={btn(true)} onClick={() => save()}>{saving ? 'Saving…' : 'Save dispatch & charges'}</button></div>
    </ChartCard>
  );
}

/** Live alerts, leaderboard, trends, cash and reviews: the shared insights panel with this app's authenticated client. */
export function DeliveryInsights({ api, tenantId, base }) {
  const get = React.useCallback((url, params) => api.get(url, { params }), [api]);
  return <DeliveryInsightsPanel get={get} insightsUrl={`${base}/insights`} alertsUrl={`${base}/alerts`} />;
}
