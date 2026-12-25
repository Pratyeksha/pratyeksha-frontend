import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleHelp, Search, X, ChevronRight, ArrowLeft, Compass, Play, CircleCheck, Lightbulb } from 'lucide-react';
import { GUIDES } from './guideContent.js';
import './guide.css';

/* Permanent, searchable product guide + spotlight tour.
   Mount once per module after sign-in: <ProductGuide role="owner" onNavigate={(tab)=>…} />
   Anything can open it:  openGuide({ tour: true })  or  openGuide({ query: 'gst' }) */

const EVT = 'px-guide-open';
export const openGuide = (detail = {}) => { try { window.dispatchEvent(new CustomEvent(EVT, { detail })); } catch { /* ignore */ } };

const store = {
  get(role) { try { return JSON.parse(localStorage.getItem(`px_guide_${role}`) || '{}'); } catch { return {}; } },
  set(role, v) { try { localStorage.setItem(`px_guide_${role}`, JSON.stringify(v)); } catch { /* ignore */ } },
};
const visible = (el) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  if (r.right <= 0 || r.left >= window.innerWidth || r.bottom <= 0 || r.top >= window.innerHeight + 4000) return false;
  const cs = getComputedStyle(el);
  return cs.visibility !== 'hidden' && cs.display !== 'none';
};
const findTarget = (sel) => { if (!sel) return null; try { return Array.from(document.querySelectorAll(sel)).find(visible) || null; } catch { return null; } };


const CONTENT = { owner: 'main.pown-scrollpane', operator: '.p-dash main', master: '.p-main', kitchen: '.kx-main', advertiser: '.adv-main' };
const navFor = (role, it) => {
  if (role === 'owner') return `nav[aria-label="Main"] a[href$="/${it.tab}"]`;
  if (role === 'operator') return `.p-nav-btn[title="${it.title}"]`;
  if (role === 'master') return '.p-hubbar button[aria-current], .p-nav-item[aria-current]';
  return null;
};
/* A per-screen tour: the menu entry, the screen, each how-to step, and the controls actually on screen right now. */
const buildTabTour = (role, it) => {
  const root = findTarget(CONTENT[role]); const sel = CONTENT[role];
  const out = [];
  const nsel = navFor(role, it);
  out.push({ target: nsel, title: it.title, body: it.summary });
  const how = (it.steps || []).filter((x) => !/^open /i.test(x));
  if (how.length) how.forEach((x, n) => out.push({ target: sel, title: how.length > 1 ? `How to use it · ${n + 1}` : 'How to use it', body: x }));
  else out.push({ target: sel, title: 'This screen', body: it.summary });
  if (root) {
    const q = (s2) => Array.from(root.querySelectorAll(s2)).find(visible);
    const tl = q('[role="tablist"]'); const inp = q('input[type="search"],input[type="month"],input[type="date"],select');
    const tb = q('table');
    const mark = (el, key) => { if (!el) return null; el.setAttribute('data-guide-tmp', key); return `[data-guide-tmp="${key}"]`; };
    document.querySelectorAll('[data-guide-tmp]').forEach((e) => e.removeAttribute('data-guide-tmp'));
    if (tl) out.push({ target: mark(tl, 'tl'), title: 'Switch views', body: 'These tabs switch between the views inside this screen.' });
    if (inp) out.push({ target: mark(inp, 'in'), title: 'Pick or filter', body: 'Use this to choose the period or narrow what is shown below.' });
    if (tb) out.push({ target: mark(tb, 'tb'), title: 'The detail table', body: 'The detailed rows are here. On a phone, scroll sideways to see every column.' });
  }
  if (it.tip) out.push({ target: sel, title: 'Good to know', body: it.tip });
  out.push({ title: 'Need this again?', body: 'Open Help & Tour any time and pick “Tour this screen”, or press ? on the keyboard.' });
  return out;
};

