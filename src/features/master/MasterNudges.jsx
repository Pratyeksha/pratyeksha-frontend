// Master Admin › Daily nudges: breakfast / lunch / evening snacks / dinner / late-night notifications to every guest who allowed notifications,
// with a fresh message every day (backend: modules/daily-nudges.js). Uses ONLY the Master Admin theme.
import React, { useState } from 'react';
import axios from 'axios';
import { BellRing } from 'lucide-react';
import API_BASE_URL from '../../shared/lib/apiBase.js';
import { K, errMsg, useLoad, fmtDT, Btn, Pill, Section, Empty, Field, ErrorLine, Screen, Table, inputStyle } from './masterKit.jsx';

const ADM = `${API_BASE_URL}/admin/master`;
const api = (m, p, body, params) => axios({ url: `${ADM}${p}`, method: m, data: body, params }).then((r) => r.data);
const useNote = () => { const [m, setM] = useState(null); return [m, (t, bad) => { setM({ t, bad }); if (!bad) setTimeout(() => setM(null), 4000); }]; };
const Note = ({ m }) => (m ? <div role={m.bad ? 'alert' : 'status'} style={{ fontSize: 12.5, color: m.bad ? K.danger : K.ok, marginBottom: 8 }}>{m.t}</div> : null);
const Msg = ({ t, b }) => (<div style={{ fontSize: 12.5, lineHeight: 1.5 }}><div style={{ color: K.text, fontWeight: 700 }}>{t.en}</div><div style={{ color: K.mid }}>{b.en}</div><div style={{ color: K.text, fontWeight: 700, marginTop: 4 }}>{t.mr}</div><div style={{ color: K.mid }}>{b.mr}</div></div>);
const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const tone = (s) => ({ done: 'gold', 'dry-run': 'dim', sending: 'warn', skipped: 'warn', failed: 'danger' }[s] || 'dim');

