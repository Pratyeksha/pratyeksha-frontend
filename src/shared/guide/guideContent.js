/* Product Guide content. One registry per role. Every entry describes something that exists in that module's screens.
   item: { id, title, summary, steps[], tip?, keywords[], tab? (where "Take me there" goes) }
   tour: ordered spotlight steps. `target` is a CSS selector; if it is not on screen the card is shown centred.
   `tab` is passed to the module's navigate() before the step is shown. */

const nav = (key) => `nav[aria-label="Main"] a[href$="/${key}"]`;

const OWNER = {
  label: 'Owner app',
  intro: 'Your restaurant at a glance: sales, kitchen, stock, staff and guests. Everything here is read from live data.',
  sections: [
    { id: 'overview', title: 'Overview', items: [
      { id: 'dashboard', tab: 'dashboard', title: 'Dashboard', summary: 'Live sales, tables and kitchen at a glance.', steps: ['Open Dashboard from the menu.', 'The top cards show today against your target.', 'Tap a card or chart to see what is behind the number.'], tip: 'Set your daily target in Settings so the cards can show progress.', keywords: ['sales', 'today', 'live', 'home', 'target'] },
      { id: 'alerts', tab: 'alerts', title: 'Alerts', summary: 'What needs your attention right now.', steps: ['Open Alerts.', 'Go through the list from the top; the most urgent items come first.'], keywords: ['attention', 'warning', 'notification', 'urgent'] },
      { id: 'group', tab: 'group', title: 'All outlets', summary: 'Compare every outlet and add new ones.', steps: ['Open All outlets.', 'Compare outlets side by side.', 'Use the add option to create another outlet.'], keywords: ['multi', 'branch', 'compare', 'outlet', 'chain'] },
      { id: 'insights', tab: 'insights', title: 'Executive Insights', summary: 'A one-page snapshot across every part of the business.', steps: ['Open Executive Insights.', 'Read it top to bottom for a quick weekly review.'], keywords: ['summary', 'overview', 'snapshot', 'executive'] },
    ] },
    { id: 'money', title: 'Money', items: [
      { id: 'revenue', tab: 'revenue', title: 'Revenue & Sales', summary: 'Where the money comes from, and how you are pacing.', steps: ['Open Revenue & Sales.', 'Pick the period you want to look at.', 'Compare against the previous period.'], keywords: ['sales', 'income', 'revenue', 'period'] },
      { id: 'pnl', tab: 'pnl', title: 'P&L', summary: 'Profit after food cost, staff and GST.', steps: ['Open P&L.', 'Choose the month.', 'Read profit from top (revenue) to bottom (net).'], keywords: ['profit', 'loss', 'margin', 'cost', 'gst'] },
      { id: 'compliance', tab: 'compliance', title: 'Compliance & GST', summary: 'GST totals, invoice register and filing exports.', steps: ['Open Compliance & GST.', 'Pick the month.', 'Download the export for your accountant.'], keywords: ['gst', 'tax', 'invoice', 'filing', 'export', 'accountant'] },
      { id: 'business', tab: 'business', title: 'Business Insights', summary: 'Sales rhythm, bill and party mix, tables, repeat guests and what sells together.', steps: ['Open Business Insights.', 'Scroll through each card; every card explains what it measures.'], keywords: ['rhythm', 'busy', 'peak', 'repeat', 'combo', 'tables'] },
      { id: 'reports', tab: 'reports', title: 'Reports & Exports', summary: 'Download daily, weekly and monthly reports.', steps: ['Open Reports & Exports.', 'Choose daily, weekly or monthly.', 'Download the file.'], keywords: ['download', 'csv', 'pdf', 'excel', 'report'] },
    ] },
    { id: 'operations', title: 'Operations', items: [
      { id: 'menu', tab: 'menu', title: 'Menu Intelligence', summary: 'Which dishes earn, which ones to fix or drop.', steps: ['Open Menu Intelligence.', 'Look at the dishes flagged to fix or drop first.'], keywords: ['dish', 'menu', 'profit', 'popular', 'drop'] },
      { id: 'inventory', tab: 'inventory', title: 'Inventory & Stock', summary: 'Stock health, run-out forecasts and wastage.', steps: ['Open Inventory & Stock.', 'Check items marked low or about to run out.', 'Review wastage to see what is being thrown away.'], keywords: ['stock', 'wastage', 'ingredients', 'run out', 'forecast'] },
      { id: 'kitchen', tab: 'kitchen', title: 'Kitchen Performance', summary: 'Prep times, delays and live tickets.', steps: ['Open Kitchen Performance.', 'Compare prep times with yesterday and last week.', 'Live tickets show what the kitchen is cooking now.'], tip: 'Served and billed tickets drop off the live list automatically.', keywords: ['prep', 'delay', 'ticket', 'kds', 'live'] },
      { id: 'staff', tab: 'staff', title: 'Staff & Payroll', summary: 'Attendance, salaries and top performers.', steps: ['Open Staff & Payroll.', 'Review attendance for the month.', 'Check salaries before payday.'], keywords: ['attendance', 'salary', 'payroll', 'employee', 'performance'] },
    ] },
    { id: 'guests', title: 'Guests & growth', items: [
      { id: 'customers', tab: 'customers', title: 'Customers', summary: 'Who comes back, and who is slipping away.', steps: ['Open Customers.', 'Look at regulars and at guests who have stopped visiting.'], keywords: ['guest', 'repeat', 'loyal', 'churn', 'regular'] },
      { id: 'storefront', tab: 'storefront', title: 'Storefront & Deals', summary: 'How your place looks on the guest home page, and the guests it brings in.', steps: ['Open Storefront & Deals.', 'Preview how your card looks to guests.', 'Manage the deals shown on it.'], keywords: ['deal', 'offer', 'listing', 'card', 'cover'] },
      { id: 'listing', tab: 'listing', title: 'Guest Discovery', summary: 'How guests find and see your restaurant.', steps: ['Open Guest Discovery.', 'See views and visits that came from the guest home page.'], keywords: ['views', 'discover', 'visibility', 'listing'] },
      { id: 'growth', tab: 'growth', title: 'Why Pratyeksha', summary: 'What Pratyeksha does for you, compared with doing it by hand.', steps: ['Open Why Pratyeksha.', 'Read how each feature saves time.'], keywords: ['value', 'benefits'] },
    ] },
    { id: 'account', title: 'Account', items: [
      { id: 'help', tab: 'help', title: 'Help & feedback', summary: 'Contact support, suggest an idea, and rate Pratyeksha.', steps: ['Open Help & feedback.', 'Raise a support request, share an idea or leave a rating.'], keywords: ['support', 'contact', 'idea', 'feedback', 'rating'] },
      { id: 'settings', tab: 'settings', title: 'Settings', summary: 'Targets, hours, alerts, payments and password.', steps: ['Open Settings.', 'Set your daily target and opening hours.', 'Opening hours also decide the reservation and pickup times guests can pick, if you choose to show them.'], keywords: ['hours', 'target', 'password', 'payments', 'alerts', 'holiday', 'closed'] },
    ] },
  ],
  tour: [
    { title: 'Welcome to your owner app', body: 'A 1-minute look around. You can leave any time and reopen this from Help, or press ? on your keyboard.' },
    { target: 'nav[aria-label="Main"]', title: 'Every area is in this menu', body: 'Overview, Money, Operations, Guests & growth and Account. On a phone, tap More in the bottom bar.' },
    { tab: 'dashboard', target: nav('dashboard'), title: 'Start at the Dashboard', body: 'Live sales, tables and kitchen. Check this first each morning.' },
    { tab: 'revenue', target: nav('revenue'), title: 'Money', body: 'Revenue, P&L and GST live together so month-end is a download, not a project.' },
    { tab: 'kitchen', target: nav('kitchen'), title: 'Kitchen Performance', body: 'Prep times and live tickets. Served and billed tickets do not stay on this list.' },
    { tab: 'settings', target: nav('settings'), title: 'Settings', body: 'Set your daily target, opening hours and alerts here.' },
    { target: '[data-guide="launcher"]', title: 'Help is always here', body: 'Search any feature, or replay this tour, from the Help button or by pressing ?.' },
  ],
};

