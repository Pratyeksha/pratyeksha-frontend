/**
 * Master Admin → Finance → Ads.
 * Create, schedule, pause and end ad campaigns, and see impressions, clicks, CTR and revenue for each.
 * Ads appear only in CustomerHome, the Owner app and the Operator portal (see backend/src/modules/ads-core.js for the slot list).
 */
import React, { useMemo, useRef, useState } from 'react';
import { Plus, Pause, Play, Square, Pencil, Trash2, Download, Megaphone, Eye, MousePointerClick, Percent, Wallet } from 'lucide-react';
import { COPPER, GREEN, GOLD, TAUPE, CARD, ghost, primaryBtn, dangerBtn, field, api, errMsg, useLoad, inr, inr2, istToday, PageHeader, Tile, Section, Pill, Empty, ErrorBox, Loading, Label, DataTable, useToast, Dialog, TabRow, downloadXlsx } from './masterUi.jsx';
import { MaGrouped, MaGrid } from './masterCharts.jsx';
import { AdCard } from '../../shared/ui/AdSlot.jsx';

const SUB = [['campaigns', 'Campaigns'], ['advertisers', 'Advertiser access'], ['check', 'Check delivery'], ['report', 'Report'], ['slots', 'Slots and rates']];
const MODEL_NAME = { cpm: 'CPM (per 1,000 views)', cpc: 'CPC (per click)', flat: 'Flat per month' };
const STATUS = { live: ['Live', GREEN], scheduled: ['Scheduled', GOLD], paused: ['Paused', COPPER], ended: ['Ended', TAUPE], budget_reached: ['Budget reached', COPPER] };
const n0 = (v) => Number(v || 0).toLocaleString('en-IN');
const grid = (min = 180) => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit,minmax(${min}px,1fr))`, gap: 12 });
const addDays = (ymd, d) => new Date(new Date(`${ymd}T12:00:00+05:30`).getTime() + d * 86400000).toISOString().slice(0, 10);
const rateText = (s) => Object.entries(s.suggested).map(([m, [a, b]]) => `${inr(a)} to ${inr(b)} ${m === 'cpm' ? 'CPM' : m === 'cpc' ? 'per click' : 'per month'}`).join(', ');
const unitText = (c) => `${inr2(c.rate)} ${c.model === 'cpm' ? 'CPM' : c.model === 'cpc' ? 'per click' : 'per month'}`;

export default function MasterAds() {
  const [sub, setSub] = useState('campaigns'); const [toast, toastNode] = useToast();
  const slots = useLoad('ads/slots');
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <TabRow tabs={SUB} value={sub} onChange={setSub} />
      {sub === 'campaigns' && <Campaigns slots={slots.data?.slots || []} toast={toast} />}
      {sub === 'advertisers' && <Advertisers toast={toast} />}
      {sub === 'check' && <Check slots={slots.data?.slots || []} />}
      {sub === 'report' && <Report />}
      {sub === 'slots' && <Slots slots={slots.data?.slots || []} />}
      {toastNode}
    </div>
  );
}

// ───────── campaigns ─────────
function Campaigns({ slots, toast }) {
  const r = useLoad('ads/campaigns'); const [edit, setEdit] = useState(null); const [filter, setFilter] = useState('all'); const [busy, setBusy] = useState('');
  const rows = useMemo(() => (r.data?.campaigns || []).filter((c) => filter === 'all' || c.effective === filter), [r.data, filter]);
  const act = async (c, what) => {
    if (what === 'end' && !window.confirm(`End "${c.name}"? It stops for good and cannot be restarted. Its numbers stay in the report.`)) return;
    if (what === 'delete' && !window.confirm(`Delete "${c.name}"? It has never been shown.`)) return;
    setBusy(c.id);
    try { what === 'delete' ? await api.del(`ads/campaigns/${c.id}`) : await api.post(`ads/campaigns/${c.id}/${what}`); toast(what === 'pause' ? 'Paused. It stops showing within seconds.' : what === 'resume' ? 'Live again' : what === 'end' ? 'Campaign ended' : 'Deleted'); r.reload(); }
    catch (e) { toast(errMsg(e), 'err'); } finally { setBusy(''); }
  };
  if (r.error && !r.data) return <ErrorBox message={r.error} onRetry={r.reload} />;
  if (!r.data) return <Loading />;
  const counts = (r.data.campaigns || []).reduce((a, c) => { a[c.effective] = (a[c.effective] || 0) + 1; return a; }, {});
  return (
    <Section title="Campaigns" hint="Only CustomerHome, the Owner app and the Operator portal show ads. Pausing takes effect within seconds."
      right={<span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
        <select aria-label="Filter by status" style={{ ...field, width: 'auto' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All ({r.data.campaigns.length})</option>{Object.keys(STATUS).map((k) => <option key={k} value={k}>{STATUS[k][0]} ({counts[k] || 0})</option>)}
        </select>
        <button type="button" style={primaryBtn} onClick={() => setEdit({})}><Plus size={14} /> New campaign</button></span>}>
      <DataTable rowKey={(c) => c.id} empty={filter === 'all' ? 'No campaigns yet. Create the first one.' : 'No campaigns with this status.'} rows={rows} cols={[
        { key: 'name', label: 'Campaign', render: (c) => <div><b>{c.name}</b><div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)' }}>{c.advertiser}</div></div> },
        { key: 'slot', label: 'Where', render: (c) => <span style={{ fontSize: 11.5 }}>{c.slotLabel}{c.cities?.length ? <div style={{ color: 'rgba(255,255,255,.45)' }}>{c.cities.join(', ')}</div> : null}</span> },
        { key: 'rate', label: 'Rate', render: (c) => <span style={{ fontSize: 11.5 }}>{unitText(c)}{c.budget ? <div style={{ color: 'rgba(255,255,255,.45)' }}>Cap {inr(c.budget)}</div> : null}</span> },
        { key: 'dates', label: 'Dates', render: (c) => <span style={{ fontSize: 11.5 }}>{c.startDate || 'From now'}<div style={{ color: 'rgba(255,255,255,.45)' }}>{c.endDate ? `to ${c.endDate}` : 'No end date'}</div></span> },
        { key: 'status', label: 'Status', render: (c) => <span><Pill color={STATUS[c.effective]?.[1] || GOLD}>{STATUS[c.effective]?.[0] || c.effective}</Pill>{c.effective === 'live' && c.deliverable === false ? <div style={{ fontSize: 10.5, color: COPPER, marginTop: 3 }}>This place is not on sale yet</div> : null}</span> },
        { key: 'imp', label: 'Views', align: 'right', render: (c) => n0(c.totals?.imp) },
        { key: 'clk', label: 'Clicks', align: 'right', render: (c) => n0(c.totals?.clk) },
        { key: 'act', label: '', align: 'right', render: (c) => (
          <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {c.effective !== 'ended' && (c.paused
              ? <button type="button" style={ghost} disabled={busy === c.id} onClick={() => act(c, 'resume')} aria-label={`Resume ${c.name}`}><Play size={13} /> Resume</button>
              : <button type="button" style={ghost} disabled={busy === c.id} onClick={() => act(c, 'pause')} aria-label={`Pause ${c.name}`}><Pause size={13} /> Pause</button>)}
            {c.effective !== 'ended' && <button type="button" style={ghost} onClick={() => setEdit(c)} aria-label={`Edit ${c.name}`}><Pencil size={13} /> Edit</button>}
            {c.effective !== 'ended' && <button type="button" style={dangerBtn} disabled={busy === c.id} onClick={() => act(c, 'end')} aria-label={`End ${c.name}`}><Square size={12} /> End</button>}
            {!c.totals?.imp && !c.totals?.clk && <button type="button" style={dangerBtn} disabled={busy === c.id} onClick={() => act(c, 'delete')} aria-label={`Delete ${c.name}`}><Trash2 size={13} /></button>}
          </span>) }
      ]} />
      {edit && <CampaignForm slots={slots} initial={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); r.reload(); toast('Saved'); }} />}
    </Section>
  );
}

/** Shrinks a chosen picture to at most 720 px wide and under about 200 KB, as a data URL. */
function shrink(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return reject(new Error('Use a PNG, JPG or WebP picture'));
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); const k = Math.min(1, 720 / img.width); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      for (const q of [0.82, 0.7, 0.55, 0.4]) { const d = c.toDataURL('image/webp', q); if (d.length < 270000 && d.startsWith('data:image/webp')) return resolve(d); const j = c.toDataURL('image/jpeg', q); if (j.length < 270000) return resolve(j); }
      reject(new Error('That picture is too detailed. Try a smaller one.')); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that picture')); }; img.src = url;
  });
}

const Row = ({ children }) => <div style={grid(190)}>{children}</div>;
function CampaignForm({ slots, initial, onClose, onSaved }) {
  const cityList = useLoad('ads/cities');
  const editing = !!initial.id; const served = !!(initial.totals?.imp || initial.totals?.clk);
  const [f, setF] = useState(() => ({ name: '', advertiser: '', advertiserContact: '', slot: 'home_top', model: 'cpm', startDate: '', endDate: '', title: '', text: '', cta: '', label: '', color: '#8a6a3b', image: '', link: '', notes: '', ...initial, cities: (initial.cities || []).join(', '), rate: initial.rate ?? '', budget: initial.budget || '' }));
  const [saving, setSaving] = useState(false); const [err, setErr] = useState(''); const file = useRef(null);
  const slot = slots.find((s) => s.id === f.slot); const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const pickSlot = (id) => { const s = slots.find((x) => x.id === id); setF((x) => ({ ...x, slot: id, model: s?.models[0] || x.model, rate: '' })); };
  const save = async (e) => {
    e.preventDefault(); setSaving(true); setErr('');
    try {
      const body = { ...f, rate: Number(f.rate), budget: f.budget === '' ? 0 : Number(f.budget), cities: f.cities };
      if (editing) await api.patch(`ads/campaigns/${initial.id}`, body); else await api.post('ads/campaigns', body); onSaved();
    } catch (x) { setErr(errMsg(x)); } finally { setSaving(false); }
  };
  const preview = { id: 'preview', title: f.title || 'Your headline', text: f.text, cta: f.cta, label: f.label, color: f.color, image: f.image, advertiser: f.advertiser || 'Advertiser' };
  return (
    <Dialog title={editing ? `Edit ${initial.name}` : 'New campaign'} onClose={onClose} width={640}>
      <form onSubmit={save} style={{ display: 'grid', gap: 12 }}>
        <Row><div><Label>Campaign name</Label><input aria-label="Campaign name" style={field} value={f.name} maxLength={80} required onChange={(e) => set('name', e.target.value)} /></div>
          <div><Label>Advertiser</Label><input aria-label="Advertiser" style={field} value={f.advertiser} maxLength={80} required onChange={(e) => set('advertiser', e.target.value)} /></div></Row>
        <div><Label>Advertiser contact (private)</Label><input aria-label="Advertiser contact (private)" style={field} value={f.advertiserContact || ''} maxLength={120} placeholder="Phone or email, for billing" onChange={(e) => set('advertiserContact', e.target.value)} /></div>
        <div><Label hint={slot ? `Usually sold to: ${slot.who}` : ''}>Where it appears</Label>
          <select aria-label="Where it appears" style={field} value={f.slot} disabled={served} onChange={(e) => pickSlot(e.target.value)}>
            {['CustomerHome', 'Owner', 'Operator'].map((m) => <optgroup key={m} label={m}>{slots.filter((s) => s.module === m).map((s) => <option key={s.id} value={s.id} disabled={s.live === false}>{s.label}{s.live === false ? ' (no screen yet)' : ''}</option>)}</optgroup>)}
          </select>{served && <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)', marginTop: 4 }}>Locked, because the ad has already been shown.</div>}</div>
        <Row><div><Label>Billing</Label><select aria-label="Billing" style={field} value={f.model} disabled={served || (slot?.models.length === 1)} onChange={(e) => set('model', e.target.value)}>{(slot?.models || ['cpm']).map((m) => <option key={m} value={m}>{MODEL_NAME[m]}</option>)}</select></div>
          <div><Label hint={slot ? `Launch range: ${rateText(slot)}` : ''}>Rate (₹)</Label><input aria-label="Rate (₹)" style={field} type="number" min="0.01" step="0.01" required value={f.rate} onChange={(e) => set('rate', e.target.value)} /></div>
          {f.model !== 'flat' && <div><Label hint="Stops serving when billed amount reaches this. Blank = no cap.">Budget cap (₹)</Label><input aria-label="Budget cap (₹)" style={field} type="number" min="0" step="1" value={f.budget} onChange={(e) => set('budget', e.target.value)} /></div>}</Row>
        <Row><div><Label hint="Leave blank to start now">Start date</Label><input aria-label="Start date" style={field} type="date" value={f.startDate || ''} onChange={(e) => set('startDate', e.target.value)} /></div>
          <div><Label hint="Leave blank to run until ended">End date</Label><input aria-label="End date" style={field} type="date" value={f.endDate || ''} min={f.startDate || undefined} onChange={(e) => set('endDate', e.target.value)} /></div></Row>
        <div><Label hint="Comma separated. Blank = every city. Matches the client's city.">Cities</Label><input aria-label="Cities" list="ma-ad-cities" style={field} value={f.cities} placeholder="Kolhapur, Pune" onChange={(e) => set('cities', e.target.value)} />{cityList.data?.cities?.length ? <><datalist id="ma-ad-cities">{cityList.data.cities.map((c) => <option key={c.city} value={c.city}>{c.clients} client{c.clients === 1 ? '' : 's'}</option>)}</datalist><div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)', marginTop: 4 }}>Cities your clients are in: {cityList.data.cities.slice(0, 8).map((c) => `${c.city} (${c.clients})`).join(', ')}{cityList.data.withoutCity ? `. ${cityList.data.withoutCity} client${cityList.data.withoutCity === 1 ? ' has' : 's have'} no city saved and will not see ads that are limited to a city.` : ''}</div></> : null}</div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,.08)', paddingTop: 12, display: 'grid', gap: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 12.5 }}>The ad</div>
          <Row><div><Label>Headline</Label><input aria-label="Headline" style={field} maxLength={70} required value={f.title} onChange={(e) => set('title', e.target.value)} /></div>
            <div><Label>Button text</Label><input aria-label="Button text" style={field} maxLength={24} placeholder="Order now" value={f.cta || ''} onChange={(e) => set('cta', e.target.value)} /></div></Row>
          <div><Label>Short line</Label><input aria-label="Short line" style={field} maxLength={140} value={f.text || ''} onChange={(e) => set('text', e.target.value)} /></div>
          {slot?.format === 'category' && <div><Label hint="Shown as the category name, for example Tea-time">Category name</Label><input aria-label="Category name" style={field} maxLength={30} required value={f.label || ''} onChange={(e) => set('label', e.target.value)} /></div>}
          <Row><div><Label>Link (https or a page in Pratyeksha)</Label><input aria-label="Link (https or a page in Pratyeksha)" style={field} required value={f.link || ''} placeholder="https://" onChange={(e) => set('link', e.target.value)} /></div>
            <div><Label>Accent colour</Label><input type="color" aria-label="Accent colour" style={{ ...field, padding: 3, height: 38 }} value={f.color || '#8a6a3b'} onChange={(e) => set('color', e.target.value)} /></div></Row>
          <div><Label hint="Optional. An https link, or choose a picture (it is shrunk automatically).">Picture</Label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input aria-label="Picture" style={{ ...field, flex: 1, minWidth: 180 }} value={f.image && f.image.startsWith('data:') ? '(uploaded picture)' : f.image || ''} readOnly={!!(f.image && f.image.startsWith('data:'))} placeholder="https://…" onChange={(e) => set('image', e.target.value)} />
              <button type="button" style={ghost} onClick={() => file.current?.click()}>Choose picture</button>
              {f.image && <button type="button" style={ghost} onClick={() => set('image', '')}>Remove</button>}
              <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={async (e) => { const x = e.target.files?.[0]; e.target.value = ''; if (!x) return; try { set('image', await shrink(x)); setErr(''); } catch (z) { setErr(z.message); } }} />
            </div></div>
          <div><Label>Preview</Label><div style={{ maxWidth: 420 }}><AdCard ad={preview} format={slot?.format || 'banner'} preview /></div></div>
        </div>
        <div><Label>Internal notes</Label><input aria-label="Preview" aria-label="Internal notes" style={field} maxLength={500} value={f.notes || ''} onChange={(e) => set('notes', e.target.value)} /></div>
        {err && <div role="alert" style={{ color: COPPER, fontSize: 12.5 }}>{err}</div>}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}><button type="button" style={ghost} onClick={onClose}>Cancel</button><button type="submit" style={primaryBtn} disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create campaign'}</button></div>
      </form>
    </Dialog>
  );
}

// ───────── report ─────────
function Report() {
  const today = istToday(); const [range, setRange] = useState({ from: addDays(today, -29), to: today });
  const r = useLoad('ads/report', range);
  const quick = (d) => setRange({ from: addDays(today, -(d - 1)), to: today });
  const d = r.data;
  const exportIt = () => downloadXlsx(`ads-report-${range.from}-to-${range.to}.xlsx`, {
    Campaigns: d.campaigns.map((c) => ({ Campaign: c.name, Advertiser: c.advertiser, Where: c.slotLabel, Billing: c.model.toUpperCase(), Rate: c.rate, Status: c.status, Impressions: c.impressions, Clicks: c.clicks, 'CTR %': c.ctr, 'Revenue (INR)': c.revenue })),
    'By slot': d.bySlot.map((s) => ({ Slot: s.label, Impressions: s.impressions, Clicks: s.clicks, 'CTR %': s.ctr, 'Revenue (INR)': s.revenue })),
    Daily: d.daily.map((x) => ({ Day: x.day, Impressions: x.imp, Clicks: x.clk, 'Revenue (INR)': x.revenue }))
  });
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
        <div><Label>From</Label><input aria-label="From" style={{ ...field, width: 150 }} type="date" value={range.from} max={range.to} onChange={(e) => e.target.value && setRange((x) => ({ ...x, from: e.target.value }))} /></div>
        <div><Label>To</Label><input aria-label="To" style={{ ...field, width: 150 }} type="date" value={range.to} min={range.from} max={today} onChange={(e) => e.target.value && setRange((x) => ({ ...x, to: e.target.value }))} /></div>
        {[7, 30, 90].map((k) => <button key={k} type="button" style={ghost} onClick={() => quick(k)}>Last {k} days</button>)}
        {d && <button type="button" style={ghost} onClick={exportIt}><Download size={13} /> Excel</button>}
      </div>
      {r.error && !d ? <ErrorBox message={r.error} onRetry={r.reload} /> : !d ? <Loading /> : (
        <>
          <div style={grid(170)}>
            <Tile icon={Eye} label="Impressions" value={n0(d.totals.impressions)} sub="Counted once per person per hour" />
            <Tile icon={MousePointerClick} label="Clicks" value={n0(d.totals.clicks)} />
            <Tile icon={Percent} label="CTR" value={`${d.totals.ctr}%`} sub="Clicks ÷ impressions" />
            <Tile icon={Wallet} label="Ad revenue" value={inr2(d.totals.revenue)} tone={GREEN} sub="CPM and CPC as earned, flat per live day" />
          </div>
          <MaGrid mb={0}>
            <MaGrouped title="Revenue per day" sub={`${d.from} to ${d.to}`} height={190} valueFormat={inr2} rows={d.daily.map((x) => ({ label: x.day.slice(5), revenue: x.revenue }))} series={[{ key: 'revenue', label: 'Revenue', color: 'var(--chart-1)' }]} />
            <MaGrouped title="Views and clicks per day" sub="Clicks are small next to views, so read them in the tooltip" height={190} valueFormat={n0} rows={d.daily.map((x) => ({ label: x.day.slice(5), views: x.imp, clicks: x.clk }))} series={[{ key: 'views', label: 'Views', color: 'var(--chart-2)' }, { key: 'clicks', label: 'Clicks', color: 'var(--chart-3)' }]} />
          </MaGrid>
          <Section title="By campaign" hint="Revenue = what you bill the advertiser for this period.">
            <DataTable rowKey={(c) => c.id} empty="Nothing was shown in this period." rows={d.campaigns} cols={[
              { key: 'name', label: 'Campaign', render: (c) => <div><b>{c.name}</b><div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)' }}>{c.advertiser} · {c.slotLabel}</div></div> },
              { key: 'rate', label: 'Rate', render: (c) => unitText(c) },
              { key: 'status', label: 'Status', render: (c) => <Pill color={STATUS[c.status]?.[1] || GOLD}>{STATUS[c.status]?.[0] || c.status}</Pill> },
              { key: 'impressions', label: 'Impressions', align: 'right', render: (c) => n0(c.impressions) },
              { key: 'clicks', label: 'Clicks', align: 'right', render: (c) => n0(c.clicks) },
              { key: 'ctr', label: 'CTR', align: 'right', render: (c) => `${c.ctr}%` },
              { key: 'revenue', label: 'Revenue', align: 'right', render: (c) => <b>{inr2(c.revenue)}{c.liveDays != null ? <span style={{ fontWeight: 400, color: 'rgba(255,255,255,.45)' }}> · {c.liveDays} {c.liveDays === 1 ? 'day' : 'days'}</span> : null}</b> }
            ]} />
          </Section>
          <Section title="By slot"><DataTable rowKey={(s) => s.slot} empty="No data." rows={d.bySlot} cols={[
            { key: 'label', label: 'Slot' }, { key: 'impressions', label: 'Impressions', align: 'right', render: (s) => n0(s.impressions) }, { key: 'clicks', label: 'Clicks', align: 'right', render: (s) => n0(s.clicks) },
            { key: 'ctr', label: 'CTR', align: 'right', render: (s) => `${s.ctr}%` }, { key: 'revenue', label: 'Revenue', align: 'right', render: (s) => <b>{inr2(s.revenue)}</b> }]} /></Section>
        </>
      )}
    </div>
  );
}

// ───────── check delivery ─────────
function Check({ slots }) {
  const live = slots.filter((x) => x.live !== false);
  const [slot, setSlot] = useState(''); const [city, setCity] = useState(''); const [tid, setTid] = useState('');
  const [res, setRes] = useState(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const cities = useLoad('ads/cities');
  const run = async () => {
    setBusy(true); setErr(''); setRes(null);
    try { setRes(await api.get('ads/diagnose', { slot: slot || live[0]?.id, city: city.trim(), tenantId: tid.trim() })); }
    catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <Section title="Check delivery" hint="Pick a place and, if you like, a client's login id or a city. It tells you which campaigns will show there right now and, for every one that will not, the exact reason.">
      <div style={{ ...grid(200), alignItems: 'end' }}>
        <div><Label>Place</Label><select aria-label="Place" style={field} value={slot || live[0]?.id || ''} onChange={(e) => setSlot(e.target.value)}>{live.map((x) => <option key={x.id} value={x.id}>{x.module}: {x.label}</option>)}</select></div>
        <div><Label hint="Optional">City</Label><input aria-label="City" list="ma-chk-cities" style={field} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Kolhapur" /><datalist id="ma-chk-cities">{(cities.data?.cities || []).map((c) => <option key={c.city} value={c.city} />)}</datalist></div>
        <div><Label hint="Optional. Uses that client's own city">Client login id</Label><input aria-label="Client login id" style={field} value={tid} onChange={(e) => setTid(e.target.value)} placeholder="e.g. spice-garden" /></div>
        <button type="button" style={primaryBtn} disabled={busy || !live.length} onClick={run}>{busy ? 'Checking…' : 'Check now'}</button>
      </div>
      {err && <div role="alert" style={{ color: COPPER, fontSize: 12.5, marginTop: 10 }}>{err}</div>}
      {res && (
        <div style={{ marginTop: 14, display: 'grid', gap: 10 }} aria-live="polite">
          <div style={{ fontSize: 13, fontWeight: 700 }}>{res.shown ? `${res.shown} ad${res.shown === 1 ? '' : 's'} will show here${res.city ? ` for ${res.city}` : ''}.` : 'Nothing will show here right now.'}{res.eligible > res.max ? ` (${res.eligible} qualify but this place shows ${res.max} at a time)` : ''}</div>
          {res.note && <div style={{ fontSize: 12.5, color: COPPER }}>{res.note}</div>}
          {!res.campaigns.length && !res.note && <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.6)' }}>No campaign has been created for this place yet. Add one in Campaigns.</div>}
          {res.campaigns.map((c) => (
            <div key={c.id} style={{ border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Pill color={c.shows ? GREEN : COPPER}>{c.shows ? 'Shows' : 'Not showing'}</Pill>
              <div><b style={{ fontSize: 13 }}>{c.name}</b>{c.why.map((w) => <div key={w} style={{ fontSize: 12, color: 'rgba(255,255,255,.6)', marginTop: 2 }}>{w}</div>)}</div>
            </div>))}
          <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.45)' }}>Changes you make here reach every screen within seconds. If a campaign says Shows but you still see nothing in the app: reload the app once, and turn off any ad blocker for the test.</div>
        </div>)}
    </Section>
  );
}


// ───────── advertiser access (the advertiser portal at /advertiser) ─────────
function Advertisers({ toast }) {
  const r = useLoad('ads/accounts'); const [busy, setBusy] = useState(''); const [shown, setShown] = useState(null);
  const link = typeof window !== 'undefined' ? `${window.location.origin}/advertiser` : '/advertiser';
  const act = async (a, action) => {
    setBusy(a.key);
    try {
      const res = await api.post('ads/accounts/access', { advertiser: a.advertiser, action });
      if (action === 'revoke') toast('Access withdrawn. Their code no longer works.'); else setShown({ advertiser: a.advertiser, code: res.code });
      r.reload?.();
    } catch (e) { toast(errMsg(e)); } finally { setBusy(''); }
  };
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { toast('Copy failed. Select the text and copy it.'); } };
  const rows = r.data?.accounts || [];
  return (
    <Section title="Advertiser access" hint={`Each advertiser opens ${link} and signs in with a private access code. They see only their own campaigns: views, clicks, spend and what is left of the budget.`}>
      {shown && (
        <div style={{ border: `1px solid ${GOLD}`, background: 'rgba(211,191,162,.08)', borderRadius: 14, padding: 16, marginBottom: 14 }}>
          <div style={{ fontSize: 11, letterSpacing: '.12em', fontWeight: 800, color: GOLD }}>ACCESS CODE FOR {String(shown.advertiser).toUpperCase()}</div>
          <div style={{ fontFamily: 'ui-monospace,Menlo,monospace', fontSize: 26, fontWeight: 800, letterSpacing: '.08em', margin: '8px 0', color: '#fff' }}>{shown.code}</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,.6)', marginBottom: 10 }}>Shown only now. Send it to the advertiser privately. Issuing a new code replaces this one.</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" style={primaryBtn} onClick={() => copy(`Your Pratyeksha advertiser dashboard: ${link}\nAccess code: ${shown.code}`)}>Copy message</button>
            <button type="button" style={ghost} onClick={() => setShown(null)}>Done</button>
          </div>
        </div>
      )}
      {r.error ? <ErrorBox message={r.error} onRetry={r.reload} /> : (r.loading && !r.data) ? <Loading /> : (
        <DataTable rowKey={(a) => a.key} empty="No advertisers yet. They appear here once you create a campaign for them." rows={rows} cols={[
          { key: 'advertiser', label: 'Advertiser' },
          { key: 'campaigns', label: 'Campaigns', render: (a) => `${a.running} running of ${a.campaigns}` },
          { key: 'hasAccess', label: 'Portal access', render: (a) => (a.hasAccess ? <Pill color={GOLD}>Active</Pill> : <Pill color={TAUPE}>Not issued</Pill>) },
          { key: 'lastLoginAt', label: 'Last sign-in', render: (a) => (a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString('en-IN') : 'Never') },
          { key: 'act', label: '', render: (a) => (
            <span style={{ display: 'inline-flex', gap: 6 }}>
              <button type="button" disabled={busy === a.key} style={ghost} onClick={() => act(a, 'issue')}>{a.hasAccess ? 'New code' : 'Issue code'}</button>
              {a.hasAccess && <button type="button" disabled={busy === a.key} style={ghost} onClick={() => act(a, 'revoke')}>Withdraw</button>}
            </span>) }]} />
      )}
    </Section>
  );
}

// ───────── slots ─────────
function Slots({ slots }) {
  return (
    <Section title="Where ads can appear" hint="These are the only places. The menu app, kitchen display, login, cart and payment never show an ad.">
      <DataTable rowKey={(s) => s.id} empty="Loading…" rows={slots} cols={[
        { key: 'module', label: 'Module' }, { key: 'label', label: 'Position', render: (s) => <span>{s.label}{s.live === false ? <div style={{ fontSize: 11, color: COPPER }}>Not on sale: CustomerHome has no order-tracking screen (tracking is in the menu app, which never shows ads)</div> : null}{s.max > 1 ? <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)' }}>Up to {s.max} at once, rotating</div> : null}</span> },
        { key: 'models', label: 'Billing', render: (s) => s.models.map((m) => MODEL_NAME[m]).join(', ') },
        { key: 'who', label: 'Usually sold to', render: (s) => <span style={{ fontSize: 11.5 }}>{s.who}</span> },
        { key: 'rate', label: 'Launch rate', render: (s) => <span style={{ fontSize: 11.5 }}>{rateText(s)}</span> }]} />
      <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.5)', marginTop: 10, lineHeight: 1.6 }}>The category sponsor is one brand per city. Rates are guidance for launch; you set the real rate on each campaign.</div>
    </Section>
  );
}

export const AdsHeader = () => <PageHeader icon={Megaphone} eyebrow="Money" title="Ads" subtitle="Sell sponsored slots, schedule campaigns and see what they earn" />;
