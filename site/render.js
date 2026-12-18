// HTML templates for every page of the marketing site. Pure functions: (data, ctx) -> string. Nothing here touches the file system.
// ctx = { base, assets: { css, js, logo, logoDark, mark, fonts: {inter, serif, serifItalic} }, api, ga }
import { experienceBody } from './experience.js';
import { BRAND, NAV, SIGN_IN, PAGES, FACTS, MODULES, JOURNEY, SAFEGUARDS, COMPARE, ROLES, STEPS, FAQ, PERSONAS, ABOUT, LEGAL, BUSINESS_TYPES, CONSENT_VERSION } from './content.js';
import { ic } from './icons.js';
import * as M from './mock.js';
import { buildGraph, jsonLd } from './schema.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (text) => `https://wa.me/${BRAND.phones[0].wa}?text=${encodeURIComponent(text)}`;
const h2 = (eyebrow, title, lead = '', center = false) => `<div class="sec-head${center ? ' sec-head--center' : ''}"><span class="eyebrow">${esc(eyebrow)}</span><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;

/* ---------------- shell ---------------- */
function head(page, ctx, { noindex = false, extraSchema = '' } = {}) {
  const { base, assets: a } = ctx; const url = base ? `${base}${page.path}` : '';
  const robots = noindex || page.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1';
  const og = base ? `${base}/og-image.png` : '';
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${robots}">
${url ? `<link rel="canonical" href="${url}">\n<link rel="alternate" hreflang="en-IN" href="${url}">\n<link rel="alternate" hreflang="x-default" href="${url}">` : ''}
<meta name="theme-color" content="#f7f3ec">
<meta name="color-scheme" content="light">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND.name}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
${url ? `<meta property="og:url" content="${url}">` : ''}
${og ? `<meta property="og:image" content="${og}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Pratyeksha: one system for your restaurant or caf\u00e9">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.title)}">
<meta name="twitter:description" content="${esc(page.description)}">
${og ? `<meta name="twitter:image" content="${og}">` : ''}
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="${a.fonts.inter}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${a.fonts.serif}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${a.css}">
${extraSchema}
</head>`;
}

function header(ctx, current = '') {
  const nav = NAV.map((n) => `<a href="${n.href}"${current === n.href ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`).join('');
  const signin = `<details class="signin"><summary>Sign in ${ic('down')}</summary><div class="signin-menu">${SIGN_IN.map((s) => `<a href="${s.href}"><strong>${esc(s.label)}</strong><span>${esc(s.hint)}</span></a>`).join('')}</div></details>`;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr" id="top"><div class="wrap hdr-in">
  <a class="logo" href="/landing" aria-label="Pratyeksha home"><img src="${ctx.assets.logo}" alt="Pratyeksha" width="140" height="38"></a>
  <nav class="nav" aria-label="Primary">${nav}</nav>
  <div class="hdr-cta">${signin}<a class="btn btn--primary btn--sm" href="/landing/demo">Book a demo</a>
    <button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mnav" data-menu>${ic('menu')}</button></div>
</div></header>
<div class="mnav" id="mnav">${NAV.map((n) => `<a href="${n.href}">${esc(n.label)}</a>`).join('')}<small>Sign in</small><div class="sub">${SIGN_IN.map((s) => `<a href="${s.href}">${esc(s.label)}</a>`).join('')}</div><a class="btn btn--primary" href="/landing/demo">Book a demo</a></div>`;
}

