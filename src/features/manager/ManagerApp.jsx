import React, { useCallback, useEffect, useState } from 'react';
import ProductGuide from '../../shared/guide/ProductGuide.jsx';
import { useStaffA11y } from '../../shared/lib/a11y.js';
import axios from 'axios';
import { Briefcase, Lock as PxLock, User as PxUser, LogOut } from 'lucide-react';
import API_BASE_URL from '../../shared/lib/apiBase.js';
import { PxAuthShell, PxCard, PxField, PxButton, PxAlert, PxSecure } from '../auth/AuthKit.jsx';
import TwoFactorStep from '../auth/TwoFactorStep.jsx';
import { isTwoFactorChallenge } from '../auth/twoFactor.js';

// Outlet manager: read-only revenue and profit for the outlets the owner assigned. Sign-in = password + authenticator code.
const BASE = `${API_BASE_URL}`.replace(/\/api\/?$/, '');
const KEY = 'pratyeksha_manager_token';
const api = axios.create({ baseURL: BASE });
const money = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
const chg = (c) => (!c ? '—' : `${c > 0 ? '▲' : '▼'} ${Math.abs(c)}%`);
const C = { bg: '#0a0a0a', card: '#14120e', line: 'rgba(211,191,162,.16)', gold: '#d3bfa2', txt: '#f6ecd8', dim: 'rgba(246,236,216,.6)' };

function Login({ onDone }) {
  const [u, setU] = useState(''); const [p, setP] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [ch, setCh] = useState(null);
  const submit = async (e) => {
    e.preventDefault(); if (!u.trim() || !p) { setErr('Enter your username and password'); return; }
    setBusy(true); setErr('');
    try {
      const r = await api.post('/api/manager/auth/login', { username: u.trim(), password: p });
      if (isTwoFactorChallenge(r.data)) { setP(''); setCh(r.data); return; }
      onDone(r.data.token);
    } catch (x) { setErr(x?.response?.data?.error || (x?.response ? 'Could not sign in' : 'Cannot reach the server. Check your internet and try again.')); }
    finally { setBusy(false); }
  };
  if (ch) return (
    <PxAuthShell art={Briefcase} headline="Every outlet, one clear view" sub="Reports for the outlets you manage.">
      <TwoFactorStep challenge={ch} apiRoot={`${BASE}/api`} onSuccess={(b) => onDone(b.token)} onBack={(m) => { setCh(null); setErr(m || ''); }} />
    </PxAuthShell>
  );
  return (
    <PxAuthShell art={Briefcase} headline="Every outlet, one clear view" sub="Reports for the outlets you manage.">
      <PxCard icon={Briefcase} title="Manager Login" subtitle="Reports for your outlets">
        <form onSubmit={submit} noValidate>
          <PxField icon={PxUser} label="Username" placeholder="Username" value={u} onChange={(e) => setU(e.target.value)} autoFocus autoComplete="username" autoCapitalize="none" />
          <PxField icon={PxLock} type="password" label="Password" placeholder="Password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" />
          <PxAlert>{err}</PxAlert>
          <PxButton type="submit" loading={busy}>{busy ? 'Signing in…' : 'Sign In'}</PxButton>
        </form>
        <PxSecure />
      </PxCard>
    </PxAuthShell>
  );
}

