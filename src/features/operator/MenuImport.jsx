// Bulk menu import from a CSV file (Excel: File > Save As > CSV). Shows a preview first; nothing is saved until the manager confirms.
import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { Upload, X, Download, FileSpreadsheet, CheckCircle2, AlertTriangle } from 'lucide-react';
import { BASE_URL } from './operatorShared.jsx';

const TEMPLATE = 'category,name,name_mr,price,price_half,price_full,veg,spice,allergens,photo_link\n'
  + 'Starters,Paneer Tikka,पनीर टिक्का,220,,,veg,medium,dairy,\n'
  + 'Main Course,Chicken Biryani,,260,,,non-veg,high,,\n'
  + 'Drinks,Cold Coffee,,90,60,90,veg,,dairy,\n';
const ALIAS = {
  category: ['category', 'section', 'menu category'], name: ['name', 'dish', 'dish name', 'item', 'item name'], name_mr: ['name_mr', 'marathi', 'marathi name'],
  price: ['price', 'rate', 'mrp', 'amount'], priceHalf: ['price_half', 'half', 'half price'], priceFull: ['price_full', 'full', 'full price'],
  veg: ['veg', 'type', 'veg/non-veg', 'veg or non-veg', 'food type'], spice: ['spice', 'spicy', 'spice level'], allergens: ['allergens', 'allergen'], imageUrl: ['photo_link', 'photo', 'image', 'image url', 'photo link'],
};

/** Small CSV reader: quotes, escaped quotes, commas/semicolons/tabs, BOM, CRLF. */
export function parseCsv(text) {
  const t = String(text || '').replace(/^\uFEFF/, '');
  const first = t.split(/\r?\n/, 1)[0] || '';
  const delim = [',', ';', '\t'].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === delim) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x.trim() !== '')) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x.trim() !== '')) rows.push(row);
  if (!rows.length) return { rows: [], missing: ['name', 'price'] };
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = {}; Object.entries(ALIAS).forEach(([k, names]) => { const i = head.findIndex((h) => names.includes(h)); if (i >= 0) col[k] = i; });
  const missing = ['name', 'price', 'veg'].filter((k) => col[k] === undefined);
  const out = rows.slice(1).map((r) => Object.fromEntries(Object.entries(col).map(([k, i]) => [k, (r[i] || '').trim()])));
  return { rows: out, missing };
}

