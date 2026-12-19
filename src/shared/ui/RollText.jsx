import React, { useEffect, useRef, useState } from 'react';
import './roll.css';

/* Number odometer for dashboards: every digit in the text is a small reel that rolls to its value (first paint rolls up from 0,
   later changes roll from the old digit). Non-digits (₹ , . % k L) stay still. Screen readers get the whole text from aria-label.
   Anything that is not a string or number (an element) is rendered untouched. Reduced motion: no rolling, the value just shows. */
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const calm = () => {
  try { return document.documentElement.hasAttribute('data-reduce-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

export default function RollText({ text, className, style }) {
  const isPlain = typeof text === 'string' || typeof text === 'number';
  const str = isPlain ? String(text) : '';
  const [live, setLive] = useState(false);
  const raf = useRef(0);
  useEffect(() => { raf.current = requestAnimationFrame(() => requestAnimationFrame(() => setLive(true))); return () => cancelAnimationFrame(raf.current); }, []);
  if (!isPlain) return text;
  const still = calm();
  const chars = Array.from(str);
  return (
    <span className={`pxr${className ? ' ' + className : ''}`} style={style} role="img" aria-label={str}>
      {chars.map((c, i) => {
        const key = chars.length - i;
        if (!/[0-9]/.test(c)) return <span key={key} aria-hidden="true" className="pxr-ch">{c}</span>;
        const d = still || live ? Number(c) : 0;
        return (
          <span key={key} className="pxr-reel" aria-hidden="true">
            <span className={`pxr-strip${still ? ' still' : ''}`} style={{ transform: `translateY(${-d * 10}%)` }}>
              {DIGITS.map((n) => <span key={n}>{n}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}
