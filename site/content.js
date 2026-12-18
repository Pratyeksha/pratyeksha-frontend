// All copy for the Pratyeksha marketing site, in one place. Written from the product feature guide; every claim here describes something the
// product does. Plain data: pages are built from this by render.js. Edit text here, never in the templates.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const LEGAL = require('./legal.json');

export const BRAND = {
  name: 'Pratyeksha',
  tagline: 'Visualize. Order. Relish.',
  email: 'hello.pratyeksha@gmail.com',
  phones: [
    { display: '+91 87676 22654', tel: '+918767622654', wa: '918767622654' },
    { display: '+91 86050 15294', tel: '+918605015294' },
  ],
  city: 'Kolhapur', region: 'Maharashtra', country: 'IN',
  instagram: 'https://www.instagram.com/pratyeksha.io/',
  updated: '2026-12-12',
};

export const NAV = [
  { href: '/landing/features', label: 'Features' },
  { href: '/landing/restaurants', label: 'Restaurants' },
  { href: '/landing/cafes', label: 'Cafés' },
  { href: '/landing/experience', label: 'Experience' },
  { href: '/landing#faq', label: 'FAQ' },
  { href: '/landing/about', label: 'About' },
];

// Where each kind of person signs in. These pages are private apps, not part of the marketing site.
export const SIGN_IN = [
  { href: '/owner', label: 'Owner app', hint: 'Sales, profit and alerts' },
  { href: '/operator', label: 'Manager portal', hint: 'Orders, billing and stock' },
  { href: '/kitchen', label: 'Kitchen display', hint: 'Live tickets' },
];

export const PAGES = {
  home: {
    path: '/landing',
    title: 'Pratyeksha: One System for Your Restaurant or Café',
    description: 'QR ordering, kitchen display, GST billing, stock, staff and guest marketing in one live system for restaurants and cafés. No app for guests. English and Marathi.',
  },
  features: {
    path: '/landing/features',
    title: 'Features: QR Ordering, Kitchen Display, Billing, Stock | Pratyeksha',
    description: 'Every feature in the five Pratyeksha modules: guest discovery, QR menu and ordering, kitchen display, manager portal and the owner app, explained in plain language.',
  },
  experience: {
    path: '/landing/experience',
    title: 'Experience Pratyeksha: Live Interactive Demos | Pratyeksha',
    description: 'Try Pratyeksha in motion: drag kitchen tickets, swipe orders, watch a live dashboard and explore the product in 3D. Every demo on this page is interactive.',
  },
  restaurants: {
    path: '/landing/restaurants',
    title: 'Restaurant Software: Tables, Kitchen, Billing & Profit | Pratyeksha',
    description: 'Run a restaurant from one screen: table floor map, course-by-course kitchen, split bills, Swiggy and Zomato orders, GST invoices, stock costing and live profit.',
  },
  cafes: {
    path: '/landing/cafes',
    title: 'Café Software: Orders, Pickup, Stock & Regulars | Pratyeksha',
    description: 'Built for cafés: guests order from the table, pickup and waitlist, chai-time reminders, wastage and stock tracking, happy hours and regulars who come back.',
  },
  about: {
    path: '/landing/about',
    title: 'About Pratyeksha: Built in Kolhapur for Indian Restaurants & Cafés',
    description: 'Pratyeksha is a restaurant and café system crafted in Kolhapur, Maharashtra: GST billing, UPI payments, English and Marathi, built for how Indian kitchens really run.',
  },
  demo: {
    path: '/landing/demo',
    title: 'Book a Private Demo | Pratyeksha',
    description: 'See Pratyeksha with your own menu. Book a private demo for your restaurant or café and we will show the modules that matter most to you.',
  },
  privacy: {
    path: '/privacy',
    title: 'Privacy Policy | Pratyeksha',
    description: 'How Pratyeksha collects, uses and protects information across its website, product enquiries and customer-facing experiences.',
  },
  terms: {
    path: '/terms',
    title: 'Terms of Service | Pratyeksha',
    description: 'The terms that govern access to the Pratyeksha website, platform information, demos and related services.',
  },
  thanks: {
    path: '/thank-you',
    title: 'Thank you | Pratyeksha',
    description: 'We have received your request. We reply within one working day, and you can message us on WhatsApp if it is urgent.',
    noindex: true,
  },
};

