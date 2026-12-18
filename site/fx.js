/* Pratyeksha marketing site: motion and interaction layer (all pages). Progressive: the site works without it.
   Page transitions, dark-theme wipe, search + command palette, dock, full-screen menu, odometer, decode, scroll typography,
   perspective, elastic edges, ripple, form polish, copy buttons, smart back. Honours reduce-motion (device + in-page switch). */
(function () {
  'use strict';
  var d = document, de = d.documentElement, body = d.body;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = function () { return mq.matches || de.hasAttribute('data-reduce-motion'); };
  var INDEX = __INDEX__;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };
  var sess = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  var SVG = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2.200 6.300L21 12l-6.800 2.700L12 21l-2.200-6.300L3 12l6.800-2.700z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    copy: '<svg class="c1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg><svg class="c2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'
  };

  /* ---- shared: polite live region, goo filter, public helpers ---- */
  var live = d.createElement('div'); live.id = 'px-live'; live.className = 'vh'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); body.appendChild(live);
  var say = function (t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 40); };
  var goo = d.createElement('div'); goo.setAttribute('aria-hidden', 'true'); goo.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  goo.innerHTML = '<svg><filter id="px-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg>'; body.appendChild(goo);
  function setReduce(on) {
    if (on) { de.setAttribute('data-reduce-motion', ''); store.set('px_reduce_motion', '1'); } else { de.removeAttribute('data-reduce-motion'); store.del('px_reduce_motion'); }
    $$('[data-motion]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); var s = $('b', b); if (s) s.textContent = on ? 'on' : 'off'; });
    d.dispatchEvent(new CustomEvent('px:motion', { detail: { reduced: reduced() } })); say(on ? 'Less motion is on' : 'Less motion is off');
  }
  window.PX = { reduced: reduced, setReduce: setReduce, say: say, fine: fine, store: store };

  /* ---- footer + page switch for less motion (13.10) ---- */
  var fb = $('.ftr-bot span:last-child');
  if (fb) { fb.insertAdjacentHTML('beforeend', ' \u00b7 <button type="button" class="linkbtn" data-motion aria-pressed="' + (de.hasAttribute('data-reduce-motion') ? 'true' : 'false') + '">Less motion: <b>' + (de.hasAttribute('data-reduce-motion') ? 'on' : 'off') + '</b></button>'); }
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-motion]'); if (b) { e.preventDefault(); setReduce(!de.hasAttribute('data-reduce-motion')); } });

  /* ---- Page transitions: curtain, circle, zoom, slide, liquid (9.1-9.4, 6.5) ---- */
  var STATIC_PATH = /^\/(landing|privacy|terms|thank-you)(\/|$)/;
  function cover(mode, x, y) {
    var el = d.createElement('div'); el.className = 'pt pt--' + mode; el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--tx', x + 'px'); el.style.setProperty('--ty', y + 'px');
    el.innerHTML = mode === 'curtain' ? '<i></i><i></i>' : '<i></i>'; body.appendChild(el); return el;
  }
  function playOut(mode, x, y, done) {
    var el = cover(mode, x, y), is = $$('i', el), ease = 'cubic-bezier(.7,0,.2,1)', dur = 420, fin = function () { done(); };
    var finish = function (a) { a.onfinish = fin; };
    if (!el.animate) { fin(); return; }
    if (mode === 'curtain') { is[0].animate([{ transform: 'translateX(-101%)' }, { transform: 'none' }], { duration: dur, easing: ease, fill: 'forwards' }); finish(is[1].animate([{ transform: 'translateX(101%)' }, { transform: 'none' }], { duration: dur, easing: ease, fill: 'forwards' })); }
    else if (mode === 'circle' || mode === 'liquid') finish(is[0].animate([{ clipPath: 'circle(0 at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(150vmax at ' + x + 'px ' + y + 'px)' }], { duration: mode === 'liquid' ? 620 : dur, easing: ease, fill: 'forwards' }));
    else if (mode === 'slide') finish(is[0].animate([{ transform: 'translateX(101%)' }, { transform: 'none' }], { duration: dur, easing: ease, fill: 'forwards' }));
    else { body.classList.add('pt-zoom-out'); finish(is[0].animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease-in', fill: 'forwards' })); }
  }
  function playIn(mode, x, y) {
    var el = cover(mode, x, y), is = $$('i', el), ease = 'cubic-bezier(.2,.7,.2,1)', dur = 520, gone = function () { el.remove(); };
    de.removeAttribute('data-tin'); de.style.removeProperty('--tx'); de.style.removeProperty('--ty');
    if (!el.animate) { gone(); return; }
    var last;
    if (mode === 'curtain') { is[0].animate([{ transform: 'none' }, { transform: 'translateX(-101%)' }], { duration: dur, easing: ease, fill: 'forwards' }); last = is[1].animate([{ transform: 'none' }, { transform: 'translateX(101%)' }], { duration: dur, easing: ease, fill: 'forwards' }); }
    else if (mode === 'circle' || mode === 'liquid') last = is[0].animate([{ clipPath: 'circle(150vmax at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(0 at ' + x + 'px ' + y + 'px)' }], { duration: 560, easing: ease, fill: 'forwards' });
    else if (mode === 'slide') last = is[0].animate([{ transform: 'none' }, { transform: 'translateX(-101%)' }], { duration: dur, easing: ease, fill: 'forwards' });
    else { last = is[0].animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' }); var m = $('main'); if (m) m.animate([{ transform: 'scale(1.05)' }, { transform: 'none' }], { duration: dur + 80, easing: ease }); }
    last.onfinish = gone; setTimeout(gone, 1400);
  }
  if (de.hasAttribute('data-tin')) { var tm = de.getAttribute('data-tin'), tx = parseFloat(de.style.getPropertyValue('--tx')) || innerWidth / 2, ty = parseFloat(de.style.getPropertyValue('--ty')) || innerHeight / 2; playIn(tm, tx, ty); }
  window.addEventListener('pageshow', function (e) { if (e.persisted) { $$('.pt').forEach(function (n) { n.remove(); }); body.classList.remove('pt-zoom-out'); de.removeAttribute('data-tin'); } });
  function modeFor(a) {
    if (a.getAttribute('data-t')) return a.getAttribute('data-t');
    if (a.closest('.nav,.mnav,.dock,.logo,.ftr')) return 'curtain';
    if (a.classList.contains('btn')) return 'circle';
    if (a.closest('.crumbs')) return 'slide';
    if (a.closest('.card,.chap,.stage,.persona')) return 'zoom';
    return 'curtain';
  }
  function go(url, mode, x, y) {
    if (reduced() || !STATIC_PATH.test(new URL(url, location.href).pathname)) { location.href = url; return; }
    sess.set('pxT', JSON.stringify({ m: mode, x: Math.round(x), y: Math.round(y), t: Date.now() }));
    var once = false, nav = function () { if (once) return; once = true; location.href = url; };
    playOut(mode, x, y, nav); setTimeout(nav, 900);
  }
  window.PX.go = go;
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (er) { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && (u.hash || u.search === location.search)) return;
    if (!STATIC_PATH.test(u.pathname)) return;
    e.preventDefault();
    var r = a.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    go(u.href, modeFor(a), x, y);
  });

  /* ---- Smart back (9.8): remember scroll + open sections per page; restore with a gentle slide ---- */
  var key = 'pxS:' + location.pathname;
  function saveState() { sess.set(key, JSON.stringify({ y: scrollY, open: $$('details').map(function (x) { return x.open ? 1 : 0; }) })); }
  window.addEventListener('pagehide', saveState);
  try {
    var nt = performance.getEntriesByType('navigation')[0];
    if (nt && nt.type === 'back_forward') {
      var st = JSON.parse(sess.get(key) || 'null');
      if (st) { $$('details').forEach(function (x, i) { if (st.open && st.open[i] != null) x.open = !!st.open[i]; }); }
      if (!reduced() && $('main') && $('main').animate) $('main').animate([{ opacity: 0, transform: 'translateX(-26px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  } catch (er) {}

  /* ---- Ripple from the exact point (7.2) + the label leans further than the button (2.3) ---- */
  $$('.btn').forEach(function (b) {
    Array.prototype.slice.call(b.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) { var s = d.createElement('span'); s.className = 'mlab'; n.parentNode.replaceChild(s, n); s.appendChild(n); } });
  });
  d.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn'); if (!b || reduced()) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, i = d.createElement('i'); i.className = 'rip';
    i.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px'; b.appendChild(i); setTimeout(function () { i.remove(); }, 700);
  });
  if (fine) d.addEventListener('pointermove', function (e) {
    var b = e.target.closest && e.target.closest('.btn'); if (!b || reduced()) return; var l = $('.mlab', b); if (!l) return;
    var r = b.getBoundingClientRect(); l.style.setProperty('--lx', ((e.clientX - r.left - r.width / 2) * 0.1).toFixed(1) + 'px'); l.style.setProperty('--ly', ((e.clientY - r.top - r.height / 2) * 0.18).toFixed(1) + 'px');
  });
  d.addEventListener('pointerout', function (e) { var b = e.target.closest && e.target.closest('.btn'); if (b) { var l = $('.mlab', b); if (l) { l.style.removeProperty('--lx'); l.style.removeProperty('--ly'); } } });

  /* ---- Header: nav pill that glides, search that unrolls, theme switch ---- */
  var nav = $('.nav');
  if (nav) {
    var pill = d.createElement('i'); pill.className = 'nav-pill'; nav.insertBefore(pill, nav.firstChild);
    var lastL = null, cur = $('a[aria-current="page"]', nav);
    var place = function (a) {
      if (!a || reduced()) { nav.classList.remove('has-pill'); return; }
      var l = a.offsetLeft, r = nav.offsetWidth - (a.offsetLeft + a.offsetWidth), right = lastL != null && l > lastL;
      pill.style.transition = right ? 'left .46s cubic-bezier(.2,.7,.2,1), right .24s cubic-bezier(.2,.7,.2,1), opacity .2s' : 'left .24s cubic-bezier(.2,.7,.2,1), right .46s cubic-bezier(.2,.7,.2,1), opacity .2s';
      pill.style.left = l + 'px'; pill.style.right = r + 'px'; nav.classList.add('has-pill'); lastL = l;
    };
    nav.addEventListener('pointerover', function (e) { var a = e.target.closest('a'); if (a) place(a); });
    nav.addEventListener('focusin', function (e) { var a = e.target.closest('a'); if (a) place(a); });
    nav.addEventListener('pointerleave', function () { if (cur) place(cur); else nav.classList.remove('has-pill'); });
    if (cur) place(cur);
  }
  var cta = $('.hdr-cta');
  if (cta) {
    var th = d.createElement('button'); th.type = 'button'; th.className = 'th-btn'; th.setAttribute('aria-label', 'Switch to dark theme'); th.setAttribute('aria-pressed', de.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); th.innerHTML = SVG.sun;
    var hs = d.createElement('div'); hs.className = 'hs';
    hs.innerHTML = '<input class="hs-in" type="search" role="combobox" aria-expanded="false" aria-controls="hs-list" aria-autocomplete="list" aria-label="Search this site" placeholder="Search pages and answers" autocomplete="off"><button type="button" class="hs-btn" aria-label="Search the site" aria-expanded="false">' + SVG.search + '</button><div class="hs-list" id="hs-list" role="listbox" hidden></div>';
    cta.insertBefore(th, cta.firstChild); cta.insertBefore(hs, cta.firstChild);
    var hin = $('.hs-in', hs), hbtn = $('.hs-btn', hs), hlist = $('.hs-list', hs), sel = 0, items = [];
    var openS = function (on) { hs.classList.toggle('is-open', on); hbtn.setAttribute('aria-expanded', on ? 'true' : 'false'); hin.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) { hin.focus(); render(); } else { hlist.hidden = true; hin.value = ''; } };
    var score = function (it, q) { var t = it.t.toLowerCase(), w = (it.w || '').toLowerCase(), s = 0; q.split(/\s+/).forEach(function (p) { if (!p) return; if (t.indexOf(p) === 0) s += 6; else if (t.indexOf(p) > -1) s += 4; else if (w.indexOf(p) > -1) s += 1; else s -= 99; }); return s; };
    var render = function () {
      var q = hin.value.trim().toLowerCase();
      items = (q ? INDEX.map(function (it) { return [score(it, q), it]; }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; }) : INDEX.filter(function (i) { return i.k !== 'FAQ'; })).slice(0, 7);
      sel = 0; hlist.hidden = false;
      hlist.innerHTML = items.length ? items.map(function (it, i) { return '<a role="option" id="hs-o' + i + '" aria-selected="' + (i === 0) + '" href="' + it.u + '"><em>' + it.k + '</em><b>' + it.t.replace(/</g, '&lt;') + '</b><small>' + (it.w || '').slice(0, 90).replace(/</g, '&lt;') + '</small></a>'; }).join('') : '<div class="hs-empty">Nothing matches \u201c' + q.replace(/</g, '&lt;') + '\u201d. Try \u201cdemo\u201d, \u201ckitchen\u201d or \u201cGST\u201d.</div>';
      hin.setAttribute('aria-activedescendant', items.length ? 'hs-o0' : ''); say(items.length + ' result' + (items.length === 1 ? '' : 's'));
    };
    var mark = function (n) { sel = clamp(n, 0, items.length - 1); $$('a', hlist).forEach(function (a, i) { a.setAttribute('aria-selected', i === sel ? 'true' : 'false'); }); hin.setAttribute('aria-activedescendant', 'hs-o' + sel); var a = $$('a', hlist)[sel]; if (a) a.scrollIntoView({ block: 'nearest' }); };
    hbtn.addEventListener('click', function () { openS(!hs.classList.contains('is-open')); });
    hin.addEventListener('input', render);
    hin.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(sel + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); mark(sel - 1); }
      else if (e.key === 'Enter' && items[sel]) { e.preventDefault(); var a = $$('a', hlist)[sel]; if (a) a.click(); }
      else if (e.key === 'Escape') { openS(false); hbtn.focus(); }
    });
    d.addEventListener('click', function (e) { if (!hs.contains(e.target)) { if (hs.classList.contains('is-open')) openS(false); } });
    d.addEventListener('keydown', function (e) {
      var typing = /input|textarea|select/i.test((e.target.tagName || '')) || e.target.isContentEditable;
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); openS(true); }
    });
    window.PX.search = function () { openS(true); };
    var toggleTheme = function (ev) {
      var dark = de.getAttribute('data-theme') === 'dark', apply = function () { if (dark) { de.removeAttribute('data-theme'); store.del('px_theme'); } else { de.setAttribute('data-theme', 'dark'); store.set('px_theme', 'dark'); } $$('[data-theme-btn],.th-btn').forEach(function (b) { b.setAttribute('aria-pressed', dark ? 'false' : 'true'); b.setAttribute('aria-label', dark ? 'Switch to dark theme' : 'Switch to light theme'); }); say(dark ? 'Light theme' : 'Dark theme'); };
      var x = ev && ev.clientX != null && ev.clientX > 0 ? ev.clientX : innerWidth - 60, y = ev && ev.clientY > 0 ? ev.clientY : 40;
      if (d.startViewTransition && !reduced()) {
        var t = d.startViewTransition(apply);
        t.ready.then(function () { var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); de.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' }); }).catch(function () {});
      } else apply();
    };
    th.addEventListener('click', toggleTheme); window.PX.theme = toggleTheme;
    if (de.getAttribute('data-theme') === 'dark') { th.setAttribute('aria-label', 'Switch to light theme'); }
  }

  /* ---- Floating dock (9.7) and full-screen menu (9.9, 2.7) ---- */
  var mnav = $('#mnav'), mbtn = $('[data-menu]');
  if (mnav && mbtn) {
    mnav.classList.add('fs'); $$('a', mnav).forEach(function (a, i) { a.style.setProperty('--n', i); });
    var x = d.createElement('button'); x.type = 'button'; x.className = 'fs-x'; x.setAttribute('aria-label', 'Close menu'); x.innerHTML = '&times;'; mnav.insertBefore(x, mnav.firstChild);
    x.addEventListener('click', function () { mbtn.click(); });
    mbtn.addEventListener('click', function () { var r = mbtn.getBoundingClientRect(); mnav.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); mnav.style.setProperty('--oy', (r.top + r.height / 2) + 'px'); }, true);
  }
  var dock = d.createElement('nav'); dock.className = 'dock'; dock.setAttribute('aria-label', 'Quick navigation');
  var here = location.pathname.replace(/\/$/, '');
  dock.innerHTML = [['/landing', 'Home', SVG.home], ['/landing/features', 'Features', SVG.grid], ['/landing/experience', 'Experience', SVG.spark], ['/landing/demo', 'Book a demo', SVG.cal]].map(function (i) { return '<a class="dk" href="' + i[0] + '"' + (here === i[0] ? ' aria-current="page"' : '') + (i[0] === '/landing/experience' ? ' data-t="liquid"' : '') + '>' + i[2] + '<span>' + i[1] + '</span></a>'; }).join('') + '<button class="dk" type="button" data-dk="search" aria-label="Search the site">' + SVG.search + '<span>Search</span></button><button class="dk" type="button" data-dk="theme" data-theme-btn aria-label="Switch theme" aria-pressed="' + (de.getAttribute('data-theme') === 'dark') + '">' + SVG.sun + '<span>Theme</span></button><button class="dk" type="button" data-dk="menu" aria-label="All pages">' + SVG.menu + '<span>All pages</span></button>';
  body.appendChild(dock);
  dock.addEventListener('click', function (e) { var b = e.target.closest('[data-dk]'); if (!b) return; var k = b.getAttribute('data-dk'); if (k === 'search' && window.PX.search) window.PX.search(); if (k === 'theme' && window.PX.theme) window.PX.theme(e); if (k === 'menu' && mbtn) mbtn.click(); });
  if (fine) {
    dock.addEventListener('pointermove', function (e) { if (reduced()) return; $$('.dk', dock).forEach(function (k) { var r = k.getBoundingClientRect(), dist = Math.abs(e.clientX - (r.left + r.width / 2)); k.style.setProperty('--s', (1 + 0.5 * Math.exp(-Math.pow(dist / 62, 2))).toFixed(3)); }); });
    dock.addEventListener('pointerleave', function () { $$('.dk', dock).forEach(function (k) { k.style.removeProperty('--s'); }); });
  }
  var onDock = function () { dock.classList.toggle('is-on', scrollY > 260); }; window.addEventListener('scroll', onDock, { passive: true }); onDock();

  /* ---- Odometer (1.2) ---- */
  function odoBuild(el, text) {
    el.setAttribute('aria-label', text); var h = '';
    for (var i = 0; i < text.length; i++) { var c = text[i]; if (/\d/.test(c)) { h += '<span class="odo-c" data-n="' + c + '">' + '0123456789'.split('').map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</span>'; } else h += '<span>' + c.replace('<', '&lt;') + '</span>'; }
    el.innerHTML = '<span class="odo" aria-hidden="true">' + h + '</span>';
  }
  function odoSet(el, text, instant) {
    var cols = $$('.odo-c', el), digits = (text.match(/\d/g) || []);
    if (cols.length !== digits.length || el.getAttribute('aria-label') !== text && cols.length !== digits.length) { odoBuild(el, text); cols = $$('.odo-c', el); }
    el.setAttribute('aria-label', text);
    cols.forEach(function (c, i) { c.style.transitionDuration = instant ? '0s' : (0.8 + i * 0.12) + 's'; c.style.setProperty('--d', digits[i]); });
  }
  window.PX.odo = function (el, text) { odoSet(el, String(text), reduced()); };
  var odos = $$('[data-odo]');
  if (odos.length && 'IntersectionObserver' in window) {
    odos.forEach(function (el) { var t = el.textContent.trim(); odoBuild(el, t); $$('.odo-c', el).forEach(function (c) { c.style.setProperty('--d', 0); }); el.setAttribute('data-odo-text', t); });
    var oio = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { oio.unobserve(en.target); odoSet(en.target, en.target.getAttribute('data-odo-text'), reduced()); } }); }, { threshold: 0.4 });
    odos.forEach(function (el) { oio.observe(el); });
  }

  /* ---- Text decode on eyebrows (1.3) ---- */
  if (!reduced() && 'IntersectionObserver' in window) {
    var G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    var dio = new IntersectionObserver(function (es) { es.forEach(function (en) {
      if (!en.isIntersecting) return; dio.unobserve(en.target); var el = en.target, txt = el.textContent, n = 0, steps = 16;
      var lab = d.createElement('span'); lab.className = 'vh'; lab.textContent = txt; var vis = d.createElement('span'); vis.className = 'dec'; vis.setAttribute('aria-hidden', 'true'); el.textContent = ''; el.appendChild(lab); el.appendChild(vis);
      var t = setInterval(function () { n++; var out = ''; for (var i = 0; i < txt.length; i++) { out += (txt[i] === ' ' || i < (n / steps) * txt.length) ? txt[i] : G[Math.floor(Math.random() * G.length)]; } vis.textContent = out; if (n >= steps) { clearInterval(t); vis.textContent = txt; } }, 38);
    }); }, { threshold: 0.9 });
    $$('.eyebrow').forEach(function (e) { if (e.children.length === 0) dio.observe(e); });
  }

  /* ---- Scroll-driven typography (6.2) ---- */
  $$('[data-stype]').forEach(function (el) {
    var words = [];
    (function walk(n) { Array.prototype.slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 3) { var f = d.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function (p) { if (!p) return; if (/^\s+$/.test(p)) f.appendChild(d.createTextNode(p)); else { var s = d.createElement('span'); s.className = 'w'; s.textContent = p; f.appendChild(s); words.push(s); } }); c.parentNode.replaceChild(f, c); } else if (c.nodeType === 1) walk(c); }); })(el);
    el.classList.add('stype');
    var upd = function () { if (reduced()) { words.forEach(function (w) { w.classList.add('on'); }); return; } var r = el.getBoundingClientRect(), p = clamp((innerHeight * 0.88 - r.top) / (innerHeight * 0.5 + r.height * 0.4), 0, 1); var k = Math.round(p * words.length); words.forEach(function (w, i) { w.classList.toggle('on', i < k); }); };
    window.addEventListener('scroll', upd, { passive: true }); upd();
  });

  /* ---- Perspective sections (6.7) and elastic edges (6.8) ---- */
  if (fine && innerWidth > 900) {
    var per = $$('main > section.sec > .wrap, main > section.sec--night > .wrap').filter(function (w) { return !w.closest('[id^="ex-"]'); }).slice(0, 14); per.forEach(function (w) { w.classList.add('persp'); });
    var pf = 0, pframe = function () { pf = 0; if (reduced()) { per.forEach(function (w) { w.style.transform = ''; }); return; }
      per.forEach(function (w) { var r = w.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) { w.style.transform = ''; return; } var c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; var ang = clamp(c, -1, 1) * 3; w.style.transform = 'perspective(1400px) rotateX(' + (ang).toFixed(2) + 'deg)'; }); };
    window.addEventListener('scroll', function () { if (!pf) pf = requestAnimationFrame(pframe); }, { passive: true });
  }
  var ov = 0, ovT = 0, edgeEls = [$('main'), $('.ftr')].filter(Boolean);
  window.addEventListener('wheel', function (e) {
    if (reduced()) return; var atB = innerHeight + scrollY >= de.scrollHeight - 1 && e.deltaY > 0, atT = scrollY <= 0 && e.deltaY < 0; if (!atB && !atT) return;
    ov = clamp(ov - e.deltaY * 0.12, -46, 46); edgeEls.forEach(function (n) { n.classList.remove('el-bounce'); n.style.transform = 'translateY(' + ov.toFixed(1) + 'px)'; });
    clearTimeout(ovT); ovT = setTimeout(function () { ov = 0; edgeEls.forEach(function (n) { n.classList.add('el-bounce'); n.style.transform = 'translateY(0)'; setTimeout(function () { n.style.transform = ''; n.classList.remove('el-bounce'); }, 650); }); }, 110);
  }, { passive: true });

  /* ---- Crumb entrance (9.6) ---- */
  $$('.crumbs li').forEach(function (li, i) { li.style.setProperty('--i', i); });

  /* ---- Copy buttons (7.5) ---- */
  $$('.contact-list a[href^="mailto:"],.contact-list a[href^="tel:"],address a[href^="mailto:"]').forEach(function (a) {
    var v = a.getAttribute('href').replace(/^(mailto:|tel:)/, ''); var b = d.createElement('button'); b.type = 'button'; b.className = 'cp'; b.setAttribute('aria-label', 'Copy ' + v); b.innerHTML = SVG.copy;
    b.addEventListener('click', function () { var done = function () { b.classList.add('is-ok'); say('Copied ' + v); setTimeout(function () { b.classList.remove('is-ok'); }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, done); else { var t = d.createElement('textarea'); t.value = v; body.appendChild(t); t.select(); try { d.execCommand('copy'); } catch (er) {} t.remove(); done(); } });
    a.parentNode.insertBefore(b, a.nextSibling);
  });

  /* ---- Demo form: completion ticks (7.10), progress button (2.6), draft kept (12.10), adaptive (12.8/12.9), city suggestions (12.5) ---- */
  var form = $('#demo-form');
  if (form) {
    var flds = $$('.fld', form);
    var chk = function (f) { var i = $('input,select,textarea', f); if (!i || i.type === 'checkbox') return; var v = i.value.trim(); f.classList.toggle('is-done', !!v && i.checkValidity()); };
    flds.forEach(function (f) { chk(f); f.addEventListener('input', function () { chk(f); }); f.addEventListener('change', function () { chk(f); }); });
    var city = $('input[name="city"]', form);
    if (city) { var dl = d.createElement('datalist'); dl.id = 'px-cities'; dl.innerHTML = ['Kolhapur', 'Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Sangli', 'Satara', 'Solapur', 'Ichalkaranji', 'Belagavi', 'Panaji', 'Hubballi', 'Aurangabad', 'Thane'].map(function (c) { return '<option value="' + c + '">'; }).join(''); form.appendChild(dl); city.setAttribute('list', 'px-cities'); }
    var DK = 'pxDraft', saveDraft = function () { var o = { v: {}, c: {} }; $$('input[type=text],input[type=tel],input[type=email]', form).forEach(function (i) { if (i.name && i.name !== 'website' && i.value) o.v[i.name] = i.value; }); $$('input[type=radio]:checked,input[type=checkbox]:checked', form).forEach(function (i) { if (i.name && i.name !== 'consent') (o.c[i.name] = o.c[i.name] || []).push(i.value); }); sess.set(DK, JSON.stringify(o)); };
    form.addEventListener('input', saveDraft); form.addEventListener('change', saveDraft);
    var draft = null; try { draft = JSON.parse(sess.get(DK) || 'null'); } catch (er) {}
    if (draft && (Object.keys(draft.v).length)) {
      Object.keys(draft.v).forEach(function (n) { var i = $('[name="' + n + '"]', form); if (i && !i.value) { i.value = draft.v[n]; i.dispatchEvent(new Event('input', { bubbles: true })); } });
      Object.keys(draft.c).forEach(function (n) { $$('[name="' + n + '"]', form).forEach(function (i) { var want = draft.c[n].indexOf(i.value) > -1; if (i.checked !== want && (want || i.type === 'checkbox')) { i.checked = want; i.dispatchEvent(new Event('change', { bubbles: true })); } }); });
      var note = d.createElement('p'); note.className = 'draft-note'; note.innerHTML = '<span>We kept your earlier answers.</span><button type="button">Start over</button>';
      form.insertBefore(note, form.firstChild); $('button', note).addEventListener('click', function () { sess.del(DK); form.reset(); flds.forEach(chk); note.remove(); say('Form cleared'); });
    }
    var tblSet = $('[data-opts="tables"]', form), tnote = d.createElement('p'); tnote.className = 'fld-adapt-note'; tnote.hidden = true; tnote.textContent = 'Cloud kitchens have no dining tables, so we skipped that question.';
    if (tblSet) { tblSet.parentNode.insertBefore(tnote, tblSet.nextSibling);
      var adapt = function () { var t = $('input[name="type"]:checked', form), cloud = t && /cloud/i.test(t.value); tblSet.hidden = !!cloud; tnote.hidden = !cloud; if (cloud) $$('input[name="tables"]', form).forEach(function (r) { r.checked = false; }); };
      form.addEventListener('change', function (e) { if (e.target.name === 'type') adapt(); }); adapt(); }
    form.addEventListener('submit', function () { var b = $('button[type=submit]', form); if (!b || !form.checkValidity()) return; b.classList.add('is-prog'); var st = $('.form-status', form); var off = function () { b.classList.remove('is-prog'); if (mo) mo.disconnect(); }; var mo = st && new MutationObserver(function () { if (st.textContent.trim()) off(); }); if (mo) mo.observe(st, { childList: true, characterData: true, subtree: true }); setTimeout(off, 9000); });
    d.addEventListener('px:sent', function () { sess.del(DK); });
  }
  if (/\/thank-you\/?$/.test(location.pathname)) { try { sessionStorage.removeItem('pxDraft'); } catch (e) { /* storage unavailable */ } }
})();