function Tour({ role, steps, onNavigate, onClose }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  const card = useRef(null);
  const step = steps[i];
  const elRef = useRef(null);

  useEffect(() => {
    let cancelled = false; let tries = 0; let t;
    elRef.current = null; setRect(null); // eslint-disable-line react-hooks/set-state-in-effect
    if (step.tab && onNavigate) onNavigate(step.tab);
    const look = () => {
      if (cancelled) return;
      const el = findTarget(step.target);
      if (el) { elRef.current = el; try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch { /* ignore */ } setRect(el.getBoundingClientRect()); return; }
      if (++tries < 12 && step.target) t = setTimeout(look, 100);
    };
    t = setTimeout(look, step.tab ? 250 : 30);
    return () => { cancelled = true; clearTimeout(t); };
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let raf = 0;
    const upd = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { setVp({ w: window.innerWidth, h: window.innerHeight }); if (elRef.current && document.contains(elRef.current)) setRect(elRef.current.getBoundingClientRect()); }); };
    window.addEventListener('resize', upd); window.addEventListener('scroll', upd, true);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', upd); window.removeEventListener('scroll', upd, true); };
  }, []);

  const last = i === steps.length - 1;
  const finish = useCallback((done) => { const s = store.get(role); store.set(role, { ...s, tourDone: done ? true : s.tourDone, offered: true }); onClose(); }, [role, onClose]);
  const next = useCallback(() => { if (last) finish(true); else setI((n) => n + 1); }, [last, finish]);
  const prev = useCallback(() => setI((n) => Math.max(0, n - 1)), []);

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(false); }
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { if (e.target?.tagName === 'BUTTON' && e.key === 'Enter') return; e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [finish, next, prev]);
  useEffect(() => { card.current?.focus({ preventScroll: true }); }, [i]);

  const small = vp.w < 640;
  const pad = 8;
  const style = {};
  if (rect && !small && rect.height > vp.h * 0.6) { style.left = Math.max(12, Math.min(vp.w / 2 - 170, vp.w - 352)); style.bottom = 24; }
  else if (rect && !small) {
    const cw = 340; const below = vp.h - rect.bottom; const right = vp.w - rect.right;
    if (right > cw + 24) { style.left = rect.right + 16; style.top = Math.max(12, Math.min(rect.top, vp.h - 260)); }
    else if (below > 240) { style.left = Math.max(12, Math.min(rect.left, vp.w - cw - 12)); style.top = rect.bottom + 14; }
    else { style.left = Math.max(12, Math.min(rect.left, vp.w - cw - 12)); style.bottom = vp.h - rect.top + 14; }
  }
  const cls = `pgd-tip${rect && !small ? '' : ' pgd-tip-c'}${small ? ' pgd-tip-sheet' : ''}`;
  return createPortal(
    <div className="pgd-tour" role="dialog" aria-modal="true" aria-label="Product tour">
      <div className="pgd-shade" onClick={() => finish(false)} style={rect ? { display: 'none' } : undefined} />
      {rect && <div className="pgd-spot" onClick={() => finish(false)} style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />}
      <div ref={card} tabIndex={-1} className={cls} style={style}>
        <div className="pgd-tip-top">
          <span className="pgd-step">Step {i + 1} of {steps.length}</span>
          <button type="button" className="pgd-x" aria-label="Close tour" onClick={() => finish(false)}><X size={15} /></button>
        </div>
        <h3>{step.title}</h3>
        <p>{step.body}</p>
        <div className="pgd-dots" aria-hidden="true">{steps.map((_, n) => <i key={n} className={n === i ? 'on' : n < i ? 'done' : ''} />)}</div>
        <div className="pgd-tip-act">
          <button type="button" className="pgd-ghost" onClick={() => finish(false)}>Skip</button>
          <span style={{ flex: 1 }} />
          {i > 0 && <button type="button" className="pgd-btn pgd-btn-s" onClick={prev}>Back</button>}
          <button type="button" className="pgd-btn" onClick={next}>{last ? 'Done' : 'Next'}</button>
        </div>
      </div>
    </div>, document.body);
}

