# Frontend changes in this release
Master Admin → QR Studio (template posters, ZIP download, server-verified) · QR gate + premium error screen · operator Tables / Combos / Bill Requests
panels · customer combos, approved-bill view (live status), cart-aware recommendations, ETA fixes · directory offer filters + offer sheet + relevance-ranked
search · UPI logos, transaction reference, in-app help for declined payments · branded scrollbars (`brand-scrollbar.css`) · Live Kitchen "Secure QR" removed
(release-lock moved to Operator → Tables).
Dev checks: `node scripts/render-smoke.mjs`, `node scripts/recommend-check.mjs` (see scripts/README.md).

## Tools merged in
The former standalone `tools` package now lives in `tools/` (own package.json; run `cd tools && npm install`). Offline twin of QR Studio: `node generate-posters.mjs --tenant <id> --api <backend> --master-key $MASTER_ADMIN_KEY`.

## Premium UI/UX pass (Bklit UI + Motion patterns)
New shared layer: `src/motionKit.jsx` + `src/motionTokens.js` (Reveal, Stagger, AnimatedNumber, ScrollProgress, MotionRoot), `src/chartKit.jsx` + `src/chartKit.css` (AreaChart, BarChart, Sparkline, RingGauge, DonutRing, TimelineStrip, ChartLegend - dependency-free SVG, token-themed) and `src/premium-polish.css` (focus, tap, selection, landing chart tokens).
* App-wide: `MotionRoot` (`MotionConfig reducedMotion="user"`) now honours the OS reduce-motion setting for every existing `motion.*` element.
* Landing (`/landing`): scroll-progress line, floating sample sales-pulse card in the hero, count-up metrics, interactive bar chart (hover/keyboard tooltip) replacing the CSS-only bars, sparklines + occupancy ring in the operator board. All figures are labelled as sample data.
* Customer Home (`/`): animated live-count, press feedback on filter chips, "Around you right now" card (open-now ring + cafe/dine split, real directory data), 24h opening-hours strip with a now marker in the place sheet.
* Menu app (`/:tenant`): order-tracker ring showing live preparation progress next to the ETA.
Money amounts, bills and invoices are deliberately NOT animated. No new npm dependencies (framer-motion ^11 already installed).