export default function MenuImport({ tenantId, showNotif, onDone }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [mode, setMode] = useState('skip');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const inp = useRef(null);
  const reset = () => { setRows([]); setFileName(''); setRes(null); setErr(''); setMode('skip'); if (inp.current) inp.current.value = ''; };
  const close = () => { setOpen(false); reset(); };
  const call = async (r, m, dryRun) => {
    setBusy(true); setErr('');
    try { const { data } = await axios.post(`${BASE_URL}/menu/import`, { tenantId, rows: r, mode: m, dryRun }); setRes(data); return data; }
    catch (e) { setErr(e?.response?.data?.error || 'Could not reach the server. Check the connection and try again.'); return null; }
    finally { setBusy(false); }
  };
  const onFile = async (e) => {
    const f = e.target.files?.[0]; if (!f) return; reset(); setFileName(f.name);
    if (f.size > 1.5 * 1024 * 1024) return setErr('That file is too large. Import up to 500 dishes at a time.');
    const { rows: r, missing } = parseCsv(await f.text());
    if (missing.length) return setErr(`The file needs these columns: ${missing.join(', ')}. Download the template to see the format.`);
    if (!r.length) return setErr('The file has no dishes.');
    setRows(r); call(r, 'skip', true);
  };
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([TEMPLATE], { type: 'text/csv' })); a.download = 'pratyeksha-menu-template.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const apply = async () => { const d = await call(rows, mode, false); if (d?.applied) { showNotif?.(`Menu imported: ${d.create} added${d.update ? `, ${d.update} updated` : ''}`, 'success'); onDone?.(); close(); } };
  const gold = '#d3bfa2';
  const box = { background: '#0e0e0e', border: '1px solid rgba(211,191,162,0.18)', borderRadius: 14, padding: 18 };
  const btn = (primary) => ({ padding: '10px 16px', borderRadius: 10, border: primary ? 'none' : '1px solid rgba(211,191,162,0.25)', background: primary ? 'linear-gradient(135deg,#d3bfa2,#bda88a)' : 'transparent', color: primary ? '#0c0c0c' : gold, fontSize: '0.72rem', fontWeight: 800, cursor: busy ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7, opacity: busy ? 0.7 : 1 });
  const canApply = res && res.success && !busy && ((res.create || 0) > 0 || (mode === 'update' && (res.update || 0) > 0));
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} style={{ ...btn(false), padding: '10px 16px' }}><Upload size={14} /> IMPORT CSV</button>
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Import menu from CSV" onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 9000, background: 'rgba(0,0,0,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ ...box, width: 'min(560px,100%)', maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <FileSpreadsheet size={18} color={gold} /><div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem', flex: 1 }}>Import your menu</div>
              <button type="button" aria-label="Close" onClick={close} style={{ background: 'transparent', border: 'none', color: '#a6a6a6', cursor: 'pointer', display: 'flex' }}><X size={16} /></button>
            </div>
            <p style={{ margin: '0 0 14px', fontSize: '0.74rem', color: '#a6a6a6', lineHeight: 1.55 }}>Fill the template in Excel or Google Sheets, save it as CSV and choose it here. You see a preview first, and nothing is saved until you confirm. Up to 500 dishes at a time.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <button type="button" onClick={download} style={btn(false)}><Download size={14} /> TEMPLATE</button>
              <label style={btn(true)}><Upload size={14} /> {fileName ? 'CHOOSE ANOTHER FILE' : 'CHOOSE CSV FILE'}<input ref={inp} type="file" accept=".csv,text/csv" onChange={onFile} style={{ display: 'none' }} /></label>
            </div>
            {fileName && <div style={{ fontSize: '0.72rem', color: '#d9d9d9', marginBottom: 10 }}>{fileName}{rows.length ? ` · ${rows.length} rows` : ''}</div>}
            {err && <div role="alert" style={{ display: 'flex', gap: 8, padding: 12, borderRadius: 10, background: 'rgba(224,164,90,0.1)', border: '1px solid rgba(224,164,90,0.35)', color: '#e0a45a', fontSize: '0.74rem', marginBottom: 10 }}><AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />{err}</div>}
            {busy && !res && <div style={{ fontSize: '0.74rem', color: '#a6a6a6' }}>Checking your file…</div>}
            {res && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 10 }}>
                  {[['New dishes', res.create || 0], ['Already on menu', (res.update || 0) + (res.skip || 0)], ['Problems', res.errors?.length || 0]].map(([l, v]) => (
                    <div key={l} style={{ border: '1px solid rgba(211,191,162,0.15)', borderRadius: 10, padding: '10px 12px', background: '#0a0a0a' }}><div style={{ fontFamily: 'Georgia,serif', fontSize: '1.4rem', color: l === 'Problems' && v ? '#e0a45a' : '#fff' }}>{v}</div><div style={{ fontSize: '0.6rem', letterSpacing: '.08em', color: '#8a8a8a', textTransform: 'uppercase', fontWeight: 700 }}>{l}</div></div>
                  ))}
                </div>
                {res.newCategories?.length > 0 && <div style={{ fontSize: '0.72rem', color: '#a6a6a6', marginBottom: 8 }}>New categories will be created: <b style={{ color: '#d9d9d9' }}>{res.newCategories.join(', ')}</b></div>}
                {res.errors?.length > 0 && (
                  <div style={{ border: '1px solid rgba(224,164,90,0.3)', borderRadius: 10, padding: 10, maxHeight: 150, overflowY: 'auto', marginBottom: 8 }}>
                    <div style={{ fontSize: '0.7rem', color: '#e0a45a', fontWeight: 800, marginBottom: 4 }}>Fix these rows in the file, then choose it again</div>
                    {res.errors.slice(0, 20).map((e) => <div key={e.line + e.error} style={{ fontSize: '0.7rem', color: '#d9d9d9', lineHeight: 1.6 }}>Row {e.line}: {e.error}</div>)}
                    {res.errors.length > 20 && <div style={{ fontSize: '0.7rem', color: '#8a8a8a' }}>and {res.errors.length - 20} more</div>}
                  </div>
                )}
                {res.success && ((res.update || 0) + (res.skip || 0)) > 0 && (
                  <div role="radiogroup" aria-label="Dishes already on the menu" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.74rem', color: '#d9d9d9', marginBottom: 6 }}>
                    <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}><input type="radio" name="mi-mode" checked={mode === 'skip'} onChange={() => setMode('skip')} /> Leave existing dishes as they are</label>
                    <label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}><input type="radio" name="mi-mode" checked={mode === 'update'} onChange={() => setMode('update')} /> Update their prices and details</label>
                  </div>
                )}
                {res.success && <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: '0.72rem', color: '#d3bfa2' }}><CheckCircle2 size={14} /> The file looks good.</div>}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" onClick={close} style={btn(false)}>CANCEL</button>
              <button type="button" disabled={!canApply} onClick={apply} style={{ ...btn(true), opacity: canApply ? 1 : 0.4, cursor: canApply ? 'pointer' : 'not-allowed' }}>{busy && res ? 'IMPORTING…' : 'IMPORT DISHES'}</button>
            </div>
          </div>
        </div>, document.body)}
    </>
  );
}