// Facts that stay true across the site. Used in the key-facts table, the About page, llms.txt and structured data.
export const FACTS = [
  ['What it is', 'A restaurant and café management system: QR ordering, kitchen display, billing, inventory, staff and guest marketing in one live system'],
  ['Who it is for', 'Restaurants, cafés, bakeries, bistros and quick-service outlets, including businesses with several outlets'],
  ['Guest app', 'Nothing to install. Guests scan a table code and the menu opens in their browser'],
  ['Languages', 'Menu in English and Marathi; spoken dish descriptions in English, Hindi and Marathi'],
  ['Billing', 'GST tax invoices with CGST and SGST, service charge, tips, split bills and discount approvals'],
  ['Payments', 'UPI through Google Pay, PhonePe and Paytm to your own UPI ID, plus cash and card. Staff confirm every payment'],
  ['Delivery platforms', 'Swiggy and Zomato orders reach the same kitchen screen (needs your platform connection)'],
  ['Works on', 'Any modern phone, tablet or computer browser. The owner app installs like an app, with no app store'],
  ['Made in', 'Kolhapur, Maharashtra, India'],
];

export const MODULES = [
  {
    id: 'discovery', no: '01', name: 'CustomerHome', kind: 'Discovery', who: 'Guests, before they arrive',
    tagline: 'Get found by hungry people nearby.',
    promise: 'A public "where should I eat?" page. Guests discover your restaurant or café, see what is on today and reach you in a tap.',
    groups: [
      ['Find', [
        ['Nearest first', 'With permission, places sort by distance, so people close to you see you first.'],
        ['Search that forgives', 'Search by place, area or dish. A typo gets "Did you mean…" and voice search is built in.'],
        ['Filters that matter', 'Live offers, reservations or pickup. Sort by distance, offers or opening hours.'],
        ['Surprise me', 'A shuffle button turns indecision into discovery.'],
      ]],
      ['Decide', [
        ['Open now, at a glance', 'Open, closing soon, closed and happy-hour badges save guests a wasted trip.'],
        ['Your own page', 'Photo, pitch, cuisines, price for two, map, directions and one-tap WhatsApp.'],
        ['Today\u2019s special and events', 'Shown on your tile and removed by themselves when they end.'],
        ['3D dishes', 'Guests rotate a dish and even place it on their own table through the camera.'],
      ]],
      ['Convert', [
        ['Deals guests claim', 'A guest claims with their number and consent. You get a one-time code to honour and a lead who wants to hear from you.'],
        ['Reserve, waitlist, pickup', 'Action buttons appear for whatever you offer.'],
        ['Yours to run', 'Edit your page, hours and specials in the owner app. See views, calls, directions and claims, and download your leads.'],
      ]],
    ],
    extras: ['English and Marathi', 'Works offline with the last saved list', 'Built-in table QR scanner', 'Save, share, report a problem'],
    benefit: 'New guests walk in because they found you, with no ad spend.',
  },
  {
    id: 'menu', no: '02', name: 'Menu App', kind: 'Ordering', who: 'Guests, at the table',
    tagline: 'A waiter who never gets busy.',
    promise: 'Guests scan the table code and everything opens in their browser: browse, order, call for service, get the bill and pay. Nothing to install.',
    groups: [
      ['Open and browse', [
        ['Scan and go', 'Tamper-proof table codes. No app, no account, no waiting to be noticed.'],
        ['One table, one bill', 'The first guest orders and others browse. A manager can unlock a table if a phone is lost.'],
        ['Welcome back', 'Regulars see their last order and tap Order again.'],
        ['Search, filters, favourites', 'Smart and voice search, Most ordered, Chef\u2019s picks, Under \u20b9150, a veg toggle and hearts.'],
        ['Allergy filter', 'Ten allergens can be hidden from the menu. The choice stays on the guest\u2019s own phone.'],
        ['Dishes with a story', 'Photo, ingredients, spice, serves, half or full price, 3D view and a spoken description in English, Hindi or Marathi.'],
      ]],
      ['Order and track', [
        ['A tray with notes', '"Less spicy, no onion" reaches the kitchen exactly as written.'],
        ['Pairings and combos', '"Goes well with your order" lifts the bill without a pushy waiter.'],
        ['Safe to send', 'A dish that has run out is caught before the order leaves the table.'],
        ['Live tracking', 'Received, in the kitchen, ready, with the number of orders ahead.'],
        ['Change of mind', 'Modify within two minutes and the chef sees what was replaced. Cancel while the kitchen has not started.'],
        ['Service bell', 'Water, plates, cleaning or something else lands on the manager\u2019s screen with the table number.'],
      ]],
      ['Bill and beyond', [
        ['A bill guests trust', 'Your team applies offers. Guests see every line, service charge and the CGST and SGST split before they pay.'],
        ['UPI in two taps', 'Google Pay, PhonePe or Paytm open with your name and the exact amount. QR, tip and equal split too.'],
        ['"I\u2019ve paid"', 'Staff are alerted to confirm. Payment problems reach the manager so nobody is left stuck.'],
        ['Tax invoice on the phone', 'A proper GST invoice as a PDF.'],
        ['Reviews that help', '4 and 5 stars are guided to Google. Lower ratings come privately to you.'],
        ['Waitlist, pickup, reservations', 'Live queue position, pickup slot and token, bookings with an optional pre-order.'],
      ]],
    ],
    extras: ['Banners and happy hours', 'Points, rewards and gift cards', 'Birthday offers', 'Guests can delete their data'],
    benefit: 'Higher bills, fewer mistakes, fewer order-takers and faster table turns.',
  },
  {
    id: 'kitchen', no: '03', name: 'Kitchen Display', kind: 'Kitchen', who: 'Chefs and the kitchen team',
    tagline: 'Silence the shouting.',
    promise: 'A live screen for any tablet, TV or computer. It replaces paper slips, shouted orders and sticky notes.',
    groups: [
      ['Tickets', [
        ['Live tickets', 'Table, dishes, portions, notes and a ticket number. The source is labelled: Dine-in, Pickup, Swiggy or Zomato.'],
        ['Heard, not just seen', 'A different chime for dine-in and delivery, and spoken announcements of every ticket.'],
        ['Allergy alerts', 'A bold red "Guest avoids\u2026" on the ticket. One feature that can prevent a serious incident.'],
        ['Changes and cancellations', 'Modified orders are flagged. A cancelled ticket tells the kitchen to stop cooking.'],
      ]],
      ['Pace', [
        ['Timers you tune', 'Delayed and Overdue levels you set, a late filter, oldest or newest first.'],
        ['Course by course', 'Later courses wait until the chef taps Fire course.'],
        ['Prep queue', 'Total quantity of each dish across open tickets, for batch cooking.'],
        ['Sections and stations', 'Grill, fry, bar. Set once and shared by every kitchen screen.'],
        ['86 in two taps', 'Mark a dish unavailable with a reason. It vanishes from guest menus at once.'],
      ]],
      ['Learn', [
        ['Speed panel', 'Tickets done, average clear time, pending, late and longest wait.'],
        ['Wastage log', 'Ingredient, quantity, reason and rupee cost, with a 30-day trend and a monthly report.'],
        ['Built for service', 'Full screen, stays awake, warns if the connection drops and recovers by itself.'],
      ]],
    ],
    extras: ['Optional paper slip', 'Recall the last ticket', 'Private notes on tickets', 'Separate kitchen login'],
    benefit: 'No lost orders, faster service, a safer kitchen and less waste.',
  },
  {
    id: 'operator', no: '04', name: 'Operator Portal', kind: 'Operations', who: 'Manager, cashier and floor staff',
    tagline: 'The control room.',
    promise: 'One screen for your manager, cashier and floor team to run orders, billing, menu, stock, staff and the daily close.',
    groups: [
      ['Floor and orders', [
        ['Live floor map', 'Drag tables to match your room. Join tables, unlock a table, take a quick reservation.'],
        ['Alerts that sound', 'Bill requests, pickups, reservations, UPI payments claimed or failed.'],
        ['Swiggy and Zomato', 'Accept straight to the kitchen or reject with a reason. Mark ready for the rider.'],
        ['Counter queue', 'Waitlist, pickups and reservations in one place.'],
      ]],
      ['Billing and money', [
        ['Bills guests trust', 'Review, apply offers, send. Settle by cash, UPI, card or a split that must add up.'],
        ['Discount guardrails', 'Presets, written reasons and a manager PIN above the limit you choose.'],
        ['Service charge, tips, gift cards', 'Waive a service charge with approval. Tips stay out of revenue. Redeem gift cards, reward codes and deal codes.'],
        ['Daily close', 'Cash expected versus cash counted. A gap needs a written reason.'],
        ['GST invoices', 'Print, bulk download, export. Voids need your PIN and show as credit notes.'],
      ]],
      ['Menu, cost and stock', [
        ['Menu editor', 'English and Marathi names, prices, half or full, courses and combos. Hide a dish in a tap, or let it hide itself when stock runs out.'],
        ['Recipes', 'Cost per serving, food cost and margin. Every sale deducts stock automatically.'],
        ['Inventory', 'Average cost, price-spike warnings, use-first expiry and reorder predictions.'],
        ['Purchasing', 'Purchase orders shared on WhatsApp, goods received into stock, a supplier ledger.'],
      ]],
      ['People, guests and growth', [
        ['Staff and payroll', 'Roster, attendance with overtime, payroll with absent deductions and salary slips.'],
        ['Guest book', 'Profiles, favourite dishes and segments, built from every bill.'],
        ['Marketing that is measured', 'Scheduled banners, offers (percent, flat, free item, happy hour) and notification campaigns with results.'],
        ['Back office', 'Supplier bills, running costs, licence renewals, equipment service dates and shift handover notes.'],
        ['Insights and an AI coach', 'Dead hours, a menu matrix, delivery commission, a break-even tracker, a daily to-do list and questions answered in plain words.'],
      ]],
    ],
    extras: ['Audit trail of every change', 'Staff PIN sign-in', 'Approved bills are final', 'Duplicate settlement blocked'],
    benefit: 'The whole place from one screen, with leaks caught early.',
  },
  {
    id: 'owner', no: '05', name: 'Owner App', kind: 'Insight', who: 'You, the owner',
    tagline: 'The truth about your business, in your pocket.',
    promise: 'Live sales, profit and alerts on your phone, for one outlet or many. It installs like an app, with no app store.',
    groups: [
      ['Know', [
        ['Dashboard', 'Revenue against yesterday, live tables, gross profit, target progress, low stock and break-even today.'],
        ['Profit and loss', 'From revenue through GST, food cost, payroll, expenses and commission to net profit.'],
        ['All outlets', 'Today and this month across every outlet you own.'],
        ['Menu intelligence', 'An action for every dish. Reprice or hide it from the app.'],
      ]],
      ['Stay compliant', [
        ['GST ready', 'Totals, annual turnover against the composition limit, invoice register, GSTR-1 and 3B data, one tap to your accountant.'],
        ['Reports', 'A daily closing report emailed at 11 PM, plus weekly, monthly, inventory, dish, staff and GST reports.'],
      ]],
      ['Stay in control', [
        ['Alerts inbox', 'Low stock, revenue dips, large discounts, kitchen delays, staff absence and GST reminders.'],
        ['Remote controls', 'Announce to every table, 86 a dish in an emergency, change a price.'],
        ['Guests who matter', 'Returning versus at-risk guests, one-tap win-back offers, birthdays and privacy requests.'],
        ['Settings', 'Targets, hours, UPI details, location, manager PIN and service charge.'],
      ]],
    ],
    extras: ['Separate owner login', 'Password reset by email', 'Support and ideas inside the app', 'Installs on the home screen'],
    benefit: 'You stop waiting for end-of-month spreadsheets. You open one app and see the truth.',
  },
];