const OPERATOR = {
  label: 'Operator portal',
  intro: 'The counter and floor: live kitchen, billing, bookings, stock and the day close.',
  sections: [
    { id: 'ops', title: 'Operations', items: [
      { id: 'pending', tab: 'pending', title: 'Live Kitchen', summary: 'Orders waiting, in progress and ready, as they come in.', steps: ['Open Live Kitchen.', 'New orders appear at the top.', 'Mark them as they progress; the badge on the tab shows how many are waiting.'], keywords: ['orders', 'kitchen', 'pending', 'kot', 'ticket'] },
      { id: 'billing', tab: 'billing', title: 'Billing Hub', summary: 'Settle tables, pickups and counter orders.', steps: ['Open Billing Hub.', 'Pick the table or order.', 'Review the bill, apply what is needed and settle it.'], keywords: ['bill', 'settle', 'payment', 'invoice', 'table', 'pickup', 'counter'] },
      { id: 'dayclose', tab: 'dayclose', title: 'Daily Close', summary: 'Wrap up the day and check the totals.', steps: ['Open Daily Close at the end of service.', 'Check the totals before closing.'], keywords: ['close', 'end of day', 'cash', 'summary'] },
      { id: 'opssuite', tab: 'opssuite', title: 'Ops Suite', summary: 'Day-to-day operating tools in one place.', steps: ['Open Ops Suite.', 'Choose the tool you need.'], keywords: ['tools', 'operations'] },
      { id: 'payables', tab: 'payables', title: 'Payables', summary: 'Supplier bills and their due dates.', steps: ['Open Payables.', 'The badge counts unpaid bills.'], keywords: ['supplier', 'bills', 'due', 'vendor'] },
      { id: 'compliance', tab: 'compliance', title: 'Compliance', summary: 'Licences and certificates with expiry dates.', steps: ['Open Compliance.', 'The badge counts items about to expire.'], keywords: ['licence', 'license', 'fssai', 'expiry', 'certificate'] },
      { id: 'equipment', tab: 'equipment', title: 'Equipment', summary: 'Track equipment and when it was last serviced.', steps: ['Open Equipment.', 'The badge counts items that need service.'], keywords: ['service', 'maintenance', 'machine'] },
      { id: 'shiftlog', tab: 'shiftlog', title: 'Shift Log', summary: 'Notes and handover between shifts.', steps: ['Open Shift Log.', 'Write what the next shift should know.'], keywords: ['handover', 'notes', 'shift'] },
      { id: 'menu', tab: 'menu', title: 'Menu Editor', summary: 'Edit dishes, prices and availability.', steps: ['Open Menu Editor.', 'Edit a dish or switch it off when it runs out.', 'The badge counts unavailable dishes.'], keywords: ['dish', 'price', 'available', 'item', '86'] },
    ] },
    { id: 'intel', title: 'Intelligence', items: [
      { id: 'insights', tab: 'insights', title: 'Insights', summary: 'Sales and performance numbers.', steps: ['Open Insights.', 'Pick the period.'], keywords: ['analytics', 'sales', 'chart'] },
      { id: 'intelligence', tab: 'intelligence', title: 'AI Intelligence', summary: 'Suggestions generated from your own data.', steps: ['Open AI Intelligence.', 'Read the suggestions and decide what to act on.'], keywords: ['ai', 'suggestions', 'smart'] },
      { id: 'assist', tab: 'assist', title: 'Assist', summary: 'Ask questions and get help inside the portal.', steps: ['Open Assist.', 'Type your question.'], keywords: ['chat', 'help', 'ask'] },
      { id: 'audit', tab: 'audit', title: 'Audit', summary: 'A record of important actions.', steps: ['Open Audit.', 'Review who did what and when.'], keywords: ['log', 'history', 'voided', 'security'] },
    ] },
    { id: 'catalog', title: 'Catalog', items: [
      { id: 'inventory', tab: 'inventory', title: 'Inventory', summary: 'Ingredients and stock levels.', steps: ['Open Inventory.', 'The badge counts items with two days or less of stock left.'], keywords: ['stock', 'ingredients', 'purchase', 'procurement'] },
      { id: 'extras', tab: 'extras', title: 'Extra Items', summary: 'Add-ons guests can attach to dishes.', steps: ['Open Extra Items.', 'Create or edit an add-on.'], keywords: ['addon', 'add-on', 'extra', 'topping'] },
      { id: 'recipes', tab: 'recipes', title: 'Recipes', summary: 'Recipes and what each dish uses.', steps: ['Open Recipes.', 'Link ingredients to dishes.'], keywords: ['recipe', 'ingredient', 'cost'] },
    ] },
    { id: 'people', title: 'People & growth', items: [
      { id: 'management', tab: 'management', title: 'Management', summary: 'Team and management tools.', steps: ['Open Management.'], keywords: ['staff', 'team', 'manager'] },
      { id: 'customers', tab: 'customers', title: 'Customers', summary: 'Your guest list and their visits.', steps: ['Open Customers.'], keywords: ['guest', 'regular', 'crm'] },
      { id: 'marketing', tab: 'marketing', title: 'Marketing', summary: 'Announcements shown to guests.', steps: ['Open Marketing.', 'The badge counts announcements that are live.'], keywords: ['announcement', 'offer', 'promotion'] },
    ] },
    { id: 'tips', title: 'Quick tips', items: [
      { id: 'palette', title: 'Jump anywhere', summary: 'Open the command palette to jump to any tab.', steps: ['Press Ctrl/⌘ + K.', 'Type a tab name and press Enter.'], keywords: ['shortcut', 'search', 'palette', 'keyboard'] },
    ] },
  ],
  tour: [
    { title: 'Welcome to the operator portal', body: 'A 1-minute look around. Reopen it any time from Help, or press ? on your keyboard.' },
    { target: '.p-sidebar', title: 'All tabs are in the sidebar', body: 'Operations, Intelligence, Catalog and People & growth. Red badges tell you what needs action.' },
    { tab: 'pending', target: '.p-nav-btn[title="Live Kitchen"]', title: 'Live Kitchen', body: 'New orders arrive here. The badge is the number waiting.' },
    { tab: 'billing', target: '.p-nav-btn[title="Billing Hub"]', title: 'Billing Hub', body: 'Settle tables, pickups and counter orders here.' },
    { tab: 'dayclose', target: '.p-nav-btn[title="Daily Close"]', title: 'Daily Close', body: 'At the end of service, check the totals and close the day.' },
    { tab: 'inventory', target: '.p-nav-btn[title="Inventory"]', title: 'Inventory', body: 'Stock that is almost gone shows a badge here.' },
    { target: '[data-guide="launcher"]', title: 'Help is always here', body: 'Search any feature or replay this tour from the Help button, or press ?. Press Ctrl/⌘ + K to jump to any tab.' },
  ],
};

