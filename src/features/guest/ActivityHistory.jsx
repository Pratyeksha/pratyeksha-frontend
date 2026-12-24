import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarCheck, ShoppingBag, Clock, Store, X, Trash2, ArrowUpRight, History, Users, Bike } from 'lucide-react';
import { HISTORY_DAYS, readHistory, removeActivity, clearHistory, describeStatus } from '../../shared/lib/guestHistory.js';
import './activityHistory.css';

const KIND = {
  reservation: { en: 'Table reservation', mr: 'टेबल आरक्षण', Icon: CalendarCheck },
  pickup: { en: 'Pickup order', mr: 'पिकअप ऑर्डर', Icon: ShoppingBag },
  takeaway: { en: 'Takeaway order', mr: 'टेकअवे ऑर्डर', Icon: Store },
  waitlist: { en: 'Queue spot', mr: 'रांगेतील जागा', Icon: Clock },
  delivery: { en: 'Home delivery', mr: 'होम डिलिव्हरी', Icon: Bike },
};
const FILTERS = [['all', 'All', 'सर्व'], ['reservation', 'Reservations', 'आरक्षणे'], ['pickup', 'Pickup', 'पिकअप'], ['takeaway', 'Takeaway', 'टेकअवे'], ['delivery', 'Delivery', 'डिलिव्हरी'], ['waitlist', 'Queue', 'रांग']];
const T = {
  en: { title: 'Your activity', sub: `Kept on this device for ${HISTORY_DAYS} days. Never uploaded.`, empty: 'Nothing here yet', emptyHint: 'When you reserve a table, order a pickup or home delivery, or join a queue, it is saved here so you can find it again.', clear: 'Clear all', confirmClear: 'Remove everything from this device?', yes: 'Yes, clear', no: 'Keep', open: 'Open', today: 'Today', yesterday: 'Yesterday', items: 'items', guests: 'guests', left: 'days left', close: 'Close', remove: 'Remove' },
  mr: { title: 'तुमची क्रियाकलाप', sub: `हा फोनवर ${HISTORY_DAYS} दिवस ठेवला जातो. कधीही अपलोड होत नाही.`, empty: 'अजून काही नाही', emptyHint: 'टेबल आरक्षित केल्यावर, पिकअप ऑर्डर केल्यावर किंवा रांगेत सामील झाल्यावर ते येथे जतन होते.', clear: 'सर्व काढा', confirmClear: 'या फोनवरील सर्व काढायचे?', yes: 'होय, काढा', no: 'ठेवा', open: 'उघडा', today: 'आज', yesterday: 'काल', items: 'आयटम', guests: 'पाहुणे', left: 'दिवस शिल्लक', close: 'बंद करा', remove: 'काढा' },
};
const dayKey = (t) => new Date(t + 330 * 60000).toISOString().slice(0, 10);
const fmtDay = (k, now, tr) => { const t = dayKey(now); const y = dayKey(now - 86400000); if (k === t) return tr.today; if (k === y) return tr.yesterday; return new Date(`${k}T12:00:00+05:30`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
const fmtWhen = (iso) => { const d = new Date(iso); if (!iso || Number.isNaN(d.getTime())) return ''; return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }); };
const fmtTime = (t) => new Date(t).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });

/** Number of records that are still in progress (for the badge on the dock button). */
export function useActivity() {
  const [list, setList] = useState(() => readHistory());
  useEffect(() => {
    const on = () => setList(readHistory());
    window.addEventListener('px-history', on); window.addEventListener('storage', on); window.addEventListener('focus', on);
    return () => { window.removeEventListener('px-history', on); window.removeEventListener('storage', on); window.removeEventListener('focus', on); };
  }, []);
  const active = list.filter((r) => describeStatus(r.status).tone === 'active' && Date.now() - r.updatedAt < 12 * 3600000).length;
  return { list, active };
}

