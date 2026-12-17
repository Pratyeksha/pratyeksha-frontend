/* Motion tokens shared by motionKit.jsx and callers (kept out of the component file for fast-refresh). */
export const EASE_OUT = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT = [0.85, 0, 0.15, 1];
export const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 30, mass: 0.7 };
export const SPRING_SOFT = { type: 'spring', stiffness: 220, damping: 26, mass: 0.9 };
/** Shared press feedback for tappable cards/buttons. */
export const press = { whileTap: { scale: 0.96 }, transition: SPRING_SNAPPY };

/* ── Part 1 additions: one source for durations, staggers, distances and interaction states ── */
/** Seconds. Customer screens use base/slow; kitchen and operator screens should stay on instant/fast. */
export const DURATION = { instant: 0.12, fast: 0.2, base: 0.32, slow: 0.55, hero: 0.9 };
/** Seconds between siblings in a staggered reveal. */
export const STAGGER = { tight: 0.04, base: 0.07, loose: 0.12 };
/** Pixels an element travels when it enters. */
export const DISTANCE = { nudge: 6, small: 12, base: 20, large: 40 };
export const SPRING_BOUNCY = { type: 'spring', stiffness: 360, damping: 18, mass: 0.8 };
/** Every interactive component should define these, in this order of precedence when several apply. */
export const STATES = ['disabled', 'error', 'success', 'warning', 'loading', 'pressed', 'focus', 'hover', 'idle'];
/** Practical budgets used when reviewing motion (see docs/MOTION.md). */
export const BUDGET = { maxAnimatedListItems: 40, maxLayoutGroupItems: 12, maxModelMB: 8 };
