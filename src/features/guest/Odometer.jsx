import React, { useRef, useEffect, useState } from 'react';

/* 1.2 Number odometer: each digit is a small reel that rolls to its new value. Screen readers get the final figure
   (aria-label on the wrapper, reels are aria-hidden). Reduced motion: the reels jump with no transition. */
const DIGITS = '0123456789'.split('');

function Reel({ d }) {
  return (
    <span className="px-odo-reel" aria-hidden="true">
      <span className="px-odo-strip" style={{ transform: `translateY(${-d * 10}%)` }}>
        {DIGITS.map((n) => <span key={n}>{n}</span>)}
      </span>
    </span>
  );
}

export default function Odometer({ value, prefix = '₹', className, style }) {
  const n = Number(value) || 0;
  const text = Number.isInteger(n) ? String(n) : n.toFixed(2);
  // first paint shows the value straight away; later changes roll because the strip transform transitions
  const [mounted, setMounted] = useState(false);
  const raf = useRef(0);
  useEffect(() => { raf.current = requestAnimationFrame(() => setMounted(true)); return () => cancelAnimationFrame(raf.current); }, []);
  const chars = text.split('');
  return (
    <span className={`px-odo${mounted ? ' on' : ''}${className ? ' ' + className : ''}`} style={style} role="img" aria-label={`${prefix}${text}`}>
      <span aria-hidden="true">{prefix}</span>
      {chars.map((c, i) => (/\d/.test(c) ? <Reel key={chars.length - i} d={Number(c)} /> : <span key={chars.length - i} aria-hidden="true">{c}</span>))}
    </span>
  );
}