function Schedule() {
  const ov = useLoad(() => api('GET', '/nudges')); const clients = useLoad(() => api('GET', '/tenants')); const [m, note] = useNote();
  const [edit, setEdit] = useState({}); const [busy, setBusy] = useState(''); const [err, setErr] = useState(''); const [test, setTest] = useState(''); const [last, setLast] = useState(null);
  const d = ov.data; if (!d) return <><ErrorLine text={ov.error} /><Empty text="Loading…" /></>;
  const cur = (k) => ({ ...d.config.slots[k], ...(edit[k] || {}) });
  const dirty = Object.keys(edit).length > 0;
  const saveCfg = async (patch) => { setErr(''); setBusy('cfg'); try { await api('PUT', '/nudges/config', patch); setEdit({}); note('Saved.'); ov.reload(); } catch (e) { setErr(errMsg(e)); } finally { setBusy(''); } };
  const run = async (slot, body, label) => {
    setErr(''); setBusy(slot + label); setLast(null);
    try { const r = await api('POST', '/nudges/send-now', { slot, ...body }); setLast({ ...r, label }); note(r.status === 'dry-run' ? `Dry run: ${r.devices} device(s) in ${r.restaurants} restaurant(s) would get it. Nothing was sent.` : `Sent to ${r.sent} device(s)${r.failed ? `, ${r.failed} failed` : ''}.`); ov.reload(); }
    catch (e) { setErr(errMsg(e)); } finally { setBusy(''); }
  };
  const everyone = (slot, label) => { if (window.confirm(`Send the ${label} notification to EVERY guest on every active restaurant right now?`)) run(slot, { confirm: true }, 'all'); };
  const status = !d.effectiveEnabled ? ['Off', 'danger'] : !d.pushConfigured ? ['Push keys missing: nothing will be sent', 'warn'] : d.dryRunMode ? ['Dry-run mode: nothing is actually sent', 'warn'] : ['On', 'gold'];
  return (<>
    <Note m={m} /><ErrorLine text={err} />
    <Section title="Daily meal-time notifications" hint={`Sent automatically at the times below (India time) to every guest who allowed notifications. ${d.subscribedCustomers} guest record(s) are subscribed.`}
      right={<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Pill tone={status[1]}>{status[0]}</Pill>
        {!d.killSwitch && <Btn small busy={busy === 'cfg'} onClick={() => saveCfg({ enabled: !d.config.enabled })}>{d.config.enabled ? 'Pause all' : 'Turn on'}</Btn>}</div>}>
      {d.killSwitch && <ErrorLine text="Switched off on the server (DAILY_NUDGES=off). Remove that setting to enable it." />}
      <div style={{ display: 'grid', gap: 14 }}>
        {d.slots.map((s) => { const c = cur(s.key); const label = s.label.toLowerCase(); return (
          <div key={s.key} style={{ border: `1px solid ${K.border}`, borderRadius: 12, padding: 14, display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
              <div style={{ fontWeight: 800, color: K.text, minWidth: 150 }}>{s.emoji} {s.label}</div>
              <Field label="Time"><input type="time" value={c.time} onChange={(e) => setEdit({ ...edit, [s.key]: { ...edit[s.key], time: e.target.value } })} style={{ ...inputStyle, width: 130 }} aria-label={`${s.label} time`} /></Field>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, color: K.mid, paddingTop: 16 }}><input type="checkbox" checked={c.enabled !== false} onChange={(e) => setEdit({ ...edit, [s.key]: { ...edit[s.key], enabled: e.target.checked } })} /> Send</label>
            </div>
            <div style={{ fontSize: 11, color: K.faint, letterSpacing: 0.6, textTransform: 'uppercase' }}>Today's message</div>
            <Msg t={s.today.title} b={s.today.body} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Btn small busy={busy === s.key + 'dry'} onClick={() => run(s.key, { dryRun: true }, 'dry')}>Dry run (who would get it)</Btn>
              <select value={test} onChange={(e) => setTest(e.target.value)} style={{ ...inputStyle, width: 'auto', fontSize: 12 }} aria-label="Restaurant for a test"><option value="">Test on one restaurant…</option>{(clients.data || []).map((c) => <option key={c.tenantId} value={c.tenantId}>{c.name || c.tenantId}</option>)}</select>
              <Btn small disabled={!test} busy={busy === s.key + 'test'} onClick={() => run(s.key, { tenantId: test }, 'test')}>Send test</Btn>
              <Btn small kind="primary" busy={busy === s.key + 'all'} onClick={() => everyone(s.key, label)}>Send to everyone now</Btn>
            </div>
          </div>); })}
      </div>
      <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}><Btn kind="primary" disabled={!dirty} busy={busy === 'cfg'} onClick={() => saveCfg({ slots: edit })}>Save times</Btn>{dirty && <Btn small onClick={() => setEdit({})}>Discard</Btn>}<span style={{ fontSize: 12, color: K.faint }}>Slots must be at least 90 minutes apart.</span></div>
    </Section>
    {last && <Section title={`${last.label === 'dry' ? 'Dry run' : last.label === 'test' ? 'Test send' : 'Send'} result: ${last.slot}`} hint={`${last.devices} device(s) · ${last.restaurants} restaurant(s) · ${last.skippedRecentOrder} skipped (just ordered) · ${last.skippedInactive} restaurant(s) not trading at this time`}>
      <Table rows={last.perRestaurant || []} empty="Nobody would receive it." cols={[{ key: 'name', label: 'Restaurant', render: (r) => r.name || r.tenantId }, { key: 'devices', label: 'Devices' }]} />
      {(last.sample || []).map((s, i) => <div key={i} style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${K.border}` }}><Msg t={{ en: s.tEN, mr: s.tMR }} b={{ en: s.bEN, mr: s.bMR }} /></div>)}
    </Section>}
    <Section title="Who gets it" hint="Only restaurants that really trade at that time of day (orders in that window over the last two weeks), and never expired ones. Each phone gets one message per slot, even if it is a guest of several restaurants. Guests who ordered in the last 90 minutes are skipped.">{null}</Section>
  </>);
}

function Preview() {
  const days = useLoad(() => api('GET', '/nudges/preview', null, { days: 10 })); const ovs = useLoad(() => api('GET', '/nudges/overrides')); const [m, note] = useNote();
  const blank = { date: todayIST(), slot: 'lunch', titleEN: '', titleMR: '', bodyEN: '', bodyMR: '' }; const [f, setF] = useState(blank); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const save = async () => { setBusy(true); setErr(''); try { await api('PUT', '/nudges/overrides', f); note('Saved. That date and slot will use your message.'); setF(blank); ovs.reload(); days.reload(); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); } };
  const del = async (o) => { try { await api('DELETE', '/nudges/overrides', null, { date: o.date, slot: o.slot }); ovs.reload(); days.reload(); } catch (e) { note(errMsg(e), true); } };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (<>
    <Note m={m} />
    <Section title="Write your own for a special day" hint="A festival, a big offer, a holiday. It replaces the automatic message for that date and slot. Marathi is optional.">
      <div style={{ display: 'grid', gap: 10, maxWidth: 640 }}>
        <div className="k-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
          <Field label="Date"><input type="date" min={todayIST()} value={f.date} onChange={set('date')} style={inputStyle} /></Field>
          <Field label="Slot"><select value={f.slot} onChange={set('slot')} style={inputStyle}>{['breakfast', 'lunch', 'snacks', 'dinner', 'latenight'].map((s) => <option key={s} value={s}>{s}</option>)}</select></Field>
        </div>
        <Field label="Title (English)"><input value={f.titleEN} onChange={set('titleEN')} maxLength={70} style={inputStyle} /></Field>
        <Field label="Title (Marathi)"><input value={f.titleMR} onChange={set('titleMR')} maxLength={70} style={inputStyle} /></Field>
        <Field label="Message (English)"><textarea rows={2} value={f.bodyEN} onChange={set('bodyEN')} maxLength={160} style={{ ...inputStyle, resize: 'vertical' }} /></Field>
        <Field label="Message (Marathi)"><textarea rows={2} value={f.bodyMR} onChange={set('bodyMR')} maxLength={160} style={{ ...inputStyle, resize: 'vertical' }} /></Field>
        <div style={{ fontSize: 11.5, color: K.faint }}>You can use {'{name}'} and {'{restaurant}'} inside the text.</div>
        <ErrorLine text={err} />
        <div><Btn kind="primary" busy={busy} disabled={f.titleEN.trim().length < 3 || f.bodyEN.trim().length < 5} onClick={save}>Save message</Btn></div>
      </div>
      {(ovs.data || []).length > 0 && <div style={{ marginTop: 14 }}><Table rows={ovs.data} cols={[{ key: 'date', label: 'Date' }, { key: 'slot', label: 'Slot' }, { key: 'titleEN', label: 'Title' }, { key: 'x', label: '', render: (o) => <Btn small onClick={() => del(o)}>Remove</Btn> }]} /></div>}
    </Section>
    <Section title="Coming days" hint="Exactly what will go out. A headline or message never comes back within 7 days.">
      <ErrorLine text={days.error} />
      <Table rows={days.data || []} empty="Loading…" cols={[{ key: 'date', label: 'Date', render: (r) => <div style={{ whiteSpace: 'nowrap' }}>{new Date(`${r.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}</div> },
        ...['breakfast', 'lunch', 'snacks', 'dinner', 'latenight'].map((slot, i) => ({ key: slot, label: slot, render: (r) => { const s = r.slots[i]; return <div style={{ minWidth: 170, opacity: s.enabled ? 1 : 0.4 }}><div style={{ fontSize: 12, color: K.text, fontWeight: 700 }}>{s.title.en} {s.custom && <Pill>yours</Pill>}</div><div style={{ fontSize: 11.5, color: K.mid }}>{s.body.en}</div></div>; } }))]} />
    </Section>
  </>);
}

