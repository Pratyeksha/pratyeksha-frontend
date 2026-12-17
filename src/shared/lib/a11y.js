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
