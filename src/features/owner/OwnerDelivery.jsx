import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RiderPayroll } from './RiderPayroll.jsx';
import { DispatchZonesCard, DeliveryInsights } from './OwnerDeliveryPlus.jsx';
import { fmtMin } from '../../shared/lib/ist.js';

const GOLD = '#d3bfa2';
const inp = { padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(0,0,0,0.25)', color: 'inherit', fontSize: 13, minWidth: 0, width: '100%', boxSizing: 'border-box' };
const btn = (primary, danger) => ({ padding: '9px 14px', borderRadius: 10, border: `1px solid ${danger ? 'rgba(224,120,100,.6)' : primary ? GOLD : 'rgba(255,255,255,0.2)'}`, background: primary ? GOLD : 'transparent', color: primary ? '#14110c' : danger ? '#e08a78' : 'inherit', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' });
const lab = { fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.65, fontWeight: 800, marginBottom: 6, display: 'block' };
const errText = (e) => e?.response?.data?.error || 'Something went wrong. Try again.';
const money = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const istDay = (d = new Date()) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);

function Field({ label, hint, children }) {
  return <label style={{ display: 'block' }}><span style={lab}>{label}</span>{children}{hint && <span style={{ display: 'block', fontSize: 11, opacity: 0.55, marginTop: 4 }}>{hint}</span>}</label>;
}
function Switch({ on, onChange, label, sub, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)}
      style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.025)', color: 'inherit', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1 }}>
      <span style={{ width: 38, height: 22, borderRadius: 99, background: on ? GOLD : 'rgba(255,255,255,0.15)', position: 'relative', flexShrink: 0, transition: 'background .2s' }}>
        <span style={{ position: 'absolute', top: 3, left: on ? 19 : 3, width: 16, height: 16, borderRadius: '50%', background: on ? '#14110c' : '#fff', transition: 'left .2s' }} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontSize: 13 }}>{label}</b>{sub && <small style={{ display: 'block', opacity: 0.6, fontSize: 11.5, marginTop: 2 }}>{sub}</small>}</span>
    </button>
  );
}

/** Pulls "lat,lng" out of what an owner is likely to paste: a Google Maps link (…@16.70,74.24… or ?q=16.70,74.24 or !3d16.70!4d74.24) or plain "16.70, 74.24". */
export function parseLatLng(text) {
  const s = String(text || '');
  const pats = [/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /[?&](?:q|ll|query)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)\s*$/];
  for (const p of pats) { const m = p.exec(s); if (m) { const la = +m[1], lo = +m[2]; if (Math.abs(la) <= 90 && Math.abs(lo) <= 180) return { lat: la, lng: lo }; } }
  return null;
}