function Lines() {
  const list = useLoad(() => api('GET', '/nudges/copy')); const [m, note] = useNote();
  const blank = { slot: 'lunch', kind: 'title', en: '', mr: '' }; const [f, setF] = useState(blank); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const add = async () => { setBusy(true); setErr(''); try { await api('POST', '/nudges/copy', f); note('Added. It is mixed in with the built-in lines from now on.'); setF({ ...blank, slot: f.slot, kind: f.kind }); list.reload(); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); } };
  const del = async (r) => { try { await api('DELETE', `/nudges/copy/${r._id}`); list.reload(); } catch (e) { note(errMsg(e), true); } };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (<>
    <Note m={m} />
    <Section title="Add your own lines" hint="Each slot has 10 headlines and 10 messages built in. Add more to keep it fresh. Use {name} and {restaurant} if you like.">
      <div style={{ display: 'grid', gap: 10, maxWidth: 640 }}>
        <div className="k-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
          <Field label="Slot"><select value={f.slot} onChange={set('slot')} style={inputStyle}>{['breakfast', 'lunch', 'snacks', 'dinner', 'latenight'].map((s) => <option key={s} value={s}>{s}</option>)}</select></Field>
          <Field label="Type"><select value={f.kind} onChange={set('kind')} style={inputStyle}><option value="title">Headline</option><option value="body">Message</option></select></Field>
        </div>
        <Field label="English"><input value={f.en} onChange={set('en')} maxLength={f.kind === 'title' ? 70 : 160} style={inputStyle} /></Field>
        <Field label="Marathi (optional)"><input value={f.mr} onChange={set('mr')} maxLength={f.kind === 'title' ? 70 : 160} style={inputStyle} /></Field>
        <ErrorLine text={err} />
        <div><Btn kind="primary" busy={busy} disabled={f.en.trim().length < 3} onClick={add}>Add line</Btn></div>
      </div>
    </Section>
    <Section title="Your lines">
      <ErrorLine text={list.error} />
      <Table rows={list.data || []} empty="You have not added any yet." cols={[{ key: 'slot', label: 'Slot' }, { key: 'kind', label: 'Type' }, { key: 'en', label: 'English' }, { key: 'mr', label: 'Marathi' }, { key: 'x', label: '', render: (r) => <Btn small onClick={() => del(r)}>Remove</Btn> }]} />
    </Section>
  </>);
}

