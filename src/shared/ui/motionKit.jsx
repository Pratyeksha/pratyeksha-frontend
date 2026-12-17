/* Motion kit — shared animation primitives (framer-motion v11, same API as `motion/react`).
 * Rules applied from the Motion skill notes:
 *  - animate transform/opacity only; springs for gestures, tweens for fades
 *  - every primitive respects prefers-reduced-motion (MotionRoot + per-hook checks)
 *  - viewport reveals run once; nothing animates layout properties
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  motion, useReducedMotion, useInView, useMotionValue,
  useSpring, useScroll, useTransform, animate,
} from 'framer-motion';

import { EASE_OUT, DURATION } from './motionTokens.js';
import { announce, prefersReducedMotion } from '../lib/a11y.js';

export { MotionRoot } from './MotionRoot.jsx';

/** Fade + rise when scrolled into view (once). */
export function Reveal({ children, delay = 0, y = 16, duration = 0.6, className, style, as = 'div', amount = 0.2 }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount, margin: '0px 0px -8% 0px' }}
      transition={{ duration, delay, ease: EASE_OUT }}
    >
      {children}
    </Tag>
  );
}

/** Parent + item pair for staggered lists. */
const listVariants = (stagger, delayChildren) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});
const itemVariants = (y) => ({
  hidden: { opacity: 0, y },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
});
export function Stagger({ children, stagger = 0.06, delayChildren = 0, className, style, as = 'div', amount = 0.15 }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;
  return (
    <Tag className={className} style={style} variants={listVariants(stagger, delayChildren)}
      initial={reduce ? 'show' : 'hidden'} whileInView="show" viewport={{ once: true, amount }}>
      {children}
    </Tag>
  );
}
export function StaggerItem({ children, y = 14, className, style, as = 'div' }) {
  const Tag = motion[as] || motion.div;
  return <Tag className={className} style={style} variants={itemVariants(y)}>{children}</Tag>;
}

/** Number that eases to its value. Starts when visible; honours reduced motion. */
export function AnimatedNumber({ value, format, duration = 1.1, className, style, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const mv = useMotionValue(0);
  const fmt = format || ((n) => Math.round(n).toLocaleString('en-IN'));
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const write = (n) => { node.textContent = `${prefix}${fmt(n)}${suffix}`; };
    if (reduce) { write(Number(value) || 0); return undefined; }
    if (!inView) { write(0); return undefined; }
    const controls = animate(mv, Number(value) || 0, { duration, ease: EASE_OUT, onUpdate: write });
    return () => controls.stop();
    // fmt is stable enough for display purposes; re-run only when the target changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, reduce, duration, prefix, suffix]);
  return <span ref={ref} className={className} style={style} aria-label={`${prefix}${fmt(Number(value) || 0)}${suffix}`}>{`${prefix}${fmt(reduce ? Number(value) || 0 : 0)}${suffix}`}</span>;
}

/** Thin scroll-progress line pinned to the top of the viewport. */
export function ScrollProgress({ color = 'linear-gradient(90deg,#d3bfa2,#f1e3c6)', height = 2, zIndex = 9000 }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  if (reduce) return null;
  return (
    <motion.div aria-hidden="true" style={{
      position: 'fixed', top: 0, left: 0, right: 0, height, zIndex, transformOrigin: '0 50%',
      scaleX, background: color, pointerEvents: 'none',
    }} />
  );
}

/** Gentle scroll-linked drift for decorative layers (transform only). */
export function Parallax({ children, distance = 40, className, style }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return <motion.div ref={ref} className={className} style={reduce ? style : { ...style, y }}>{children}</motion.div>;
}



/** A number that glides from its previous value to the new one whenever `value` changes (cart totals, live KPIs).
 *  Unlike AnimatedNumber it does not wait to scroll into view and never restarts from zero, so use it for values that change while visible.
 *  Screen readers get the final figure via aria-label; reduced motion writes the new value at once. */
export function LiveNumber({ value, format, duration = 0.6, className, style, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const [first] = useState(() => Number(value) || 0); // what the first paint shows; later values are written straight into the node
  const prev = useRef(first);
  const fmt = format || ((n) => Math.round(n).toLocaleString('en-IN'));
  const target = Number(value) || 0;
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const write = (n) => { node.textContent = `${prefix}${fmt(n)}${suffix}`; };
    if (prefersReducedMotion() || prev.current === target) { write(target); prev.current = target; return undefined; }
    const controls = animate(prev.current, target, { duration, ease: EASE_OUT, onUpdate: (n) => { prev.current = n; write(n); }, onComplete: () => { prev.current = target; write(target); } });
    return () => controls.stop();
    // fmt is stable enough for display purposes; re-run only when the target changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration, prefix, suffix]);
  return <span ref={ref} className={className} style={style} aria-label={`${prefix}${fmt(target)}${suffix}`}>{`${prefix}${fmt(first)}${suffix}`}</span>;
}

/** A button that shows what is really happening: idle -> loading -> success | error. While loading it ignores taps (no double submit)
 *  and says so with aria-busy. The parent owns `status`; this component never decides whether something succeeded.
 *  labels: { idle, loading, success, error }. Calls onClick only from the idle or error state. */
export function StateButton({ status = 'idle', labels, onClick, disabled = false, className, style, type = 'button', announceChanges = true, children }) {
  const last = useRef(status);
  useEffect(() => {
    if (!announceChanges || last.current === status) { last.current = status; return; }
    last.current = status;
    if (status === 'loading' && labels?.loading) announce(labels.loading);
    if (status === 'success' && labels?.success) announce(labels.success);
    if (status === 'error' && labels?.error) announce(labels.error, 'assertive');
  }, [status, labels, announceChanges]);
  const busy = status === 'loading';
  const text = (labels && labels[status]) || children;
  const icon = busy
    ? <svg className="sb-ic sb-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.2-8.55" /></svg>
    : status === 'success'
      ? <svg className="sb-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="sb-tick" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      : status === 'error'
        ? <svg className="sb-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 7v6M12 17h.01" /></svg>
        : null;
  return (
    <button type={type} className={`sb sb--${status}${className ? ' ' + className : ''}`} style={style} aria-busy={busy || undefined}
      aria-disabled={busy || undefined} disabled={disabled}
      onClick={(e) => { if (busy || status === 'success') { e.preventDefault(); return; } onClick?.(e); }}>
      <style>{`.sb{display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:background ${DURATION.base}s,opacity ${DURATION.fast}s,transform ${DURATION.fast}s}
.sb--loading{cursor:progress;opacity:.85}.sb--success{cursor:default}.sb-spin{animation:sbspin .8s linear infinite}
.sb-tick{stroke-dasharray:24;stroke-dashoffset:24;animation:sbtick .4s ${DURATION.fast}s ease-out forwards}
@keyframes sbspin{to{transform:rotate(360deg)}}@keyframes sbtick{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.sb-spin{animation:none}.sb-tick{animation:none;stroke-dashoffset:0}}
:root[data-reduce-motion] .sb-spin{animation:none}:root[data-reduce-motion] .sb-tick{animation:none;stroke-dashoffset:0}`}</style>
      {icon}<span>{text}</span>
    </button>
  );
}