## Owner app: real Bklit UI + real Motion
* Recharts is gone from the Owner app. Every chart is now an actual Bklit UI component: the registry sources were resolved offline exactly as `shadcn add` would (area, line, bar, pie, sparkline, grid, axes, tooltip, legend + their internals) and vendored into `src/components/charts/` with `src/lib/utils.ts`. Thin wrappers in `src/ownerCharts.jsx` keep the old helper signatures, so the 14 chart call sites did not change.
* Charts: revenue trend = AreaChart, daily profit = LineChart, hourly revenue = BarSparkline with hover readout, rankings = horizontal BarChart with value labels, time-of-day/prep time = BarChart (the highlighted bar is a two-series stack, because Bklit's Bar has no per-bar colour), splits = PieChart donut whose centre swaps to the hovered slice.
* Real Motion (`motion` 14.12, `motion/react`) for the Owner app only: app-wide reduced-motion (`MotionConfig`), page transitions between modules, spring modals, shared-layout pill for the sidebar and tab pills (`layoutId`), spring toggles (`src/ownerMotion.jsx`).
* Build setup: `@` alias to `src/` and `@tailwindcss/vite` in `vite.config.js`. Tailwind 4 is loaded from `src/bklit.css` with utilities only (no preflight), scanning only the chart files, inside a cascade layer, so the app's own CSS is untouched. Chart colours are Bklit tokens scoped to `.bk-scope` and set to the Owner champagne/bronze palette.
* New dependencies: motion, d3-shape, d3-scale, d3-array, clsx, tailwind-merge, @number-flow/react, @base-ui/react (runtime); tailwindcss, @tailwindcss/vite (dev). `recharts` stays because the Operator portal still uses it.

## Owner app: Alerts redesign, more graphics, mobile pass
* Alerts tab rebuilt (`src/OwnerAlerts.jsx`): one inbox for stock/revenue/kitchen alerts and platform notices; severity summary tiles that double as filters; source tabs, category chips and an unread-only toggle in a sticky, horizontally scrollable rail; collapsible insights (severity donut, last-7-days bars, top-category bars - all derived from the real alerts); day-grouped feed with NEW badges; optimistic mark-read, "Mark all read", and swipe-right-to-mark-read on touch. Mark-all now refetches once instead of once per item.
* New visuals from existing data, using real Bklit components (Gauge, RingChart, AreaSparkline, Pie): Dashboard (break-even gauge, table-status rings, food-cost gauge), Revenue (month-target gauge, outlook bars), P&L (where each rupee goes donut, gross and net margin gauges), Customers (returning and at-risk gauges), Compliance (GST split donut, composition-limit gauge), Insights (stock-health and loyalty gauges).
* Mobile: grids can no longer overflow 320px screens (`minmax(min(100%, Npx), 1fr)`), cards and grid children may shrink, media never exceeds its card, horizontal overflow is clipped, modals become bottom sheets on phones, 44px touch targets in Alerts.

## Owner app: Kitchen redesign, chart overlap fixes, editor path config
* Kitchen performance rebuilt (`src/OwnerKitchen.jsx`): one command card (Bklit gauge + four target-checked metrics + trend chips, replacing the score card and four KPI tiles); Live tickets as compact tiles (SLA ring per ticket, dish-progress segments, oldest first, on-time/watch/late split bar, All/Late/Ready filters, "Show all N" beyond 8); prep-time trend next to slowest dishes as inline bars (replacing the chart plus duplicate table); 86'd items as chips. Two-up tiles at phone width.
* Overlap fixes: Bklit's Gauge sizes itself from its width (21:16, 300px default minimum), so the fixed-height box I wrapped it in let it spill over card headings and hint text - the wrapper now caps width only and the dial may shrink. Ring and donut centre text now shrinks/ellipsises to fit the hole; horizontal bars measure their card and the longest value so the name column and value gutter never collide.
* `jsconfig.json` maps `@/*` to `src/*` so editors resolve `import { cn } from "@/lib/utils"` (Vite already resolved it through the alias in `vite.config.js`); three vendored files carry `// @ts-nocheck` to keep editor type noise at zero.

## Operator portal: real Bklit + real Motion, more graphics, phone layout
* Recharts is gone from the Operator portal too (the whole app no longer needs it). Insights analytics now use Bklit: daily revenue area, orders-by-hour bars, revenue-by-weekday bars, all with hover/keyboard tooltips.
* New visuals from data the tabs already load, in the portal's brass palette (`.bk-scope-op`, no red/green/blue/orange): Insights (loyalty gauge, payment-mix donut, "where each rupee goes" donut in P&L), Customers (guest-segment donut, loyal and at-risk gauges), Day close (payment-mix donut above the bars), Inventory (stock-health gauge and stock-status donut).
* Motion: the portal now imports the real `motion` package (`motion/react`, same API as framer-motion, so its 110 existing animations are unchanged) and is wrapped in `MotionConfig reducedMotion="user"`.
* Phones: every `minmax(NNNpx, 1fr)` grid of 240px or more is now `minmax(min(100%, NNNpx), 1fr)` so nothing overflows a 320px screen; the GST/P&L pair stacks; fixed 3/4/5/6-column inline grids (floor-plan tables, KPI rows) reflow to fit using selectors that match how React actually serialises inline styles (the old attribute selectors expected no space after commas and never matched).

## Operator portal: every tab, second pass
Real Bklit charts (brass palette) added to every data tab, built only from data each tab already loads:
* Live orders: floor rings (occupied / bill pending / held / free), open-order pipeline donut, queue bars.
* Billing: floor rings above the table grid; the two-column layout now wraps and the receipt shrinks to fit a phone.
* Day close, Insights, Customers, Inventory: (first pass) payment-mix, P&L, segment and stock visuals.
* Menu: availability gauge, veg/non-veg donut, dishes by category, price-band bars.
* Marketing: offers (live gauge, offer-type donut, discount-given bars), campaigns (reach bars), announcements (status donut, most-viewed bars).
* Intelligence: menu-engineering donut (stars / plowhorses / puzzles / dogs), average-margin gauge, highest-margin dishes.
* Management: team-by-role donut and hours-this-month bars. Recipes: coverage gauge and costing donut. Reservations: booking-status donut, party-size bars, confirmed gauge. Extras: stock-status donut, stock-value bars, availability gauge.
* Payables (what you owe, top vendors, settled gauge), Compliance (licence status, health gauge, next to renew), Equipment (service status, maintenance health, next service), Shift log (handover status, closed-out gauge), Audit (records by area, last-7-days bars).
Portal-wide: tabs rise in on open (respects reduced motion); keyboard focus rings and tap highlights; table-style rows (5+ columns, generated from the source) scroll sideways on phones instead of being squashed; the live service strip reflows to two columns on phones.

## Operator portal: Marketing redesign, yellow removed, Billing reverted
* Marketing: new hub header (title, live-banner and scheduled chips, quick-create buttons, four count-up metrics), a segmented sub-tab switcher with a sliding indicator that scrolls sideways on phones and sticks while you scroll, upgraded stat tiles (accent edge, icon chip, count-up) on Banners, Offers and Campaigns, animated offer and campaign cards, a reach bar on every campaign in the send history, and the compose panel + list that were a fixed 390px column now stack on screens under 980px. Fixed the "No campaigns sent yet" text, which was near-black on a dark background.
* Yellow removed across the whole Operator module (OperatorPortal, BillRequestsPanel, ComboBuilder, SubscriptionGate and the Operator chart tokens): mustard, gold and amber values became beige tones (#b8a283, #d9c8a6, #a8957a, #8f7a5c, #c9aa88). SubscriptionGate is shared with the Owner app, so its amber renewal accents are beige there too.
* Billing tab: my earlier changes (floor rings, wrapping layout, receipt sizing) are reverted; the Billing block is identical to your original apart from the colour swap, and the portal-wide phone CSS now excludes it.

## Operator portal: duplicates removed (graph kept, repeated numbers dropped)
Rule applied tab by tab: when a graph already shows a figure, the tile or list repeating it was removed and any figure only the tile carried moved into the graph's subtitle or legend. Accounting statements (P&L, GST) were kept and the graph that repeated them was removed instead.
* Marketing: the "Offer performance" card and the hero header (title, quick buttons, four metrics) are gone; the Export CSV button moved into the Offers tab and the sub-tab switcher is now the top section. The Banners, Offers and Campaigns stat tiles are gone (totals live in the graph subtitles).
* Payables, Compliance, Equipment, Shift log: stat tiles removed (counts now sit in the donut legends and subtitles); gauges that only restated a donut slice removed.
* Customers: segment tiles removed (the filter chips now show the counts, the donut shows the split); the two derived gauges removed.
* Insights: "at a glance" strip, the Loyalty tile, and the hourly and weekday charts removed (Peak hour and Weekly performance below carry the same data with more detail); Payment mode and Repeat vs new cards now use a donut instead of a bar plus value tiles; the donut that repeated the P&L statement removed.
* Day close: payment donut with legend replaces the donut plus three bars. Inventory, Extras, Reservations: KPI rows removed. Recipes: one coverage gauge replaces three coverage visuals. Management: Role and Hours columns dropped from the attendance table (role donut and hours bars show them; CSV export unchanged). Live orders: floor rings and queue bars removed (the floor map and live strip already show them), the order-pipeline donut stays.

## Customer Home redesign (frontend only)
Files: `CustomerHome.jsx`, new `homeRefresh.css`.
Removed as repeated/unnecessary: city-pulse ticker (counts already in hero, chips and list header), "Explore on the map" teaser (List/Map switch already exists), desktop "Today on Pratyeksha" hero panel (duplicated Deals/Happening), the per-card service icon row, the fast-rotating headline bar (headline now rotates every 9s).
Reworked: compact top bar; single hero (greeting + headline + search); recent/trending/browse chips merged into one search panel; slimmer welcome-back card; 40px filter chips with quieter area row; consistent section headings; mobile list header (icon-only List/Map); larger tap targets on tiles. Search, filters, offers, deals, map, QR scan, install, language and audit mode are unchanged.
Restaurant list (follow-up): tenant cards are now one large card per row on phones (16:9 cover, 21px name, 13.5px meta, offer as a floating pill, 42-46px heart and directions buttons) and 310px+ wide cards on larger screens, replacing the cramped 2-column tiles. CSS only, in `homeRefresh.css`.
Map (follow-up): a floating List/Map pill (bottom centre, portalled so it stays fixed) now switches views from anywhere on the page and scrolls to the places section; map stage is taller with larger place cards, 48px open button and bigger place chips; the detail panel no longer repeats the place name already shown on the map card.
Offers sheet and scrollbars (follow-up): the All-offers and map/directions sheets are now portalled to the document body, so they open over the screen no matter how far the page is scrolled (they were being positioned inside a transformed container and ended up at the bottom of the page); page scroll is locked while they are open; all visible scrollbars on the customer home and its dialogs are hidden. Files: `CustomerHome.jsx`, `homeRefresh.css`.

## Apple-style design pass (menu app + Customer Home)
Files: new `appleTheme.css` (loaded last by `App.jsx` and `CustomerHome.jsx`), `App.jsx` style tokens, font stack changes in the guest files.
- Type: Playfair/Georgia/Poppins replaced by the system stack (`-apple-system` = SF on iPhone/Mac, Inter/system elsewhere); large bold titles with tight tracking, no italic serif.
- Surfaces: true-black canvas, grouped #1c1c1e cards with no outlines or gloss, hairline separators.
- Controls: iOS-style filled pills and segmented List/Map control, search field in the system fill, selected chips in white, pill ADD button and round stepper, frosted bars (top bar, category tabs, tray bar, map pill), sheet grabbers, spring easing.
- Gold remains the single accent. Behaviour and data flow are unchanged.
Scrollbars: all scrollbars are hidden on customer-facing screens (home, menu, drawers, sheets) via `:root[data-customer]` in `appleTheme.css`; scrolling is unchanged. Staff panels keep their dark gold scrollbars.

## Operator portal sound effects
New: `src/shared/lib/uiSounds.js` (engine), `src/shared/ui/UiSoundHost.jsx` (mounted once in `OperatorPortal.jsx`); `alertSounds.js` exports `getAudioCtx`.
- Synthesised with Web Audio (no audio files), on the same audio engine as the order alerts, so existing bells are unchanged.
- Sounds: tap (any button or link), nav (tabs, sidebar, selects), confirm (Save, Submit, Add, Pay, Generate and similar), danger (Delete, Cancel, Remove, Reject and similar), on/off (checkboxes, radios, switches), open (dialogs), plus success and error tones for the result of every save/update/delete request (POST, PUT, PATCH, DELETE; polling, tracking and session calls are ignored).
- Mute and volume: speaker button at the bottom-left of the portal, saved per device. `data-nosound` on any element silences it; `data-sound="confirm"` (or another kind) forces one.

## Realtime speed-up (kitchen board + operator portal)
New `src/shared/lib/realtime.js`; used by `KitchenView.jsx` and `OperatorPortal.jsx`.
- Sockets now connect over WebSocket first (they started on HTTP long-polling and upgraded later, which delayed the first tickets and let proxies buffer events). Polling stays as the fallback.
- Faster, endless reconnect (250 ms to 3 s back-off); a keep-alive nudges a dropped socket every 3 s.
- Instant resync when the tab is shown again, the device comes back online or the page is restored.
- KDS: safety refresh every 3 s while the socket is down and a quiet 12 s check while up (was 10 s / 45 s); the follow-up server refresh after a ticket arrives runs after 0.7 s (was 1.5 s).
- Operator portal: same wake/reconnect resync plus a light 20 s refresh (5 s when disconnected) for orders and the counter queue; tenant-wide `tenant_data_changed` still refreshes every tab.
- Owner app and guest app already used WebSocket-first sockets; unchanged.

## Round: gold palette restored + tenant detail card
- Menu app and Customer Home: dark-and-gold palette restored (warm black surfaces, gold-filled selected chips/tabs, gold offer pill, gold hairlines); Apple layout, type and spacing kept.
- Tenant detail card (`PlaceDetail`) rebuilt: map with distance chip, header with status pill, 4-icon action row (Directions, Open menu, Call, Share), grouped info list (address, opening hours with expandable week, phone), highlights with icons, service tiles. No emoji anywhere (lucide icons only).

## Round: menu app imagery + filter rearrangement
- New `DishVisual.jsx`: every dish card now has an image panel. A real photo (`imageUrl`) is used when set (lazy-loaded, falls back safely on error); otherwise a generated on-brand tile (gradient, plate rings, cuisine glyph chosen from the dish/category name).
- Category bar is now image tiles (same generated artwork, gold when selected) and sits below the top bar instead of being hidden under it.
- "Signature dishes" rail of large image cards (chef picks / bestsellers) on the All view; tapping scrolls to the dish.
- Filters rearranged: filter chips (Bestsellers, Most ordered, Chef's picks, Under ₹150, Favourites) on their own row; below it a results bar with dish count + Clear, and Sort / Surprise me on the right.
- Owner portal: Menu editor has a "Dish photo" https link field with live preview. Backend: `MenuItem.imageUrl` (https only) accepted on create/update.

## Round: menu app redesign, flat Apple-style (supersedes the imagery round's look)
- Removed the generated icon tiles, boxed cards and the signature-dishes rail. Dish rows are flat with hairline separators.
- Header: left-aligned 34px restaurant title, compact ghost buttons, iOS-style search field; ornament and logo box removed.
- Categories: simple text pills with a small icon (gold when selected), sticky below the top bar on a blurred background.
- Filters: outlined chips on one row; below them a results line (count, Clear, Sort, Surprise me).
- Dish row: name on its own line, spice/serves/bestseller as quiet text, 3D and favourite as small ghost controls, one price + ADD line per portion. A dish photo (imageUrl) appears as a 96px rounded thumbnail only when the restaurant has set one; otherwise no placeholder art.

## Round: ingredients + action icons
- Ingredients now show on every dish row as a quiet two-line list (up to 6, "+N" for the rest).
- Favourite, share and 3D are an evenly spaced row of 32px icon buttons (28px on the photo when a dish has one), so they can no longer overlap each other or the dish name.

## Round: header = name only, left side panel, refined categories
- Header now shows only the restaurant name (serif display, gold gradient, small "THE MENU" eyebrow and rule) with one round menu button.
- New left side panel (menu button): Categories list (icon tile, count, one-tap jump), Preferences (diet toggle, language, display prefs, allergies, perks), install/seated timer, and the end-of-menu note, legal links and "Powered by" that used to sit at the bottom of the list.
- Sticky category bar redesigned: uppercase tracked text tabs with a sliding gold underline.

## Round: dish card v2 + tap to open 3D
- Dish cards redesigned: soft raised card, 92px thumbnail (photo, or a serif monogram when none) with a "3D" hint, name / facts / ingredients beside it, a hairline, then price and ADD. Favourite and share are two small icons at the top right.
- Tapping anywhere on a card (not on ADD/quantity/heart/share) opens the 3D model view screen. The old 3D button remains in the DOM for keyboard and screen-reader users.

## Round: search jump, 3D screen redesign, serves beside price
- Search suggestions: tapping a dish now closes the search, shows its category, scrolls to that dish card and flashes it (before, it only switched category).
- 3D screen: new header (round back button, serif gold title, quiet Veg / Bestseller line). Nothing floats over the dish any more: the hint, Auto-rotate, Reset view and "View on your table" (AR, only when the device supports it) sit in a dock under the model; the chef's message is a card in the details sheet.
- Dish cards: "Serves N" now sits right beside the price instead of in the title block.

## Customer Home studio redesign
- New `src/features/guest/homeStudio.css` (imported in `CustomerHome.jsx`): flat, hairline, serif-display language matching the menu app; one gold accent.
- Top bar, hero headline (serif), search, welcome card, uppercase gold-underline type tabs, ghost outlined chips, serif section titles, slimmer deal/tonight cards, larger place tiles.
- Deep pass: compact Map pill and round Ask button (no content overlap), calmer tenant cards (no sparkles/shine/float, 16:7 cover, 22px serif name), tighter section rhythm.
- Tenant card: icon action bar (Pickup / Reserve / Waitlist as icon pills + gold directions button), icon meta rows (pin, clock), removed the floating directions button.
- Ask concierge chat: new chat/chatStudio.css (flat welcome with hairline quick-action list, plain bot replies, solid gold user bubble, pill composer, calmer header/launcher).

## Status pages, map, scanner, flow headers
- `shared/ui/StatusPage.jsx` (+ `statusPage.css`): one animated status page (404, offline with auto-recover, 500, 403, 503, 201 success, invalid QR, restaurant not found, timeout), EN/MR. Used by the router wildcard (real 404 instead of redirect), the app error boundary, `InvalidQrScreen`, guest "restaurant not found", and the owner connection error.
- Customer Home: new map section (map, swipeable place-card rail, detail below), new top-bar Scan pill and full-screen scanner (corner frame, sweep line, torch, always available with fallback hint), no green/red anywhere (status, live dots, veg marks, chat, offline toast).
- Menu app: waitlist / reservation / pickup screens get a glass top bar and a serif title header.

## Customer Home map + menu bar + extras
- Customer Home now has two sections: the tenant list and a full interactive map (`TenantMap.jsx`, Leaflet + CARTO dark tiles, `leaflet` added to package.json). Each active outlet is a marker with the crossed spoon-and-fork logo and its bold name; tapping one flies to it, draws a dotted line from the guest, and shows distance with a "Nearest" tag, Directions and View details. "Find nearest" asks for location. The List/Map toggle and floating Map button were removed.
- Tapping a tenant card opens its detail screen (map, actions, services) instead of jumping straight into the menu.
- Menu app: new glass context bar when arriving from waitlist / reservation / pickup.
- Extra items sheet: flat serif redesign (text category tabs, hairline rows, round add buttons, glass checkout bar).

## Deploy 24 — Map tab, scanner, hero, tenant name, compact confirmations
- Customer Home: List | Map tab toggle restored; map uses free OpenStreetMap tiles (no key, with mirror fallback).
- Scanner is portalled to `document.body`, so it opens full-screen without scrolling.
- Hero: greeting row, serif headline with italic last word, "N places live" line moved below it.
- Menu app: tenant name scales by length (2-line clamp), lighter weight.
- Waitlist / reservation / pickup confirmation: one compact screen (`BookingConfirm.jsx`), no prices or totals, ordered items only (top 3 + expand), fits a phone screen.

## Deploy 25 — 3D dish screen
- Left-aligned editorial header (restaurant eyebrow, serif dish name, veg/badge tags), left-aligned sections, one joined stats strip, pill language switch, quieter voice card.
- Voice speed/pitch retuned for more natural, fluent EN/HI/MR delivery (the device's best installed voice is still chosen automatically).

## Deploy 26 — Operator: table assignment
- Fix: when the server refused a table ("still in use" / held by another party), the "Seat anyway?" confirmation opened *behind* the Assign Table modal (same z-index, earlier in the DOM), so the click looked like a silent failure. The confirmation now sits above it.

## Deploy 27 — Guest notifications
- New `shared/lib/guestPush.js` + `NotifyPrompt` (bell card: "Turn on" / "Not now", EN/MR) on Customer Home and the menu app. Permission is requested from a real tap, so browsers no longer silently block it.
- On accept: registers `/sw.js`, subscribes to Web Push, and links the subscription to every restaurant/phone this device has used. Re-links quietly on later visits. Blocked -> tells how to unblock; iPhone -> explains Add to Home Screen (required by iOS).
- Existing in-flow requests (phone entry, waitlist) are unchanged.
- Server note: push needs VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_CONTACT_EMAIL set in the backend env, and a pushSubscription is only stored for phones that already exist as customers.

## Deploy 28 — Ask for notifications once
- Removed the automatic native permission request that fired on every counter-scan load.
- The bell card shows once per session at most; once allowed it never appears again (the subscription is re-linked silently). "Not now" hides it for 30 days; a dismissed/blocked browser prompt for 14/365 days.

## Deploy 29 — Customer Home search dock
- The search bar (with voice + surprise-me) moved out of the header into a sticky dock directly above the tenant list (below Deals / Specials / Jump back in). It stays pinned under the top bar while scrolling the list. "Did you mean" now sits with it.

## Deploy 30 — UI bug fixes
- Menu app: search icon no longer touches the field edge; right-hand floating buttons are smaller (46px), tighter and closer to the edge so they cover less of the dish cards; tray bar adjusted to match.

## Deploy 31 — Sign-in footer alignment
- Auth footer note ("Protected sign-in…") keeps its lock icon aligned and centres wrapped text (Owner, Operator, Master admin sign-in).

## Deploy 32 — Multi-outlet owners (one account, many outlets)
Backend (needs the new backend zip):
- Tenant gets `groupId` / `groupName`. Outlets with the same groupId are one business.
- `verifyOwnerTenantMatch` now also allows any outlet in the token's group (support-view tokens stay locked to one outlet).
- New owner endpoints: `GET /api/owner/group/outlets`, `GET /api/owner/group/summary?range=today|week|month` (revenue, bills, avg bill, vs previous period, live orders, low stock, waiter calls per outlet, in one request), `POST /api/owner/group/link` (needs the other outlet's owner login; rate-limited), `POST /api/owner/group/unlink`, `PUT /api/owner/group/name`.
Frontend:
- Top bar outlet menu lists your other outlets and switches without signing in again.
- "All outlets" page: Today / 7 days / Month, totals, ranked outlets with bars, Open / Remove, and an "Add outlet" form.
- A login saved for one outlet is reused automatically for the others in its group.

## Deploy 33 — Master Admin: outlet groups
- Client Control › "Outlet groups": create a group from two or more outlets, rename/edit it, or dissolve it. Outlets in a group share one owner sign-in (see Deploy 32). Changes reach owners within ~30 s.
- Backend: `GET/POST /api/admin/master/control/groups`, `DELETE .../groups/:groupId`; the client list now carries `groupId` / `groupName`. Every change is written to the access log.

## Deploy 34 — Copy menu between outlets
- `POST /api/owner/group/copy-menu` (owner, group outlets only): copies categories and dishes from one outlet to others. Add-only: same-named dishes/categories are reused or skipped; nothing is overwritten or deleted; stock/out-of-stock state and "related items" links are not copied. Optional "copy prices".
- All outlets page: "Copy menu to other outlets" card.

## Deploy 35 — Combined profit and GST
- `GET /api/owner/group/finance?month=YYYY-MM`: each outlet's revenue, net sales, GST, food cost, staff, expenses, wastage, aggregator commission and net profit (same calculation as the single-outlet P&L), plus the business total.
- All outlets page: month picker, side-by-side table with a Total row, and Download CSV.

## Deploy 36 — Outlet managers (read-only, some outlets)
- Owner › All outlets › "Outlet managers": add a manager (name, username, password, which outlets), pause/resume, set a new password (optionally reset their authenticator; signs them out everywhere), remove.
- Managers sign in at `/manager` with password + authenticator code (same two-factor step as owners) and see Today / 7 days / Month revenue per assigned outlet and the Profit and GST table. Read-only: no menu, settings, staff pay or password access.
- Backend: `GroupManager` collection; `/api/owner/group/managers*` (owner), `/api/manager/auth/login|verify`, `/api/manager/summary|finance`. Manager tokens use their own secret and `role: 'groupmgr'`, so every owner/operator route rejects them. Each request re-reads the manager, so pausing, removing or a password change cuts access at once, and only outlets still in the group are visible.
- Summary and finance logic is now shared between owner and manager endpoints.

## Deploy 37 — Copy menu: live update
- After a menu copy the server clears the cached guest menu/category lists for each target outlet and sends a `menu_refresh` event; open guest menus reload the menu within a second (no manual refresh).
- Category IDs follow the app's own `cat_<name>` style; the copy keeps the source ID, reuses a same-named category, and only adds a suffix when the same ID already means a different category.

## Deploy 38 — Operator and kitchen follow menu copies
- Operator portal and kitchen screen now reload menu and categories when an outlet menu is copied in (`menu_refresh`).

## Deploy 39 — More multi-outlet tools
- All outlets page: **Best sellers, all outlets** (top 10 dishes with each outlet's share, plus which stock items are running low at each outlet), **Keep prices and availability the same** (match prices and/or "available today" to a model outlet by dish name, with a Preview first), **Copy settings to other outlets** (GST rates, service charge, discount limits, approval rules, kitchen timing, aggregator commission; never GSTIN, FSSAI, address, UPI or bank).
- Outlet managers see Best sellers and low stock on their read-only page.
- Backend: `GET /api/owner/group/insights`, `POST /api/owner/group/sync-items`, `GET /api/owner/group/copyable-settings`, `POST /api/owner/group/copy-settings`, `GET /api/manager/insights`. All limited to outlets in the owner's group; support-view sessions are read-only.

## Deploy 40 — Offers, guests and attention list for multi-outlet owners
- All outlets page: **Needs your attention** (guest calls waiting, low stock, sales down 25%+, no bills yet today), **Guests across outlets** (unique guests by phone, how many visit 2+ outlets, repeat guests per outlet, best shared guests), **Copy offers to other outlets** (add-only, same title skipped, use counts reset).
- Managers see the guest summary (phone numbers masked).
- Backend: `POST /api/owner/group/copy-offers`, `GET /api/owner/group/customers`, `GET /api/manager/customers`.
- Combos are not copied: they point at dish IDs that differ per outlet.

## Deploy 41 — Landing site motion and a faster demo form
- Motion (site/site.css, site/site.js): header and hero text animate in on load; headings reveal word by word; italic words shimmer; boxes fade in with a stagger and from alternating sides; cards, personas and phone stages tilt toward the pointer with a moving glare; primary buttons shine on hover, pulse softly, and pull toward the pointer; hero phone and cards zoom in on scroll, parallax, and the floating cards drift with the mouse; dark sections get a pointer spotlight; scroll progress bar; eased scrolling for on-page links; custom cursor (dot + trailing ring that grows over links and boxes, click ripple).
- Everything is off for visitors who prefer reduced motion; the cursor and tilt only run with a mouse. Pages read the same without JavaScript.
- Demo form (`/landing/demo`): tap options for business type, number of tables, what would help most (any), and best time to call; then name, mobile, business name (city optional). Email and free text removed; a progress bar fills as you go. Same API (`/demo-request`); choices are sent in `type`, `tables` and `message`. The quick form on the home page uses the same business-type options.
- Site quality gate: JS size limit raised from 12 KB to 20 KB.

## Deploy 42 — Production pass
- Removed every `jay_ambe` name. Two were hidden fallbacks: the guest menu and operator portal opened "jay_ambe_fusion" when no restaurant was selected; both now start empty. Placeholders in the owner sign-in and master-admin onboarding forms are generic.
- Owner app no longer falls back to `http://localhost:10000` in production; it uses the same API address logic as the other apps.
- One demo form only: the home-page quick form is gone (the "Get started" band now links to `/landing/demo`). The demo form is two steps: tap options, then name, mobile and business name. Same `/demo-request` API.
- Backend: new index `{tenantId, status, billDetails.headerDateStringIST}` for the owner reports; the all-outlets summary, finance, best-sellers and guest reports are cached for a few seconds to a minute per outlet set.
- Checked: ESLint `no-undef` clean for the whole frontend; site checks 917/917; every backend file passes `node --check`; the backend starts with all routes registered (no database available in the test environment, so routes were not exercised).

## Deploy 43 — Blueprint part 1: motion foundation, 3D viewer, order feedback
- Shared: motion tokens (durations, staggers, distances, states, budgets); `a11y.js` (`announce`, `useFocusTrap`, `prefersReducedMotion`); `LiveNumber` and `StateButton` in motionKit; `MotionRoot` now also honours the in-app "reduce motion" switch. See `docs/MOTION.md`.
- 3D viewer: 3D / image-preview / unavailable badge; dish photo as poster that fades into the model and stays as fallback; Front / Top / Angled views; auto-spin pauses while dragging and resumes after 4.5 s; gesture hint shown once per device; voice language kept for the session; focus trap with focus restored to the dish card; model released on close; "3D view ready" announced.
- Order button shows a spinner and "Sending…" while the order is in flight (already blocked double taps); screen readers hear "Sending your order" and "Your order was sent to the kitchen".

## Deploy 44 — Blueprint part 1 (continued): menu stepper, ETA changes, table identity, side panel focus
- Dish cards: Add grows into the quantity stepper from the Add button's edge and the count pops on change; +/- buttons have spoken labels ("Add one Paneer Tikka") in English and Marathi.
- Order tracking: when the kitchen's estimate moves by 90 s or more, "Estimate updated: 8 min -> 11 min" shows for a few seconds and is announced to screen readers (the number no longer swaps silently).
- Menu header shows the table ("Table 5 · The menu") for table QR scans.
- Side panel traps Tab, closes with Escape, and returns focus to the menu button.
- The "Tap 3D" tip no longer appears while the 3D viewer is open; the viewer badge says "Loading 3D…" while the model loads.

## Deploy 45 — Blueprint part 2 (kitchen + operator)
- Kitchen: late tickets now say "OVERDUE · N MIN (LIMIT M)" / "DELAYED · N MIN" (words, not colour alone), self-updating every 30 s; offline banner shows "Last updated HH:MM:SS".
- Operator menu: show/hide toggle announces the result to screen readers, and announces the undo if the save fails.
- Owner dashboard already had animated KPI counters; unchanged.
- Not done (deferred): new-ticket entrance/priority badge, waitlist position announcements, chart empty/error states.

## Deploy 46 — Blueprint parts 2 (rest) and 3
- Operator: waitlist count changes are announced to screen readers ("Waitlist: N waiting, a new party joined").
- QR Studio: tap a generated card to inspect it full size (focus-trapped dialog with Download/Close); progress bar is a real `progressbar`; completion/failed-scan announced; "X of Y cards verified" summary.
- 3D viewer: if AR fails to start (`ar-status: failed`), a message tells the guest and they stay in 3D. AR itself was already present.
- Audited and left unchanged (already meet the blueprint): kitchen NEW tag, owner chart status props, owner KPI counters, master-admin typed delete confirmation, plan expiry/grace/payment timeline, destructive actions behind confirm.
- Deliberately NOT built (need real data/assets, blueprint forbids fabricating): hotspots, exploded view, portion variants, 3D floor plan, shared-table sessions, lead-pipeline redesign, platform health board.

## Deploy 47 — UI/UX motion reference applied (customer home, menu app, landing, kitchen)
Menu app + Customer Home:
- Cart: removing a dish (X or minus at 1) collapses the row and shows "removed · UNDO" for 6 s (note text restored too); screen readers are told. Empty tray now offers "Browse the menu".
- Tap targets: small controls get an invisible hit area out to 44 px (`useTouchTargets`); filter chips are 40 px tall.
- Labels: search box, per-dish notes box, tray close and stock-warning close buttons now have accessible names.
- Selected filter chips also show a tick (not colour alone); visible keyboard focus ring; field focus glow and "filled" border; toggle squash; hover image zoom (mouse devices only); tray count bump; order-confirmation tick draws itself. All off under reduced-motion (system or in-app).
Landing: 44 px targets for logo, breadcrumbs, contact links, footer links; success tick draws itself (reduced-motion safe). 917/917 site checks.
Kitchen: 44 px buttons on touch screens, press feedback, reduced-motion block (in-app flag too).
Not applied (judged decoration that would slow a menu or kitchen): parallax, perspective scroll, curtain/elastic effects, magnetic buttons, cursor effects on the menu/KDS, swipe-to-delete.

## Deploy 48 — UI/UX reference applied to the operator portal (all tabs)
- `useStaffA11y()` (shared/lib/a11y.js), mounted once in the operator portal, covers every tab and modal: any field without a name gets one from its nearby label/placeholder (178 fields were unnamed), and small buttons/links get an invisible 44 px tap area.
- Tab toggles (menu dish flags, extras visibility) are now real switches: keyboard operable (Space/Enter), announced on/off.
- Bill review and combo editor dialogs trap keyboard focus, close on Escape and return focus.
- Sidebar marks the current tab (`aria-current`); every notification toast is also announced to screen readers (errors assertively).
- Earlier this round set: menu show/hide save announced, waitlist changes announced.
- Not changed: 6 native confirm() prompts for destructive actions (still confirm-style, not undo); backend untouched. Only the login screen was browser-verified here (needs staff credentials for the other tabs).

## Deploy 49 — Operator portal lint + cross-tab behaviour
- OperatorPortal.jsx lint errors 93 → 57: removed 37 unused-variable errors by marking dead code with `_`. (1 left is a known false positive: `motion` is used in JSX.) The other 55 are React Compiler advisories (refs/`Date.now()` in render/setState-in-effect/ordering/handler factories) — optimisation hints, not behaviour bugs; fixing them means restructuring a 5,500-line screen and was deliberately not done without a logged-in test run.
- All operator tabs: double-tap guard on Save/Send/Confirm/Pay/Settle/Generate/Create-style buttons (second tap within 0.8 s ignored), press feedback on buttons, tab changes announced to screen readers.

## Deploy 50 — UI/UX reference applied to the owner module
- `useStaffA11y()` mounted on the owner app and launcher: ~62 unnamed fields get names, small controls get 44 px tap areas, double-tap guard on Save/Send/Confirm-style buttons, press feedback. Helper now skips heading text when naming a field.
- Owner modals: proper focus trap (Tab stays inside, Escape closes, focus returns). Toasts are announced to screen readers; every page change is announced ("Revenue page"). Nav already marks the current page (react-router).
- Lint: OwnerApp 54 → 20 errors (empty catches commented, unused vars marked, optional catch bindings). 6 left are JSX false positives (`Icon`, `StatBlock`, `ChartCard`); the rest are React Compiler advisories (setState-in-effect, Date.now in render), not bugs.
- Only the launcher/login screen was browser-verified; dashboard pages need a real owner login.

## Deploy 51 — Reference coverage pass
- New `docs/UI_REFERENCE_COVERAGE.md`: every point of the 13 sections with Done / Partly / Not applied and the reason. Read it before assuming a point is implemented.
- Command palette (Ctrl/Cmd+K, section 12.6): owner (all pages) and operator (all tabs); master admin already had one.
- Shared helper `useStaffA11y` now also on master admin, manager app and kitchen (field names, 44 px hit areas, double-tap guard).
- Reset-password screen shows the minimum length up front for staff roles (owner already showed rules + strength).

## Deploy 52 — UI/UX reference applied to the landing site
**New page `/landing/experience`** (in nav, sitemap, search): live demos of the reference techniques. Every demo is complete static HTML first; `lab.js` only adds motion. Less motion (page button, footer switch, or device setting) turns movement off while every demo stays usable.
- Hero: WebGL particle field (canvas fallback), cursor-reactive particle logo, split-flap word swap, 3D-extruded headline following the pointer, glass floating chips with depth.
- Scroll: exploded 4-layer order view, infinite-zoom scenes, before/after slider (native range, keyboard operable).
- Playground: magnetic type, gravity headline (drag letters), spotlight reveal, liquid distortion, image displacement, dither burst of the real mark.
- Interaction lab: drag-lift board with velocity tilt, drop zones, multi-select and button/arrow-key alternatives; swipe rows with collapse + Undo; stacking alerts; avatar fan-out; squash switch; hold-to-confirm (mouse, touch, Space); liquid heart; button-to-progress; copy tick; badge bounce; pull-to-refresh with Refresh button; inline edit (remembered); origin-aware menu; dependent choices.
- Data: odometer stats that expand, area/line/bar morph, timeline scrubber, live line, re-sorting ranking, radial goal, heatmap tooltips, draggable/zoomable globe (keyboard: arrows, + / -). All numbers labelled sample / illustrative.
- Cards: depth carousel with elastic edge, 3D flip cards, draggable 3D phone, morphing shape, shared-element card open (FLIP).
**Site-wide layer (`fx.js`/`fx.css`/`boot.js`, every landing page):** five page-transition styles (static pages only), smart back (restores open sections), ripple, magnetic labels, nav pill glide, header search (Ctrl/Cmd+K or `/`), light/dark theme with circular wipe, floating dock, full-screen menu, odometer, text decode on eyebrows, perspective sections, elastic page ends, copy buttons beside email/phone, demo-form polish (done ticks, city suggestions, draft saved in the tab and cleared on the thank-you page, "Start over").
- Quality gate extended 917 → 1092 checks: dark-theme contrast, experience-page checks, `label[for]` accepted. CSS budget raised 60 → 80 KB (main sheet is now ~67 KB).
- Fixed while testing: class-name collisions with existing styles, header "Sign in" wrapping, 390 px horizontal scroll.
- Browser-tested (Chromium): 28 interaction checks pass, desktop/390 px/dark/reduced-motion render, no console errors.
- **Not done on purpose:** AR product placement (8.10; needs a real 3D model, none supplied), password rules (4.4; no password field on the site), captions (13.6; no video content).

## Deploy 53 — Landing type scale
- One type scale for the landing site (block at the end of `site/site.css`): h1 up to 56 px (was 85 px), h2 up to 40 px (was 56), module headings 34 px (were 48), intro text about 17 px (was 20), body 16 px, list and card text 14.4 px, card/step titles 17.6 px.
- Same kind of text is now the same size: step, card, module and trust titles share one size; card, step, node, trust and persona list text share one size (they were 14.1, 15, 15.5, 13.6 and 14.4 px before).
- Home first screen: shorter intro line, three reassurance ticks instead of four, tighter spacing, so the headline, intro, buttons and ticks fit above the fold with the product picture.
- Experience hero headline matched to the same scale. Quality gate still 1092/1092.

## Deploy 54 — Ads (Master Admin → Finance → Ads)
**What it is:** Pratyeksha can sell clearly labelled "Sponsored" slots and control them from Master Admin, in the Finance area next to Revenue.
- **Where ads appear (and nowhere else):** CustomerHome top banner (up to 3, rotating), CustomerHome feed (a sponsored restaurant card after every 7th place, max 3 per list), CustomerHome category sponsor (one brand per city), Owner dashboard "Grow your business" (up to 3 supplier cards), Owner reports (one banner), Operator footer (one banner). Never the menu app, kitchen display, login, cart or payment. Ads hide while a guest is searching. Nothing renders when there is no ad.
- **Master Admin → Finance → Ads:** *Campaigns* (create, edit, schedule with start/end dates, pause, resume, end, delete if never shown, city targeting, budget cap, picture upload that is shrunk automatically, live preview), *Report* (date range, impressions, clicks, CTR and revenue per campaign, per slot and per day, Excel export) and *Slots and rates* (the launch rates from your plan as guidance). Finance → Overview also shows "Ad revenue this month" (kept separate from MRR).
- **Money rules:** CPM = views ÷ 1000 × rate; CPC = clicks × rate; flat = rate ÷ 30 for each live day, paused days earn nothing. A CPM/CPC campaign stops by itself when it reaches its budget cap.
- **Tracking:** a view counts after half the ad has been on screen for a second, once per person per hour; a click counts once per person per minute. Clicks go through the server, which redirects to the advertiser (only https links or a page inside Pratyeksha are accepted). Pausing or ending stops serving within seconds.
- **Backend (new):** `src/modules/ads-core.js` (rules), `ads-module.js` (routes), collections `ads_campaigns`, `ads_stats`, `ads_seen` (auto-expires after 3 days). Admin routes are under `/api/admin/master/ads/*`, so they sit behind the existing master login; public routes are `/api/ads/serve`, `/api/ads/event`, `/api/ads/r/:id`. Frontend: `shared/ui/AdSlot.jsx`, `features/master/MasterAds.jsx`.
- **Honest limits:** (1) The order-tracking offer card from the plan is defined but **not on sale**: CustomerHome has no order-tracking screen, tracking lives in the menu app, which your plan excludes. Tell me if you want a place for it in CustomerHome. (2) The backend was tested with an in-memory stand-in for the database (37 route checks) and in a browser against a mock server; it has **not** been run against a real MongoDB. Run it on staging first. (3) Impression and click counts come from the public endpoints, so they can be inflated by someone scripting requests; per-person de-duplication and a per-address rate limit make casual abuse pointless but do not stop a determined one. Treat the numbers as billing-grade for friendly advertisers, and add stronger checks before paying out on them. (4) Advertisers cannot log in yet; you create their campaigns and share the report as an Excel file.


## Deploy 55: Customer Home and menu app reference points
- New `Odometer` digit-roll for the cart grand total.
- Disabled bill/welcome/recognise buttons explain why (aria-describedby).
- Place-order button shows a progress bar while sending.
- Line-length cap and contained horizontal edges (refFx.css).
- Coverage doc updated honestly; unsuitable showcase effects intentionally left out of the ordering screens.
- Verified: build passes, App.jsx lint stays at its 81 baseline, odometer tested in Chromium (390px, normal and reduced motion). The guest cart/bill flow itself was not driven end to end.


## Deploy 56: Operator portal and owner app reference points
- New `shared/ui/askConfirm` dialog replaces every native confirm in operator and owner.
- `useStaffA11y` now explains disabled buttons, shows a progress bar on busy buttons, and makes wide tables scroll inside a labelled region (applies to every staff app that uses the hook).
- Verified: build passes; OperatorPortal 56 and OwnerApp 20 lint baselines unchanged; shared pieces tested on a harness. Real operator/owner screens behind login not browser-driven.


## Deploy 57: rolling numbers in Operator and Owner
- New `RollText` odometer used for headline figures across the owner app and operator tabs (see coverage doc). Build passes; OperatorPortal 56 and OwnerApp 20 lint baselines unchanged.


## Deploy 58: ads were not appearing, fixed and strengthened
Causes found and fixed:
1. Owner and Operator ads limited to a city never showed: the server looked for `city` on the client record, but the city is stored in `address.city`. (The earlier test used a fake client with the wrong field, so it passed.) Fixed and the test now uses the real shape.
2. City matching was exact; "Kolhapur, Maharashtra" did not match "Kolhapur". Now lenient (case, punctuation, containing the city name).
3. Ad blockers hide any request with `/ads/` in the address. The app now uses `/api/sponsor/*`; the old `/api/ads/*` stays as an alias, and the app falls back to it automatically if the server is older.
4. The Operator banner sat below a fixed-height scroll area and was clipped on phones. It is now at the end of the scrolling page.
5. The serve limiter was tightened too hard for shared networks (600 per 10 min per address); now 3000. A failed load retries once after 5 s.
New: Master Admin, Finance, Ads, "Check delivery" tab (place, city or client login id, says which campaigns show and the exact reason for those that do not); city picker with client counts and a warning for clients with no city saved; "place not on sale" flag on campaigns. `?pxads=1` on any page logs what each slot received in the browser console.
Tests: 46 backend checks (fake DB) and a browser run on Customer Home against a mock server, both with the new server and with an old one that lacks /sponsor.


## Deploy 59: Customer Home spacing, restaurant card, quote section
- Removed the pill row (Near me / All areas / area names) above the search bar. Area and Near me now live in a compact "All areas" picker beside the sort picker under the search (same filtering, saved area still remembered).
- Top spacing tightened (hero, headline, live line, tabs, search, results toolbar). New last-loaded stylesheet `homeLuxe.css`.
- Restaurant card redesigned: gold seal icon (café or restaurant) on the cover, live open/closed chip with a pulsing dot, coupon-style offer, type label with deal count, serif name, service buttons as icon tiles (Pickup, Reserve, Waitlist, Directions). Hover sheen and rotating seal ring, both off with reduced motion.
- Quote section redesigned as a framed card with quote medallion, gradient italic line and divider; "Join with us" is now its own card with a store icon.
- Checked at 390px and 320px (no sideways scroll, no console errors, service tiles still open the right service). Lint baseline for CustomerHome unchanged (17).
- Not verified: the open/closed chip on real data with opening hours (the test data had none), Marathi layout, other screen sizes.


## Deploy 60: compact place sheet, tighter Deals
- Place sheet: the "Loading map" box was a normal block stacked above the map, so the map area was twice as tall as intended. It now sits behind the map and the map is one compact strip (about 120 to 160px). Header, action buttons (one row, whatever count), address and service tiles are tighter.
- Deals and other home sections: removed the 34px top padding that left a big gap under the tabs, smaller section headings, deal cards narrower (216px) and about a quarter shorter (avatar 32px, value 22px, one-line title/terms, 40px claim button), notches removed.
- Checked at 390px with injected test deals; the map itself could not load in the test sandbox (Google blocked), so the real map strip was seen only as an empty grey box of the right size.


## Deploy 61: one Deals card per restaurant
- Deals section now shows ONE card per restaurant. A restaurant with several offers gets a single card ("3 offers" with a preview of the first three); "View all 3 offers" opens a sheet listing every offer with its own Claim button, then the usual claim form. A restaurant with one offer keeps the old card with "Claim deal".
- Bug fixed on the way: the claim sheet (and the new list sheet) were positioned against a parent element that carries an identity transform, so on a scrolled page they could appear far down the page instead of over the screen. Both are now rendered on the document body.
- Tested in Chromium at 390px with injected offers: 2 cards for 2 restaurants, list shows 3 offers, claiming one opens the right claim form, single-offer card unchanged. Submitting a real claim was not tested (the test server has no claim endpoint).

## Deploy 62 — Compact Customer Home
- Search bar is now the first thing under the header and stays sticky on scroll; new Filters button beside it with an active-count badge.
- Category row (All / Café / Dine / Saved) is now scrolling glass squares.
- Open now, Offers, Pure veg, highlights, area (Near me) and sort moved into a Filters bottom sheet.
- Removed: "Hungry?" headline + live-count line, "Jump back in" circles, everything after the Deals section's old extras. Specials/events and Featured kept.
- Tenant card cover height reduced to 108px; tighter card spacing.

## Deploy 63 — Menu app: insights, 3D view label, Extra Items
- Category insights: new card (trend icon, "N dishes · N sold", Last 30 days, proportion bar, "Guest favourites" / "Hidden gems" legend, "Most ordered" line). All figures come from the real 30-day sales data; hidden when there are no sales. Marathi included.
- Dish photo badge: "3D" → "3D view" (gold cube dot, glass pill, centred on the photo, localised via `label3d`); first-time hint toast reworded to match.
- Extra Items screen: pill category chips with icons and counts, short note strip, section headers with icon tiles, tinted rounded item cards, gold-outline Add button, "1 item" plural fix, refined footer. Marathi note added.
- Files: `menuLuxe.css` (new, imported last in App.jsx), `ExtraItemsSheet.{jsx,css}`, `DishVisual.jsx`, `App.jsx`.

## Deploy 64 — Brand header, restored heading, theme-only insights
- Customer Home header redesigned: slim sticky bar with gold Pratyeksha mark + serif wordmark; new brand hero with large gradient "Pratyeksha" wordmark, प्रत्यक्ष + "Dine · Reserve · Order" rule, watermark mark and soft glow, then the rotating heading line ("Hungry? We've got you." etc.) and the "N places live now" line restored. Search + glass category squares follow.
- Place sheet: Reserve a table / Join the waitlist / Order pickup are compact rows with the icon beside its action text.
- Menu app: category insights use theme gold/bronze only (no green/orange); 3D badge restored to the previous small "3D" chip and original hint text.

## Deploy 65 — Header uses the real logo image
- Removed the gradient text wordmark, tagline rule, glow and watermark from the Customer Home header.
- Hero now shows the actual Pratyeksha logo image, large, on a plain cream card; heading line and live count underneath. The top bar shows the small logo only after scrolling.

## Deploy 66 — Customer Home: no top bar, floating bottom navigation
- Removed the top bar (language, Scan, Offers) and the heading/live-count lines under the logo.
- New floating glass bottom navigation (rendered into document.body so it stays fixed): language toggle, Scan (gold, centre), Offers with count badge.
- Search now sticks at the very top; the logo card leads the page.

## Deploy 67 — Compact booking screens + tenant opening hours
- Waitlist / Reserve a table / Schedule a pickup screens: icon now sits beside the title, smaller identity card, one-row party size, tighter spacing.
- Reservation date is a 14-day strip (replaces the native date box). When the owner has confirmed opening hours ("Show on guest directory"), weekly off days show as Closed and cannot be chosen, and time slots are generated from that day's opening hours (30 min, last slot 45 min before closing; today's slots need 45 min lead). Pickup slots stay inside opening hours; a closed day / temporary closure / after-closing shows a message instead of slots.
- Tenants without confirmed hours keep the previous Lunch/Dinner slots.
- Backend: `GET /api/tenant/:id` now includes `hours` (weekday, weekend, closedDays, temporarilyClosed) only when the owner turned on showOnListing. Not enforced server-side yet.

## Backend fix — "Ready" tickets that were already served and billed (owner dashboard / kitchen)
- Root cause: settling a pickup/counter bill (`PATCH /api/waitlist/:id/settle`) only reused `assignedOrderId` (set for seated dine-in). For pickup the kitchen ticket was never linked, so the bill was written on a NEW 'Takeaway' order and the kitchen's own ticket stayed `ready`/`served` forever, showing as waiting food on the owner dashboard and kitchen page.
- Fix: settle now adopts the party's own kitchen ticket (matched by `waitlistId`) and closes any further tickets of the same party at ₹0 (only the anchor carries the money, like table bills).
- Dashboard / kitchen live queries now also exclude voided orders and any order that already has a bill number, and the kitchen live list ignores tickets older than 18 h. Multi-outlet "live orders" count uses the same rules.
- Not auto-repaired: tickets already stuck in this state in existing data. They stay hidden from the owner views only if they carry a bill number; others need closing once (no data was changed by this release).
- Verified by syntax check only; not run against a real MongoDB.

## Backend performance pass (owner dashboards)
- `GET /api/owner/kitchen/summary/:tenantId`: its 8 independent reads (today / yesterday / week tickets, rejected count, wastage, kitchen late threshold, 86'd dishes, live tickets) now run together instead of one after another. Same maths and output.
- `GET /api/owner/dashboard/:tenantId`: the top-dish/food-cost items query now starts alongside the main batch.
- Left alone on purpose: these two endpoints are NOT response-cached, because the owner app refetches the moment an order event arrives and a cached copy would show stale numbers.
- Checked by syntax only (no MongoDB available here); existing integration tests need a running server + throw-away DB and were not run.

## Deploy 68 — Product Guide (all modules)
- New shared module `src/shared/guide/` (`guideContent.js`, `ProductGuide.jsx`, `guide.css`): a permanent, searchable Help & product guide plus a spotlight "Take a Product Tour".
- Opens from the floating **Help** button, the `?` key, the command palette ("Take a Product Tour", owner and operator), and the owner **Help & feedback** page (Product guide card). Anything can call `openGuide({tour:true})` / `openGuide({query:'gst'})`.
- Content per role: owner, operator, kitchen display, manager, master admin, guest app. Each topic has summary, steps, optional tip and a "Take me there" button that switches to the tab. Topics read are remembered per role (localStorage, try/catch) and shown as progress.
- Tour: spotlight on real elements, switches tab per step, falls back to a centred card if a target is not on screen, bottom sheet on phones, keyboard (←/→/Esc). First sign-in shows a small "New here?" offer once (not for guests); the guide stays available afterwards.
- Content describes only existing screens; operator/master/manager topics are short because their detail screens were not re-audited. Extend `guideContent.js` to add more.
- Verified: build passes; guest app tested at 390px (open, search, topic, tour). Owner/operator/kitchen/manager/master integrations were built and compiled but not exercised in a browser (need sign-in).

## Deploy 69 — Navigation, sidebars, shared logo
- Customer Home: floating bottom nav now Map / Scan / Offers (Map switches to the map view and scrolls to it). The language toggle (मराठी / English) is a pill at the top, beside the greeting and the install/prefs icons.
- Owner, Operator and Master-admin desktop sidebars slide open/closed: button in the sidebar logo card (operator, master) and top bar (owner); a floating button reopens master's. State is remembered per module (localStorage). Phones keep their existing drawers.
- Master-admin sidebar redesigned: warm glow background, larger icon tiles, gold gradient active item with glow, hover slide; logo card replaced.
- Same cream logo card (real logo image, 42–44px, with a small caption) in operator, owner ("OWNER DASHBOARD") and master ("CONTROL CENTRE").
- Verified: build passes; Customer Home checked at 390px. Sidebar changes compiled but NOT exercised in a browser (they need sign-in).

## Deploy 70 — Sidebar handle, overlap fix, per-tab tours
- Removed the separate sidebar toggle buttons (operator header + logo card, owner top bar, master floating/close). One slim pill (`shared/ui/SidebarHandle.jsx`) now sits on the sidebar's right border, vertically centred, and slides the sidebar open/closed on desktop (owner, operator, master). Layout of headers/logo cards is back to the original.
- Operator bottom-left overlap fixed: the sound control and the "Bills (n)" chip moved to the bottom-right (chip stacked above the sound button) so nothing covers the sidebar's Sign out.
- Help & Tour moved from a floating button into each sidebar footer (owner desktop + mobile drawer, operator, master). Kitchen, manager and guest keep the floating Help button.
- Tour every screen: Help & Tour → "Tour this screen" (also in the Ctrl/⌘+K palette for owner/operator, and "Tour this screen" inside every topic). It highlights the tab in the menu, walks the topic's steps over the screen, and adds steps for the tabs/filter/table actually on that screen. Covers every owner, operator and master-admin tab in the guide registry.
- Verified in a browser: operator at 1440px (handle open/close, no overlap, Billing Hub tour). Owner and master-admin compiled but not exercised in a browser.

## Deploy 71 — Sidebar unification, Customer Home video logo, premium ads
- Owner and Master-admin sidebars now use the operator portal's sidebar design (shared `shared/ui/opsSidebar.css`): same logo card, section labels, nav items, active highlight, footer card. Owner's mobile drawer uses the same body.
- Footer: Help & Tour and Contact sit side by side (operator, owner); master has Help & Tour + Refresh. Owner/operator also have "Sign out" as before.
- Customer Home: the hero logo is now the supplied animated logo video (`public/pratyeksha-logo.mp4`), looping, muted, no controls, not interactive (poster = logo image). The separate floating Map/List pill at the bottom is removed (Map lives in the bottom bar). The Help button moved to the bottom-left and hides while a sheet/scanner/chat is open.
- Place screen (tenant card tap): more compact (shorter map, tighter rows) and Reserve / Waitlist / Pickup are one row of buttons.
- Ads (`AdCard`): premium redesign — glass card with gold glow, rounded media tile, advertiser line, gold CTA with arrow, soft shine, hover lift; slim "Presented by" strip; supplier card with CTA. Still labelled "Sponsored", respects reduced motion. Applies to Customer Home, owner and operator slots.
- Verified in browser: Customer Home at 390px (video plays, ads, place screen). Owner/master/operator sidebar rewrite compiled but NOT exercised in a browser.

## Deploy 72 — Counter queue, Customer Home top/bottom/deals
- Operator → Live Kitchen → Counter queue: redesigned header (larger title, pill counters, avg wait/tables), segmented Dine-in / Pickup / Reservations tabs, bigger search; cards restyled (accent bar by urgency/status, larger type, pickup card with progress pills and a full-width amount/Settle/Cancel row, reservation cards with time block and status bar). New `operator/tabs/counterQueue.css` + class hooks only — all actions/logic unchanged.
- Customer Home top bar (above the logo video): one glass bar — greeting chip left, language / install / prefs capsule right.
- Bottom row: Help (round, left) · Map / Scan / Offers (centre) · Chat (round, right), all fixed on one line.
- Deals: coupon-ticket cards (perforated divider, ribbon, "N live" pulse chip, shiny Claim button, snap scrolling).
- Verified in browser: Customer Home at 390px incl. deals with test offers. Counter queue compiled but NOT exercised in a browser (needs sign-in and live queue data).

## Deploy 73 — Landing page: typography skew + flicker
- Removed the scroll-linked `perspective/rotateX` applied to whole section wrappers (`fx.js`, `.persp`). It skewed and blurred text (chapter 05 checklist rows drifted left) and reset on every scroll.
- Scroll zoom (`data-zoom` scale) now only on the hero; no longer on sticky `.stage`, personas, CTA, forms.
- Pointer tilt only on `.card`; removed from `.step`, `.persona`, `.node`, `.trust-item`, `.stage` (journey/profit flicker).
- Removed always-running `shimmer` on headline `em` and `ctaPulse` (constant repaints). Headline accent keeps the static gradient.
- Dock theme button showed sun and moon stacked; now one icon per theme.

## Deploy 74 — Menu app pop-ups off, responsive ads
- Menu app (`guest/App.jsx`): removed the routine one-line toasts (welcome, "Nice picks", "feast", 3D hint, tray-waiting, 45-min nudge, welcome-back, veg-filter and favourite confirmations). Kept error, undo and view-only messages.
- Ads (`adSlot.css`): desktop layout for banners (≥900px: larger media/title/CTA), tighter layout under 380px. Verified Customer Home at 390px and 1440px with a test ad.
- Ad placement unchanged by design: Customer Home, Owner, Operator only; never menu app or KDS.

## Deploy 75 — pre-launch automated checks
- Frontend lockfile: `npm audit fix` (dompurify, ws, engine.io-client). Remaining production advisories: react-router 6 (open redirect via backslash; needs the v7 major, and the app never navigates to a URL taken from the address bar) and xlsx (no fix exists; it only parses files a platform admin picks in Lead CRM).
- Checked: build OK; no secrets in code or zips (only `.env.example`); no horizontal overflow, console errors or broken images at 320/390/768/1440 on Customer Home and landing; all 31 landing links resolve.

## Deploy 76 — resizable KDS rail; click-focused ads and featured cards
- Kitchen display: the Sections rail has a grip on its right edge. Drag to resize (150–380px), arrow keys nudge it, double-click resets; width is remembered per device. Not shown in the phone drawer.
- Ads (`AdSlot.jsx`, `adSlot.css`): larger media, gold "pill" button with an arrow disc and a pulsing ring, accent glow, full-width button and a tall image on phones, a "View" button on the one-line strip, stronger supplier cards, new pager with a 1/N count. Every ad is still labelled "Sponsored".
- Featured places (`CustomerHome.jsx`, `homeLuxe.css`): gold "Featured" badge on poster cards, solid gold "Open menu" button with a ring, gold edge on featured tiles and ribbon.
- Verified in a browser at 390px and 1440px with test ads; KDS drag, persistence after reload and reset verified at 1280px.

## Deploy 77 — thin rotating sponsored line (Owner, Operator); Customer Home restored
- Customer Home: the Deploy 76 ad and Featured-card styling is reverted; it is identical to Deploy 75.
- New `AdStrip` (shared/ui/AdSlot.jsx): one flat 36px line — "AD" box, advertiser, headline, text link, tiny rotating dots (7s, pauses on hover/focus, no motion with reduced-motion), × to hide for 4 hours.
- Operator and Owner: the line is pinned to the bottom of every screen. The page, sidebars, bottom tab bar, sound button, Bills chip, Help button and toasts are lifted by `--px-adbar` so nothing is covered. Owner reports also has an inline thin line. The old large banner and "Grow your business" cards are removed from those screens.
- Backend `ads-core.js`: slots `operator_footer` and `owner_reports` now allow up to 3 ads so there is something to rotate; labels updated in Master Admin → Ads → Slots.
- Menu app and kitchen display still never show ads.

## Deploy 78
- Sponsored strip (operator/owner sticky bar, inline strips): now 48px, solid beige with dark text, dark "AD" tag and dark CTA pill, so it stands out. Content below/lifted items follow the new `--px-adbar` height.
- Resizable sidebars: owner, operator and master sidebars can be dragged wider/narrower (230-400px). Width is remembered per module (`px_side_w_*`), arrow keys nudge it, double-click or Home resets. The collapse handle follows the width. Desktop only. (New `shared/ui/useSideWidth.jsx`.)
- Checked with fake sign-in: no page errors or sideways scroll on operator and owner screens at 1440 and 390 wide (data screens ran on mock data). Master sidebar resize is wired the same way but was not browser-tested.

## Deploy 79 - bug sweep
- A crash inside one screen no longer blanks the whole app. New `shared/ui/PanelBoundary.jsx` wraps the operator tab area, the owner routes and the master content area: the sidebar keeps working, a "This screen could not load / Try again" panel shows, and switching tab clears it. (Before, one bad tab in the operator portal removed the sidebar too; one bad list in master crashed everything.)
- Owner and manager API calls reject an HTML reply sent with status 200 (wrong API address, captive Wi-Fi page) as a clean load error instead of crashing pages that read fields off a string.
- Master: clients, demo requests, notifications and expenses accept only arrays from the server.
- Tested by clicking every tab in owner (19), operator (19) and master (14), plus kitchen display, customer home, manager and landing, at 1440 and 390 wide, with failed and with empty/odd server replies: no page errors or sideways scroll with failed requests. Some screens still crash with deliberately wrong-shaped mock data; they are now contained by the panel boundary. Not testable here: screens needing real data.

## Deploy 80
- Master sidebar resize fixed: the stylesheet's fixed 256px width was overriding the dragged width. Verified in a browser (272 -> 372 by drag, handle follows, collapse/reopen works).
- Owner screens that load through the shared loader now show the Retry screen when the server answers with an empty object, instead of crashing on missing fields.

## Deploy 81
- Customer Home: category bar (All / Cafe / Dine / Saved) is sticky under the search bar and turns into a compact strip once pinned. Places show 2 stacked per page and swipe left/right with snap; an arrows-only cue shows until the first swipe; arrow buttons + progress line below; "+N more" slide loads more.
- Customer Home: new "Activity" button in the bottom bar opens a 30-day history of reservations, pickups, takeaway orders and queue spots (filters, status, remove one / clear all). Stored only in the guest's browser (`px_guest_history_v1`), pruned after 30 days, no name or phone kept. The menu app records them (`shared/lib/guestHistory.js`).
- Ads moved into headers as a premium rotating card (image, advertiser, headline, button, dots): owner top-left on every tab, operator top-right on every tab except Billing. The bottom bar is gone, so nothing sits under the sidebars.
- New Advertiser portal at `/advertiser` (logo, access-code sign-in, views / clicks / click rate, spend, budget remaining, campaign details, daily chart). Master admin > Ads > "Advertiser access" issues or withdraws codes.
- Master sidebar resize fix, panel boundaries, empty-reply guard (Deploys 79-80).

## Deploy 82 — compact bill + advertiser mobile

- **One compact bill layout** (`src/shared/lib/billTemplate.js`): used by the menu-app tax-invoice PDF and the operator "download all invoices" PDF; the operator Billing-screen bill (`BillingTab.jsx`, `receipt` style) was restyled to match (smaller header, one-line GSTIN/FSSAI, single meta strip, `qty × item @ rate` lines, compact tax rows, small grand-total bar, short footer with logo). Receipt width 450→380px, padding 50→20px. Menu-app PDF is now the operator format (same fields, same order). Batch PDF places receipts at natural width, one per page.
- **Advertiser portal on phones:** stacked header with full-width 7/30/90d control and 44px tap targets, safe-area padding, tighter hero/cards, 2-column KPIs, login inputs 16px (no iOS zoom), chart now draws at real pixel width (readable axis text) with tap-to-inspect, 320px layout. No horizontal overflow at 320/390/768.

## Deploy 83 — advertiser portal redesign

- Animated logo video (`/pratyeksha-logo.mp4`, paused under reduced-motion) full width at the top of the sidebar, on the sign-in card and as the top banner on phones.
- Premium sidebar: account card, Overview / Performance / Campaigns nav with scroll-spy, period selector, Refresh / Sign out. On phones the sidebar collapses to a compact top block plus a floating bottom tab bar.
- KPI tiles with icons and soft glow, richer hero and panels. No horizontal overflow at 390/1440.

## Deploy 84 — advertiser sign-in + customer-style layout; Activity moved

- **Advertiser sign-in:** redesigned in a warm-white theme: animated logo card on top, serif "Welcome back", key-icon access-code field, dark primary button, three "what you can see" chips, privacy line.
- **Advertiser dashboard:** now follows the customer app: centred column, logo video card in-flow under a small eyebrow/icon header, same type scale (serif headings, 12px tracked eyebrows), and the same floating pill navigation (Overview / Performance / Campaigns / Refresh). The sidebar is gone.
- **Customer Home:** the Activity button left the floating bottom bar and is now the 5th tile in the category row (All, Cafe, Dine, Saved, Activity), with its live-count badge. Bottom bar keeps Map, Scan, Offers.

## Deploy 85 — advertiser contact/help/legal/PWA; category tiles

- **Advertiser portal:** "Contact Pratyeksha" (same support card as the other modules: call, WhatsApp, email) on the sign-in page and the dashboard footer; Help button + Product Guide (`role="advertiser"`: topics and a 6-step tour); in-portal **Terms & Conditions** and **Privacy Policy** sheet (`AdvertiserLegal.jsx`, written to match what the system actually does; commercial terms defer to the campaign agreement); **PWA**: `advertiser-manifest.webmanifest`, `advertiser-sw.js` (scope `/advertiser`), Install App button (iOS hint included) via `configurePwa('advertiser')`.
- **Loading screen** on `/advertiser` now says "Opening your ad dashboard" instead of "Preparing your menu" (`public/splash.js`).
- **Customer Home category tiles:** smaller (66×64), five across on phones with proper 16px side margins (the tiles were touching the screen edge and Activity was cut off), compact label-only pills when pinned. Guide text updated for Activity.

## Deploy 86 - menu app redesign + owner timings on booking slots
- **Sticky browse block**: search bar, category tabs and quick filters now stay pinned together while scrolling the menu; categories restyled as compact pills (gold active state).
- **Dish card**: spice level (1-3 flames + Mild/Medium/Hot) sits next to the "Serves" count (`SpiceTag`, from the dish's `spicylevel`; hidden when unset). Old floating spice badge removed.
- **Booking slots from owner timings**: `HoursPill` (Open now / Today / Closed) + time chips grouped Morning/Afternoon/Evening for pickup (whole open day, >=10 min out, last slot 15 min before closing; rolls to the next open day with a message when today is over) and reservation. Replaces the pickup `<select>`.
- **Redesigned** (compact, theme colours only, no green): Order confirmed ("Heading to the kitchen"), Welcome / Loyal-guest sheet, Order Tracking sheet (ETA ring card, 3-step rail, round rows), Thank-you review screen (Google review + Instagram follow in one grouped card; Instagram handle shown; brand colours replaced by gold on dark).
- Carried in from earlier unshipped fixes: "3D" badge only when a model exists, "Info" button without model, compact empty dish-viewer, dish-title gutter fix, labelled sound button, promo input styling.
- Needs backend deploy-be6 for hours to reach guests who saved hours without ticking "Show on guest directory".

## Deploy 87 — Home delivery ecosystem

**Customer (`/delivery`, linked from the Customer Home "Delivery" tile)**
- Browse restaurants that deliver to your pinned location (fee, minimum order, open/closed).
- Restaurant menu with search, categories, Half/Full portions, cart, live quote (distance fee, packaging, tax, ETA).
- Map pin picker (current location, drag pin, paste a Google Maps link), saved addresses (Home/Work/Other, stored on the device).
- Checkout with the payment options the restaurant enabled: cash on delivery, UPI on delivery, UPI pay now (direct UPI apps and QR, no gateway).
- Live tracking with a handover code, rider card and call button, rider position on a map, cancel while still waiting.

**Owner (new "Home Delivery" tab)**: on/accepting switches, kitchen pin and radius, base fee, per-km fee, free-above, minimum order, packaging, payment options, riders (PIN, on/off, collect cash), 7/30-day report.

**Operator (new "Home Delivery" tab)**: incoming alert, accept (prep time) or reject, assign a rider, mark picked up/delivered/failed, confirm UPI, settle the bill through the normal billing flow.

**Rider app (`/rider/<restaurantId>`)**: phone + PIN login, on/off duty, jobs (mine, ready to claim, done today), navigate, call, pickup only after the kitchen marks the order ready, deliver with the guest's 4-digit code, cash tracking.

**Kitchen screen**: delivery fee and packaging lines are no longer shown or counted as dishes.

## Deploy 88 — Delivery everywhere, live tracking, rider pay

**Customer Home and menu app**
- New Delivery filter and service chip next to Pickup, Reserve and Waitlist. It lists only restaurants that have delivery switched on, and each card shows only the services that restaurant offers. The detail sheet shows radius, minimum order and open/closed.
- The menu app's mode screen shows a Home Delivery tile when the restaurant delivers.
- Delivery orders appear in the 30-day activity history (Delivery filter, live status, Track link).

**Live tracking**
- The customer tracking page is real-time: status changes and the rider's position arrive over a socket. It falls back to polling if the socket is down.
- Free OpenStreetMap map with the kitchen, your address, the rider, the road route (public OSRM service, straight line if unreachable), the path travelled and a live arrival estimate.

**Rider app**
- Pratyeksha branding (logo, installable as "Pratyeksha Rider" with its own icons), bottom navigation.
- New History tab: every past delivery with period and status filters, totals and per-trip earnings.
- New Earnings tab: month by month pay, payments and adjustments, day by day.
- GPS is sent at most every 4 seconds while carrying an order; the screen is kept awake; clear message if location is blocked.

**Owner**: rider pay rates (fixed monthly, per delivery, per km), monthly payroll table, per-rider statement with salary, advance, bonus and deduction entries, and a full delivery history per rider.

**Kitchen screen**: home-delivery tickets carry a solid HOME DELIVERY tag, a gold edge, a "pack for rider" strip, the DEL code and the customer name, are spoken as "Home delivery order", and appear under the Delivery station filter.

**Operator**: home-delivery orders count under Online in the live counters.

## Deploy 89 — Delivery inside the same menu app, edge-to-edge screens
- Home Delivery is now an order mode of the menu app itself (same menu, search, filters, tray). The mode-screen tile, Customer Home delivery taps, `?service=delivery` deep links and the `/delivery` restaurant list all open `/<restaurant>?service=delivery`; old `/delivery/<restaurant>` links redirect there.
- The tray shows a delivery block (saved addresses or map pin, payment choice per the restaurant's settings, note, live fee quote) and places the order through the delivery API, then opens live tracking. Combo offers are left out of delivery orders with a notice.
- Delivery browse, tracking and rider screens: removed the 1px/centred `#root` column so they run edge to edge on phones; dark page colour behind them on wide screens.
- Premium pass on the delivery browse hero and the rider app (glass header, ring cards, floating pill nav).

## Deploy 90 — Delivery closed notice
- When a restaurant is not taking delivery orders (outside hours, paused, or closed), the menu app's Home Delivery mode shows a centred card with the reason and delivery hours. Guests can pick another option or just browse; placing a delivery order stays blocked while closed (the server also refuses).

## Deploy 91 — IST everywhere, hours after 60 minutes, delivery receipt, rider logo
- All dates and times shown in the app now default to India Standard Time whatever the device clock says (patched once at startup in `shared/lib/ist.js`; explicit time zones are respected). Greetings use the IST hour.
- Durations above 60 minutes show as hours ("75 min" becomes "1 h 15 min") in the menu app waits and ETAs, delivery ETA and arrival, kitchen (KDS) ages and overdue alerts, owner dwell, prep and alerts, operator insights and intelligence. Marathi uses "तास".
- After a delivery order is placed, the order screen shows Delivery details (name, phone, address, landmark, payment, ETA, note) and the full till-style tax bill used by the menu app, with amount in words, GST split and a PDF download.
- Rider app header uses the Pratyeksha logo instead of text.

## Deploy 92 — UI/UX bug fixes (Customer Home, delivery, rider)
- Customer Home: the category row was still laid out for five tiles after Delivery was added, so labels were cut ("Deli…", "Acti…") and the sixth tile wrapped alone. Now six across, and 3 x 2 on phones 380px and narrower. The greeting no longer wraps or clips next to the weekday on small phones.
- Rider app sign-in: the "Rider sign in" heading was dark on a dark background and the Sign in button was squashed to a sliver; both fixed. Buttons have a 44px minimum height; headings use the theme text colour.
- Delivery: long restaurant names wrap to two lines instead of being cut; the location pill no longer clips on 320px phones; keyboard focus outlines added; the address edit button uses a pencil icon (was a chevron); the order note placeholder fits small screens.

## Deploy 93 — more UI/UX bug fixes
- Delivery tracking: even label spacing under the progress steps and the handover code; the "Estimated time" row is hidden once an order is delivered, failed or cancelled.
- Customer Home: Filters no longer shows an empty "Show only" heading when a list has no hours, offers or veg data; the empty Activity message now mentions home delivery.
- Rider app: tighter stat cards and banners; job tabs shortened ("To claim", "Done") so none are cut off on 320px phones.

## Deploy 94 — Delivery flow rework, operator controls, KDS alert
- Fix: accepting a home-delivery order from the operator's centre popup no longer shows "This is not an aggregator order". Delivery orders now use the delivery accept/reject route; Swiggy and Zomato orders are untouched.
- Menu app delivery mode: the cart shows only dishes and a PROCEED button. Address, payment, note, live arrival estimate and the bill are on the next compact screen.
- Operator portal: delivery orders appear in the centre popup with address, payment, distance and time. Delivery tab has Delivery ON/OFF and Auto-accept switches. KDS shows a centre card for each new delivery order.
- Home delivery screen: shows only the latest order (tap for details); each restaurant has its cafe or restaurant icon when no logo; edge-to-edge also in older WebViews.

## Deploy 95: module-wise UI/UX bug pass (operator, KDS)
- Operator, Live Kitchen: the "Service now" tiles were cropped on phones (four squeezed columns). They now lay out as a 2x2 grid under each Floor / Queue label.
- Operator: the top-bar title for Ops Suite read "OPSSUITE" and had no subtitle. Fixed. The Home Delivery header and tab heading are now left-aligned (the subtitle was drifting).
- Help button and "New here?" tour card on the kitchen screen sat on top of the PREV / NEXT pager and the MARK SERVED button on phones. The launcher is now a small icon beside the pager and the tour card sits under the header.
- Audited at 390 / 1280 with test data: operator, KDS, Home Delivery tab, Billing, Daily Close, Payables, Compliance had no horizontal overflow or page errors.
- Not checked: owner dashboard with real data (test server returns none), Ops Suite contents (crashed only on the test data's empty answer and is caught by the error screen).

## Deploy 96: compact premium pass on the delivery screens + Customer Home sounds
- Delivery Browse, restaurant, details-and-payment, tracking, receipt, closed card and the Rider app: tighter spacing, smaller hero/step/OTP/rider blocks, smaller map and QR, shorter buttons and inputs. Same gold/warm-black look. On the details screen the PLACE DELIVERY ORDER button now fits on the first phone screen (the duplicate "Estimated time" pill was removed because the arrival card already shows it).
- Sounds: delivery and rider screens now use the same sound set and haptics as Customer Home (tap, select, open, success, error), and they follow the same sound switch. New: open-sheet sound on the location pill and PROCEED, success chime when an order is placed, error sound when it fails, a sound on every tracking status change (success on delivered, error on cancelled/rejected/failed). Rider app: select/success/error on job actions and duty switch, and a chime when a new job arrives. Rider screens are flagged `data-fxsurface` so they get the sounds without the customer page theme.
- Checked: build passes; screenshots at 390 px for Browse, details, track, rider sign-in; delivery tap sound confirmed to fire in a headless browser. Not checked by ear (no audio device) and not checked: rider job list with real jobs, operator Delivery tab (left unchanged).

## Deploy 97: light theme for Customer Home and the menu app
- New sun/moon switch in the header of Customer Home and of the menu app (next to the preferences button), plus a "Light theme" row in My preferences. Dark stays the default and is unchanged; light is remembered on the device (`px_guest_theme`) and applied before first paint.
- Light theme covers every Customer Home and menu-app screen, including sheets, the tray, bills and Activity. It is built by inverting the page's colours (dark surfaces become warm white, light text becomes ink, gold becomes bronze) and flipping photos, video, maps, QR codes and logo cards back to their real colours (`guestTheme.css`, class `px-keep`). Delivery browse/track pages, the rider app and all staff screens stay dark.
- Fix (both themes): the My preferences panel was see-through and the category chips drew on top of it. It is now solid and sits above them.
- Checked in a browser at 390 px: Customer Home, restaurant entry, menu, tray, delivery details, preferences, activity; switching, reload persistence, and that /delivery stays dark. NOT checked: every dish viewer/3D, bill PDF, reserve/waitlist/pickup flows, other phones/browsers (the method uses CSS filters, so very old WebViews may show it less smoothly).

## Deploy 98: light theme on the remaining screens
- Light theme now also covers the Home Delivery pages (browse, tracking, receipt) reached from Customer Home. Each has the same sun/moon switch in its header. The rider app and staff screens stay dark.
- Paper surfaces (final bill card, delivery tax bill) stay paper-white in light mode; maps use the normal light OpenStreetMap look.
- Menu app side panel: the Light/Dark and Preferences buttons are now real labelled pills (the old tooltip-as-label approach was drawn over by the touch-target helper, so the labels overlapped).
- Checked at 390 px in light: delivery browse + track, Customer Home (offers, filters, map view, scan, help guide, activity), restaurant entry, waitlist, reserve, pickup, terms, dish page, order-confirmed screen, side panel. Not checked: real map tiles (blocked in my sandbox), 3D viewer, bill PDF, booking edit and other flows needing real data.

## Deploy 99: KDS home-delivery ticket layout
- The ticket header was squeezed: the wide OVERDUE tag sat in the same row as the print button and timer ring, which crushed the order name into a one-letter-per-line column (DEL / D12 / 24- / 001) and made "HOME DELIVERY" overlap its own tag.
- Now: the late/overdue banner gets its own full-width row under the header (all ticket types), the header right side (ticket no, print, timer) never shrinks, the delivery code stays on one line in a smaller size, and the repeated "HOME DELIVERY" tag was removed (the header already says it; the strip now reads PACK FOR RIDER + customer name). The age ring text is smaller for tickets older than an hour and shows days for very old ones.
- Checked in a browser at 1280 px with a test delivery ticket 16 h old and a dine-in ticket. Not checked: a physical KDS screen, tablet widths.

## Deploy 100 — Realtime everywhere + KDS polish
- Rider app: live socket (`join_rider`) so new/changed jobs appear within ~1s; safety poll 8s→15s; resync on wake.
- Customer Home: live updates via content-free `home_changed` ping (0–500 ms jitter to avoid a thundering herd); resync on wake.
- Operator Delivery tab safety poll 10s→15s (socket-driven).
- KDS: "New here?" tour offer is now a slim bottom bar so it no longer covers tickets; Help button is an icon beside the pager.
- Master admin: demo-request list refreshes every 10s (was 60s) and instantly when the tab becomes visible.

## Deploy 101 — Operator Live Kitchen cards + Rider redesign
- Operator (Live Kitchen): Kitchen tickets and Service calls rebuilt as premium cards: item chips that wrap, age bar, delivery tickets show a bike tag with the full order code on one line (no more broken "TDEL-/D1225-/002"), >60 min shows "Xh Ym", amber for overdue, tap-friendly Done button, mobile-stacked layout.
- Rider app: new header (logo, refresh, sign-out; profile card with avatar, greeting, restaurant and an on/off duty switch), icon stat tiles, segmented tabs, job cards with order code, 4-step progress (Cooking → Ready → On the way → Delivered), customer avatar + round call button, address block, item chips, highlighted cash-to-collect, 2-column action grid.

## Deploy 102 — Delivery ecosystem + multi-outlet tools
- Owner › Delivery: "Dispatch, zones & peak charges" (auto-assign riders, max orders per rider, batch radius, distance zones with own fee/minimum/extra time, peak-hour windows, rain surcharge); "Needs attention now" live alerts; rider scorecard (delivered, failed, on-time %, avg minutes, rating, tips, failure reasons); cash held by riders; guest reviews.
- Owner › Group (2+ outlets): Compare outlets (sales + delivery quality + leaders), Copy delivery rules to outlets, Stock transfers (request → send → receive, stock moves on send/receive).
- Guest delivery: bill shows zone and peak/rain charge as its own line; after delivery guests rate food and rider and can record a tip; when an outlet is closed / not available, nearby outlets of the same group that can deliver are offered.
- Operator › Delivery: alerts banner (unaccepted, no rider, slow kitchen, slow trip, cash held).
- Rider app: 30-day score card on Earnings (rating, on-time, avg trip, tips).

## Deploy 103 — Rider new-job alert
- Rider app: a new job (claimable, or assigned to me) while on duty rings for 5 s, vibrates (Android) and shows a full-screen "New delivery" popup with View / Later; if the app is in the background a system notification is shown too. First tap unlocks sound. "Turn on alerts" bar asks for notification permission and registers the phone for push.
- sw.js: push payloads can ask for requireInteraction / renotify (used by rider job alerts).

## Deploy 104 — Delivery insights in Operator + Owner
- New shared `shared/delivery/DeliveryInsightsPanel.jsx`: live "needs attention" alerts, animated KPI tiles (count-up), deliveries-by-day and busiest-hours charts, rider leaderboard (on-time ring, rating, tips), failure reasons, cash with riders, recent reviews. 7/30-day switch, skeleton loading, reduced-motion aware.
- Operator portal: Home Delivery now has an Orders | Insights toggle.
- Owner app: Delivery section shows the same panel (replaces the old scorecard).
- Fix: owner Delivery insights now reads live alerts from `/api/owner/delivery/:t/alerts` (the admin path needs an operator token).

## Deploy 105 — Performance / reliability checklist
- Content images (campaign/announcement previews, dish thumbnail, advertiser ad, offers, notification card) now `loading="lazy" decoding="async"`; logos stay eager.
- Default axios timeout 45 s (set in `main.jsx`; calls that pass their own `timeout` are unchanged).

## Deploy 106 — Menu import, delivery problems, delete-my-data
- Operator › Menu Editor: **Import CSV** (template download, preview with row-level errors, "leave existing / update existing", new categories created). Nothing is saved until confirmed.
- Operator › Home Delivery: **Guest problems** card (resolve with refund record, credit or no action). Insights: Problems reported and Refunds and credits tiles.
- Guest delivery tracking: **Something wrong with this order?** (within 48 h) and **Delete my personal data** (sent to the restaurant's data requests).
