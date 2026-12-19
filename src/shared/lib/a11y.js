// Small accessibility helpers shared by every portal (customer, operator, kitchen, owner, master).
// - announce(): tell screen readers about a change that has no visible focus move (order sent, saved, failed ...)
// - useFocusTrap(): keep Tab inside a dialog, close on Escape, and give focus back to whatever opened it
// - prefersReducedMotion(): the OS setting OR the in-app "reduce motion" switch (data-reduce-motion on <html>)
import { useEffect, useRef } from 'react';

export const prefersReducedMotion = () => {
  try {
    if (document.documentElement.hasAttribute('data-reduce-motion')) return true;
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  } catch { return false; }
};

const regions = {};
const region = (politeness) => {
  if (typeof document === 'undefined') return null;
  if (regions[politeness] && document.body.contains(regions[politeness])) return regions[politeness];
  const el = document.createElement('div');
  el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
  el.setAttribute('aria-live', politeness);
  el.setAttribute('aria-atomic', 'true');
  el.style.cssText = 'position:fixed;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0';
  document.body.appendChild(el);
  regions[politeness] = el;
  return el;
};
/** Announce a short message to screen readers. Use 'assertive' only for failures that need attention now. */
export const announce = (message, politeness = 'polite') => {
  const el = region(politeness);
  if (!el || !message) return;
  el.textContent = '';
  // a changed text node is what triggers the announcement; the tick makes repeats of the same text be read again
  setTimeout(() => { el.textContent = String(message); }, 30);
};

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Trap focus inside `ref` while `active`. Escape calls onEscape. Focus returns to the opener when the trap ends. */
export function useFocusTrap(ref, active = true, onEscape) {
  const escRef = useRef(onEscape);
  useEffect(() => { escRef.current = onEscape; });
  useEffect(() => {
    if (!active) return undefined;
    const root = ref.current;
    if (!root) return undefined;
    const opener = document.activeElement;
    const items = () => Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!root.contains(document.activeElement)) (items()[0] || root).focus?.({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') { if (escRef.current) { e.stopPropagation(); escRef.current(); } return; }
      if (e.key !== 'Tab') return;
      const list = items();
      if (!list.length) { e.preventDefault(); return; }
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      try { if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus({ preventScroll: true }); } catch { /* opener gone */ }
    };
  }, [active, ref]);
}