const KITCHEN = {
  label: 'Kitchen display',
  intro: 'The kitchen screen: tickets, stations, 86 list and wastage.',
  sections: [
    { id: 'board', title: 'The board', items: [
      { id: 'tickets', title: 'Tickets', summary: 'Every order the kitchen has to cook, newest and oldest clearly marked.', steps: ['New tickets appear on the board automatically.', 'Move a ticket forward as it is cooked.', 'On a phone, swipe or use the dots to move between tickets.'], keywords: ['order', 'ticket', 'kot', 'board', 'swipe'] },
      { id: 'stations', title: 'Stations', summary: 'Show only the tickets for your station.', steps: ['Pick a station at the top of the board.', 'Pick All to see everything again.'], keywords: ['station', 'filter', 'grill', 'section'] },
      { id: 'search', title: 'Search & dish filter', summary: 'Find a ticket, or show only tickets that contain one dish.', steps: ['Use the search box to find a ticket.', 'Tap a dish chip in the prep queue to show only tickets with that dish.'], keywords: ['search', 'dish', 'prep queue'] },
    ] },
    { id: 'stock', title: 'Stock & waste', items: [
      { id: 'eightysix', title: '86 a dish', summary: 'Mark a dish as unavailable with a reason, so it stops being ordered.', steps: ['Choose the dish to switch off.', 'Pick the reason, for example ran out.', 'Confirm.'], keywords: ['86', 'unavailable', 'ran out', 'sold out'] },
      { id: 'wastage', title: 'Wastage', summary: 'Log food that was thrown away.', steps: ['Open Wastage.', 'Use the Log tab to add an entry.'], keywords: ['waste', 'thrown', 'loss'] },
    ] },
  ],
  tour: [
    { title: 'Welcome to the kitchen display', body: 'A short look around. Reopen it from Help, or press ? on the keyboard.' },
    { target: '.kx-top', title: 'Top bar', body: 'Restaurant name, waiting count and quick actions.' },
    { target: '.kx-rail', title: 'Sections', body: 'Switch between the board and the other kitchen tools here. On a small screen open it with the menu button.' },
    { target: '.kx-main', title: 'The board', body: 'Tickets appear here as orders come in.' },
    { target: '[data-guide="launcher"]', title: 'Help is always here', body: 'Search any feature or replay this tour from the Help button.' },
  ],
};