export const JOURNEY = [
  ['Discovery', 'Priya is hungry. She finds your caf\u00e9 on CustomerHome, sees today\u2019s special and a live offer, and taps Directions.'],
  ['At the table', 'She scans the code on table 5. The menu opens in her language, with photos, spice levels and veg marks.'],
  ['Choosing', 'She hides dishes with peanuts, listens to a spoken description of your signature dish and adds a suggested drink.'],
  ['The kitchen', 'One tap sends it. The ticket appears with her table, an allergy warning, a chime and a timer.'],
  ['Service', 'She needs water. She taps the bell and your manager sees a service call for table 5.'],
  ['The bill', 'She asks for the bill. Your manager applies an offer and sends it. She pays with Google Pay in two taps.'],
  ['Afterwards', 'A GST invoice arrives on her phone. Stock is already deducted and the day\u2019s profit is already updated on yours.'],
];

export const SAFEGUARDS = [
  ['Manager PIN', 'Big discounts, voids and manual stock changes need your PIN, above limits you set.'],
  ['Cash that adds up', 'The drawer is counted every night. A gap cannot be closed without a written reason.'],
  ['Approved bills are final', 'The amount a guest was shown is exactly the amount charged. Duplicate settlement is blocked.'],
  ['An audit trail', 'Every important change is recorded: who, when and what.'],
  ['Separate logins', 'Owner, manager and kitchen sign in separately, so staff never see your finances.'],
  ['Guest privacy', 'Allergy choices stay on the guest\u2019s phone, and guests can delete their data. Rewards can sit behind a one-time code.'],
];