function Dash({ token, onOut }) {
  const [me, setMe] = useState(null); const [range, setRange] = useState('today'); const [sum, setSum] = useState(null); const [err, setErr] = useState('');
  const [month, setMonth] = useState(new Date(Date.now() + 19800000).toISOString().slice(0, 7)); const [fin, setFin] = useState(null); const [finBusy, setFinBusy] = useState(false); const [ins, setIns] = useState(null); const [gc, setGc] = useState(null);
  const H = { headers: { Authorization: `Bearer ${token}` } };
  const fail = useCallback((e) => { if (e?.response?.status === 401) onOut(); else setErr(e?.response?.data?.error || 'Could not load right now.'); }, [onOut]);
  useEffect(() => { api.get('/api/manager/auth/verify', H).then((r) => setMe(r.data)).catch(fail); /* eslint-disable-next-line */ }, []);
  useEffect(() => { setErr(''); api.get('/api/manager/summary', { ...H, params: { range } }).then((r) => setSum(r.data)).catch(fail); /* eslint-disable-next-line */ }, [range]);
  useEffect(() => { setIns(null); api.get('/api/manager/insights', { ...H, params: { range } }).then((r) => setIns(r.data)).catch(() => {}); /* eslint-disable-next-line */ }, [range]);
  useEffect(() => { api.get('/api/manager/customers', H).then((r) => setGc(r.data)).catch(() => {}); /* eslint-disable-next-line */ }, []);
  const loadFin = async () => { setFinBusy(true); try { setFin((await api.get('/api/manager/finance', { ...H, params: { month }, timeout: 60000 })).data); } catch (e) { fail(e); } setFinBusy(false); };
  const top = sum?.outlets?.[0]?.revenue || 0;
  const card = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 18, padding: 16 };
  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.txt, fontFamily: "-apple-system,BlinkMacSystemFont,'Inter',system-ui,sans-serif" }}>
      <ProductGuide role="manager" />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '18px 16px 40px', display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div><div style={{ fontSize: 11, letterSpacing: '.22em', textTransform: 'uppercase', color: C.gold }}>{me?.groupName || 'Your outlets'}</div><div style={{ fontFamily: 'ui-serif,Georgia,serif', fontSize: 24, fontWeight: 600, marginTop: 4 }}>{me ? `Hello, ${me.name}` : 'Loading…'}</div></div>
          <button type="button" onClick={onOut} style={{ display: 'inline-flex', gap: 6, alignItems: 'center', background: 'rgba(255,255,255,.07)', color: C.gold, border: 0, borderRadius: 999, padding: '9px 14px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}><LogOut size={14} />Sign out</button>
        </div>
        {err && <div style={{ ...card, color: C.dim, fontSize: 13 }}>{err}</div>}
        <div role="tablist" style={{ display: 'inline-flex', gap: 4, padding: 4, borderRadius: 999, background: 'rgba(255,255,255,.05)', width: 'fit-content' }}>
          {[['today', 'Today'], ['week', '7 days'], ['month', 'This month']].map(([k, l]) => <button key={k} role="tab" aria-selected={range === k} type="button" onClick={() => setRange(k)} style={{ border: 0, borderRadius: 999, padding: '8px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', background: range === k ? C.gold : 'transparent', color: range === k ? '#1a140a' : C.dim }}>{l}</button>)}
        </div>
        {sum && (<>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10 }}>
            {[['Revenue', money(sum.total.revenue), chg(sum.total.change)], ['Bills', sum.total.bills, `Avg ${money(sum.total.avgBill)}`], ['Live orders', sum.total.liveOrders, 'right now'], ['Low stock', sum.total.lowStock, 'items']].map(([l, v, s]) => (
              <div key={l} style={card}><div style={{ fontSize: 10.5, letterSpacing: '.16em', textTransform: 'uppercase', color: C.dim }}>{l}</div><div style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>{v}</div><div style={{ fontSize: 12, color: C.dim, marginTop: 2 }}>{s}</div></div>))}
          </div>
          <div style={{ ...card, padding: 0 }}>
            {sum.outlets.map((r, i) => (
              <div key={r.tenantId} style={{ padding: '14px 16px', borderTop: i ? `1px solid ${C.line}` : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{r.name || r.tenantId}</div><div style={{ fontSize: 12, color: C.dim }}>{[r.area, r.city].filter(Boolean).join(', ')}</div></div>
                  <div style={{ textAlign: 'right' }}><div style={{ fontWeight: 700 }}>{money(r.revenue)}</div><div style={{ fontSize: 12, color: C.dim }}>{chg(r.change)}</div></div>
                </div>
                <div style={{ height: 5, borderRadius: 4, background: 'rgba(255,255,255,.06)', marginTop: 10 }}><div style={{ width: `${top ? Math.max(2, Math.round((r.revenue / top) * 100)) : 0}%`, height: '100%', background: C.gold, borderRadius: 4 }} /></div>
                <div style={{ fontSize: 12, color: C.dim, marginTop: 8 }}>{r.bills} bills · avg {money(r.avgBill)} · {r.liveOrders} live · {r.lowStock} low stock</div>
              </div>))}
          </div>
        </>)}
        {gc && (
          <div style={card}>
            <div style={{ fontWeight: 700 }}>Guests</div>
            <div style={{ fontSize: 13, color: C.dim, marginTop: 6, lineHeight: 1.7 }}>{gc.uniqueGuests.toLocaleString('en-IN')} unique guests, {gc.inSeveralOutlets.toLocaleString('en-IN')} visit more than one outlet.</div>
            {gc.outlets.map((o, i) => <div key={o.tenantId} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderTop: i ? `1px solid ${C.line}` : 'none', fontSize: 12.5 }}><span>{o.name}</span><span style={{ color: C.dim }}>{o.guests} guests · {o.repeatGuests} came back</span></div>)}
          </div>
        )}
        {ins && (
          <div style={card}>
            <div style={{ fontWeight: 700 }}>Best sellers</div>
            {ins.topDishes.length === 0 ? <div style={{ fontSize: 12.5, color: C.dim, marginTop: 8 }}>No settled orders in this period yet.</div> : ins.topDishes.slice(0, 8).map((x, i) => (
              <div key={x.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '9px 0', borderTop: i ? `1px solid ${C.line}` : 'none', fontSize: 13 }}><span>{i + 1}. {x.name}</span><span style={{ color: C.dim }}>{x.qty} sold</span></div>
            ))}
            {ins.lowStock.length > 0 && <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${C.line}`, fontSize: 12.5, color: C.dim, lineHeight: 1.7 }}><b style={{ color: C.txt }}>Running low:</b> {ins.lowStock.map((o) => `${o.name} (${o.items.map((i) => i.name).join(', ')})`).join(' · ')}</div>}
          </div>
        )}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 700 }}>Profit and GST</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="month" value={month} max={new Date(Date.now() + 19800000).toISOString().slice(0, 7)} onChange={(e) => { setMonth(e.target.value); setFin(null); }} style={{ background: 'rgba(255,255,255,.05)', color: C.txt, border: `1px solid ${C.line}`, borderRadius: 10, padding: '8px 10px' }} />
              <button type="button" disabled={finBusy || !month} onClick={loadFin} style={{ background: C.gold, color: '#1a140a', border: 0, borderRadius: 10, padding: '9px 14px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', opacity: finBusy ? .6 : 1 }}>{finBusy ? 'Working…' : 'Show'}</button>
            </div>
          </div>
          {fin && (
            <div style={{ overflowX: 'auto', marginTop: 12 }}>
              <table style={{ width: '100%', minWidth: 520, borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead><tr style={{ color: C.dim, fontSize: 11 }}>{['Outlet', 'Revenue', 'GST', 'Food cost', 'Net profit'].map((h, i) => <th key={h} style={{ textAlign: i ? 'right' : 'left', padding: '6px 6px', fontWeight: 700 }}>{h}</th>)}</tr></thead>
                <tbody>{[...fin.outlets.map((r) => ({ ...r, label: r.name || r.tenantId })), { ...fin.total, label: 'Total', ok: true, strong: true }].map((r) => (
                  <tr key={r.label + (r.tenantId || '')} style={{ borderTop: `1px solid ${C.line}`, fontWeight: r.strong ? 800 : 500 }}>
                    <td style={{ padding: '9px 6px' }}>{r.label}</td>
                    {r.ok ? [r.revenue, r.gstPaid, r.foodCost, r.netProfit].map((v, i) => <td key={i} style={{ padding: '9px 6px', textAlign: 'right' }}>{money(v)}</td>) : <td colSpan={4} style={{ textAlign: 'right', color: C.dim }}>Could not load</td>}
                  </tr>))}</tbody>
              </table>
            </div>)}
        </div>
        <div style={{ fontSize: 11.5, color: C.dim, textAlign: 'center' }}>Read-only view. Ask the owner to change which outlets you can see.</div>
      </div>
    </div>
  );
}

export default function ManagerApp() {
  useStaffA11y();
  const [token, setToken] = useState(() => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } });
  const set = (t) => { try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch { /* ignore */ } setToken(t || ''); };
  return token ? <Dash token={token} onOut={() => set('')} /> : <Login onDone={set} />;
}