function History() {
  const runs = useLoad(() => api('GET', '/nudges/runs', null, { limit: 100 }));
  return (<Section title="What was sent" hint="Every run, scheduled or manual. Skipped = push keys were missing; dry-run = nothing was sent.">
    <ErrorLine text={runs.error} />
    <Table rows={runs.data || []} empty="Nothing yet." cols={[
      { key: 'startedAt', label: 'When', render: (r) => fmtDT(r.startedAt) }, { key: 'slot', label: 'Slot' }, { key: 'trigger', label: 'By', render: (r) => (r.trigger === 'manual' ? `${r.by || 'admin'}${r.onlyTenant ? ` (test: ${r.onlyTenant})` : ''}` : 'schedule') },
      { key: 'status', label: 'Status', render: (r) => <Pill tone={tone(r.status)}>{r.status}</Pill> }, { key: 'devices', label: 'Devices', render: (r) => r.devices ?? '—' },
      { key: 'sent', label: 'Sent / failed', render: (r) => `${r.sent || 0} / ${r.failed || 0}` }, { key: 'titleEN', label: 'Message', render: (r) => <div style={{ maxWidth: 320, fontSize: 12 }}><div style={{ color: K.text }}>{r.titleEN}</div><div style={{ color: K.faint }}>{r.error || r.bodyEN}</div></div> }]} />
  </Section>);
}

export default function MasterNudges() {
  const [tab, setTab] = useState('schedule');
  const tabs = [['schedule', 'Schedule'], ['preview', 'Coming days'], ['lines', 'My lines'], ['history', 'History']];
  const view = { schedule: <Schedule />, preview: <Preview />, lines: <Lines />, history: <History /> }[tab];
  return <Screen icon={BellRing} title="Daily nudges" subtitle="Breakfast, lunch, snacks, dinner and late-night notifications that bring guests back to the app" tabs={tabs} tab={tab} onTab={setTab}>{view}</Screen>;
}
