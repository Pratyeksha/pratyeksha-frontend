// Product mock-ups as HTML. Sample data only. Each is wrapped in <figure role="img" aria-label=...>: screen readers get one clear description
// and the decorative detail inside is hidden. Texts shown (Marathi toggle, allergy warning, GST split, floor states) mirror the real screens.
import { ic } from './icons.js';

const fig = (cls, label, inner, cap = '') =>
  `<figure class="shot ${cls}" role="img" aria-label="${label}"><div class="m-inner m-font" aria-hidden="true">${inner}</div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const status = (t = '9:41') => `<span class="ph-time">${t}</span><span class="ph-bat"></span>`;
const dish = (n) => `<span class="dish d${n}"></span>`;
const chili = (n) => `<span class="m-spec">${'\u25cf'.repeat(n)}</span>`;

export function phoneMenu() {
  return fig('', 'Menu app on a phone: a table 5 menu with search, filters, an allergy chip, dishes with prices and a tray bar to send the order to the kitchen.',
    `<div class="ph"><div class="ph-s">${status()}
      <div class="m-top"><span class="m-brand">Caf\u00e9 Aroma</span><span class="m-pill">Table 5</span><span class="m-lang"><b class="on">EN</b><b class="mr">\u092e\u0930</b></span></div>
      <div class="m-hello">Good afternoon \u00b7 <b>Chai time?</b></div>
      <div class="m-search">${ic('search')}Search dishes\u2026${ic('mic')}</div>
      <div class="m-chips"><span class="m-chip on">Veg</span><span class="m-chip">Most ordered</span><span class="m-chip">Chef\u2019s picks</span><span class="m-chip warn">Avoiding: peanuts \u00d7</span></div>
      <div class="m-h">Chef\u2019s picks</div>
      <div class="m-dish">${dish(5)}<div class="t"><strong><i class="veg"></i>Paneer Tikka</strong><small>Serves 2 \u00b7 ${chili(2)} <span class="m-star">CHEF\u2019S SPECIAL</span></small><div class="m-price">\u20b9280<span class="m-add">+ Add</span></div></div></div>
      <div class="m-dish">${dish(4)}<div class="t"><strong><i class="veg"></i>Masala Chai</strong><small>Goes well with your order</small><div class="m-price">\u20b960<span class="m-add">+ Add</span></div></div></div>
      <div class="m-dish">${dish(2)}<div class="t"><strong><i class="veg"></i>Dal Tadka</strong><small>Half \u20b9110 \u00b7 Full \u20b9180</small><div class="m-price">\u20b9180<span class="m-add">+ Add</span></div></div></div>
      <div class="m-tray"><div>3 items<small>Notes: less spicy</small></div><span>Send to kitchen ${ic('arrow')}</span></div>
    </div></div>`,
    'Illustrative screen');
}

export function phoneBill() {
  return fig('', 'Bill screen on a phone: itemised bill with offer, service charge and CGST and SGST, then Google Pay, PhonePe and Paytm buttons and an equal split.',
    `<div class="ph"><div class="ph-s">${status()}
      <div class="m-top"><span class="m-brand">Your bill</span><span class="m-pill">Table 5</span></div>
      <div class="m-status"><i></i>Final bill ready \u00b7 reviewed by staff</div>
      <div class="m-bill">
        <div class="r"><span>Paneer Tikka \u00d7 1</span><span>280.00</span></div>
        <div class="r"><span>Masala Chai \u00d7 2</span><span>120.00</span></div>
        <div class="r off"><span>Happy hour offer</span><span>\u221240.00</span></div>
        <div class="r mut"><span>Service charge 10%</span><span>36.00</span></div>
        <div class="r mut"><span>CGST 2.5%</span><span>9.90</span></div>
        <div class="r mut"><span>SGST 2.5%</span><span>9.90</span></div>
        <div class="tot"><span>Total</span><span>\u20b9415.80</span></div>
      </div>
      <div class="m-h">Pay with UPI</div>
      <div class="m-pay"><b class="on">GPay</b><b>PhonePe</b><b>Paytm</b></div>
      <div class="m-split">Split equally between <span>2 people \u00b7 \u20b9207.90 each</span></div>
      <div class="m-chips"><span class="m-chip">Tip \u20b920</span><span class="m-chip">\u20b950</span><span class="m-chip">No tip</span></div>
      <div class="m-inv">${ic('file')}GST invoice (PDF) arrives on your phone</div>
      <div class="m-cta">I\u2019ve paid</div>
    </div></div>`,
    'Illustrative screen');
}

export function phoneHome() {
  return fig('', 'CustomerHome on a phone: a search bar, filters for open now and offers, and nearby places with open status, distance and live offers.',
    `<div class="ph"><div class="ph-s">${status()}
      <div class="m-greet">Hungry? <em>We\u2019ve got you.</em></div>
      <div class="m-search">${ic('search')}Search places, areas or dishes${ic('mic')}</div>
      <div class="m-chips"><span class="m-chip on">Nearest</span><span class="m-chip">Open now</span><span class="m-chip">Offers</span><span class="m-chip">Reservations</span></div>
      <div class="m-place">${dish(4)}<div><strong>Caf\u00e9 Aroma</strong><small>Rajarampuri \u00b7 0.4 km</small><div class="m-badges"><span class="m-badge">Open</span><span class="m-badge o">Happy hour till 7</span></div></div></div>
      <div class="m-place">${dish(1)}<div><strong>Hotel Sai</strong><small>Today\u2019s special: Thali \u20b9149</small><div class="m-badges"><span class="m-badge">Open</span><span class="m-badge o">Deal: claim</span></div></div></div>
      <div class="m-place">${dish(5)}<div><strong>The Bake Shop</strong><small>Bakery \u00b7 1.1 km</small><div class="m-badges"><span class="m-badge c">Closing soon</span></div></div></div>
      <div class="m-place">${dish(3)}<div><strong>Spice Route</strong><small>Reserve a table \u00b7 Pickup</small><div class="m-badges"><span class="m-badge">Open</span></div></div></div>
      <div class="m-scan">${ic('qr')}Scan table QR</div>
    </div></div>`,
    'Illustrative screen');
}

export function tabletKDS() {
  return fig('', 'Kitchen display: live tickets with table numbers, timers, an allergy warning for peanuts, a Swiggy order, an overdue ticket and a course to fire.',
    `<div class="tab"><div class="tab-s">
      <div class="k-bar"><div class="l"><i class="k-live"></i>Kitchen \u00b7 Live</div><div class="k-stats"><span><b>5</b> open</span><span>avg clear <b>8:42</b></span><span class="late">1 late</span></div></div>
      <div class="k-grid">
        <div class="tk"><div class="tk-h">#214 \u00b7 Table 5<span>03:12</span></div><div class="tk-src">Dine-in</div><ul><li><b>2\u00d7</b>Paneer Tikka</li><li><b>1\u00d7</b>Dal Tadka (half)</li></ul><div class="nt">\u201cless spicy\u201d</div><div class="al">GUEST AVOIDS: PEANUTS</div></div>
        <div class="tk"><div class="tk-h">#215 \u00b7 Swiggy<span>06:40</span></div><div class="tk-src sw">Swiggy</div><ul><li><b>1\u00d7</b>Veg Biryani</li><li><b>2\u00d7</b>Butter Roti</li></ul></div>
        <div class="tk o"><div class="tk-h">#212 \u00b7 Table 2<span>14:05</span></div><div class="tk-src">Dine-in \u00b7 Overdue</div><ul><li><b>2\u00d7</b>Masala Dosa</li></ul><div class="fire">Fire course 2</div></div>
        <div class="tk d"><div class="tk-h">#216 \u00b7 Pickup<span>09:20</span></div><div class="tk-src">Pickup</div><ul><li><b>2\u00d7</b>Cold Coffee</li><li><b>1\u00d7</b>Veg Sandwich</li></ul></div>
      </div>
      <div class="k-foot"><span>Prep queue: <b>3 Paneer Tikka</b> \u00b7 <b>4 Masala Chai</b></span><span>Tickets done today <b>38</b></span></div>
    </div></div>`,
    'Illustrative screen');
}

export function desktopOperator() {
  const t = (n, c = '') => `<div class="tbl ${c}">${n}</div>`;
  return fig('', 'Manager portal: a live floor map of tables by status, a bill request for table 7, a service call for table 3 and a Swiggy order to accept.',
    `<div class="desk">
      <div class="desk-bar"><i></i><i></i><i></i><span>Manager portal \u00b7 Live Kitchen</span></div>
      <div class="desk-tabs"><b class="on">Live Kitchen</b><b>Billing Hub</b><b>Daily Close</b><b>Menu</b><b>Inventory</b><b>Insights</b></div>
      <div class="kpis"><div><b>6</b><span>FREE TABLES</span></div><div><b>9</b><span>GUESTS SEATED</span></div><div><b>2</b><span>BILLS PENDING</span></div><div><b>41 min</b><span>AVG TABLE TURN</span></div></div>
      <div class="desk-body">
        <div class="panel"><h5>Live floor</h5>
          <div class="floor">${t(1)}${t(2, 's')}${t(3, 's')}${t(4, 'r')}${t(5, 's')}${t(6)}${t('7', 'b')}${t(8)}${t('9\u201310', 'j s')}${t(11)}${t(12, 'r')}</div>
          <div class="legend"><span><i style="background:#fff"></i>Free</span><span><i style="background:#efe1cb"></i>Seated</span><span><i style="background:#15120e"></i>Bill pending</span><span><i style="background:#f1edf9"></i>Booked</span></div>
        </div>
        <div class="side">
          <div class="item pin"><div><b>Bill request \u00b7 Table 7</b><small>Apply offer, then send to guest</small></div><span class="go">Review</span></div>
          <div class="item"><div><b>Service call \u00b7 Table 3</b><small>Water</small></div><span class="go">Done</span></div>
          <div class="item sw"><div><b>Swiggy #5521 \u00b7 \u20b9642</b><small>3 dishes</small></div><span class="go">Accept</span></div>
          <div class="item"><div><b>Pickup \u00b7 Riya</b><small>Ready in 4 min</small></div><span class="no">Notify</span></div>
        </div>
      </div>
    </div>`,
    'Illustrative screen');
}

export function phoneOwner() {
  const bars = [18, 26, 40, 64, 52, 38, 58, 80, 92, 70, 44, 30];
  return fig('', 'Owner app: todays revenue with growth against yesterday, progress to the daily target, an hourly sales chart, gross profit, low stock and a stock alert.',
    `<div class="ph ph--dark"><div class="ph-s">${status()}
      <div class="m-owner-hd">Good evening \u00b7 <b>Caf\u00e9 Aroma</b></div>
      <div><div class="m-note"><span>Today\u2019s revenue</span><span>Live \u25cf</span></div><div class="m-big">\u20b948,200<span class="m-up">\u25b2 12%</span></div></div>
      <div><div class="m-prog"><i></i></div><div class="m-note" style="margin-top:5px"><span>74% of daily target</span><span>\u20b916,800 to go</span></div></div>
      <div class="m-cols">${bars.map((h, i) => `<i class="${i === 8 ? 'hi' : ''}" style="height:${h}%"></i>`).join('')}</div>
      <div class="m-kpi3"><div><b>\u20b917,300</b><span>Gross profit</span></div><div><b>3</b><span>Low stock</span></div><div><b>\u2713</b><span>Break-even</span></div></div>
      <div class="m-alert">${ic('bell')}<div><b>Dal Tadka stock runs out in 2 days</b><small>Order from your vendor on WhatsApp</small></div></div>
    </div></div>`,
    'Illustrative screen');
}

// Profit and loss waterfall: where each rupee of revenue goes. Percentages are illustrative.
export function waterfall(dark = false) {
  const steps = [['Revenue', 100, 'tot'], ['GST', -5], ['Food cost', -31], ['Staff', -18], ['Expenses', -12], ['Platform fees', -4], ['Net profit', 30, 'net']];
  const W = 560, H = 300, base = 250, top = 30, sc = (base - top) / 100, bw = 52, gap = (W - 40 - steps.length * bw) / (steps.length - 1);
  let run = 0; const cols = dark ? { tot: '#d3bfa2', neg: '#8a7760', net: '#c89b61', tx: '#f2ece1', mut: '#b5aa97', ln: 'rgba(242,236,225,.16)' } : { tot: '#15120e', neg: '#d9cdb8', net: '#966e42', tx: '#15120e', mut: '#6a6254', ln: 'rgba(21,18,14,.14)' };
  const bars = steps.map(([label, v, kind], i) => {
    const x = 20 + i * (bw + gap); let y, h, fill;
    if (kind === 'tot') { y = base - v * sc; h = v * sc; fill = cols.tot; run = v; }
    else if (kind === 'net') { y = base - v * sc; h = v * sc; fill = cols.net; }
    else { const nxt = run + v; y = base - run * sc; h = -v * sc; fill = cols.neg; run = nxt; }
    const val = kind ? `${v}` : `\u2212${-v}`;
    return `<rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${Math.max(h, 2).toFixed(1)}" rx="5" fill="${fill}"/>
      <text x="${x + bw / 2}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${cols.tx}">${val}</text>
      <text x="${x + bw / 2}" y="${base + 22}" text-anchor="middle" font-size="11" fill="${cols.mut}">${label}</text>`;
  }).join('');
  return `<figure class="shot" role="img" aria-label="Profit and loss waterfall: out of 100 rupees of revenue, 5 goes to GST, 31 to food cost, 18 to staff, 12 to expenses and 4 to platform fees, leaving 30 as net profit (illustrative)."><div class="m-inner" aria-hidden="true">
    <svg class="wf" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><line x1="10" y1="${base}" x2="${W - 10}" y2="${base}" stroke="${cols.ln}"/>${bars}</svg></div></figure>`;
}

export function notification() {
  return fig('', 'A phone notification at breakfast time in English and Marathi: Chai first, questions later, with a prompt to open the menu.',
    `<div class="pn-wrap">
      <div class="pn"><div class="ic"><img src="__MARK__" alt="" width="20" height="24"></div><div><div class="hd"><span>Pratyeksha</span><span>now</span></div><b class="mr" lang="mr">\u0906\u0927\u0940 \u091a\u0939\u093e, \u092e\u0917 \u092c\u093e\u0915\u0940 \u0938\u0917\u0933\u0902 \u2615</b><b>Chai first, questions later \u2615</b><p>Caf\u00e9 Aroma has fresh breakfast options. Open the app and pick yours.</p></div></div>
      <div class="pn pn--2"><div class="ic"><img src="__MARK__" alt="" width="20" height="24"></div><div><div class="hd"><span>Pratyeksha</span><span>12:30</span></div><b>Meetings can wait. Lunch can\u2019t \u23f3</b><p>Short on time? Order ahead and skip the wait.</p></div></div>
    </div>`,
    'Illustrative notification');
}

export function heroStage() {
  return `<div class="hero-stage" aria-hidden="false">
    ${phoneMenu()}
    <div class="float float--tk" aria-hidden="true"><div class="row"><b>Kitchen \u00b7 #214 Table 5</b><span class="tm">03:12</span></div><small>2\u00d7 Paneer Tikka \u00b7 1\u00d7 Dal Tadka</small><span class="al">GUEST AVOIDS: PEANUTS</span></div>
    <div class="float float--pf" aria-hidden="true"><small>Today\u2019s revenue</small><div class="big">\u20b948,200</div><span class="up">\u25b2 12% vs yesterday</span><div class="bars">${[30, 44, 36, 60, 52, 78, 100, 70].map((h, i) => `<i class="${i === 6 ? 'hi' : ''}" style="height:${h}%"></i>`).join('')}</div></div>
    <div class="float float--ok" aria-hidden="true"><span class="tick">${ic('check')}</span><div><b>Paid by UPI \u00b7 \u20b9415.80</b><small>Table 5 settled</small></div></div>
  </div>`;
}