const MANAGER = {
  label: 'Manager app',
  intro: 'A read-only view of revenue and profit for the outlets the owner gave you.',
  sections: [
    { id: 'reports', title: 'Reports', items: [
      { id: 'overview', title: 'Outlet overview', summary: 'Revenue and top dishes for your outlets.', steps: ['Sign in with your username, password and authenticator code.', 'Read the summary cards for each outlet.'], keywords: ['revenue', 'sales', 'outlet', 'top dishes', 'low stock'] },
      { id: 'finance', title: 'Profit and GST', summary: 'Revenue, GST, food cost and net profit for a month.', steps: ['Pick a month in the Profit and GST card.', 'Press the button beside the month picker to load it.', 'The last row is the total across your outlets.'], keywords: ['profit', 'gst', 'month', 'food cost'] },
      { id: 'readonly', title: 'Read-only access', summary: 'You can view but not change data.', steps: ['To see more outlets, ask the owner to change which outlets you can see.'], keywords: ['access', 'permission', 'outlets'] },
    ] },
  ],
  tour: [
    { title: 'Welcome, manager', body: 'You can see revenue and profit for your outlets. Reopen this from Help any time.' },
    { target: '[data-guide="launcher"]', title: 'Help is always here', body: 'Search any feature or replay this tour from the Help button.' },
  ],
};

