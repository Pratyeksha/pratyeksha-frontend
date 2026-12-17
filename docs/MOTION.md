# Pratyeksha motion system

One place for how motion works across the customer, operator, kitchen, owner and master-admin apps.

## Rules
1. Motion follows real state. Never run a success animation before the server confirms.
2. Animate `transform` and `opacity`. Avoid animating layout, blur or large shadows on every frame.
3. Customer screens: expressive but restrained (`DURATION.base` / `slow`). Kitchen and operator: fast and quiet (`instant` / `fast`).
4. Every non-essential animation has a calm alternative: the OS setting **or** the in-app switch (`data-reduce-motion` on `<html>`).
5. Every drag, swipe or hover effect has a tap or keyboard alternative.

## Where things live
| What | File |
| --- | --- |
| Durations, staggers, distances, springs, interaction states, budgets | `src/shared/ui/motionTokens.js` |
| Reveal, Stagger, Parallax, AnimatedNumber, ScrollProgress, **LiveNumber**, **StateButton** | `src/shared/ui/motionKit.jsx` |
| Reduced-motion wiring for every `motion.*` element (OS + in-app) | `src/shared/ui/MotionRoot.jsx` |
| `announce()` for screen readers, `useFocusTrap()`, `prefersReducedMotion()` | `src/shared/lib/a11y.js` |
| Customer feedback (cart fly, haptics, sound, toasts, confetti) | `src/features/guest/customerFx.jsx` |

## Components
- **LiveNumber**: glides from the previous value to the new one (cart totals, live KPIs). Use for values that change while visible; use `AnimatedNumber` for first-load count-up. Reduced motion writes the value at once. Screen readers get the final figure.
- **StateButton**: `idle -> loading -> success | error`. The parent owns `status`; the button ignores taps while loading (no double submit), sets `aria-busy`, and announces changes. Keep it on real request state.
- **announce(text, 'polite' | 'assertive')**: for changes with no focus move (order sent, saved, failed). Use `assertive` only for failures.
- **useFocusTrap(ref, active, onEscape)**: Tab stays inside a dialog, Escape closes it, focus returns to the opener. Use for every drawer, modal and full-screen viewer.

## Performance limits
- Animate at most `BUDGET.maxAnimatedListItems` (40) list items at once; use `layout` animation only on groups of `BUDGET.maxLayoutGroupItems` (12) or fewer.
- Models: keep each under `BUDGET.maxModelMB` (8). Load only on request (the viewer is lazy), show the dish photo as a poster first.

## 3D viewer (guest)
Model first, photo as poster and fallback, never an empty black stage. Badge says "3D model", "Image preview" or "Preview unavailable". Auto-spin pauses while the guest touches the dish and resumes a few seconds later. The gesture hint shows once per device. The voice language persists across dishes in the session.
