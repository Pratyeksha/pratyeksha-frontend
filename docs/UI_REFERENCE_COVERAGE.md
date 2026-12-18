# UI/UX Motion, Interaction & Design Reference: coverage in Pratyeksha

Status key: **Done** (built and, where marked, browser-tested) · **Partly** (some modules) · **Not applied** (with reason).
Modules: GUEST = menu app + Customer Home · LAND = landing site · KDS = kitchen · OP = operator portal · OWN = owner · MA = master admin · MGR = manager app.
"Tested" = driven in a real browser this session. Staff screens behind a login were only tested on their login/launcher screens.

## 4. Accessibility and UX guidelines
| # | Point | Status |
|---|---|---|
| 1 | Text before assets | Partly: dish cards show text first, images lazy; not audited elsewhere |
| 2 | Undo, don't confirm | GUEST Done (cart removal, tested). OP has 6 native confirm() prompts left; OWN/MA use confirm dialogs |
| 3 | Highlight differences only | Not applied (no diff views in the product) |
| 4 | Show password rules | Done for owner reset (rule + strength meter), reset for others, MA/team (hint "at least 10"). Login screens have no rules by design |
| 5 | Mark optional fields | LAND Done. Other forms vary, not audited one by one |
| 6 | Descriptive button text | Partly, not audited exhaustively |
| 7 | Format hints upfront | LAND, auth Done. Others partly |
| 8 | Visible keyboard focus | Done everywhere (guest, KDS, staff portals, landing) |
| 9 | Contrast every state | LAND Done (automated AA checks, 917/917). Other modules not measured |
| 10 | Readable mobile tables | Not audited on phones |

## 5. UI/UX design principles
| # | Point | Status |
|---|---|---|
| 1 | Consistent primary action place | Not audited |
| 2 | Labels above fields | LAND Done; GUEST/OP/OWN fields now all have accessible names (visible labels vary per form) |
| 3 | Errors near the field | LAND Done (inline + aria-invalid); other forms partly |
| 4 | Preserve scroll position | Not verified |
| 5 | Progress in multi-step flows | LAND demo form Done (two steps + bar); GUEST booking flows existing |
| 6 | Selected state not colour alone | GUEST Done (tick on chips); KDS late tags in words; staff nav marks current page |
| 7 | Separate destructive actions | MA typed delete confirmation existing; others not audited |
| 8 | Empty states guide users | GUEST cart Done ("Browse the menu"); OP tabs mostly had them; not every list checked |
| 9 | Explain disabled buttons | Not applied systematically |
| 10 | Readable line lengths | Not audited |

## 11. Premium UI principles
Done: 5 loading states (skeletons exist), 9 touch first (44px hit areas in GUEST, LAND, KDS, OP, OWN, MA, MGR), 10 reduced motion (system and in-app switch, all modules).
Partly: 1/6 motion with purpose (deliberately skipped decorative effects on menu/KDS/staff screens). 2/3/4 spacing, hierarchy and radii not audited. 7 predictable navigation. 8 progressive disclosure.

## 13. Accessibility enhancements
| # | Point | Status |
|---|---|---|
| 1 | Keyboard-only navigation | Partly: dialogs trap focus and close on Escape (GUEST, OP, OWN); switches work with Space/Enter; command palette (below). Not every custom widget tested |
| 2 | Screen-reader labels | Done: GUEST, OP, OWN, MA, MGR, KDS fields get names automatically; icon buttons labelled |
| 3 | Never colour alone | Partly (see 5.6) |
| 4 | Minimum touch targets | Done (invisible hit area to 44px; KDS 44px on touch screens) |
| 5 | Browser zoom | Viewport allows zoom (no maximum-scale); layouts not zoom-tested |
| 6 | Captions for video | Not applicable: the only video is the live camera QR scanner |
| 7 | Announce dynamic updates | Done: order sent/ETA change, toasts, waitlist, page and tab changes, QR progress, 3D/AR failures |
| 8 | Logical tab order | No positive tabindex anywhere; DOM order followed |
| 9 | Prevent double submission | GUEST order button locked; OP/OWN/MA/MGR/KDS: second tap within 0.8 s on Save/Send/Confirm/Pay-type buttons ignored (tested) |
| 10 | No motion discomfort | Done (reduced-motion everywhere) |