const MASTER = {
  label: 'Master admin',
  intro: 'Platform control: leads, clients, QR, support, finance and communications.',
  sections: [
    { id: 'leads', title: 'Leads & Demos', items: [
      { id: 'demos', tab: 'demos', title: 'Demo requests', summary: 'Requests to see Pratyeksha.', steps: ['Open Demo requests.'], keywords: ['demo', 'lead', 'request'] },
      { id: 'crm', tab: 'crm', title: 'Lead CRM', summary: 'Track leads through your pipeline.', steps: ['Open Lead CRM.'], keywords: ['crm', 'pipeline', 'sales'] },
      { id: 'sales', tab: 'sales', title: 'Sales tools', summary: 'Material for selling.', steps: ['Open Sales tools.'], keywords: ['pitch', 'sales'] },
    ] },
    { id: 'tracking', title: 'Tracking', items: [
      { id: 'tracking', tab: 'tracking', title: 'Platform tracking', summary: 'Usage across the platform.', steps: ['Open Platform tracking.'], keywords: ['usage', 'analytics'] },
      { id: 'success', tab: 'success', title: 'Client success', summary: 'How each client is doing.', steps: ['Open Client success.'], keywords: ['health', 'retention'] },
      { id: 'discovery', tab: 'discovery', title: 'Discovery', summary: 'Guest discovery across the platform.', steps: ['Open Discovery.'], keywords: ['listing', 'guest'] },
    ] },
    { id: 'clients', title: 'Clients', items: [
      { id: 'clients', tab: 'clients', title: 'Client partners', summary: 'All restaurants on the platform.', steps: ['Open Client partners.'], keywords: ['tenant', 'restaurant', 'partner'] },
      { id: 'onboard', tab: 'onboard', title: 'Onboard client', summary: 'Add a new restaurant.', steps: ['Open Onboard client.', 'Fill in the details and create.'], keywords: ['new', 'add', 'create', 'tenant'] },
      { id: 'plans', tab: 'plans', title: 'Plans & trials', summary: 'Plans and trial periods.', steps: ['Open Plans & trials.'], keywords: ['subscription', 'trial', 'billing'] },
      { id: 'control', tab: 'control', title: 'Client control', summary: 'Per-client switches and access.', steps: ['Open Client control.'], keywords: ['access', 'suspend', 'modules'] },
      { id: 'documents', tab: 'documents', title: 'Documents', summary: 'Client documents.', steps: ['Open Documents.'], keywords: ['agreement', 'files'] },
    ] },
    { id: 'qr', title: 'QR', items: [
      { id: 'qrstudio', tab: 'qrstudio', title: 'QR Studio', summary: 'Design and print table QR codes.', steps: ['Open QR Studio.'], keywords: ['qr', 'poster', 'table', 'print'] },
      { id: 'qrstock', tab: 'qrstock', title: 'QR stands', summary: 'QR stand stock.', steps: ['Open QR stands.'], keywords: ['stand', 'inventory'] },
    ] },
    { id: 'support', title: 'Support', items: [
      { id: 'support', tab: 'support', title: 'Tickets & help', summary: 'Support tickets from clients.', steps: ['Open Tickets & help.'], keywords: ['ticket', 'support'] },
      { id: 'platform', tab: 'platform', title: 'Platform health', summary: 'How the platform is running.', steps: ['Open Platform health.'], keywords: ['status', 'uptime', 'errors'] },
    ] },
    { id: 'finance', title: 'Finance', items: [
      { id: 'finance', tab: 'finance', title: 'Finance', summary: 'Platform revenue.', steps: ['Open Finance.'], keywords: ['revenue', 'payments'] },
      { id: 'expenses', tab: 'expenses', title: 'Operating costs', summary: 'What it costs to run Pratyeksha.', steps: ['Open Operating costs.'], keywords: ['expenses', 'costs'] },
      { id: 'influencers', tab: 'influencers', title: 'Influencers', summary: 'Influencer partners.', steps: ['Open Influencers.'], keywords: ['referral', 'partners'] },
    ] },
    { id: 'comms', title: 'Communications', items: [
      { id: 'comms', tab: 'comms', title: 'Messages', summary: 'Messages to clients.', steps: ['Open Messages.'], keywords: ['message', 'whatsapp', 'email'] },
      { id: 'notifications', tab: 'notifications', title: 'Notifications', summary: 'Platform notifications.', steps: ['Open Notifications.'], keywords: ['push', 'alerts'] },
      { id: 'nudges', tab: 'nudges', title: 'Daily nudges', summary: 'Daily reminders sent to clients.', steps: ['Open Daily nudges.'], keywords: ['reminder'] },
    ] },
    { id: 'settings', title: 'Reports & settings', items: [
      { id: 'reports', tab: 'reports', title: 'Reports', summary: 'Platform reports.', steps: ['Open Reports.'], keywords: ['export'] },
      { id: 'settings', tab: 'settings', title: 'Settings', summary: 'Platform settings.', steps: ['Open Settings.'], keywords: ['config'] },
      { id: 'team', tab: 'team', title: 'Team & security', summary: 'Your team and their access.', steps: ['Open Team & security.'], keywords: ['team', 'security', '2fa', 'access'] },
    ] },
  ],
  tour: [
    { title: 'Welcome to master admin', body: 'A short look around. Reopen it from Help, or press ? on the keyboard.' },
    { target: '.p-sidebar', title: 'Navigation', body: 'Each entry opens a hub of related tabs.' },
    { target: '.p-hubbar', title: 'Hub tabs', body: 'Related tabs for the hub you are in appear along the top.' },
    { target: '[data-guide="launcher"]', title: 'Help is always here', body: 'Search any feature or replay this tour from the Help button.' },
  ],
};

