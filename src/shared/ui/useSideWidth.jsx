import React, { useCallback, useEffect, useRef, useState } from 'react';

/* Resizable sidebar width, remembered per module. Also publishes it as a CSS variable (--px-sw-<key>)
   so stylesheet rules can follow it. */
export function useSideWidth(key, def = 272, min = 220, max = 400) {
  const storeKey = `px_side_w_${key}`;
  const clamp = useCallback((n) => Math.max(min, Math.min(max, Math.round(n))), [min, max]);
  const [w, setW] = useState(() => {
    try { const n = parseInt(localStorage.getItem(storeKey), 10); if (n) return Math.max(min, Math.min(max, n)); } catch { /* storage blocked */ }
    return def;
  });
  useEffect(() => {
    document.documentElement.style.setProperty(`--px-sw-${key}`, `${w}px`);
    return () => document.documentElement.style.removeProperty(`--px-sw-${key}`);
  }, [key, w]);
  const set = useCallback((n, save = true) => {
    const v = clamp(n); setW(v);
    if (save) { try { localStorage.setItem(storeKey, String(v)); } catch { /* ignore */ } }
  }, [clamp, storeKey]);
  const reset = useCallback(() => { setW(def); try { localStorage.removeItem(storeKey); } catch { /* ignore */ } }, [def, storeKey]);
  return { w, set, reset, min, max };
}

/* Drag grip fixed on the sidebar's right edge. `edge` = x of that edge in px. */
export function SideGrip({ edge, w, set, reset, min, max, show = true, offset = 0, minViewport = 1025 }) {
  const [wide, setWide] = useState(() => typeof window === 'undefined' || window.innerWidth >= minViewport);
  const [drag, setDrag] = useState(false);
  const start = useRef(null);
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= minViewport);
    window.addEventListener('resize', on); return () => window.removeEventListener('resize', on);
  }, [minViewport]);
  if (!wide || !show) return null;
  const down = (e) => { e.preventDefault(); start.current = { x: e.clientX, w }; setDrag(true); e.currentTarget.setPointerCapture?.(e.pointerId); document.body.style.userSelect = 'none'; };
  const move = (e) => { if (start.current) set(start.current.w + (e.clientX - start.current.x), false); };
  const up = (e) => {
    if (!start.current) return;
    const nw = start.current.w + (e.clientX - start.current.x); start.current = null; setDrag(false);
    document.body.style.userSelect = ''; set(nw, true);
  };
  const key = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); set(w - 16); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); set(w + 16); }
    else if (e.key === 'Home') { e.preventDefault(); reset(); }
  };
  return (
    <div role="separator" aria-orientation="vertical" aria-label="Resize sidebar (double-click to reset)" aria-valuemin={min} aria-valuemax={max} aria-valuenow={w}
      tabIndex={0} title="Drag to resize · double-click to reset" className={`px-sgrip${drag ? ' drag' : ''}`}
      style={{ left: edge + offset - 4 }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={reset} onKeyDown={key} />
  );
}
