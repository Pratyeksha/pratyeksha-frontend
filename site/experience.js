// Body of /landing/experience. Static, readable without JavaScript; lab.js brings each demo to life. All figures are labelled sample data.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TICKETS = [['T7', 'Table 7', '2 items', 'new'], ['T3', 'Table 3', '4 items', 'new'], ['T12', 'Table 12', '3 items', 'cook'], ['PK', 'Pickup 41', '1 item', 'ready']];
const COLS = [['new', 'New'], ['cook', 'Cooking'], ['ready', 'Ready']];
const ROLES_AV = [['O', 'Owner'], ['C', 'Chef'], ['W', 'Waiter'], ['B', 'Cashier']];
const STATS = [
  ['Orders today', 184, 'Sample', 'Dine-in 112 \u00b7 Takeaway 49 \u00b7 Delivery 23'],
  ['Average bill', 412, '\u20b9', 'Lunch \u20b9388 \u00b7 Dinner \u20b9441'],
  ['Table turns', 63, 'Sample', 'Fastest 38 min \u00b7 Slowest 74 min'],
];
const RANK = [['Butter Naan', 94], ['Paneer Tikka', 81], ['Masala Chai', 77], ['Veg Biryani', 58], ['Cold Coffee', 41]];

export function experienceBody() {
  return `
<section class="xh sec--night" id="ex-hero" aria-labelledby="h1">
  <canvas class="xh-gl" id="xgl" aria-hidden="true"></canvas>
  <div class="wrap xh-in">
    <div class="xh-copy">
      <span class="eyebrow">Experience</span>
      <h1 id="h1" class="x3d" data-x3d>Software your whole team will <em>enjoy</em> using.</h1>
      <p class="lead" data-speakable>Everything below is a live demo. Drag it, swipe it, hold it, break it apart. Built for <span class="flap" data-flap='["restaurants","caf\u00e9s","bakeries","cloud kitchens"]'>restaurants</span>.</p>
      <div class="xh-actions"><a class="btn btn--primary" href="/landing/demo">Book a private demo</a>
        <button class="btn btn--ghost xmotion" type="button" id="xmotion" aria-pressed="false">Less motion: <b>off</b></button></div>
      <p class="xnote">Prefer a calmer page? Switch motion off here, or use your device\u2019s reduce-motion setting. Both are respected everywhere on this site.</p>
    </div>
    <div class="xh-art" aria-hidden="false">
      <div class="xh-logo"><canvas id="xplogo" width="520" height="520" role="img" aria-label="The Pratyeksha mark drawn as a cloud of points that follows your pointer."></canvas><img class="xh-logo-fb" src="__MARK__" alt="Pratyeksha mark" width="240" height="240"></div>
      <div class="fl fl--a glass" data-depth="22"><b>Table 7</b><span>New order \u00b7 2 items</span></div>
      <div class="fl fl--b glass" data-depth="38"><b>Kitchen</b><span>Ready in 12 min</span></div>
      <div class="fl fl--c glass" data-depth="14"><b>Bill paid</b><span>UPI \u00b7 confirmed</span></div>
    </div>
  </div>
</section>

<section class="sec xe" id="ex-explode" aria-labelledby="ex-explode-h">
  <div class="xe-track">
    <div class="xe-stick wrap">
      <div class="xe-copy"><span class="eyebrow">Inside one order</span><h2 id="ex-explode-h">One tap, <em>four layers</em>.</h2>
        <p class="lead">Scroll and the order breaks apart into what actually happens. Then it snaps back together.</p></div>
      <div class="xe-stage" aria-hidden="false">
        <ol class="xe-layers" aria-label="The four layers of an order">
          <li class="xl xl--1" data-i="0"><i>Guest</i><div><b>Scans and orders</b><span>No app. QR to menu in two seconds.</span></div></li>
          <li class="xl xl--2" data-i="1"><i>Kitchen</i><div><b>Ticket appears</b><span>Course by course, with a timer.</span></div></li>
          <li class="xl xl--3" data-i="2"><i>Floor</i><div><b>Staff are told</b><span>Ready, assign, serve.</span></div></li>
          <li class="xl xl--4" data-i="3"><i>Owner</i><div><b>Numbers update</b><span>Sales, stock and cost, live.</span></div></li>
        </ol>
      </div>
    </div>
  </div>
</section>

<section class="xz" id="ex-zoom" aria-labelledby="ex-zoom-h">
  <div class="xz-track"><div class="xz-stick">
    <h2 id="ex-zoom-h" class="xz-title">Zoom into <em>the day</em>.</h2>
    <div class="xz-scenes">
      <article class="zs" data-z="0"><b>Guests</b><p>Scan, browse, order.</p><i class="door"></i></article>
      <article class="zs" data-z="1"><b>Kitchen</b><p>Cook in the right order.</p><i class="door"></i></article>
      <article class="zs" data-z="2"><b>Floor</b><p>Serve at the right moment.</p><i class="door"></i></article>
      <article class="zs" data-z="3"><b>Owner</b><p>Know the day by evening.</p></article>
    </div>
  </div></div>
</section>

<section class="sec" id="ex-compare" aria-labelledby="ex-compare-h"><div class="wrap">
  <span class="eyebrow">Before and after</span><h2 id="ex-compare-h">From <em>notebooks</em> to one live screen.</h2>
  <p class="lead">Drag the divider, or use the arrow keys on the slider.</p>
  <div class="xc" id="cmp" style="--p:50%">
    <div class="xc-after"><div class="xc-lab">With Pratyeksha</div><ul><li><b>Table 7</b> order in \u00b7 2 items</li><li><b>Kitchen</b> Ready in 12 min</li><li><b>Bill</b> Paid by UPI</li><li><b>Stock</b> Paneer low, reorder</li></ul></div>
    <div class="xc-before"><div class="xc-lab">Today, on paper</div><ul><li>Order shouted across the room</li><li>Chit lost behind the counter</li><li>Bill added up by hand</li><li>Stock counted at closing</li></ul></div>
    <div class="xc-handle" aria-hidden="true"><i></i></div>
    <label class="xc-r"><span class="vh">Compare before and after</span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after" data-cmp></label>
  </div></div></section>

<section class="sec sec--night xp" id="ex-play" aria-labelledby="ex-play-h"><div class="wrap">
  <span class="eyebrow">Playground</span><h2 id="ex-play-h">Type and images that <em>respond</em>.</h2>
  <div class="xp-grid">
    <article class="xp-card"><h3>Magnetic type</h3><p class="mag" data-mag aria-label="Move your pointer over the letters">Relish every order</p><small>Letters step away from your pointer.</small></article>
    <article class="xp-card"><h3>Gravity headline</h3><div class="grav" data-grav><p class="grav-t" aria-label="Orders fall into place">Orders fall into place</p></div>
      <div class="xp-btns"><button class="btn btn--ghost btn--sm" type="button" data-grav-drop>Drop the letters</button><button class="btn btn--ghost btn--sm" type="button" data-grav-reset>Put them back</button></div><small>Flick them around with your pointer.</small></article>
    <article class="xp-card xp-spot" data-spot><h3>Spotlight reveal</h3><div class="spot-box"><p class="spot-a">A restaurant is rooms, tables and timing.</p><p class="spot-b" aria-hidden="true">Behind every order is a person who is hungry.</p></div><small>Move your pointer like a torch. Without one: \u201cBehind every order is a person who is hungry.\u201d</small></article>
    <article class="xp-card"><h3>Liquid distortion</h3><div class="liq" data-liq><svg viewBox="0 0 240 150" role="img" aria-label="A stylised order card that ripples as you move over it or scroll"><defs><filter id="liqf" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" id="liqd"/></filter></defs><g filter="url(#liqf)"><rect x="8" y="8" width="224" height="134" rx="18" fill="#d3bfa2"/><rect x="24" y="26" width="110" height="12" rx="6" fill="#15120e"/><rect x="24" y="50" width="170" height="8" rx="4" fill="#966e42"/><rect x="24" y="68" width="150" height="8" rx="4" fill="#966e42"/><rect x="24" y="104" width="64" height="24" rx="12" fill="#15120e"/></g></svg></div><small>Ripples with your pointer and with scrolling.</small></article>
    <article class="xp-card xp-wide"><h3>Dither burst</h3><canvas class="dith" id="xdith" width="640" height="240" role="img" aria-label="The Pratyeksha mark made of tiny dots that burst into streaks of light and re-form"></canvas><div class="xp-btns"><button class="btn btn--ghost btn--sm" type="button" data-dith>Burst it</button></div></article>
    <article class="xp-card"><h3>Image displacement</h3><div class="disp" data-disp><svg viewBox="0 0 240 150" role="img" aria-label="A stylised dish photo that bends toward your pointer"><defs><filter id="dispf"><feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="1" seed="8" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="0" xChannelSelector="R" yChannelSelector="B" id="dispd"/></filter><radialGradient id="dg" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#e6d0a8"/><stop offset="1" stop-color="#7a5830"/></radialGradient></defs><g filter="url(#dispf)"><rect width="240" height="150" fill="#1c1915"/><circle cx="120" cy="78" r="58" fill="url(#dg)"/><circle cx="120" cy="78" r="38" fill="none" stroke="#f2ece1" stroke-opacity=".5" stroke-width="2"/><circle cx="104" cy="68" r="9" fill="#a3412d"/><circle cx="134" cy="88" r="11" fill="#2f6b4f"/></g></svg></div><small>The picture leans where you point.</small></article>
  </div></div></section>

<section class="sec xlab" id="ex-lab" aria-labelledby="ex-lab-h"><div class="wrap">
  <span class="eyebrow">Interaction lab</span><h2 id="ex-lab-h">Small touches that <em>save a tap</em>.</h2>
  <p class="lead">Each one has a keyboard alternative. Nothing here changes real data.</p>
  <div class="lab-grid">
    <article class="lc lc--board"><h3>Drag, select, move</h3>
      <p class="hint">Drag a ticket between columns. Click to select several, then move them together. Or use the buttons: no dragging needed.</p>
      <div class="board" id="board" role="group" aria-label="Order tickets in three columns">
        ${COLS.map(([k, n]) => `<section class="bcol" data-col="${k}" aria-label="${n}"><h4>${n} <span class="bn" data-bn="${k}">0</span></h4><div class="bdrop">${TICKETS.filter((t) => t[3] === k).map(([id, a, b]) => `<button class="tk" type="button" data-id="${id}" data-col="${k}" aria-pressed="false"><b>${a}</b><span>${b}</span></button>`).join('')}</div></section>`).join('')}
      </div>
      <div class="bbar" id="bbar" hidden><span data-sel>0 selected</span><button class="btn btn--sm btn--ghost" type="button" data-move="cook">Move to Cooking</button><button class="btn btn--sm btn--ghost" type="button" data-move="ready">Mark ready</button><button class="btn btn--sm btn--ghost" type="button" data-clear>Clear</button></div>
    </article>

    <article class="lc"><h3>Swipe, undo</h3><p class="hint">Swipe a row left, or use its buttons. Undo is always one tap away.</p>
      <ul class="srows" id="srows">${['Cold Coffee \u00d7 2', 'Veg Biryani \u00d7 1', 'Masala Chai \u00d7 3'].map((t, i) => `<li class="swr" data-i="${i}"><div class="sr-act"><span>Remove</span></div><div class="sr-row"><span>${t}</span><button class="sr-x" type="button" aria-label="Remove ${t}">Remove</button></div></li>`).join('')}</ul></article>

    <article class="lc"><h3>Alerts that stack</h3><p class="hint">Alerts pile up neatly. Hover or focus the pile to fan it out.</p>
      <button class="btn btn--primary btn--sm" type="button" id="toastBtn">Send a test alert</button><div class="tstack" id="tstack" role="status" aria-live="polite"></div></article>

    <article class="lc"><h3>People, not logins</h3><p class="hint">Hover or focus to fan out the team.</p>
      <div class="avs" tabindex="0" aria-label="Team: owner, chef, waiter and cashier">${ROLES_AV.map(([i, n], k) => `<span class="av" style="--k:${k}" title="${n}">${i}<em>${n}</em></span>`).join('')}</div></article>

    <article class="lc"><h3>Switches and holds</h3>
      <label class="swl"><span>Show Marathi labels</span><button class="tsw" type="button" role="switch" aria-checked="false" id="swMr"><i></i></button></label>
      <button class="hold" type="button" id="hold" aria-describedby="hold-h"><span class="hold-fill" aria-hidden="true"></span><span class="hold-t">Hold to clear the table</span></button><small id="hold-h">Hold the button (or hold Space) for one second. Let go early and it drains back.</small>
      <button class="heart" type="button" id="heart" aria-pressed="false" aria-label="Save this dish"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><defs><clipPath id="hc"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.3 5c2 0 3.5 1 4.7 2.6C12.2 6 13.700 5 15.700 5 19 5 21.100 8.400 21.600 11.800 19.500 16.400 12 21 12 21z"/></clipPath></defs><rect class="hw" x="-2" y="26" width="28" height="30" fill="#a3412d" clip-path="url(#hc)"/><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.3 5c2 0 3.5 1 4.7 2.6C12.2 6 13.700 5 15.700 5 19 5 21.100 8.400 21.600 11.800 19.500 16.400 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></article>

    <article class="lc"><h3>Buttons that report</h3>
      <button class="btn btn--primary pbtn" type="button" id="pbtn"><span class="pb-l">Send to kitchen</span><i class="pb-bar" aria-hidden="true"></i></button>
      <p class="copyrow"><span>hello@pratyeksha</span><button class="cpy" type="button" id="cpy" aria-label="Copy the email address"><svg class="c1" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><svg class="c2" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button></p>
      <p class="bellrow"><button class="bell" type="button" id="bell" aria-label="New order alerts: 0"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.500 2H4.500z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/></svg><b class="bd" id="bd">0</b></button><span>Tap the bell to simulate a new order.</span></p></article>

    <article class="lc"><h3>Pull to refresh</h3><p class="hint">Pull the list down. Or press Refresh.</p>
      <div class="ptr" id="ptr"><div class="ptr-ind" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="50" stroke-dashoffset="50" id="ptrc"/></svg></div>
        <ul class="ptr-list" id="ptrl"><li>Table 4 \u00b7 order served</li><li>Table 9 \u00b7 bill requested</li><li>Pickup 38 \u00b7 packed</li></ul></div><button class="btn btn--ghost btn--sm" type="button" id="ptrb">Refresh</button></article>

    <article class="lc"><h3>Edit in place</h3><p class="hint">Click the name and type. The menu card updates as you type, and is remembered.</p>
      <div class="inl"><h4 class="inl-name" id="inl" contenteditable="true" role="textbox" aria-label="Your caf\u00e9 name" spellcheck="false">Your Caf\u00e9</h4><div class="inl-card"><b id="inlm">Your Caf\u00e9</b><span>Menu \u00b7 Table 5</span><i>Masala Chai \u20b930</i></div></div></article>

    <article class="lc"><h3>Menus from the button</h3><p class="hint">This menu grows from the button you pressed.</p>
      <div class="pop"><button class="btn btn--ghost btn--sm" type="button" id="popb" aria-haspopup="menu" aria-expanded="false">Table actions</button><ul class="pop-m" id="popm" role="menu" hidden><li role="none"><button role="menuitem" type="button">Move table</button></li><li role="none"><button role="menuitem" type="button">Split bill</button></li><li role="none"><button role="menuitem" type="button">Print bill</button></li></ul></div></article>

    <article class="lc lc--wide"><h3>Choices that adapt</h3><p class="hint">Pick what you run. The next choices change to suit it.</p>
      <div class="adapt" id="adapt"><fieldset class="opts"><legend>I run a</legend><div class="opts-row">${['Restaurant', 'Caf\u00e9', 'Cloud kitchen'].map((o, i) => `<label class="opt"><input type="radio" name="ad-type" value="${o}"${i === 0 ? ' checked' : ''}><span>${o}</span></label>`).join('')}</div></fieldset>
        <fieldset class="opts" id="adMods"><legend>Useful for you (pick any)</legend><div class="opts-row" id="adRow"></div></fieldset><p class="adsum" id="adsum" aria-live="polite"></p></div></article>
  </div></div></section>

<section class="sec sec--night xd" id="ex-dash" aria-labelledby="ex-dash-h"><div class="wrap">
  <span class="eyebrow">Live numbers</span><h2 id="ex-dash-h">Charts that <em>move with the day</em>.</h2>
  <p class="lead">Sample data, for illustration. Your own numbers appear in the owner app.</p>
  <div class="xd-stats" id="xstats">${STATS.map(([n, v, u, d], i) => `<button class="stat" type="button" aria-expanded="false" aria-controls="sd${i}"><span class="stat-n">${esc(n)}</span><b class="stat-v" data-odo="${v}" data-unit="${esc(u === '\u20b9' ? '\u20b9' : '')}">${u === '\u20b9' ? '\u20b9' : ''}${v}</b><i class="stat-c" aria-hidden="true"></i><span class="stat-d" id="sd${i}" hidden>${esc(d)}</span></button>`).join('')}</div>
  <div class="xd-grid">
    <figure class="ch"><figcaption>Sales through the day <span class="tg" role="group" aria-label="Chart type"><button type="button" class="on" data-ct="area" aria-pressed="true">Area</button><button type="button" data-ct="line" aria-pressed="false">Line</button><button type="button" data-ct="bar" aria-pressed="false">Bars</button></span></figcaption>
      <svg id="cmorph" viewBox="0 0 400 180" role="img" aria-label="Sample sales through the day, switchable between area, line and bar charts"></svg>
      <div class="scrub"><label class="vh" for="scr">Scrub through the day</label><input id="scr" type="range" min="0" max="11" value="6" aria-valuetext="1 pm"><output id="scro" aria-live="polite"></output></div></figure>
    <figure class="ch"><figcaption>Best sellers <button type="button" class="tg1" id="rankb">Re-rank</button></figcaption><ol class="rank" id="rank">${RANK.map(([n, v]) => `<li data-n="${esc(n)}" data-v="${v}"><span>${esc(n)}</span><i style="--w:${v}%"></i><b>${v}</b></li>`).join('')}</ol></figure>
    <figure class="ch"><figcaption>Orders, live</figcaption><svg id="live" viewBox="0 0 400 140" role="img" aria-label="A live line of sample order counts that updates every few seconds"></svg></figure>
    <figure class="ch ch--rad"><figcaption>Daily goal</figcaption><div class="rads"><svg viewBox="0 0 120 120" role="img" aria-label="Sample progress ring, 72 percent of the daily goal"><circle cx="60" cy="60" r="48" class="rbg"/><circle cx="60" cy="60" r="48" class="rfg" id="rfg" pathLength="100"/></svg><b id="rpct">72%</b></div></figure>
    <figure class="ch ch--wide"><figcaption>Busy hours <span class="sub">hover or focus a cell</span></figcaption><div class="heat" id="heat" role="grid" aria-label="Sample busy hours by weekday and hour"></div><p class="heat-tip" id="heatTip" role="status" aria-live="polite">Pick a cell to see its sample count.</p></figure>
    <figure class="ch ch--globe"><figcaption>Where it can run <span class="sub">drag to spin, wheel or pinch to zoom</span></figcaption><canvas id="globe" width="420" height="420" role="img" aria-label="An interactive globe. Drag to rotate it. Regions highlight when you point at them, with sample values."></canvas><p class="heat-tip" id="gTip" role="status" aria-live="polite">Illustrative regions and values.</p></figure>
  </div></div></section>

<section class="sec xk" id="ex-cards" aria-labelledby="ex-cards-h"><div class="wrap">
  <span class="eyebrow">Cards and depth</span><h2 id="ex-cards-h">Flip it, <em>rotate it</em>, open it.</h2>
  <div class="xk-row">
    <div class="car" id="car" aria-label="Product cards, swipe or use the arrow buttons" role="region" tabindex="0">
      <div class="car-in" id="carin">${[['Guest menu', 'Dishes, photos, 3D and AR where a dish has a model.', 'Scan. Browse. Order.'], ['Kitchen', 'A ticket for every order, with timers.', 'Cook in the right order.'], ['Operator', 'Tables, billing and stock in one place.', 'Run the floor.'], ['Owner app', 'Sales, cost and profit on your phone.', 'Know the day.'], ['Multi-outlet', 'Every outlet, one view.', 'Grow calmly.']].map(([t, b, f], i) => `<article class="kc" data-i="${i}"><div class="kc-in"><div class="kc-f"><b>${t}</b><span>${f}</span><button class="kc-flip" type="button" aria-label="Flip ${t} card to read more">Flip</button></div><div class="kc-b"><p>${b}</p><button class="kc-flip" type="button" aria-label="Flip ${t} card back">Back</button></div></div></article>`).join('')}</div>
      <div class="car-btns"><button class="btn btn--ghost btn--sm" type="button" data-car="-1" aria-label="Previous card">\u2190</button><button class="btn btn--ghost btn--sm" type="button" data-car="1" aria-label="Next card">\u2192</button></div>
    </div>
    <div class="rot" id="rot"><div class="rot-in" id="rotin"><div class="rf rf--front"><i></i><b>Menu</b><span>Masala Chai</span><span>Butter Naan</span></div><div class="rf rf--back"><b>Kitchen</b><span>Ticket 12</span></div><div class="rf rf--side"></div></div><small>Drag to rotate the phone. Arrow keys work too.</small><button class="btn btn--ghost btn--sm" type="button" id="rotb" aria-label="Spin the phone">Spin</button></div>
  </div>
  <div class="xk-row xk-row--2">
    <div class="morph"><svg viewBox="0 0 200 200" role="img" aria-label="A shape that slowly morphs between a circle, a rounded square and a leaf"><path id="mpath" fill="#966e42" opacity=".9"/></svg></div>
    <div class="shared"><h3>Open a card</h3><div class="shared-grid" id="shared">${[['Menu', 'Dishes, categories, availability.'], ['Billing', 'GST invoices and split bills.'], ['Stock', 'Ingredients, recipes, costs.']].map(([t, b]) => `<button class="sc" type="button" data-t="${t}" data-b="${b}"><b>${t}</b><span>Open</span></button>`).join('')}</div></div>
  </div>
</div></section>

<section class="sec sec--tint" id="ex-end" aria-labelledby="ex-end-h"><div class="wrap two two--top">
  <div><span class="eyebrow">Pulling past the end</span><h2 id="ex-end-h">Even the <em>edges</em> feel alive.</h2><p class="lead">Scroll past the end of this page, or past the end of the card row, and it stretches and settles back.</p></div>
  <div class="prose"><p>Motion should explain what is happening, never get in the way. Everything on this page respects your device\u2019s reduce-motion setting, can be switched off above, and has a keyboard path.</p><p><a class="btn btn--primary" href="/landing/demo">See it with your own menu</a></p></div>
</div></section>`;
}