export const COMPARE = [
  ['Reconcile cash, UPI and card at midnight', 'The payment split updates live as each table settles'],
  ['Call the kitchen to ask what is running low', 'Stock health and predicted run-outs on one screen'],
  ['Export orders to Excel to guess food cost', 'Food cost calculated from recipes and real purchase prices'],
  ['Chase your accountant for GST numbers', 'Invoice register and GST summary one tap away'],
  ['Learn a dish is unpopular after months', 'Menu intelligence flags dead dishes and thin margins'],
  ['Hear about a problem the next day', 'Alerts arrive the moment something goes wrong'],
];

export const ROLES = [
  ['Owner', 'See sales, profit, stock and problems live. Decide with facts. Control discounts, voids and approvals with a PIN.'],
  ['Manager', 'One screen for the floor, bills, menu, stock, staff and the daily close. Fewer calls, less paperwork.'],
  ['Cashier', 'Bills prepared in advance, offers and tax applied correctly, split payments that must add up.'],
  ['Waiter', 'No order-taking from memory. Service calls arrive with the table number, leaving time for hospitality.'],
  ['Chef', 'Clear tickets, allergy warnings, spoken announcements, timers and a way to record wastage.'],
  ['Guest', 'A beautiful menu, no waiting to order, a clear bill, easy payment and a proper invoice.'],
];