function Center({ guide, seen, onSeen, onNavigate, onTour, onTabTour, currentTab, onClose, initialQuery }) {
  const [q, setQ] = useState(initialQuery || '');
  const [open, setOpen] = useState(null);
  const inp = useRef(null);
  useEffect(() => { inp.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') { e.preventDefault(); if (open) setOpen(null); else onClose(); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);

  const all = useMemo(() => guide.sections.flatMap((s) => s.items.map((it) => ({ ...it, section: s.title }))), [guide]);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase(); if (!t) return null;
    const words = t.split(/\s+/);
    return all.map((it) => {
      const hay = `${it.title} ${it.summary} ${it.section} ${(it.keywords || []).join(' ')} ${(it.steps || []).join(' ')}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) return null;
      let score = 0; const ti = it.title.toLowerCase();
      words.forEach((w) => { if (ti.includes(w)) score += 5; if ((it.keywords || []).some((k) => k.includes(w))) score += 3; if (it.summary.toLowerCase().includes(w)) score += 1; });
      return { it, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map((x) => x.it);
  }, [q, all]);

  const here = currentTab ? all.find((x) => x.tab === currentTab) : null;
  const total = all.length; const done = all.filter((x) => seen.includes(x.id)).length;
  const show = (it) => { setOpen(it); onSeen(it.id); };
  const go = (it) => { onClose(); if (it.tab && onNavigate) onNavigate(it.tab); };

  const Row = ({ it }) => (
    <button type="button" className="pgd-row" onClick={() => show(it)}>
      <span className="pgd-row-t"><b>{it.title}</b>{seen.includes(it.id) && <CircleCheck size={13} aria-label="Viewed" />}</span>
      <span className="pgd-row-s">{it.summary}</span>
      <ChevronRight size={16} className="pgd-chev" />
    </button>
  );

  return createPortal(
    <div className="pgd-ov" onClick={onClose}>
      <div className="pgd-sheet" role="dialog" aria-modal="true" aria-label="Help and product guide" onClick={(e) => e.stopPropagation()}>
        <div className="pgd-head">
          {open ? <button type="button" className="pgd-x" aria-label="Back" onClick={() => setOpen(null)}><ArrowLeft size={17} /></button> : <span className="pgd-badge"><CircleHelp size={17} /></span>}
          <div className="pgd-head-t"><b>{open ? open.title : 'Help & product guide'}</b><small>{open ? open.section : guide.label}</small></div>
          <button type="button" className="pgd-x" aria-label="Close help" onClick={onClose}><X size={17} /></button>
        </div>
        {open ? (
          <div className="pgd-body">
            <p className="pgd-lead">{open.summary}</p>
            {open.steps?.length > 0 && <ol className="pgd-steps">{open.steps.map((s, n) => <li key={n}><i>{n + 1}</i><span>{s}</span></li>)}</ol>}
            {open.tip && <div className="pgd-tipbox"><Lightbulb size={15} /><span>{open.tip}</span></div>}
            {open.tab && <button type="button" className="pgd-btn pgd-wide" onClick={() => onTabTour(open)}>Tour this screen</button>}
            {open.tab && <button type="button" className="pgd-btn pgd-btn-s pgd-wide" style={{ marginTop: 8 }} onClick={() => go(open)}>Just take me there</button>}
          </div>
        ) : (
          <div className="pgd-body">
            <div className="pgd-search"><Search size={16} /><input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search any feature, e.g. GST, stock, reservation" aria-label="Search help" />{q && <button type="button" className="pgd-x" aria-label="Clear search" onClick={() => setQ('')}><X size={14} /></button>}</div>
            {results ? (
              results.length ? <div className="pgd-list" aria-live="polite">{results.map((it) => <Row key={it.id} it={it} />)}</div>
                : <div className="pgd-empty">Nothing matches “{q}”. Try a shorter word, or contact support from the Help page.</div>
            ) : (
              <>
                {here && (
                  <button type="button" className="pgd-tour-card" onClick={() => onTabTour(here)}>
                    <span className="pgd-tour-ic"><Compass size={18} /></span>
                    <span><b>Tour this screen</b><small>{here.title}: what it does and how to use it</small></span>
                    <ChevronRight size={18} />
                  </button>
                )}
                <button type="button" className="pgd-tour-card" onClick={onTour}>
                  <span className="pgd-tour-ic"><Play size={18} /></span>
                  <span><b>Take a Product Tour</b><small>A 1-minute guided walkthrough of this app</small></span>
                  <ChevronRight size={18} />
                </button>
                <div className="pgd-prog" aria-label={`${done} of ${total} topics read`}><div><i style={{ width: `${total ? Math.round((done / total) * 100) : 0}%` }} /></div><span>{done} of {total} topics read</span></div>
                <p className="pgd-intro"><Compass size={14} /> {guide.intro}</p>
                {guide.sections.map((s) => (
                  <section key={s.id} className="pgd-sec">
                    <h4>{s.title}</h4>
                    <div className="pgd-list">{s.items.map((it) => <Row key={it.id} it={{ ...it, section: s.title }} />)}</div>
                  </section>
                ))}
              </>
            )}
          </div>
        )}
        <div className="pgd-foot">Press <kbd>?</kbd> any time to open this guide</div>
      </div>
    </div>, document.body);
}

export default function ProductGuide({ role, onNavigate, enabled = true, launcher = true, autoOffer = true, currentTab = null, side = 'right' }) {
  const guide = GUIDES[role];
  const [mode, setMode] = useState(null); // null | 'center' | 'tour'
  const [steps, setSteps] = useState(null);
  const [query, setQuery] = useState('');
  const [offer, setOffer] = useState(false);
  const [seen, setSeen] = useState(() => store.get(role).seen || []);

  const close = useCallback(() => { setMode(null); setSteps(null); }, []);
  const tabTour = useCallback((it) => {
    if (!it) return;
    setMode(null);
    if (it.tab && onNavigate && it.tab !== currentTab) onNavigate(it.tab);
    setTimeout(() => { setSteps(buildTabTour(role, it)); setMode('tour'); }, it.tab !== currentTab ? 600 : 80);
  }, [role, onNavigate, currentTab]);
  const tabTourRef = useRef(tabTour); tabTourRef.current = tabTour;
  const onSeen = useCallback((id) => setSeen((s) => { if (s.includes(id)) return s; const n = [...s, id]; store.set(role, { ...store.get(role), seen: n }); return n; }), [role]);

  useEffect(() => {
    if (!enabled) return undefined;
    const h = (e) => {
      const d = e.detail || {}; setOffer(false); setQuery(d.query || '');
      if (d.tab || d.title) { const it = GUIDES[role]?.sections.flatMap((x) => x.items).find((x) => (d.tab ? x.tab === d.tab : x.title === d.title)); if (it) { tabTourRef.current(it); return; } }
      setSteps(null); setMode(d.tour ? 'tour' : 'center');
    };
    window.addEventListener(EVT, h);
    const k = (e) => {
      if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault(); setQuery(''); setMode((m) => (m ? null : 'center'));
    };
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener(EVT, h); window.removeEventListener('keydown', k); };
  }, [enabled, role]);

  useEffect(() => {
    if (!enabled || !autoOffer) return undefined;
    const s = store.get(role); if (s.offered) return undefined;
    const t = setTimeout(() => setOffer(true), 2500);
    return () => clearTimeout(t);
  }, [enabled, autoOffer, role]);

  if (!enabled || !guide) return null;
  const dismissOffer = () => { setOffer(false); store.set(role, { ...store.get(role), offered: true }); };
  return (
    <>
      {launcher && !mode && createPortal(
        <>
          {offer && (
            <div className={`pgd-offer${side === 'left' ? ' pgd-l' : ''}${role === 'kitchen' ? ' pgd-k' : ''}`} role="status">
              <b>New here?</b><span>Take a 1-minute tour of this app.</span>
              <div><button type="button" className="pgd-btn" onClick={() => { dismissOffer(); setMode('tour'); }}>Start tour</button><button type="button" className="pgd-ghost" onClick={dismissOffer}>Not now</button></div>
            </div>
          )}
          <button type="button" data-guide="launcher" className={`pgd-fab${side === 'left' ? ' pgd-l' : ''}${role === 'kitchen' ? ' pgd-k' : ''}`} aria-label="Help and product guide" onClick={() => { setOffer(false); setQuery(''); setMode('center'); }}>
            <CircleHelp size={17} /><span>Help</span>
          </button>
        </>, document.body)}
      {mode === 'center' && <Center guide={guide} seen={seen} onSeen={onSeen} onNavigate={onNavigate} initialQuery={query} onClose={close} currentTab={currentTab} onTabTour={tabTour} onTour={() => { setSteps(null); setMode('tour'); }} />}
      {mode === 'tour' && <Tour key={steps ? 'tab' : 'mod'} role={role} steps={steps || guide.tour} onNavigate={onNavigate} onClose={close} />}
    </>
  );
}
