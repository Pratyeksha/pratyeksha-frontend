import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/* Two cards stacked per column; swipe or use the arrows for the rest. */
export default function SwipeDeck({ children, onNearEnd }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const sync = useCallback(() => {
    const el = ref.current; if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const next = { l: el.scrollLeft > 4, r: el.scrollLeft < max - 4 };
    setEdge((e) => (e.l === next.l && e.r === next.r ? e : next));
    if (max > 0 && max - el.scrollLeft < el.clientWidth) onNearEnd?.();
  }, [onNearEnd]);
  useEffect(() => { sync(); window.addEventListener('resize', sync); return () => window.removeEventListener('resize', sync); }, [sync, React.Children.count(children)]);
  const go = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.94, behavior: 'smooth' });
  return (
    <>
      <div ref={ref} onScroll={sync} className={`pxh-grid tiles pxh-deck${!edge.l && edge.r ? ' hint' : ''}`}>{children}</div>
      {(edge.l || edge.r) && (
        <div className="pxh-arrows">
          <button type="button" className="prev" disabled={!edge.l} onClick={() => go(-1)} aria-label="Previous places"><ChevronLeft size={20} /></button>
          <button type="button" className="next" disabled={!edge.r} onClick={() => go(1)} aria-label="More places"><ChevronRight size={20} /></button>
        </div>
      )}
    </>
  );
}