export const STEPS = [
  ['Book a demo', 'Tell us about your restaurant or café and what slows you down. We show the modules that matter most.'],
  ['Get your account', 'We create your account and you set up your owner login.'],
  ['Load your menu', 'Add dishes with prices, photos, veg marks, allergens and Marathi names.'],
  ['Place the table codes', 'Every table gets its own code. Guests scan it to order.'],
  ['Connect payments', 'Add your UPI ID so guests can pay from the bill.'],
  ['Add recipes and rules', 'Start with your top sellers to see real margins. Set hours, targets, discount limit and PIN.'],
  ['Go live', 'Train the team in a short session and watch your first day appear on your phone.'],
];

// Answer first, then detail. These are also the FAQPage structured data, so keep each answer short, factual and complete on its own.
export const FAQ = [
  ['What is Pratyeksha?', 'Pratyeksha is a restaurant and café management system made of five connected modules: a guest discovery page, a QR menu and ordering app, a kitchen display, a manager portal and an owner app. Orders, billing, stock, staff and marketing share one live set of information, so nothing is typed twice.'],
  ['Is Pratyeksha for cafés as well as restaurants?', 'Yes. It is built for both. Restaurants get a table floor map, course-by-course cooking and split bills. Cafés get pickup, a waitlist, quick re-orders, happy hours, and stock and wastage tracking for perishables. The same five modules serve both.'],
  ['Do my guests need to download an app?', 'No. Guests scan the code on the table and the menu opens in their phone browser. There is nothing to install and no account to create. Only the owner app can optionally be added to a home screen, and it needs no app store.'],
  ['How does QR table ordering work?', 'Each table has its own tamper-proof code. A guest scans it, browses the menu, and sends the order. The ticket appears on the kitchen screen with the table number, notes and any allergy warning. The guest can track progress, call for service, ask for the bill and pay from the same page.'],
  ['Does Pratyeksha handle GST billing?', 'Yes. Every bill is a GST tax invoice with CGST and SGST shown, and service charge if you use one. The owner app keeps an invoice register, GSTR-1 and GSTR-3B data and an annual turnover tracker, and can email them to your accountant. Your accountant should verify them before filing.'],
  ['Can guests pay by UPI?', 'Yes. Guests pay through Google Pay, PhonePe or Paytm, which open with your name and the exact amount filled in, or by QR. Money goes to your own UPI ID. Staff confirm every payment before a table is closed. Pratyeksha records and reconciles payments but is not a payment gateway.'],
  ['Does it work with Swiggy and Zomato?', 'Yes, once your delivery-platform connection is set up. Swiggy and Zomato orders appear on the manager\u2019s screen to accept or reject, then on the kitchen display labelled by source. Your reports show delivery revenue, the commission taken and your net.'],
  ['Which languages does it support?', 'The guest menu works in English and Marathi, and dishes can have names and ingredients in both. Spoken dish descriptions are available in English, Hindi and Marathi where the guest\u2019s phone supports them.'],
  ['How does it stop discount misuse and cash gaps?', 'You set a discount limit and a manager PIN. Anything above the limit, and optionally any void, needs the PIN. Every day ends with a cash-drawer check, and a gap cannot be closed without a written reason. Every important change is recorded in an audit trail.'],
  ['Can I run more than one outlet?', 'Yes. Each outlet has its own login, and the owner app\u2019s All outlets page adds up today and this month across every outlet you are signed in to, with one tap to switch outlet.'],
  ['What if my internet connection drops?', 'Live orders need an internet connection. If it drops, the guest menu shows the last saved menu and says it is offline, and the kitchen screen warns that tickets may be out of date. Everything catches up by itself when the connection returns.'],
  ['What happens to my data if I stop my subscription?', 'Access is paused and nothing is deleted. Your menu, orders, customers, reports and settings are kept exactly as they were, and everything switches back on once renewal is confirmed. Reminders and a grace period come first.'],
  ['How much does Pratyeksha cost?', 'Pricing depends on your restaurant or café and the modules you need, so it is confirmed by the Pratyeksha team after a short conversation. Book a private demo or send a message and we will reply with a clear quote.'],
  ['How long does setup take?', 'It depends on your menu and team. The steps are short: create your account, load your menu, place the table codes, connect your UPI ID and train your team. A demo is the best way to see how quickly you could go live.'],
];