export default function ActivityHistory({ open, onClose, lang = 'en', list }) {
  const tr = T[lang === 'mr' ? 'mr' : 'en']; const [f, setF] = useState('all'); const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  useEffect(() => { if (!open) { setAsk(false); setF('all'); } }, [open]);
  const now = Date.now();
  const rows = useMemo(() => list.filter((r) => f === 'all' || r.kind === f), [list, f]);
  const groups = useMemo(() => { const m = new Map(); for (const r of rows) { const k = dayKey(r.updatedAt || r.createdAt); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m.entries()]; }, [rows]);
  const counts = useMemo(() => { const c = { all: list.length }; for (const r of list) c[r.kind] = (c[r.kind] || 0) + 1; return c; }, [list]);
  if (!open) return null;
  return createPortal(
    <div className="pxa-back" onClick={onClose} role="presentation">
      <section className="pxa-sheet" role="dialog" aria-modal="true" aria-label={tr.title} onClick={(e) => e.stopPropagation()}>
        <div className="pxa-grab" aria-hidden="true" />
        <header className="pxa-head">
          <span className="pxa-ico"><History size={20} /></span>
          <div><h2>{tr.title}</h2><p>{tr.sub}</p></div>
          <button type="button" className="pxa-x" onClick={onClose} aria-label={tr.close}><X size={18} /></button>
        </header>
        {list.length > 0 && (
          <div className="pxa-filters" role="tablist">
            {FILTERS.filter(([k]) => k === 'all' || counts[k]).map(([k, en, mr]) => (
              <button key={k} type="button" role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{lang === 'mr' ? mr : en}<i>{counts[k] || 0}</i></button>
            ))}
          </div>
        )}
        <div className="pxa-body">
          {list.length === 0 ? (
            <div className="pxa-empty"><span><History size={26} /></span><b>{tr.empty}</b><p>{tr.emptyHint}</p></div>
          ) : groups.map(([k, items]) => (
            <div key={k} className="pxa-day">
              <h3>{fmtDay(k, now, tr)}</h3>
              {items.map((r) => {
                const K = KIND[r.kind]; const st = describeStatus(r.status); const daysLeft = Math.max(1, Math.ceil((HISTORY_DAYS * 86400000 - (now - (r.updatedAt || r.createdAt))) / 86400000));
                const when = r.kind === 'reservation' || r.when ? fmtWhen(r.when) : '';
                return (
                  <article key={r.id} className={`pxa-card ${st.tone}`}>
                    <span className="pxa-kind"><K.Icon size={19} strokeWidth={1.9} /></span>
                    <div className="pxa-main">
                      <div className="pxa-row1"><b>{r.tenantName || r.tenantId || '—'}</b><span className={`pxa-st ${st.tone}`}>{st.label}</span></div>
                      <div className="pxa-row2">{K[lang === 'mr' ? 'mr' : 'en']} · {fmtTime(r.createdAt)}</div>
                      <div className="pxa-meta">
                        {when ? <span><Clock size={12} /> {when}</span> : null}
                        {r.partySize ? <span><Users size={12} /> {r.partySize} {tr.guests}</span> : null}
                        {r.itemsCount ? <span><ShoppingBag size={12} /> {r.itemsCount} {tr.items}{r.total ? ` · ₹${Math.round(r.total).toLocaleString('en-IN')}` : ''}</span> : null}
                      </div>
                      <div className="pxa-foot">
                        <small>{daysLeft} {tr.left}</small>
                        <span>
                          <button type="button" className="pxa-del" onClick={() => removeActivity(r.id)} aria-label={`${tr.remove}: ${r.tenantName || ''}`}><Trash2 size={14} /></button>
                          {r.kind === 'delivery' && r.link ? <a className="pxa-open" href={r.link}>{r.status === 'delivered' || /cancel|reject|fail/.test(r.status) ? tr.open : 'Track'}<ArrowUpRight size={14} /></a> : r.tenantId ? <a className="pxa-open" href={`/${encodeURIComponent(r.tenantId)}`}>{tr.open}<ArrowUpRight size={14} /></a> : null}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </div>
        {list.length > 0 && (
          <footer className="pxa-bar">
            {ask ? (
              <><span>{tr.confirmClear}</span><button type="button" className="pxa-b ghost" onClick={() => setAsk(false)}>{tr.no}</button><button type="button" className="pxa-b" onClick={() => { clearHistory(); setAsk(false); }}>{tr.yes}</button></>
            ) : (
              <button type="button" className="pxa-b ghost" onClick={() => setAsk(true)}><Trash2 size={14} /> {tr.clear}</button>
            )}
          </footer>
        )}
      </section>
    </div>, document.body);
}