## 12. Advanced interaction patterns
6 Command palette: **Done**: Ctrl/Cmd+K in OWN (all pages) and OP (all tabs), tested on a harness; MA already had one; GUEST has "/" and Ctrl+K search. 7 Undo animation: GUEST Done (collapse + restore). 3 Gestures: Customer Home pull-to-refresh existing. 4 Inline editing, 2 multi-select, 5 autocomplete (search suggestions exist in GUEST): partly. 1, 8, 9, 10: not applied as a pattern.

## 1. Animation effects
8 Checkmark draw: Done (GUEST confirmation, LAND thank-you). 10 Delete collapse: Done (GUEST cart). 2 Number odometer: Partly (LiveNumber animates from the previous value; not a digit roll). Not applied: 1 dark-mode wipe (dark-only brand), 3 text decode, 4 drag lift, 5 avatar fan-out, 6 toast stack, 7 swipe actions (undo used instead), 9 carousel depth.

## 2. Micro-interactions
1 Toggle squash: GUEST Done. 3 Magnetic button: LAND Done. 4 Tab pill glide: GUEST category tabs existing. 5 Skeleton handoff and 6 button to progress: Partly (skeletons, StateButton). 8 Search expand and 10 liquid heart: existing in GUEST in simpler form. Not applied: 2 hold to confirm, 7 origin-aware menu, 9 velocity tilt.

## 3. Creative visual effects (showcase)
LAND only: 7 spotlight (cursor), scroll zoom/parallax, tilt, shimmer, word reveal. Not applied anywhere: exploded view (needs real layered models), before/after hero, liquid distortion, particle portrait, dither, magnetic type, gravity headline, infinite zoom, split-flap. These are marketing showpieces; they would slow a menu, kitchen board or staff screen.

## 6. Advanced motion
Done: 6 scroll progress line (GUEST, LAND), 2 scroll typography (LAND), 1 parallax (LAND), 9 staggered reveal (GUEST, LAND). Not applied: 3 morphing shapes, 4 3D card flip, 5 liquid transition, 7 perspective scroll, 8 elastic scrolling, 10 shared-element transition (needs shared-layout rework of the 9,000-line guest app).

## 7. Advanced micro-interactions
Done: 1 cursor spotlight (LAND), 3 input focus animation (GUEST), 4 count-up (OWN, GUEST), 5 copy feedback (GUEST), 7 pull-to-refresh (Customer Home), 8 hover zoom (GUEST), 9 badge bounce (GUEST tray). Partly: 2 ripple (tap ring), 10 form completion (GUEST notes, LAND). Not applied: 6 drag-and-drop feedback.

## 8. Advanced 3D and visual
Done: 1 3D product rotation and 10 AR placement (GUEST, only for dishes that have a real 3D model; no models are fabricated). Not applied: particle background, image displacement, 3D text, liquid glass, globe, floating 3D elements, depth navigation. Existing glass-style surfaces count as partial for 2.

## 9. Navigation and page transitions
Done: 5 shared nav indicator (GUEST categories, OWN alerts filter), 10 animated section navigation (LAND eased anchor scroll), staff pages announce changes. Partly: 4 horizontal slide, 8 smart back (OWN page transition exists). Not applied: curtain, circular reveal, page zoom, breadcrumb transition, floating dock, full-screen menu.

## 10. Data visualization
OWN: Done 1 charts draw themselves (and respect reduced motion), 4 radial progress, 3 smooth value changes. Not applied: 2 interactive heatmap (the owner dashboard has no heatmap), 5 animated ranking, 6 draggable timeline, 7 chart morphing, 8 expandable stats (drill-downs exist only in some cards), 9 map data viz, 10 comparison slider.


## Landing site update (Deploy 52)
The landing site now implements the sections that fit a marketing site on `/landing/experience` and in a site-wide layer: 1 (animation), 2 (micro-interactions), 3 (visual effects), 6 (advanced motion), 7 (advanced micro-interactions), 8 (3D/visual, except 8.10), 9 (transitions, search, theme), 10 (data visualisation, sample data), 11 (premium UI), 12 (interaction patterns) and 13 (accessibility, except 13.6). Not applied: 8.10 AR placement (no real model), 4.4 password rules (no password field), 13.6 captions (no video). Points that describe staff-app workflows (bulk edit, real-time collaboration) are demonstrated with sample data only.