export const PERSONAS = {
  restaurants: {
    path: '/landing/restaurants',
    eyebrow: 'For restaurants',
    h1: 'Run the whole restaurant from <em>one calm screen</em>.',
    lead: 'From the first scan to the nightly cash close, Pratyeksha keeps the floor, the kitchen, the cashier and you looking at the same live picture.',
    pains: [
      ['Tables and timing', 'A live floor map shows every table: free, seated, bill pending, held for a booking. Join tables for big parties and see the average table turn.'],
      ['A kitchen that keeps pace', 'Course-by-course cooking, stations, prep totals and timers you set. The chef fires courses when the table is ready.'],
      ['Bills without arguments', 'Split payments that must add up, tips kept out of revenue, a service charge you can waive with approval, and GST invoices every time.'],
      ['Delivery without chaos', 'Swiggy and Zomato orders land on the same screens, labelled by source, with your net after commission in the reports.'],
      ['Control while you are away', 'A manager PIN for discounts and voids, a nightly cash check and an audit trail. Multi-outlet owners see every outlet together.'],
      ['Know what a plate really earns', 'Recipes turn stock into cost per serving, food cost and margin, and a menu matrix tells you which dishes to promote or drop.'],
    ],
    modulesTitle: 'What a restaurant uses every day',
    picks: [
      ['Live floor map and counter queue', 'operator'],
      ['Courses, stations and prep queue', 'kitchen'],
      ['Split bills, discount PIN, daily close', 'operator'],
      ['Reservations with pre-order', 'menu'],
      ['Profit and loss, all outlets', 'owner'],
    ],
    faq: [
      ['Can my kitchen cook course by course?', 'Yes. Dishes can be assigned to course 1 to 4. Later courses wait on the ticket until the chef taps Fire course, so starters go first and mains follow at the right moment.'],
      ['Can I take reservations and a waitlist?', 'Yes. Guests can reserve a table with an optional pre-order, or join a waitlist and see their live queue position. Your team confirms bookings and assigns tables from the counter queue.'],
      ['Can I see the profit of each dish?', 'Yes. Link a recipe to a dish and Pratyeksha shows cost per serving, food cost and margin using your latest ingredient prices, and deducts stock on every sale.'],
    ],
  },
  cafes: {
    path: '/landing/cafes',
    eyebrow: 'For cafés',
    h1: 'A café that runs itself between the <em>rush and the refill</em>.',
    lead: 'Fast orders, regulars who come back and stock that never surprises you. Pratyeksha keeps a small team calm when the counter fills up.',
    pains: [
      ['Order from the table or the counter', 'Guests scan, order and pay from their seat. Pickup orders have a time slot and a token, and guests are notified when theirs is ready.'],
      ['A line that does not feel long', 'A waitlist shows each group their live position and lets them pre-order while they wait, so food comes soon after they sit.'],
      ['Regulars, remembered', 'Returning guests see their last order and tap Order again. Points, rewards, gift cards and birthday offers bring them back.'],
      ['Slow hours, fixed', 'Insights show your dead hours. Run a happy hour or a scheduled banner there and watch the result in the campaign numbers.'],
      ['Perishables under control', 'Use-first expiry, price-spike warnings and a wastage log with reasons and rupee cost show where money leaks.'],
      ['A small team, supported', 'Simple attendance, payroll with absent deductions, salary slips and shift handover notes. Drinks, snacks and packaged items sit in their own catalogue.'],
    ],
    modulesTitle: 'What a café uses every day',
    picks: [
      ['Menu app with Order again and pairings', 'menu'],
      ['Pickup, waitlist and quick re-orders', 'menu'],
      ['Wastage log and use-first expiry', 'kitchen'],
      ['Happy hours, banners and campaigns', 'operator'],
      ['Daily closing report to your inbox', 'owner'],
    ],
    faq: [
      ['Can guests order for pickup at a café?', 'Yes. Guests choose a pickup time slot, pre-order from the menu and receive a pickup token. Your team marks it ready and the guest is notified.'],
      ['Does it remind guests about chai and snack time?', 'Yes. Pratyeksha sends meal-time reminders for breakfast, lunch, evening snacks, dinner and late night, in English and Marathi, only to guests who allowed notifications and only for restaurants and cafés that trade at that time.'],
      ['Can I track drinks, snacks and packaged items?', 'Yes. An extra-items catalogue holds cold drinks, snacks, ice cream and packaged goods with price, cost and stock, and they appear as separate lines on the bill.'],
    ],
  },
};

