import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarCheck, ChevronRight, Clock, History, ShoppingBag, Trash2, X } from 'lucide-react';
import './activityHistory.css';

/* Kept only in this browser, for 30 days. No name or phone is stored. */
const KEY = 'px_activity_v1';
const TTL = 30 * 864e5;
const KINDS = { reservation: ['Reservation', CalendarCheck], pickup: ['Pickup / takeaway', ShoppingBag], waitlist: ['Waitlist', Clock] };
export function readActivity() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter((r) => Date.now() - r.at < TTL); } catch { return []; }
}
const save = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 60))); window.dispatchEvent(new Event('px-activity')); } catch { /* storage blocked */ } };
export function recordActivity(rec) {
  if (!rec.id) return;
  const list = readActivity(); const old = list.find((r) => r.id === rec.id);
  save([{ ...old, ...rec, at: old?.at || Date.now() }, ...list.filter((r) => r.id !== rec.id)].sort((a, b) => b.at - a.at));
}
export const cancelActivity = (id) => save(readActivity().map((r) => (r.id === id ? { ...r, status: 'Cancelled' } : r)));

export default function ActivityHistory() {
  const [list, setList] = useState(readActivity);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('all');
  useEffect(() => {
    const sync = () => setList(readActivity());
    window.addEventListener('px-activity', sync); window.addEventListener('storage', sync);
    return () => { window.removeEventListener('px-activity', sync); window.removeEventListener('storage', sync); };
  }, []);
  if (!list.length) return null;
  const shown = list.filter((r) => tab === 'all' || r.kind === tab);
  return (
    <>
      <button type="button" className="pxa-open" onClick={() => setOpen(true)}>
        <History size={20} /><span><b>Your activity</b><small>{list[0].place} · {KINDS[list[0].kind]?.[0]}</small></span><em>{list.length}</em><ChevronRight size={18} />
      </button>
      {open && createPortal(
        <div className="pxa-veil" onClick={() => setOpen(false)}>
          <div className="pxa-sheet" role="dialog" aria-modal="true" aria-label="Your activity" onClick={(e) => e.stopPropagation()}>
            <header><div><h2>Your activity</h2><p>Saved on this browser for 30 days</p></div><button type="button" onClick={() => setOpen(false)} aria-label="Close"><X size={18} /></button></header>
            <nav>{[['all', 'All'], ['reservation', 'Reservations'], ['pickup', 'Pickup'], ['waitlist', 'Waitlist']].map(([k, l]) => <button type="button" key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</nav>
            <ul>
              {shown.map((r) => { const [label, Icon] = KINDS[r.kind] || KINDS.pickup; return (
                <li key={r.id}>
                  <i><Icon size={18} /></i>
                  <div><b>{r.place}</b><span>{label}{r.when ? `, ${r.when}` : ''}</span>{r.items && <span>{r.items}</span>}<small>{new Date(r.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div>
                  <em className={r.status === 'Cancelled' ? 'off' : ''}>{r.status || 'Placed'}</em>
                </li>
              ); })}
              {!shown.length && <li className="none">Nothing here yet.</li>}
            </ul>
            <button type="button" className="pxa-clear" onClick={() => { save([]); setOpen(false); }}><Trash2 size={14} /> Clear history</button>
          </div>
        </div>, document.body)}
    </>
  );
}