const GUEST = {
  label: 'Guest app',
  intro: 'Find places, order from the table, book, join a waitlist or pick up.',
  sections: [
    { id: 'home', title: 'Finding places', items: [
      { id: 'search', title: 'Search', summary: 'Search restaurants by name.', steps: ['Type in the search bar at the top; it stays visible as you scroll.'], keywords: ['find', 'search', 'restaurant'] },
      { id: 'filters', title: 'Filters', summary: 'Narrow the list.', steps: ['Tap the filter button beside the search bar.', 'The number on it shows how many filters are on.'], keywords: ['filter', 'sort', 'veg'] },
      { id: 'categories', title: 'All, Café, Dine, Saved, Activity', summary: 'Quick category tiles.', steps: ['Tap a tile to filter the list.', 'Saved shows places you saved.', 'Activity opens your reservations, pickups and waitlist history, kept on this device for 30 days.'], keywords: ['cafe', 'dine', 'saved', 'favourite', 'activity', 'history', 'reservation'] },
      { id: 'offers', title: 'Offers', summary: 'Deals from restaurants. A restaurant with several offers shows one card; tap it to see all.', steps: ['Tap Offers in the bottom bar.', 'Tap a card to see every offer.'], keywords: ['deal', 'offer', 'discount'] },
      { id: 'language', title: 'Language', summary: 'Switch between English and Marathi.', steps: ['Tap Language in the bottom bar.'], keywords: ['marathi', 'english', 'translate'] },
      { id: 'scan', title: 'Scan', summary: 'Scan the QR code on your table to open the menu.', steps: ['Tap Scan in the bottom bar.', 'Point the camera at the table QR.'], keywords: ['qr', 'table', 'camera'] },
    ] },
    { id: 'services', title: 'At a restaurant', items: [
      { id: 'order', title: 'Order from the menu', summary: 'Browse dishes, add to cart and send the order.', steps: ['Open the restaurant menu.', 'Tap a dish to see details and add it.', 'Open the cart and place the order.'], keywords: ['menu', 'order', 'cart', 'dish', '3d'] },
      { id: 'reserve', title: 'Reserve a table', summary: 'Pick a date and time. Only days and times the restaurant is open are offered, when it shares its hours.', steps: ['Open the restaurant and tap Reserve.', 'Pick a day from the 14-day strip.', 'Pick party size and a time, then confirm.'], keywords: ['book', 'reservation', 'table', 'date', 'time'] },
      { id: 'waitlist', title: 'Join the waitlist', summary: 'Queue for a table without standing in line.', steps: ['Open the restaurant and tap Join the waitlist.', 'Enter your details and party size.'], keywords: ['queue', 'wait', 'line'] },
      { id: 'pickup', title: 'Order pickup', summary: 'Order ahead and collect.', steps: ['Open the restaurant and tap Order pickup.', 'Pick a pickup time within opening hours.'], keywords: ['takeaway', 'collect', 'pickup'] },
    ] },
  ],
  tour: [
    { title: 'Welcome to Pratyeksha', body: 'A quick look at how to find a place and use it. Reopen from the Help button.' },
    { target: '.pxh-searchdock', title: 'Search', body: 'Find a restaurant by name. This bar stays on screen as you scroll.' },
    { target: '.pxn', title: 'Language, Scan and Offers', body: 'Switch language, scan a table QR, or see offers.' },
    { target: '[data-guide="launcher"]', title: 'Help is always here', body: 'Tap Help any time to search for a feature.' },
  ],
};