export const ABOUT = {
  h1: 'Built in Kolhapur for the way <em>Indian kitchens</em> really run.',
  lead: 'Pratyeksha was crafted in Kolhapur, Maharashtra, for people who love good food and for the people who serve it.',
  paras: [
    'Most restaurant software was designed for somewhere else. Indian cafés and restaurants run on GST billing, UPI payments, delivery platforms, two languages on the menu and a manager who is also the cashier, the buyer and the host.',
    'Pratyeksha starts from that reality. A guest scans a code and orders in English or Marathi. The kitchen hears the ticket. The manager bills with the right tax and a PIN-protected discount. Stock goes down, profit updates and the owner sees the truth on a phone.',
    'The name comes from a Sanskrit word for what is seen directly, in front of your eyes. That is the idea: a restaurant owner should see the business as it happens, not weeks later. We build for that, and keep it simple enough for a busy team to use on day one.',
  ],
  values: [
    ['See it live', 'Sales, stock, kitchen speed and cash as they happen, not at month end.'],
    ['Simple on a busy night', 'Every screen is built for people with their hands full.'],
    ['Honest numbers', 'Profit from real recipes and real purchase prices, never a rule of thumb.'],
    ['Respect for guests', 'No app to install, no forced account, data that guests can delete.'],
  ],
};

export const BUSINESS_TYPES = ['Caf\u00e9 / Coffee Shop', 'Restaurant', 'QSR / Fast Food', 'Bakery / Bistro', 'Cloud Kitchen', 'Multi-outlet Business'];
export const CONSENT_VERSION = '2026-09-24';
