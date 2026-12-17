/* Pratyeksha marketing site: progressive enhancement only. Without this file every page still reads and every link works.
   Handles: sticky header, mobile menu, reveal on scroll, sticky mobile CTA, the two lead forms, live platform numbers, analytics consent. */
(function () {
  'use strict';
  var d = document, de = d.documentElement, body = d.body;
  de.classList.remove('no-js'); de.classList.add('js');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- API address: build-time value, else the same local/production rule the app uses ---- */
  var host = location.hostname;
  var API = (body.getAttribute('data-api') || '').replace(/\/$/, '') ||
    (host === 'localhost' || host === '127.0.0.1' ? 'http://localhost:10000/api' : 'https://pratyeksha-backend.onrender.com/api');
  var GA = body.getAttribute('data-ga') || '';
  var CV = body.getAttribute('data-consent-v') || '';

  /* ---- sticky header shadow ---- */
  var hdr = $('.hdr');
  function onScroll() {
    if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 8);
    var st = $('#sticky');
    if (st) {
      var cta = $('#demo');
      var past = window.scrollY > 640;
      var atCta = cta && cta.getBoundingClientRect().top < window.innerHeight * 0.85;
      st.classList.toggle('is-on', past && !atCta);
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); } }, { passive: true });
  onScroll();

  /* ---- mobile menu ---- */
  var mb = $('[data-menu]'), mn = $('#mnav');
  function setMenu(open) {
    if (!mb || !mn) return;
    mn.classList.toggle('is-open', open); mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); de.style.overflow = open ? 'hidden' : '';
  }
  if (mb && mn) {
    mb.addEventListener('click', function () { setMenu(!mn.classList.contains('is-open')); });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); var s = $('.signin[open]'); if (s) s.removeAttribute('open'); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) setMenu(false); });
  }
  d.addEventListener('click', function (e) { var s = $('.signin[open]'); if (s && !s.contains(e.target)) s.removeAttribute('open'); });

  /* ---- reveal on scroll ---- */
  var rv = $$('.rv');
  if (!('IntersectionObserver' in window) || reduce) { rv.forEach(function (el) { el.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight * 0.95) el.classList.add('in'); else io.observe(el); });
  }

  /* ---- analytics (only after consent) ---- */
  var KEY = 'pratyeksha-consent-v2';
  function readConsent() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.version === CV ? v : null; } catch { return null; } }
  function saveConsent(a) { try { localStorage.setItem(KEY, JSON.stringify({ version: CV, analytics: !!a, timestamp: new Date().toISOString() })); } catch { /* private mode */ } }
  function gtagInit() { window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); }; }
  function loadGA() {
    if (!GA || $('script[data-pratyeksha-ga]')) return;
    gtagInit();
    window.gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA); s.setAttribute('data-pratyeksha-ga', GA);
    d.head.appendChild(s);
    window.gtag('js', new Date()); window.gtag('config', GA, { anonymize_ip: true, send_page_view: true });
  }
  function track(name, params) { if (window.gtag && GA) window.gtag('event', name, params || {}); }
  var bar = $('#consent');
  if (GA) {
    gtagInit(); window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    var c = readConsent();
    if (c && c.analytics) loadGA(); else if (!c && bar) bar.classList.add('is-on');
    $$('[data-consent]').forEach(function (b) { b.addEventListener('click', function () { var yes = b.getAttribute('data-consent') === 'accept'; saveConsent(yes); if (bar) bar.classList.remove('is-on'); if (yes) loadGA(); else if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' }); }); });
    $$('[data-consent-open]').forEach(function (b) { b.addEventListener('click', function () { if (bar) bar.classList.add('is-on'); }); });
  }

  /* ---- live numbers (shown only when they are meaningful) ---- */
  var stats = $('#live-stats');
  if (stats && window.fetch) {
    var ctl = window.AbortController ? new AbortController() : null; var t = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
    fetch(API + '/platform-stats', { signal: ctl ? ctl.signal : undefined }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      clearTimeout(t); if (!s) return;
      var tenants = Number(s.tenantCount || 0), orders = Number(s.ordersCount || 0), cities = Number(s.citiesCount || 0);
      if (tenants < 5 || orders < 100) return;
      var vals = { tenants: tenants, orders: orders, cities: cities };
      $$('[data-stat]', stats).forEach(function (el) {
        var to = vals[el.getAttribute('data-stat')] || 0; var fmt = function (n) { return Math.round(n).toLocaleString('en-IN') + (to >= 1000 && el.getAttribute('data-stat') === 'orders' ? '+' : ''); };
        if (reduce) { el.textContent = fmt(to); return; }
        var t0 = performance.now(), dur = 1100; (function step(now) { var p = Math.min(1, (now - t0) / dur); el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
      });
      stats.classList.add('is-on');
    }).catch(function () { /* the numbers are optional */ });
  }

  /* ---- lead forms ---- */
  function digits(v) { return String(v || '').replace(/\D/g, '').slice(-10); }
  function setErr(fld, on) { var f = fld.closest('.fld'); if (f) f.classList.toggle('has-err', on); fld.setAttribute('aria-invalid', on ? 'true' : 'false'); }
  function validate(form) {
    var bad = null;
    $$('input,select,textarea', form).forEach(function (el) {
      if (el.classList.contains('hp') || el.type === 'checkbox' || el.type === 'radio') return;
      var v = (el.value || '').trim(), ok = true;
      if (el.required && !v) ok = false;
      if (ok && el.name === 'phone' && v && digits(v).length !== 10) ok = false;
      if (ok && el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) ok = false;
      setErr(el, !ok); if (!ok && !bad) bad = el;
    });
    var cb = $('input[name="consent"]', form);
    if (cb && !cb.checked) { var st = $('.form-status', form); if (st) { st.className = 'form-status is-err'; st.textContent = 'Please tick the box so we may contact you.'; } if (!bad) bad = cb; }
    return bad;
  }
  $$('form[data-form]').forEach(function (form) {
    $$('input,select,textarea', form).forEach(function (el) { el.addEventListener('input', function () { setErr(el, false); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = $('.form-status', form); st.className = 'form-status'; st.textContent = '';
      var bad = validate(form); if (bad) { bad.focus(); return; }
      var kind = form.getAttribute('data-form'); var f = function (n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
      var url, payload;
      var pains = $$('input[name="pain"]:checked', form).map(function (c) { return c.value; });
      var slot = f('slot');
      var note = [pains.length ? 'Interested in: ' + pains.join(', ') + '.' : '', slot ? 'Best time to call: ' + slot + '.' : ''].filter(Boolean).join(' ');
      { url = API + '/demo-request'; payload = { name: f('name'), business: f('business'), phone: digits(f('phone')), email: f('email'), type: f('type'), tables: f('tables'), city: f('city'), message: note || f('message'), website: f('website'), privacyConsent: true, consentVersion: CV }; }
      if (payload.website) { location.href = '/thank-you'; return; }   // a bot filled the hidden field: pretend success
      form.classList.add('is-sending'); st.textContent = 'Sending\u2026';
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          form.classList.remove('is-sending');
          if (res.ok) { track('generate_lead', { form: kind, business_type: payload.type }); st.className = 'form-status is-ok'; st.textContent = 'Thank you. Taking you to confirmation\u2026'; setTimeout(function () { location.href = '/thank-you?from=' + kind; }, 350); }
          else { st.className = 'form-status is-err'; st.textContent = (res.j && res.j.error) || 'Something went wrong. Please try again, or message us on WhatsApp.'; }
        })
        .catch(function () { form.classList.remove('is-sending'); st.className = 'form-status is-err'; st.textContent = 'We could not reach the server. Please check your connection, or message us on WhatsApp.'; });
    });
  });
})();

/* =====================================================================
   Motion layer (Deploy 41): on-load and headline text animation, scroll zoom and parallax, tilting boxes, magnetic buttons,
   eased anchor scrolling, scroll progress, cursor follower, spotlight, and the demo form's progress bar.
   All of it is skipped for visitors who ask for reduced motion.
   ===================================================================== */
(function () {
  'use strict';
  var d = document, de = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* demo form: two steps (tap options, then contact details). Without JavaScript both steps simply show one after the other. */
  $$('form.form--steps').forEach(function (form) {
    var s1 = $('[data-step="1"]', form), s2 = $('[data-step="2"]', form), bar = $('.form-bar i', form), dots = $$('.steps-hd li', form);
    function show(n, dir) {
      form.style.setProperty('--dir', dir > 0 ? '26px' : '-26px');
      s1.hidden = n !== 1; s2.hidden = n !== 2;
      if (bar) bar.style.width = (n * 50) + '%';
      dots.forEach(function (li, i) { li.classList.toggle('is-cur', i + 1 === n); li.classList.toggle('is-done', i + 1 < n); });
      var first = $(n === 1 ? 'input[type="radio"]:checked' : 'input[name="name"]', form); if (first && n === 2) first.focus({ preventScroll: true });
      var top = form.getBoundingClientRect().top; if (top < 0) window.scrollTo({ top: window.scrollY + top - 90, behavior: reduce ? 'auto' : 'smooth' });
    }
    function picked() {
      var box = $('[data-picked]', form); if (!box) return; box.textContent = '';
      var vals = [(form.elements.type || {}).value, (form.elements.tables || {}).value ? form.elements.tables.value + ' tables' : ''].concat($$('input[name="pain"]:checked', form).map(function (c) { return c.value; }));
      vals.filter(Boolean).forEach(function (v) { var sp = d.createElement('span'); sp.textContent = v; box.appendChild(sp); });
    }
    s2.hidden = true;
    $('[data-next]', form).addEventListener('click', function () { picked(); show(2, 1); });
    $('[data-back]', form).addEventListener('click', function () { show(1, -1); });
  });

  if (reduce) return;

  /* ---- headline words: split each word into a masked span (text nodes only, so <em> keeps its style) ---- */
  var swCount = 0;
  function split(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/); var frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span'); w.className = 'w'; var s = d.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++); w.appendChild(s); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    })(el);
    el.classList.add('sw'); swCount++;
  }
  var heads = $$('h1, h2').filter(function (h) { return !h.closest('.form') && !h.closest('.mnav'); });
  heads.forEach(split);
  var hero1 = $('.hero h1, .p-hero h1, h1#h1');
  if (hero1) { hero1.style.setProperty('--base', '.25s'); requestAnimationFrame(function () { requestAnimationFrame(function () { hero1.classList.add('in'); }); }); }
  if ('IntersectionObserver' in window) {
    var hio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); hio.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });
    heads.forEach(function (h) { if (h !== hero1) hio.observe(h); });
  } else heads.forEach(function (h) { h.classList.add('in'); });

  $$('.assure li').forEach(function (li, k) { li.style.setProperty('--i', k); });

  /* ---- reveal variety and stagger inside grids ---- */
  $$('.cards, .split, .steps, .trust-in, .nodes, .grid').forEach(function (g) {
    $$(':scope > .rv', g).forEach(function (el, k) { el.style.setProperty('--d', (k * 0.09) + 's'); });
  });
  $$('.split > .rv').forEach(function (el, k) { el.classList.add(k % 2 ? 'rv--r' : 'rv--l'); });
  $$('.stage.rv, .stage .rv, .form.rv').forEach(function (el) { el.classList.add('rv--z'); });

  /* ---- scroll: zoom-in sections, hero parallax, progress bar, spotlight ---- */
  var prog = d.createElement('div'); prog.className = 'sprog'; d.body.appendChild(prog);
  var zoomEls = $$('.hero-stage-wrap, .stage, .persona, .cta, .demo-grid .form, .p-hero .wrap > *:last-child:not(h1):not(p)').filter(function (e, i, a) { return a.indexOf(e) === i; });
  zoomEls.forEach(function (e) { e.setAttribute('data-zoom', ''); });
  var par = $$('.hero-stage-wrap');
  var vh = window.innerHeight;
  window.addEventListener('resize', function () { vh = window.innerHeight; });
  var raf = 0;
  function frame() {
    raf = 0;
    var y = window.scrollY, max = de.scrollHeight - vh;
    prog.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0) + ')';
    zoomEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      var p = clamp((vh - r.top) / (vh * 0.75), 0, 1);           // 0 as it enters, 1 once it is well inside the screen
      var isHero = el.classList.contains('hero-stage-wrap');
      var out = isHero ? clamp(1 - y / (vh * 0.9), 0, 1) : 1;      // the hero shrinks gently as you leave it
      el.style.scale = String(((0.9 + 0.1 * p) * (isHero ? 0.94 + 0.06 * out : 1)).toFixed(4));
    });
    par.forEach(function (el) { el.style.translate = '0 ' + (-clamp(y, 0, vh) * 0.08).toFixed(1) + 'px'; });
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask); frame();

  /* ---- smooth anchor scrolling (eased), also for /landing#id links from the same page ---- */
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function glide(to) {
    var from = window.scrollY, dist = to - from, t0 = performance.now(), dur = clamp(Math.abs(dist) * 0.55, 500, 1300);
    de.style.scrollBehavior = 'auto';
    (function step(now) { var p = clamp((now - t0) / dur, 0, 1); window.scrollTo(0, from + dist * ease(p)); if (p < 1) requestAnimationFrame(step); else de.style.scrollBehavior = ''; })(t0);
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.pathname !== location.pathname || !u.hash || u.hash.length < 2) return;
    var t = d.getElementById(decodeURIComponent(u.hash.slice(1))); if (!t) return;
    e.preventDefault();
    glide(clamp(t.getBoundingClientRect().top + window.scrollY - 84, 0, de.scrollHeight));
    history.pushState(null, '', u.hash);
  });

  if (!fine) return;

  /* ---- boxes: tilt toward the pointer with a moving glare ---- */
  $$('.card, .persona, .step, .node, .trust-item, .stage').forEach(function (el) {
    el.classList.add('tilt'); var back = 0;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(); var x = (e.clientX - r.left) / r.width, yy = (e.clientY - r.top) / r.height;
      clearTimeout(back); el.style.transition = 'transform .12s linear, box-shadow .3s';
      el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - yy) * 7).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 9).toFixed(2) + 'deg) translateY(-4px)';
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (yy * 100).toFixed(1) + '%'); el.classList.add('is-hot');
    });
    el.addEventListener('pointerleave', function () {
      el.classList.remove('is-hot'); el.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1), box-shadow .3s'; el.style.transform = '';
      back = setTimeout(function () { el.style.transition = ''; }, 650);
    });
  });

  /* ---- magnetic buttons ---- */
  $$('.btn--primary, .btn--ghost').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px'; });
    b.addEventListener('pointerleave', function () { b.style.translate = ''; });
  });

  /* ---- hero: floating cards drift with the mouse; dark sections get a spotlight ---- */
  var floats = $$('.float').map(function (el, k) { return { el: el, depth: 12 + k * 8 }; });
  var hs = $('.hero');
  if (hs && floats.length) hs.addEventListener('pointermove', function (e) {
    var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
    floats.forEach(function (f) { f.el.style.translate = (nx * f.depth * 2).toFixed(1) + 'px ' + (ny * f.depth * 2).toFixed(1) + 'px'; });
  });
  $$('.sec--night').forEach(function (s) {
    s.addEventListener('pointermove', function (e) { var r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });

  /* ---- cursor: a dot that follows exactly and a ring that trails and grows over links and boxes ---- */
  var dot = d.createElement('div'), ring = d.createElement('div'); dot.className = 'cur-dot'; ring.className = 'cur-ring'; d.body.appendChild(ring); d.body.appendChild(dot);
  var mx = -100, my = -100, rx = -100, ry = -100, on = false;
  window.addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY; if (!on) { on = true; rx = mx; ry = my; de.classList.add('has-cursor'); }
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    var t = e.target.closest ? e.target : null;
    de.classList.toggle('cur-link', !!(t && t.closest('a, button, summary, label.opt, [role="button"]')));
    de.classList.toggle('cur-card', !!(t && t.closest('.card, .persona, .stage, .step, .node') && !t.closest('a, button')));
    de.classList.toggle('cur-text', !!(t && t.closest('input:not([type=checkbox]):not([type=radio]), textarea, select')));
    de.classList.toggle('cur-dark', !!(t && t.closest('.sec--night, .ftr')));
  }, { passive: true });
  d.addEventListener('mouseleave', function () { on = false; de.classList.remove('has-cursor'); });
  window.addEventListener('pointerdown', function () { de.classList.add('cur-down'); var p = d.createElement('div'); p.className = 'cur-pop'; p.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; d.body.appendChild(p); setTimeout(function () { p.remove(); }, 650); });
  window.addEventListener('pointerup', function () { de.classList.remove('cur-down'); });
  (function loop() { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)'; requestAnimationFrame(loop); })();
})();