/* ---- Staff-portal helpers (operator, owner): automatic field names and 44px tap areas ---- */
const _txt = (n) => (n && n.textContent ? n.textContent.replace(/\s+/g, ' ').trim() : '');
function _nameFor(el) {
  if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')) return null;
  if (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return null;
  const wrap = el.closest('label');
  if (wrap) { const t = _txt(wrap).replace(_txt(el), '').trim(); if (t.length > 1) return null; }
  const ok = (n) => { const t = _txt(n); return t && t.length < 40 && !/^H[1-6]$/.test(n.tagName) && !n.querySelector('input,select,textarea,h1,h2,h3') ? t.replace(/[:*]\s*$/, '') : ''; };
  let n = el.previousElementSibling, hops = 0;
  while (n && hops < 2) { const t = ok(n); if (t) return t; n = n.previousElementSibling; hops++; }
  const ph = el.getAttribute('placeholder'); if (ph) return ph;
  const p = el.parentElement;
  if (p) { const first = p.firstElementChild; if (first && first !== el) { const t = ok(first); if (t) return t; } }
  if (el.tagName === 'SELECT' && el.options && el.options[0]) return _txt(el.options[0]) || 'Choose an option';
  return el.type === 'number' ? 'Number' : el.type === 'date' ? 'Date' : el.type === 'time' ? 'Time' : 'Field';
}
export function useStaffA11y() {
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const MIN = 44; let raf = 0; const seen = new WeakSet();
    if (!document.getElementById('px-staff-hit')) {
      const st = document.createElement('style'); st.id = 'px-staff-hit';
      st.textContent = '.px-hit{position:relative}.px-hit::after{content:"";position:absolute;top:calc(var(--hit-y,0px)*-1);bottom:calc(var(--hit-y,0px)*-1);left:calc(var(--hit-x,0px)*-1);right:calc(var(--hit-x,0px)*-1)}main button:not(:disabled):active,.p-dash button:not(:disabled):active{filter:brightness(.9)}@media (prefers-reduced-motion:reduce){main button:active,.p-dash button:active{filter:none}}button[aria-busy="true"]{position:relative;overflow:hidden}button[aria-busy="true"]::after{content:"";position:absolute;left:0;bottom:0;height:3px;width:40%;background:currentColor;opacity:.5;animation:pxBusyS 1.1s ease-in-out infinite}@keyframes pxBusyS{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}@media (prefers-reduced-motion:reduce){button[aria-busy="true"]::after{animation:none;width:100%;opacity:.25}}html[data-reduce-motion] button[aria-busy="true"]::after{animation:none;width:100%;opacity:.25}[data-px-tscroll]:focus-visible{outline:2px solid #2457d6;outline-offset:2px}';
      document.head.appendChild(st);
    }
    const scan = () => {
      raf = 0; const r0 = document.body;
      r0.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea').forEach((el) => {
        if (seen.has(el)) return; const nm = _nameFor(el); seen.add(el); if (nm) el.setAttribute('aria-label', nm);
      });
      r0.querySelectorAll('button, a[href], [role="button"], [role="switch"]').forEach((el) => {
        if (seen.has(el)) return; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return; seen.add(el);
        const dx = Math.max(0, (MIN - r.width) / 2), dy = Math.max(0, (MIN - r.height) / 2);
        if (dx < 1 && dy < 1) return;
        el.style.setProperty('--hit-x', `${dx.toFixed(1)}px`); el.style.setProperty('--hit-y', `${dy.toFixed(1)}px`); el.classList.add('px-hit');
      });
    };
    // 5.9 Explain disabled buttons: when a button is disabled and required fields near it are empty, say which ones
    // (title for pointer users and screen readers; a short floating tip when a touch user taps it). Nothing is invented:
    // a disabled button with no empty required field nearby gets no explanation.
    const nameOf = (el) => (el.getAttribute('aria-label') || el.placeholder || el.name || 'a required field').replace(/\s+/g, ' ').trim();
    const reasonFor = (b) => {
      const scope = b.closest('form, [role="dialog"], dialog, section, [class*="modal"], [class*="card"]') || b.parentElement;
      if (!scope) return '';
      const empty = Array.prototype.filter.call(scope.querySelectorAll('input[required]:not([type=hidden]):not([type=checkbox]), select[required], textarea[required]'), (el) => !String(el.value || '').trim() && el.offsetParent !== null).map(nameOf);
      const unchecked = Array.prototype.filter.call(scope.querySelectorAll('input[type=checkbox][required]'), (el) => !el.checked).map(nameOf);
      const bad = Array.prototype.filter.call(scope.querySelectorAll('[aria-invalid="true"]'), (el) => el.offsetParent !== null).map(nameOf);
      const parts = [];
      if (empty.length) parts.push('Fill in: ' + empty.slice(0, 4).join(', '));
      if (unchecked.length) parts.push('Tick: ' + unchecked.slice(0, 2).join(', '));
      if (bad.length) parts.push('Fix: ' + bad.slice(0, 3).join(', '));
      return parts.join('. ');
    };
    const explain = () => {
      document.querySelectorAll('button[data-why]').forEach((b) => { if (!b.disabled) { b.removeAttribute('title'); b.removeAttribute('data-why'); } });
      document.querySelectorAll('button:disabled').forEach((b) => {
        if (b.getAttribute('aria-busy') === 'true') return;
        const own = b.getAttribute('title');
        if (own && !b.hasAttribute('data-why')) return; // an author-written title wins
        const why = reasonFor(b);
        if (why) { b.setAttribute('title', why); b.setAttribute('data-why', why); }
        else if (b.hasAttribute('data-why')) { b.removeAttribute('title'); b.removeAttribute('data-why'); }
      });
    };
    // 10 readable mobile tables: a table wider than its box scrolls sideways inside its own wrapper instead of breaking the page
    const tables = () => {
      document.querySelectorAll('table').forEach((t) => {
        const p = t.parentElement; if (!p || p === document.body) return;
        if (t.scrollWidth <= p.clientWidth + 2 && !p.hasAttribute('data-px-tscroll')) return;
        if (getComputedStyle(p).overflowX === 'visible') p.style.overflowX = 'auto';
        if (!p.hasAttribute('data-px-tscroll')) { p.setAttribute('data-px-tscroll', '1'); p.setAttribute('tabindex', '0'); p.setAttribute('role', 'region'); if (!p.getAttribute('aria-label')) p.setAttribute('aria-label', 'Table, scrolls sideways'); }
      });
    };
    let tip = null; let tipT = 0;
    const showTip = (b, text) => {
      if (!tip) { tip = document.createElement('div'); tip.setAttribute('aria-hidden', 'true'); tip.style.cssText = 'position:fixed;z-index:2147482000;max-width:min(300px,86vw);padding:9px 12px;border-radius:10px;background:#1b1a17;color:#fff;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none'; document.body.appendChild(tip); }
      const r = b.getBoundingClientRect(); tip.textContent = text; tip.style.display = 'block';
      tip.style.left = Math.max(8, Math.min(window.innerWidth - 308, r.left)) + 'px';
      const above = r.top > 70; tip.style.top = above ? Math.max(8, r.top - 56) + 'px' : (r.bottom + 8) + 'px';
      announce(text); clearTimeout(tipT); tipT = setTimeout(() => { if (tip) tip.style.display = 'none'; }, 2600);
    };
    const onTap = (e) => {
      const b = e.target && e.target.closest ? e.target.closest('button') : null;
      const why = b && b.disabled && b.getAttribute('data-why');
      if (why) showTip(b, why);
    };
    document.addEventListener('pointerup', onTap, true);
    const queue = () => { if (!raf) raf = requestAnimationFrame(() => { scan(); explain(); tables(); }); };
    document.addEventListener('input', queue, true); document.addEventListener('change', queue, true); window.addEventListener('resize', queue);
    queue(); const mo = new MutationObserver(queue); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    // Double-tap guard (reference 13.9): a second tap within 0.8 s on a Save / Send / Confirm / Pay style button is ignored,
    // so a nervous double tap cannot send an order, bill or payment twice.
    const GUARD = /^(save|submit|send|confirm|place|pay|settle|generate|create|publish|close day|record|mark paid|add payment|finalise|finalize|issue)\b/i;
    const last = new WeakMap();
    const onClick = (e) => {
      const b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!b || b.disabled) return;
      const label = (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim();
      if (!GUARD.test(label)) return;
      const now = performance.now(); const prev = last.get(b);
      if (prev && now - prev < 800) { e.preventDefault(); e.stopPropagation(); return; }
      last.set(b, now);
    };
    document.addEventListener('click', onClick, true);
    return () => { document.removeEventListener('click', onClick, true); document.removeEventListener('pointerup', onTap, true); document.removeEventListener('input', queue, true); document.removeEventListener('change', queue, true); window.removeEventListener('resize', queue); clearTimeout(tipT); if (tip) tip.remove(); mo.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
}