export default function OwnerDelivery({ api, tenantId, ChartCard, StatBlock }) {
  const t = encodeURIComponent(tenantId);
  const base = `/api/owner/delivery/${t}`;
  const [s, setS] = useState(null);
  const [upiReady, setUpiReady] = useState(false);
  const [riders, setRiders] = useState([]);
  const [rep, setRep] = useState(null);
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const [link, setLink] = useState('');
  const [rf, setRf] = useState({ name: '', phone: '', vehicle: 'Bike', pin: '', pay: { monthly: '', perDelivery: '', perKm: '' } });
  const [openRider, setOpenRider] = useState(null);
  const [payKey, setPayKey] = useState(0);
  const [pinFor, setPinFor] = useState(null);
  const [pinVal, setPinVal] = useState('');
  const [range, setRange] = useState(7);
  const flash = useCallback((ok, text) => { setMsg({ ok, text }); window.setTimeout(() => setMsg(null), 5000); }, []);

  const load = useCallback(async () => {
    try { const r = await api.get(`${base}/settings`); setS(r.data.settings); setUpiReady(!!r.data.upiReady); } catch (e) { flash(false, errText(e)); }
  }, [api, base]);
  const loadRiders = useCallback(async () => { try { const r = await api.get(`${base}/riders`); setRiders(r.data.riders || []); } catch { /* shown on next action */ } }, [api, base]);
  const loadReport = useCallback(async () => {
    try { const to = istDay(); const from = istDay(new Date(Date.now() - (range - 1) * 864e5)); const r = await api.get(`${base}/report`, { params: { from, to } }); setRep(r.data); } catch { setRep(null); }
  }, [api, base, range]);
  useEffect(() => { const h = setTimeout(() => { load(); loadRiders(); }, 0); return () => clearTimeout(h); }, [load, loadRiders]);
  useEffect(() => { const h = setTimeout(loadReport, 0); return () => clearTimeout(h); }, [loadReport]);

  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const save = async (patch) => {
    setSaving(true);
    try { await api.put(`${base}/settings`, patch || s); if (patch) setS((x) => ({ ...x, ...patch })); flash(true, 'Saved'); } catch (e) { flash(false, errText(e)); await load(); } finally { setSaving(false); }
  };
  const useHere = () => {
    if (!navigator.geolocation) return flash(false, 'This browser cannot share a location. Paste a Google Maps link instead.');
    navigator.geolocation.getCurrentPosition((p) => { set('lat', +p.coords.latitude.toFixed(6)); set('lng', +p.coords.longitude.toFixed(6)); flash(true, 'Location filled in. Save to keep it.'); },
      () => flash(false, 'Could not get your location. Allow location access, or paste a Google Maps link.'), { enableHighAccuracy: true, timeout: 10000 });
  };
  const fromLink = (v) => { setLink(v); const p = parseLatLng(v); if (p) { set('lat', p.lat); set('lng', p.lng); } };
  const addRider = async () => {
    try { await api.post(`${base}/riders`, rf); setRf({ name: '', phone: '', vehicle: 'Bike', pin: '', pay: { monthly: '', perDelivery: '', perKm: '' } }); flash(true, 'Rider added. Share the rider app link and their PIN with them.'); loadRiders(); setPayKey((k) => k + 1); } catch (e) { flash(false, errText(e)); }
  };
  const patchRider = async (id, body) => { try { await api.patch(`${base}/riders/${id}`, body); loadRiders(); } catch (e) { flash(false, errText(e)); } };
  const delRider = async (r) => { if (!window.confirm(`Remove ${r.name}? Their past deliveries stay in your reports.`)) return; try { await api.delete(`${base}/riders/${r._id}`); loadRiders(); } catch (e) { flash(false, errText(e)); } };
  const setPin = async (id) => { try { await api.post(`${base}/riders/${id}/pin`, { pin: pinVal }); setPinFor(null); setPinVal(''); flash(true, 'PIN changed'); } catch (e) { flash(false, errText(e)); } };
  const settleCash = async (r) => {
    const v = window.prompt(`${r.name} is holding ${money(r.cashHeld)} of cash. How much did they hand over?`, String(Math.round(r.cashHeld)));
    if (v == null) return;
    try { await api.post(`${base}/riders/${r._id}/settle`, { amount: Number(v) }); flash(true, 'Cash handover recorded'); loadRiders(); } catch (e) { flash(false, errText(e)); }
  };

  const riderUrl = `${window.location.origin}/rider/${tenantId}`;
  const preview = useMemo(() => {
    if (!s) return [];
    return [1, 3, Math.min(5, s.radiusKm || 5), s.radiusKm].filter((v, i, a) => v > 0 && a.indexOf(v) === i && v <= (s.radiusKm || 0) + 0.01).sort((a, b) => a - b)
      .map((d) => ({ d, fee: Math.round((+s.baseFee || 0) + (+s.perKmFee || 0) * d) }));
  }, [s]);
  const hasLoc = s && Number.isFinite(+s.lat) && Number.isFinite(+s.lng) && s.lat !== null && s.lng !== null && s.lat !== '' && s.lng !== '';

  if (!s) return <div style={{ padding: 30, opacity: 0.6 }}>Loading…</div>;
  const num = (k, props = {}) => <input style={inp} type="number" inputMode="decimal" min="0" step="any" value={s[k] ?? ''} onChange={(e) => set(k, e.target.value === '' ? '' : Number(e.target.value))} {...props} />;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {msg && <div role="status" style={{ position: 'sticky', top: 8, zIndex: 5, padding: '10px 14px', borderRadius: 12, fontSize: 13, fontWeight: 700, background: msg.ok ? 'rgba(211,191,162,.16)' : 'rgba(224,120,100,.16)', border: `1px solid ${msg.ok ? 'rgba(211,191,162,.5)' : 'rgba(224,120,100,.5)'}` }}>{msg.text}</div>}

      <ChartCard title="Home delivery" hint="Guests browsing Pratyeksha can order from you for delivery to their address. Your own riders pick up and deliver; you stay in control of area, fees and payment.">
        <div style={{ display: 'grid', gap: 10 }}>
          <Switch on={!!s.enabled} onChange={(v) => save({ enabled: v })} label="Delivery is on" sub={s.enabled ? 'Guests near you can see and order from your delivery menu.' : 'Switch on once the kitchen location, fees and a rider are set up.'} />
          <Switch on={!!s.accepting} disabled={!s.enabled} onChange={(v) => save({ accepting: v })} label="Taking new delivery orders" sub="Pause for a rush, bad weather or when no rider is free. Orders already placed carry on." />
        </div>
        {s.enabled && riders.filter((r) => r.active).length === 0 && <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#e0a45a' }}>You have no active riders yet. Orders will wait until you add one below, or until staff assign someone.</p>}
      </ChartCard>

      <ChartCard title="Delivery area & fees" hint="Distance is measured in a straight line from your kitchen and increased by 25% to allow for roads, so the guest sees a realistic figure.">
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
          <Field label="Kitchen latitude">{num('lat', { min: undefined })}</Field>
          <Field label="Kitchen longitude">{num('lng', { min: undefined })}</Field>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '10px 0 4px', alignItems: 'center' }}>
          <button type="button" style={btn(false)} onClick={useHere}>Use my current location</button>
          <input style={{ ...inp, flex: 1, minWidth: 220 }} placeholder="…or paste a Google Maps link / “16.70, 74.24”" value={link} onChange={(e) => fromLink(e.target.value)} />
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 11.5, opacity: 0.6 }}>{hasLoc ? <>Kitchen pin: {(+s.lat).toFixed(5)}, {(+s.lng).toFixed(5)} · <a style={{ color: GOLD }} target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${s.lat},${s.lng}`}>check on map</a></> : 'No kitchen location yet. Stand in the kitchen and tap “Use my current location”, or paste a link.'}</p>
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
          <Field label="Delivery radius (km)">{num('radiusKm', { min: 0.5, max: 30 })}</Field>
          <Field label="Base fee (₹)">{num('baseFee')}</Field>
          <Field label="Per km (₹)">{num('perKmFee')}</Field>
          <Field label="Free delivery above (₹)" hint="0 = never free">{num('freeAbove')}</Field>
          <Field label="Minimum order (₹)">{num('minOrder')}</Field>
          <Field label="Packaging (₹)" hint="Added to every order">{num('packagingFee')}</Field>
          <Field label="Rider speed (km/h)" hint="Only for the ETA">{num('speedKmph', { min: 5, max: 60 })}</Field>
          <Field label="Kitchen buffer (min)" hint="Added to the ETA">{num('prepBufferMin')}</Field>
        </div>
        {preview.length > 0 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {preview.map((p) => <span key={p.d} style={{ padding: '6px 12px', borderRadius: 99, border: '1px solid rgba(211,191,162,.3)', fontSize: 12 }}>{p.d} km → <b>{s.freeAbove > 0 ? `${money(p.fee)} (free above ${money(s.freeAbove)})` : money(p.fee)}</b></span>)}
        </div>}
      </ChartCard>

      <DispatchZonesCard s={s} set={set} save={save} saving={saving} ChartCard={ChartCard} />

      <ChartCard title="How guests can pay" hint="Choose what you accept. UPI uses the UPI ID you saved in Settings → Payments; the guest pays you directly, and your staff confirm it.">
        <div style={{ display: 'grid', gap: 10 }}>
          <Switch on={!!s.payCod} onChange={(v) => set('payCod', v)} label="Cash on delivery" sub="The rider collects cash and hands it to you at the end of the shift." />
          <Switch on={!!s.payUpiOnDelivery} disabled={!upiReady} onChange={(v) => set('payUpiOnDelivery', v)} label="UPI on delivery" sub="The guest pays by UPI when the order arrives." />
          <Switch on={!!s.payUpiNow} disabled={!upiReady} onChange={(v) => set('payUpiNow', v)} label="Pay by UPI now" sub="The guest pays in their UPI app right after ordering, before the food is made." />
        </div>
        {!upiReady && <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#e0a45a' }}>Add your UPI ID and payee name in Settings → Payments to switch the UPI options on.</p>}
      </ChartCard>

      <ChartCard title="Rules & message">
        <div style={{ display: 'grid', gap: 10 }}>
          <Switch on={!!s.useRestaurantHours} onChange={(v) => set('useRestaurantHours', v)} label="Follow my opening hours" sub="Delivery stops 20 minutes before closing, using the hours saved in Settings." />
          <Switch on={!!s.selfAssign} onChange={(v) => set('selfAssign', v)} label="Riders can claim ready orders" sub="Off = staff must assign every delivery." />
        </div>
        <div style={{ marginTop: 14 }}><Field label="Message to guests (optional)" hint="Shown on your delivery page and when delivery is paused."><input style={inp} maxLength={200} value={s.notes || ''} onChange={(e) => set('notes', e.target.value)} placeholder="e.g. Heavy rain: deliveries may take longer" /></Field></div>
        <div style={{ marginTop: 16 }}><button type="button" disabled={saving} style={btn(true)} onClick={() => save()}>{saving ? 'Saving…' : 'Save delivery settings'}</button></div>
      </ChartCard>

      <ChartCard title="Your riders" hint="Each rider signs in to the rider app with your restaurant ID, their mobile number and the PIN you set.">
        <div style={{ padding: 12, borderRadius: 12, border: '1px dashed rgba(211,191,162,.4)', marginBottom: 14, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 220 }}><span style={lab}>Rider app link</span><code style={{ fontSize: 12.5, wordBreak: 'break-all' }}>{riderUrl}</code></div>
          <button type="button" style={btn(false)} onClick={() => { navigator.clipboard?.writeText(riderUrl); flash(true, 'Link copied'); }}>Copy</button>
        </div>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', alignItems: 'end' }}>
          <Field label="Name"><input style={inp} value={rf.name} maxLength={50} onChange={(e) => setRf({ ...rf, name: e.target.value })} /></Field>
          <Field label="Mobile"><input style={inp} inputMode="numeric" maxLength={10} value={rf.phone} onChange={(e) => setRf({ ...rf, phone: e.target.value.replace(/\D/g, '') })} /></Field>
          <Field label="Vehicle"><select style={inp} value={rf.vehicle} onChange={(e) => setRf({ ...rf, vehicle: e.target.value })}><option>Bike</option><option>Scooter</option><option>Cycle</option><option>On foot</option></select></Field>
          <Field label="PIN (4-6 digits)"><input style={inp} inputMode="numeric" maxLength={6} value={rf.pin} onChange={(e) => setRf({ ...rf, pin: e.target.value.replace(/\D/g, '') })} /></Field>
          <Field label="Fixed monthly ₹" hint="Optional"><input style={inp} inputMode="decimal" value={rf.pay.monthly} onChange={(e) => setRf({ ...rf, pay: { ...rf.pay, monthly: e.target.value.replace(/[^\d.]/g, '') } })} /></Field>
          <Field label="Per delivery ₹" hint="Optional"><input style={inp} inputMode="decimal" value={rf.pay.perDelivery} onChange={(e) => setRf({ ...rf, pay: { ...rf.pay, perDelivery: e.target.value.replace(/[^\d.]/g, '') } })} /></Field>
          <Field label="Per km ₹" hint="Optional"><input style={inp} inputMode="decimal" value={rf.pay.perKm} onChange={(e) => setRf({ ...rf, pay: { ...rf.pay, perKm: e.target.value.replace(/[^\d.]/g, '') } })} /></Field>
          <button type="button" style={btn(true)} onClick={addRider}>Add rider</button>
        </div>
        <div style={{ display: 'grid', gap: 8, marginTop: 16 }}>
          {riders.length === 0 && <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>No riders yet.</p>}
          {riders.map((r) => (
            <div key={r._id} style={{ padding: 12, borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', opacity: r.active ? 1 : 0.55 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <b>{r.name}</b> <span style={{ opacity: 0.6, fontSize: 12 }}>· {r.vehicle} · {r.phone}</span>
                  <div style={{ fontSize: 11.5, marginTop: 3, color: r.onDuty ? GOLD : undefined, opacity: r.onDuty ? 1 : 0.55 }}>{!r.active ? 'Switched off' : r.onDuty ? 'On duty' : 'Off duty'}{r.cashHeld > 0 ? ` · holding ${money(r.cashHeld)} cash` : ''}</div>
                </div>
                {r.cashHeld > 0 && <button type="button" style={btn(true)} onClick={() => settleCash(r)}>Collect cash</button>}
                <button type="button" style={btn(false)} onClick={() => setOpenRider(r)}>Pay and history</button>
                <button type="button" style={btn(false)} onClick={() => { setPinFor(pinFor === r._id ? null : r._id); setPinVal(''); }}>Reset PIN</button>
                <button type="button" style={btn(false)} onClick={() => patchRider(r._id, { active: !r.active })}>{r.active ? 'Switch off' : 'Switch on'}</button>
                <button type="button" style={btn(false, true)} onClick={() => delRider(r)}>Remove</button>
              </div>
              {pinFor === r._id && <div style={{ display: 'flex', gap: 8, marginTop: 10 }}><input style={{ ...inp, maxWidth: 160 }} inputMode="numeric" maxLength={6} placeholder="New PIN" value={pinVal} onChange={(e) => setPinVal(e.target.value.replace(/\D/g, ''))} /><button type="button" style={btn(true)} onClick={() => setPin(r._id)}>Save PIN</button></div>}
            </div>
          ))}
        </div>
      </ChartCard>

      <RiderPayroll api={api} base={base} ChartCard={ChartCard} StatBlock={StatBlock} flash={flash} openRider={openRider} setOpenRider={setOpenRider} reloadKey={payKey} />

      <DeliveryInsights api={api} tenantId={tenantId} base={base} />

      <ChartCard title="Delivery performance" hint="Delivered orders only. Cash figures are what riders collected on cash-on-delivery orders.">
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          {[7, 30].map((d) => <button key={d} type="button" style={btn(range === d)} onClick={() => setRange(d)}>Last {d} days</button>)}
        </div>
        {!rep ? <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>No data yet.</p> : (
          <>
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))' }}>
              <StatBlock label="Orders" value={String(rep.totals.orders)} />
              <StatBlock label="Delivered" value={String(rep.totals.delivered)} />
              <StatBlock label="Revenue" value={money(rep.totals.revenue)} />
              <StatBlock label="Delivery fees" value={money(rep.totals.deliveryFees)} />
              <StatBlock label="Avg time" value={rep.totals.avgMinutes == null ? '—' : fmtMin(rep.totals.avgMinutes)} />
              <StatBlock label="Avg distance" value={rep.totals.avgKm == null ? '—' : `${rep.totals.avgKm} km`} />
              <StatBlock label="Cancelled / failed" value={`${rep.totals.cancelled} / ${rep.totals.failed}`} tone={rep.totals.failed ? 'warning' : undefined} />
              <StatBlock label="Cash collected" value={money(rep.totals.codCollected)} />
            </div>
            {rep.byDay.length > 0 && (
              <div style={{ marginTop: 16, display: 'grid', gap: 6 }}>
                {(() => { const mx = Math.max(1, ...rep.byDay.map((d) => d.revenue)); return rep.byDay.map((d) => (
                  <div key={d.day} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                    <span style={{ width: 70, opacity: 0.7 }}>{d.day.slice(5)}</span>
                    <div style={{ flex: 1, height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}><div style={{ width: `${Math.max(d.revenue ? 3 : 0, (d.revenue / mx) * 100)}%`, height: '100%', background: GOLD }} /></div>
                    <span style={{ width: 110, textAlign: 'right' }}>{d.delivered}/{d.orders} · {money(d.revenue)}</span>
                  </div>)); })()}
              </div>
            )}
            {rep.byRider.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <span style={lab}>By rider</span>
                {rep.byRider.map((r) => <div key={r.riderId} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '7px 0', borderTop: '1px solid rgba(255,255,255,0.07)', fontSize: 13 }}><b>{r.name}</b><span style={{ opacity: 0.75 }}>{r.deliveries} deliveries · {r.km} km · cash {money(r.cod)}</span></div>)}
              </div>
            )}
          </>
        )}
      </ChartCard>
    </div>
  );
}