function footer(ctx) {
  const col = (t, links) => `<div><p class="fh">${t}</p><ul>${links.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="ftr"><div class="wrap">
  <div class="ftr-top">
    <div><a class="logo" href="/landing" aria-label="Pratyeksha home"><img src="${ctx.assets.logoDark}" alt="Pratyeksha" width="140" height="38" loading="lazy"></a>
      <p class="big">Visualize. Order. <em>Relish.</em></p>
      <address>${BRAND.city}, ${BRAND.region}, India<br><a href="mailto:${BRAND.email}">${BRAND.email}</a></address></div>
    ${col('Modules', MODULES.map((m) => [m.name, `/landing/features#${m.id}`]))}
    ${col('For', [['Restaurants', '/landing/restaurants'], ['Caf\u00e9s', '/landing/cafes'], ['All features', '/landing/features'], ['About', '/landing/about']])}
    <div><p class="fh">Talk to us</p><ul>
      <li><a href="/landing/demo">Book a private demo</a></li>
      ${BRAND.phones.map((p) => `<li><a href="tel:${p.tel}">${p.display}</a></li>`).join('')}
      <li><a href="${wa('Hi Pratyeksha, I would like to know more about your system for my restaurant or caf\u00e9.')}" rel="noopener">WhatsApp us</a></li>
      <li><a href="${BRAND.instagram}" rel="noopener me" target="_blank">Instagram</a></li></ul></div>
  </div>
  <div class="ftr-bot"><span>\u00a9 ${new Date().getFullYear()} ${BRAND.name}. Crafted in ${BRAND.city}, ${BRAND.region}.</span>
    <span><a href="/privacy">Privacy</a> \u00b7 <a href="/terms">Terms</a>${ctx.ga ? ' \u00b7 <button type="button" class="linkbtn" data-consent-open>Privacy settings</button>' : ''}</span></div>
</div></footer>
${ctx.ga ? `<div class="consent-bar" id="consent" role="dialog" aria-label="Analytics consent"><p>We use privacy-friendly analytics to understand how this site is used, only if you agree. Read our <a href="/privacy">Privacy Policy</a>.</p><div class="acts"><button class="btn btn--light btn--sm" type="button" data-consent="accept">Accept analytics</button><button class="btn btn--ghost-light btn--sm" type="button" data-consent="reject">No thanks</button></div></div>` : ''}
<div class="sticky-cta" id="sticky"><a class="btn btn--primary" href="/landing/demo">Book a private demo</a><a class="btn wa" href="${wa('Hi Pratyeksha, I would like a demo for my restaurant or caf\u00e9.')}" aria-label="Chat on WhatsApp" rel="noopener">${ic('wa')}</a></div>`;
}

export function shell({ key, ctx, current, body, graph, noindex, lab = false }) {
  const page = PAGES[key]; const a = ctx.assets;
  const ld = jsonLd(buildGraph({ base: ctx.base, key, url: ctx.base ? `${ctx.base}${page.path}` : '', ...graph }));
  return `<!doctype html>
<html lang="en-IN" class="no-js">
${head(page, ctx, { noindex, extraSchema: ld }).replace('</head>', `<script src="${a.boot}"></script>${lab ? `<link rel="stylesheet" href="${a.labCss}">` : ''}\n</head>`)}
<body data-api="${esc(ctx.api)}" data-ga="${esc(ctx.ga || '')}" data-consent-v="${CONSENT_VERSION}">
${header(ctx, current)}
<main id="main">${body}</main>
${footer(ctx)}
<script src="${a.js}" defer></script>
<script src="${a.fx}" defer></script>
${lab ? `<script src="${a.lab}" defer></script>\n` : ''}</body>
</html>
`;
}

/* ---------------- shared sections ---------------- */
const crumbs = (items) => `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${items.map(([n, h], i) => `<li>${i === items.length - 1 ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${h}">${esc(n)}</a>`}</li>`).join('')}</ol></nav>`;
const hl = (m, n = 6) => { const out = []; const g = m.groups.map(([, items]) => [...items]); while (out.length < n && g.some((x) => x.length)) for (const items of g) { if (items.length && out.length < n) out.push(items.shift()); } return out; };
const shotFor = { discovery: M.phoneHome, menu: M.phoneBill, kitchen: M.tabletKDS, operator: M.desktopOperator, owner: M.phoneOwner };
const stageFor = { discovery: '', menu: '', kitchen: ' stage--night', operator: '', owner: ' stage--night' };

function chapter(m, i, { full = false } = {}) {
  const items = full ? null : hl(m, 6);
  return `<article class="chap${i % 2 ? ' chap--flip' : ''}" id="${m.id}">
  <div class="chap-copy ${i === 0 ? '' : 'rv'}">
    <span class="chap-no" aria-hidden="true">${m.no}</span>
    <span class="kind">${esc(m.kind)} \u00b7 ${esc(m.who)}</span>
    <h2>${esc(m.name)}</h2>
    <p class="tag">${esc(m.tagline)}</p>
    <p class="promise">${esc(m.promise)}</p>
    <ul class="hl">${items.map(([n, d]) => `<li>${ic('check')}<div><strong>${esc(n)}</strong><span>${esc(d)}</span></div></li>`).join('')}</ul>
    <p class="benefit">${ic('spark')}<span><b>What it means for you.</b> ${esc(m.benefit)}</span></p>
    <a class="link-arrow" href="/landing/features#${m.id}">All ${esc(m.name)} features ${ic('arrow')}</a>
  </div>
  <div class="stage${stageFor[m.id]} rv" style="--d:.08s">${shotFor[m.id]()}</div>
</article>`;
}

function faqBlock(items, { id = 'faq', title = 'Questions owners ask', lead = '' } = {}) {
  const list = items.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary><span>${esc(q)}</span><span class="plus" aria-hidden="true"></span></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('');
  return `<section class="sec" id="${id}" aria-labelledby="${id}-h"><div class="wrap faq-wrap">
    <div class="faq-side">${`<span class="eyebrow">FAQ</span><h2 id="${id}-h">${title}</h2>`}${lead ? `<p class="lead">${lead}</p>` : ''}
      <p style="margin-top:28px"><a class="link-arrow" href="/landing/demo">Still curious? Talk to us ${ic('arrow')}</a></p></div>
    <div class="faq">${list}</div></div></section>`;
}

function field(label, name, { type = 'text', req = false, ph = '', auto = '', hint = '' } = {}) {
  return `<label class="fld"><span>${esc(label)}${req ? '' : ' <i style="font-weight:400;color:var(--muted)">(optional)</i>'}</span><input type="${type}" name="${name}"${req ? ' required' : ''}${ph ? ` placeholder="${esc(ph)}"` : ''}${auto ? ` autocomplete="${auto}"` : ''}${type === 'tel' ? ' inputmode="numeric"' : ''}><em class="err" role="alert">${esc(hint || 'Please check this field.')}</em></label>`;
}
const chipGroup = (label, name, opts, { multi = false, pick = '' } = {}) => `<fieldset class="opts" data-opts="${name}"><legend>${esc(label)}</legend><div class="opts-row">${opts.map((o, i) => `<label class="opt"><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${esc(o)}"${!multi && (pick ? o === pick : false) ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`;
const typeSelect = () => chipGroup('I run a', 'type', BUSINESS_TYPES, { pick: 'Restaurant' });

function fullForm() {
  return `<form class="form form--steps" id="demo-form" data-form="demo" novalidate>
  <ol class="steps-hd" aria-label="Progress"><li class="is-cur" data-dot="1"><b>1</b><span>Your place</span></li><li data-dot="2"><b>2</b><span>Your details</span></li></ol>
  <div class="form-bar" aria-hidden="true"><i></i></div>
  <section class="fstep" data-step="1" aria-labelledby="fs1">
    <h2 id="fs1">Tell us about your place</h2><p class="sub">Just tap. Nothing to type on this step.</p>
    ${typeSelect()}
    ${chipGroup('Number of tables', 'tables', ['Up to 10', '11 to 25', '26 to 50', 'More than 50'], { pick: '11 to 25' })}
    ${chipGroup('What would help most? (pick any)', 'pain', ['Faster orders', 'Billing and GST', 'Stock control', 'Staff and payroll', 'Daily reports', 'More than one outlet'], { multi: true })}
    <button class="btn btn--primary" type="button" data-next>Continue ${ic('arrow')}</button>
  </section>
  <section class="fstep" data-step="2" aria-labelledby="fs2">
    <h2 id="fs2">How do we reach you?</h2><p class="sub">Three details and a time that suits you. We call you back.</p>
    <p class="picked" data-picked></p>
    ${chipGroup('Best time for a call', 'slot', ['Morning', 'Afternoon', 'Evening', 'Any time'], { pick: 'Any time' })}
    <div class="row2">${field('Your name', 'name', { req: true, auto: 'name', ph: 'Full name', hint: 'Enter your name.' })}${field('Mobile number', 'phone', { type: 'tel', req: true, auto: 'tel-national', ph: '10-digit mobile number', hint: 'Enter a 10-digit mobile number.' })}</div>
    <div class="row2">${field('Restaurant or caf\u00e9 name', 'business', { req: true, auto: 'organization', ph: 'Name your guests know you by', hint: 'Enter the name of your place.' })}${field('City', 'city', { auto: 'address-level2', ph: 'e.g. Pune' })}</div>
    <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label class="consent"><input type="checkbox" name="consent" required><span>I agree to be contacted about Pratyeksha. See the <a href="/privacy">Privacy Policy</a>.</span></label>
    <div class="fstep-actions"><button class="btn btn--ghost" type="button" data-back>Back</button><button class="btn btn--primary" type="submit">Request my demo ${ic('arrow')}</button></div>
    <div class="form-status" role="status" aria-live="polite"></div>
    <p class="form-note">We reply within one working day. No spam, no obligation.</p>
  </section>
</form>`;
}

function ctaBand() {
  return `<section class="sec sec--night" id="demo" aria-labelledby="cta-h"><div class="wrap cta">
  <div><span class="eyebrow">Get started</span><h2 id="cta-h">See it with your own <em>menu</em>.</h2>
    <p class="lead">A short, private demo for your restaurant or caf\u00e9. We load your menu, show the modules that matter most and answer every question.</p>
    <div class="contact-list">
      <a href="${wa('Hi Pratyeksha, I would like a demo for my restaurant or caf\u00e9.')}" rel="noopener">${ic('wa')}Chat with us on WhatsApp</a>
      ${BRAND.phones.map((p) => `<a href="tel:${p.tel}">${ic('phone')}${p.display}</a>`).join('')}
      <a href="mailto:${BRAND.email}">${ic('mail')}${BRAND.email}</a>
    </div></div>
  <div class="rv cta-card"><h3>Book a private demo</h3><p>Pick a few options and leave your number. It takes about 30 seconds, in two easy steps.</p><a class="btn btn--primary" href="/landing/demo">Book my demo ${ic('arrow')}</a><small>We reply within one working day.</small></div></div></section>`;
}

/* ---------------- HOME ---------------- */
export function home(ctx) {
  const homeFaq = FAQ.slice(0, 10);
  const trust = [['qr', 'Nothing to install', 'Guests scan a table code and order in their browser.'], ['file', 'GST-ready', 'Tax invoices with CGST and SGST on every bill.'], ['globe', 'English and Marathi', 'A two-language menu, with spoken dishes in Hindi too.'], ['shield', 'Always in control', 'Manager PIN, a nightly cash check and an audit trail.']];
  const body = `
<section class="hero" aria-labelledby="h1"><div class="wrap hero-grid">
  <div>
    <span class="eyebrow">Restaurant &amp; caf\u00e9 system</span>
    <h1 id="h1">Every table, every order, every rupee, <em>in plain sight</em>.</h1>
    <p class="lead" data-speakable>Pratyeksha is the restaurant and caf\u00e9 system that connects your guests\u2019 phones, your kitchen, your manager and you. Nothing is typed twice, and your profit is visible today, not next month.</p>
    <div class="hero-cta"><a class="btn btn--primary" href="/landing/demo">Book a private demo ${ic('arrow')}</a><a class="btn btn--ghost" href="#system">See how it works</a></div>
    <ul class="assure"><li>${ic('check')}No app for guests</li><li>${ic('check')}English &amp; Marathi</li><li>${ic('check')}GST-ready invoices</li><li>${ic('check')}Works on any phone or tablet</li></ul>
  </div>
  <div class="hero-stage-wrap">${M.heroStage()}</div>
</div></section>

<div class="trust"><div class="wrap"><div class="trust-in">${trust.map(([i, t, d]) => `<div class="trust-item">${ic(i)}<div><strong>${t}</strong><span>${d}</span></div></div>`).join('')}</div>
  <div class="live-stats" id="live-stats" aria-label="Pratyeksha live numbers"><div><b data-stat="tenants">0</b><span>Places live</span></div><div><b data-stat="orders">0</b><span>Orders served</span></div><div><b data-stat="cities">0</b><span>Cities</span></div></div></div></div>

<section class="sec" id="both" aria-labelledby="both-h"><div class="wrap">
  ${h2('Built for both', 'One system for the restaurant <em>and</em> the caf\u00e9.', 'The same five modules, tuned to how each kind of place really runs.')}
  <div class="split">
    <article class="persona rv"><span class="eyebrow">Restaurants</span><h3>Tables, courses and a floor that stays in order.</h3>
      <p>Seat, serve and bill with a live floor map, course-by-course cooking, split bills and Swiggy and Zomato orders on the same screens.</p>
      <ul>${['Live table map with join, unlock and quick bookings', 'Courses fired by the chef at the right moment', 'Split payments that must add up, with a manager PIN for discounts', 'Reservations with pre-order and a live waitlist'].map((t) => `<li>${ic('check')}<span>${t}</span></li>`).join('')}</ul>
      <a class="link-arrow" href="/landing/restaurants">Pratyeksha for restaurants ${ic('arrow')}</a></article>
    <article class="persona persona--ink rv" style="--d:.08s"><span class="eyebrow">Caf\u00e9s</span><h3>Fast orders, regulars who return, nothing wasted.</h3>
      <p>Keep a small team calm at the counter with pickup, quick re-orders, happy hours and stock tracking for the things that spoil.</p>
      <ul>${['Order from the seat, or for pickup with a token', 'Order again for regulars, with points and birthday offers', 'Use-first expiry and a wastage log with rupee cost', 'Meal-time reminders that bring guests back'].map((t) => `<li>${ic('check')}<span>${t}</span></li>`).join('')}</ul>
      <a class="link-arrow" href="/landing/cafes">Pratyeksha for caf\u00e9s ${ic('arrow')}</a></article>
  </div></div></section>

<section class="sec sec--tint" id="system" aria-labelledby="system-h"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">How it fits together</span><h2 id="system-h">Five modules. <em>One live picture.</em></h2><p class="lead">A guest discovers you, orders at the table, the kitchen cooks, your manager bills and you see the result on your phone. Each module is built for one person, and all of them share the same information.</p></div>
  <div class="map">${MODULES.map((m) => `<a class="node rv" href="#${m.id}" style="--d:${(Number(m.no) - 1) * 0.06}s"><span class="n">${m.no}</span><strong>${esc(m.name)}</strong><span class="who">${esc(m.who)}</span><p>${esc(m.tagline)}</p></a>`).join('')}
    <div class="map-bar">${ic('layers')}One live set of information. Nothing is typed twice.</div></div></div></section>

<section class="sec" aria-label="The five modules"><div class="wrap">${MODULES.map((m, i) => chapter(m, i)).join('\n')}</div></section>

<section class="sec sec--tint" id="journey" aria-labelledby="journey-h"><div class="wrap">
  ${h2('A guest\u2019s visit', 'From the first scan to the <em>last rupee</em>.', 'Follow one table through all five modules.')}
  <ol class="journey">${JOURNEY.map(([t, d], i) => `<li class="step rv" style="--d:${i * 0.05}s"><span class="dot" aria-hidden="true">${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol></div></section>

<section class="sec sec--night" id="profit" aria-labelledby="profit-h"><div class="wrap spot">
  <div><span class="eyebrow">Profit, not just sales</span><h2 id="profit-h">Know what every plate <em>really</em> earns.</h2>
    <p class="lead">Most billing systems show you sales. Pratyeksha knows what each dish costs to make, so you see food cost, margin and net profit live, not at month end.</p>
    <ul class="spot-points">${[['cash', 'Real food cost', 'Recipes and your latest ingredient prices give cost per serving and margin, and every sale deducts stock.'], ['chart', 'A menu that tells you what to do', 'Stars, plowhorses, puzzles and dogs: promote, reprice or drop with a clear action for each dish.'], ['bell', 'Alerts the moment it matters', 'Low stock, large discounts, kitchen delays, staff absence and GST reminders arrive on your phone.']].map(([i, t, d]) => `<li>${ic(i)}<div><strong>${t}</strong><span>${d}</span></div></li>`).join('')}</ul>
    <a class="btn btn--light" href="/landing/features#owner">Explore the Owner App ${ic('arrow')}</a></div>
  <div class="rv"><div class="stage stage--night" style="min-height:0;padding:clamp(22px,3vw,40px)"><figure style="margin:0;width:100%"><p style="font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--on-night-muted);margin:0 0 18px">Where every \u20b9100 of revenue goes</p>${M.waterfall(true)}<figcaption>Illustrative profit and loss</figcaption></figure></div></div>
</div></section>

<section class="sec" id="safeguards" aria-labelledby="safe-h"><div class="wrap">
  ${h2('Control', 'Built to protect your <em>money</em>.', 'Guardrails that run quietly through every module, so leaks are caught early.')}
  <div class="cards">${SAFEGUARDS.map(([t, d], i) => `<article class="card rv" style="--d:${(i % 3) * 0.06}s"><div class="ico">${ic(['lock', 'cash', 'scale', 'eye', 'users', 'shield'][i])}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div></div></section>

<section class="sec sec--tint" id="reminders" aria-labelledby="rem-h"><div class="wrap remind">
  <div><span class="eyebrow">Bring guests back</span><h2 id="rem-h">Reminders at <em>mealtime</em>, written fresh every day.</h2>
    <p class="lead">Pratyeksha itself nudges guests to eat, and the nudge leads straight back to the places they already know. It is marketing you do not have to run.</p>
    <div class="slots">${[['8:30', 'Breakfast'], ['12:30', 'Lunch'], ['5:00', 'Snacks'], ['7:45', 'Dinner'], ['10:30', 'Late night']].map(([t, n]) => `<div class="slot"><b>${t}</b><span>${n}</span></div>`).join('')}</div>
    <ul class="hl" style="margin-bottom:0">${['A new message every day in English and Marathi, with a weekday touch', 'Personal: the guest\u2019s first name, the place they used last and their favourite dish', 'Only guests who allowed notifications, one message per phone, and only places that trade at that time'].map((t) => `<li>${ic('check')}<div><span style="color:var(--ink-2)">${t}</span></div></li>`).join('')}</ul></div>
  <div class="rv"><div class="m-sys">${M.notification()}</div></div></div></section>

<section class="sec" id="benefits" aria-labelledby="cmp-h"><div class="wrap--narrow wrap">
  ${h2('The difference', 'Without Pratyeksha, <em>with</em> Pratyeksha.', '', true)}
  <div class="cmp rv"><div class="cmp-h"><div>Without</div><div>With Pratyeksha</div></div>${COMPARE.map(([a, b]) => `<div class="cmp-r"><div>${esc(a)}</div><div>${ic('check')}<span>${esc(b)}</span></div></div>`).join('')}</div></div></section>

<section class="sec sec--tint" id="roles" aria-labelledby="roles-h"><div class="wrap">
  ${h2('Your whole team', 'Everyone gets <em>their</em> screen.', 'Each person sees only what helps them do their job well.')}
  <div class="cards cards--roles">${ROLES.map(([t, d], i) => `<article class="card rv" style="--d:${(i % 3) * 0.06}s"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div></div></section>

<section class="sec" id="glance" aria-labelledby="glance-h"><div class="wrap two two--top">
  <div><span class="eyebrow">At a glance</span><h2 id="glance-h">Pratyeksha <em>in nine facts</em>.</h2><p class="lead">The short version, for people and for the assistants they ask.</p></div>
  <dl class="facts" data-speakable>${FACTS.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></section>

<section class="sec sec--tint" id="start" aria-labelledby="start-h"><div class="wrap two two--top">
  <div><span class="eyebrow">Getting started</span><h2 id="start-h">From a demo to your <em>first live day</em>.</h2><p class="lead">Seven short steps. A checklist inside the Owner App shows what is left, so you always know the next one.</p><a class="btn btn--primary" href="/landing/demo">Book a demo ${ic('arrow')}</a></div>
  <ol class="expect">${STEPS.map(([t, d]) => `<li><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></li>`).join('')}</ol></div></section>

${faqBlock(homeFaq, { lead: 'The quick answers. Anything missing? Ask us.' })}
${ctaBand()}`;
  return shell({ key: 'home', ctx, current: '', body, graph: { faqs: homeFaq, howTo: true, moduleList: true } });
}

/* ---------------- FEATURES ---------------- */
export function features(ctx) {
  const toc = `<nav class="toc" aria-label="On this page"><b>On this page</b>${MODULES.map((m) => `<a href="#${m.id}"><span>${m.no}</span>${esc(m.name)}</a>`).join('')}<a href="#reminders"><span>+</span>Meal-time reminders</a></nav>`;
  const mods = MODULES.map((m) => `<section class="fmod" id="${m.id}" aria-labelledby="${m.id}-h">
  <div class="fmod-head"><span class="chap-no" aria-hidden="true">${m.no}</span><div><span class="kind" style="display:block;font-size:.78rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--bronze-ink);margin-bottom:8px">${esc(m.kind)} \u00b7 ${esc(m.who)}</span><h2 id="${m.id}-h">${esc(m.name)}</h2><p class="lead" style="margin-top:8px">${esc(m.promise)}</p></div></div>
  ${m.groups.map(([g, items]) => `<div class="fgroup"><h3>${esc(g)}</h3><div class="fgrid">${items.map(([n, d]) => `<div class="fitem"><strong>${esc(n)}</strong><span>${esc(d)}</span></div>`).join('')}</div></div>`).join('')}
  <div class="chips">${m.extras.map((e) => `<span class="chip">${esc(e)}</span>`).join('')}</div>
  <p class="benefit">${ic('spark')}<span><b>What it means for you.</b> ${esc(m.benefit)}</span></p></section>`).join('');
  const body = `${crumbs([['Home', '/landing'], ['Features', '/landing/features']])}
<section class="p-hero" style="padding-top:24px"><div class="wrap">
  <span class="eyebrow">Features</span><h1 id="h1" style="max-width:15em">Everything in <em>Pratyeksha</em>, module by module.</h1>
  <p class="lead" data-speakable>Five connected modules for restaurants and caf\u00e9s: a guest discovery page, a QR menu and ordering app, a kitchen display, a manager portal and an owner app. Here is what each one does for your business.</p></div></section>
<section class="sec" style="padding-top:clamp(40px,5vw,72px)"><div class="wrap toc-layout">${toc}<div>${mods}
  <section class="fmod" id="reminders"><div class="fmod-head"><span class="chap-no" aria-hidden="true">+</span><div><h2>Meal-time reminders</h2><p class="lead" style="margin-top:8px">Breakfast, lunch, evening snacks, dinner and late night: a fresh English and Marathi message every day, sent only to guests who allowed notifications, once per phone, and only for places that trade at that time.</p></div></div></section>
</div></div></section>
${faqBlock(FAQ, { title: 'All your questions, answered', lead: 'Short, direct answers to what owners ask most.' })}
${ctaBand()}`;
  return shell({ key: 'features', ctx, current: '/landing/features', body, graph: { faqs: FAQ, moduleList: true, crumbs: [['Home', '/landing'], ['Features', '/landing/features']] } });
}

/* ---------------- RESTAURANTS / CAFES ---------------- */
export function persona(which, ctx) {
  const P = PERSONAS[which]; const key = which;
  const shots = which === 'restaurants' ? M.desktopOperator() : M.phoneMenu();
  const faqs = [...P.faq, ...FAQ.slice(2, 6)];
  const body = `${crumbs([['Home', '/landing'], [which === 'cafes' ? 'Caf\u00e9s' : 'Restaurants', P.path]])}
<section class="p-hero" style="padding-top:24px"><div class="wrap two"><div>
  <span class="eyebrow">${esc(P.eyebrow)}</span><h1 id="h1">${P.h1}</h1><p class="lead" data-speakable>${esc(P.lead)}</p>
  <div class="hero-cta" style="margin-top:30px"><a class="btn btn--primary" href="/landing/demo">Book a private demo ${ic('arrow')}</a><a class="btn btn--ghost" href="/landing/features">All features</a></div></div>
  <div class="stage rv" style="min-height:0">${shots}</div></div></section>
<section class="sec" aria-labelledby="pain-h"><div class="wrap">
  ${h2(`Made for ${which === 'cafes' ? 'caf\u00e9s' : 'restaurants'}`, `What changes on a <em>normal day</em>.`)}
  <div class="cards">${P.pains.map(([t, d], i) => `<article class="card rv" style="--d:${(i % 3) * 0.06}s"><div class="ico">${ic(['qr', 'flame', 'cash', 'tag', 'shield', 'chart'][i])}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div></div></section>
<section class="sec sec--tint" aria-labelledby="picks-h"><div class="wrap two">
  <div><span class="eyebrow">Daily tools</span><h2 id="picks-h">${esc(P.modulesTitle)}.</h2><p class="lead">Every place uses all five modules. These are the ones you will open most.</p></div>
  <div class="picks">${P.picks.map(([t, id]) => `<a href="/landing/features#${id}"><span>${esc(t)}</span><small>${esc(MODULES.find((m) => m.id === id).name)} ${ic('arrow')}</small></a>`).join('')}</div></div></section>
${faqBlock(faqs, { title: `Questions from ${which === 'cafes' ? 'caf\u00e9' : 'restaurant'} owners` })}
${ctaBand()}`;
  return shell({ key, ctx, current: P.path, body, graph: { faqs, crumbs: [['Home', '/landing'], [which === 'cafes' ? 'Caf\u00e9s' : 'Restaurants', P.path]] } });
}

/* ---------------- ABOUT ---------------- */
export function about(ctx) {
  const body = `${crumbs([['Home', '/landing'], ['About', '/landing/about']])}
<section class="p-hero" style="padding-top:24px"><div class="wrap"><span class="eyebrow">About</span><h1 id="h1" style="max-width:15em">${ABOUT.h1}</h1><p class="lead" data-speakable>${esc(ABOUT.lead)}</p></div></section>
<section class="sec"><div class="wrap two" style="align-items:start"><div class="prose">${ABOUT.paras.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
  <div><h2 style="font-size:clamp(1.7rem,2.6vw,2.2rem);margin-bottom:22px">What we <em>care about</em></h2><div class="cards cards--2" style="grid-template-columns:1fr 1fr">${ABOUT.values.map(([t, d]) => `<article class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div></div></div></section>
<section class="sec sec--tint" id="glance"><div class="wrap two two--top"><div><span class="eyebrow">Key facts</span><h2>Pratyeksha <em>at a glance</em>.</h2></div><dl class="facts" data-speakable>${FACTS.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></section>
${ctaBand()}`;
  return shell({ key: 'about', ctx, current: '/landing/about', body, graph: { crumbs: [['Home', '/landing'], ['About', '/landing/about']] } });
}

/* ---------------- EXPERIENCE ---------------- */
export function experience(ctx) {
  const body = `${crumbs([['Home', '/landing'], ['Experience', '/landing/experience']])}${experienceBody()}${ctaBand()}`;
  return shell({ key: 'experience', ctx, current: '/landing/experience', body, lab: true, graph: { crumbs: [['Home', '/landing'], ['Experience', '/landing/experience']] } });
}

/* ---------------- DEMO ---------------- */
export function demo(ctx) {
  const body = `${crumbs([['Home', '/landing'], ['Book a demo', '/landing/demo']])}
<section class="sec" style="padding-top:clamp(28px,4vw,56px)"><div class="wrap demo-grid"><div>
  <span class="eyebrow">Book a demo</span><h1 id="h1" style="font-size:clamp(2.4rem,5vw,4rem)">See Pratyeksha with <em>your own menu</em>.</h1>
  <p class="lead" data-speakable>A short, private call for your restaurant or caf\u00e9. No pressure and no jargon, just a clear look at what would change for you.</p>
  <ol class="expect"><li><div><strong>We listen</strong><span>Tell us what slows your place down today.</span></div></li><li><div><strong>We show your menu</strong><span>Your dishes, your tables, in the modules that matter most.</span></div></li><li><div><strong>You get a clear quote</strong><span>Pricing is confirmed after we understand your place. No surprises.</span></div></li></ol>
  <div class="contact-list" style="margin-top:8px"><a href="${wa('Hi Pratyeksha, I would like a demo for my restaurant or caf\u00e9.')}" rel="noopener">${ic('wa')}Prefer WhatsApp? Message us</a>${BRAND.phones.map((p) => `<a href="tel:${p.tel}">${ic('phone')}${p.display}</a>`).join('')}<a href="mailto:${BRAND.email}">${ic('mail')}${BRAND.email}</a></div></div>
  <div>${fullForm()}</div></div></section>
${faqBlock(FAQ.slice(0, 6), { title: 'Before you book', lead: '' })}`;
  return shell({ key: 'demo', ctx, current: '', body, graph: { faqs: FAQ.slice(0, 6), crumbs: [['Home', '/landing'], ['Book a demo', '/landing/demo']] } });
}

/* ---------------- LEGAL + THANKS ---------------- */
export function legal(which, ctx) {
  const L = LEGAL[which]; const title = which === 'privacy' ? 'Privacy Policy' : 'Terms of Service';
  const body = `${crumbs([['Home', '/landing'], [title, PAGES[which].path]])}
<section class="p-hero" style="padding-top:24px"><div class="wrap"><span class="eyebrow">Legal</span><h1 id="h1">${title}</h1><p class="lead">${esc(L.intro)}</p>
  <div class="legal-meta"><span>Last updated ${esc(L.updated)}</span><span>Consent version ${CONSENT_VERSION}</span></div></div></section>
<div class="wrap legal-layout"><nav class="toc" aria-label="On this page"><b>Contents</b>${L.sections.map((s, i) => `<a href="#legal-${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(s.title)}</a>`).join('')}</nav>
  <article>${L.sections.map((s, i) => `<section class="legal-block" id="legal-${i + 1}"><span class="legal-num">${String(i + 1).padStart(2, '0')}</span><div><h2>${esc(s.title)}</h2>${s.paras.map((p) => `<p>${esc(p)}</p>`).join('')}${i === L.sections.length - 1 ? `<div class="legal-contact"><strong>${esc(L.contactLabel)}</strong><a href="mailto:${BRAND.email}">${BRAND.email}</a>${BRAND.phones.map((p) => `<a href="tel:${p.tel}">${p.display}</a>`).join('')}<span>${BRAND.city}, ${BRAND.region}, India</span></div>` : ''}</div></section>`).join('')}</article></div>`;
  return shell({ key: which, ctx, current: '', body, graph: { crumbs: [['Home', '/landing'], [title, PAGES[which].path]] } });
}

export function thanks(ctx) {
  const body = `<section class="thanks"><div class="wrap--narrow wrap"><div class="tick">${ic('check')}</div><span class="eyebrow" style="justify-content:center">Request received</span>
  <h1 id="h1" style="font-size:clamp(2.4rem,5vw,4rem)">Thank you. <em>We\u2019ll call you soon.</em></h1>
  <p class="lead" style="margin-inline:auto">We reply within one working day. If it is urgent, message us on WhatsApp and we will pick it up right away.</p>
  <p style="margin-top:30px"><a class="btn btn--primary" href="/landing">Back to home</a> <a class="btn btn--ghost" href="${wa('Hi Pratyeksha, I just sent a demo request.')}" rel="noopener">Message on WhatsApp</a></p></div></section>`;
  return shell({ key: 'thanks', ctx, current: '', body, graph: {}, noindex: true });
}
