import React, { useEffect, useMemo, useRef, useState } from 'react';
import { announce, useFocusTrap } from '../lib/a11y.js';

/**
 * Ctrl/Cmd+K command palette (reference 12.6). Staff portals pass `getCommands()` -> [{ id, label, group?, run }].
 * Keyboard: type to filter, Up/Down to move, Enter to run, Escape to close.
 */
export default function CommandPalette({ getCommands, placeholder = 'Jump to a page or action…' }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const [cmds, setCmds] = useState([]);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  useFocusTrap(boxRef, open, () => setOpen(false));

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => { if (!o) { setCmds(getCommands() || []); setQ(''); setIdx(0); } return !o; });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [getCommands]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (t ? cmds.filter((c) => c.label.toLowerCase().includes(t)) : cmds).slice(0, 12);
  }, [cmds, q]);

  useEffect(() => { if (open) announce(`${list.length} result${list.length === 1 ? '' : 's'}`); }, [list.length, open]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  if (!open) return null;
  const run = (c) => { setOpen(false); setTimeout(() => c.run(), 0); };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && list[idx]) { e.preventDefault(); run(list[idx]); }
  };
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
      style={{ position: 'fixed', inset: 0, zIndex: 100050, background: 'rgba(0,0,0,.62)', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '12vh 16px 0' }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-label="Command palette"
        style={{ width: 'min(560px,100%)', background: '#141210', border: '1px solid rgba(211,191,162,.28)', borderRadius: 16, boxShadow: '0 30px 80px rgba(0,0,0,.6)', overflow: 'hidden', color: '#f7f3eb' }}>
        <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }} onKeyDown={onKeyDown}
          role="combobox" aria-expanded="true" aria-controls="px-cmd-list" aria-activedescendant={list[idx] ? `px-cmd-${idx}` : undefined}
          aria-label="Search pages and actions" placeholder={placeholder}
          style={{ width: '100%', boxSizing: 'border-box', padding: '16px 18px', background: 'transparent', border: 0, borderBottom: '1px solid rgba(255,255,255,.08)', color: 'inherit', fontSize: 15, outline: 'none' }} />
        <ul id="px-cmd-list" role="listbox" style={{ listStyle: 'none', margin: 0, padding: 6, maxHeight: '48vh', overflowY: 'auto' }}>
          {list.length === 0 && <li style={{ padding: '14px 12px', fontSize: 13, color: '#9a948a' }}>Nothing matches “{q}”. Try a page name such as Revenue or Menu.</li>}
          {list.map((c, i) => (
            <li key={c.id || c.label} id={`px-cmd-${i}`} role="option" aria-selected={i === idx} onMouseEnter={() => setIdx(i)} onClick={() => run(c)}
              style={{ padding: '11px 12px', borderRadius: 10, cursor: 'pointer', fontSize: 14, display: 'flex', justifyContent: 'space-between', gap: 10, background: i === idx ? 'rgba(211,191,162,.16)' : 'transparent', outline: i === idx ? '1px solid rgba(211,191,162,.4)' : 'none' }}>
              <span>{c.label}</span>{c.group && <span style={{ fontSize: 11, color: '#9a948a' }}>{c.group}</span>}
            </li>
          ))}
        </ul>
        <div style={{ padding: '8px 14px', fontSize: 11, color: '#8a8478', borderTop: '1px solid rgba(255,255,255,.06)' }}>↑↓ to move · Enter to open · Esc to close</div>
      </div>
    </div>
  );
}
