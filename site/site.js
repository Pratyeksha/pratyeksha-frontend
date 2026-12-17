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
      if (el.classList.contains('hp') || el.type === 'checkbox') return;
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
      if (kind === 'signup') { url = API + '/public/signup'; payload = { restaurant: f('restaurant'), owner: f('owner'), phone: digits(f('phone')), city: f('city'), type: f('type'), company: f('company') }; }
      else { url = API + '/demo-request'; payload = { name: f('name'), business: f('business'), phone: digits(f('phone')), email: f('email'), type: f('type'), tables: f('tables') ? Number(f('tables')) : undefined, city: f('city'), message: f('message'), website: f('website'), privacyConsent: true, consentVersion: CV }; }
      if ((kind === 'signup' && payload.company) || (kind === 'demo' && payload.website)) { location.href = '/thank-you'; return; }   // a bot filled the hidden field: pretend success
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