const ADVERTISER = {
  label: 'Advertiser portal',
  intro: 'See how your ads are doing on Pratyeksha: views, clicks and the budget you have left. Only your own campaigns are shown.',
  sections: [
    { id: 'numbers', title: 'Your numbers', items: [
      { id: 'budget', title: 'Budget remaining', summary: 'What is left of your campaign budgets.', steps: ['Look at the large card at the top.', 'It adds up every campaign that has a budget, minus what has been spent so far.'], keywords: ['budget', 'remaining', 'spent', 'money', 'balance'] },
      { id: 'range', title: 'Choose a period', summary: 'Switch the chart and the recent totals between 7, 30 and 90 days.', steps: ['Tap 7d, 30d or 90d under the logo.'], keywords: ['days', 'period', 'range', 'date'] },
      { id: 'kpis', title: 'Views, clicks and click rate', summary: 'Views count once per visitor per hour. A click is counted when someone opens your link from the ad.', steps: ['Read the tiles under the budget card.', 'Click rate is clicks per 100 views.'], keywords: ['views', 'clicks', 'ctr', 'rate', 'impressions'] },
      { id: 'chart', title: 'Daily chart', summary: 'Views and clicks for each day.', steps: ['Open Performance from the bottom bar.', 'Hover (or touch and drag on a phone) to see a day\'s numbers.'], keywords: ['chart', 'graph', 'daily', 'trend'] },
    ] },
    { id: 'campaigns', title: 'Campaigns', items: [
      { id: 'campaign-cards', title: 'Campaign cards', summary: 'Each campaign shows its ad, status, results, budget used and dates.', steps: ['Open Campaigns from the bottom bar.', 'Live means it is showing now; Ended means its dates are over.', 'The bar shows how much of the budget is used.'], keywords: ['campaign', 'ad', 'live', 'ended', 'status', 'dates', 'cities'] },
      { id: 'sponsored', title: 'The Ad / Sponsored label', summary: 'Every ad is clearly marked so guests know it is paid.', steps: ['Your preview shows the AD tag and "Sponsored" text exactly as guests see it.'], keywords: ['sponsored', 'label', 'ad tag'] },
    ] },
    { id: 'account', title: 'Account', items: [
      { id: 'refresh', title: 'Refresh', summary: 'Load the latest numbers.', steps: ['Tap the gold Refresh button in the bottom bar, or the refresh icon at the top.'], keywords: ['refresh', 'update', 'latest'] },
      { id: 'install', title: 'Install the app', summary: 'Add the portal to your phone or computer.', steps: ['Tap Install App at the top when it shows.', 'On iPhone use Share, then Add to Home Screen.'], keywords: ['install', 'pwa', 'home screen', 'app'] },
      { id: 'contact', title: 'Contact Pratyeksha', summary: 'Questions about billing or changes to a campaign.', steps: ['Tap Contact at the bottom of the page.', 'Call, WhatsApp or email the team.'], keywords: ['contact', 'support', 'help', 'billing', 'change'] },
      { id: 'signout', title: 'Sign out', summary: 'Close your session on this device.', steps: ['Tap the sign-out icon at the top right.'], keywords: ['logout', 'sign out', 'exit'] },
    ] },
  ],
  tour: [
    { title: 'Welcome, advertiser', body: 'A quick look at your dashboard. Reopen it any time from the Help button.' },
    { target: '.adv-toolbar', title: 'Pick a period', body: 'Switch between the last 7, 30 and 90 days.' },
    { target: '.adv-hero-rem', title: 'Budget remaining', body: 'What is left across your campaigns, and what has been spent.' },
    { target: '.adv-kpis', title: 'Views and clicks', body: 'Views count once per visitor per hour; clicks are counted when your link is opened.' },
    { target: '.adv-float', title: 'Move around', body: 'Jump to Performance or Campaigns, or refresh the numbers.' },
    { target: '[data-guide="adv-contact"]', title: 'Need something changed?', body: 'Contact Pratyeksha for billing or campaign changes.' },
  ],
};

export const GUIDES = { advertiser: ADVERTISER, owner: OWNER, operator: OPERATOR, kitchen: KITCHEN, manager: MANAGER, master: MASTER, guest: GUEST };
