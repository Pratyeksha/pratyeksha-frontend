/* Experience page behaviour. Every demo is complete as static HTML; this script only adds motion and interaction. */
(function () {
  'use strict';
  var d = document, de = d.documentElement, PX = window.PX || { reduced: function () { return false; }, say: function () {}, fine: false, setReduce: function () {}, store: { get: function () { return null; }, set: function () {} } };
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var red = function () { return !!PX.reduced(); }, say = function (t) { PX.say && PX.say(t); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, lerp = function (a, b, t) { return a + (b - a) * t; };
  var NS = 'http://www.w3.org/2000/svg';
  function visible(el, cb) { if (!('IntersectionObserver' in window)) { cb(true); return; } new IntersectionObserver(function (es) { cb(es[0].isIntersecting); }, { rootMargin: '80px' }).observe(el); }
  function loop(el, fn) { var on = false, raf = 0, t0 = 0; function f(t) { if (!on) return; fn(t, (t - t0) / 1000); raf = requestAnimationFrame(f); } visible(el, function (v) { if (v && !on) { on = true; t0 = performance.now(); raf = requestAnimationFrame(f); } else if (!v) { on = false; cancelAnimationFrame(raf); } }); }
  function scrollP(el) { var r = el.getBoundingClientRect(), h = r.height - innerHeight; return h <= 0 ? 0 : clamp(-r.top / h, 0, 1); }
  var scrollers = []; function onScroll(fn) { scrollers.push(fn); fn(); }
  var tick = false; addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; scrollers.forEach(function (f) { f(); }); }); }, { passive: true });
  addEventListener('resize', function () { scrollers.forEach(function (f) { f(); }); });

  /* ---- less-motion switch on this page (13.10) ---- */
  var xm = $('#xmotion'); if (xm) { xm.setAttribute('data-motion', ''); xm.setAttribute('aria-pressed', red() ? 'true' : 'false'); $('b', xm).textContent = red() ? 'on' : 'off'; }
  d.addEventListener('px:motion', function () { setStatic(); });
  function setStatic() { var r = red(); ['#ex-explode', '#ex-zoom'].forEach(function (s) { var e = $(s); if (e) e.classList.toggle('is-static', r); }); }
  setStatic();

  /* ---- hero: split-flap (3.10), 3D headline (8.6), floating depth (8.3/8.9) ---- */
  var flap = $('.flap'); if (flap) {
    var words = JSON.parse(flap.getAttribute('data-flap')), wi = 0, base = flap.textContent;
    flap.setAttribute('aria-label', words.join(', ')); flap.setAttribute('role', 'text');
    var show = function (w, anim) { flap.innerHTML = ''; w.split('').forEach(function (c, i) { var b = d.createElement('b'); b.setAttribute('aria-hidden', 'true'); b.textContent = c === ' ' ? '\u00a0' : c; if (anim) { b.className = 'in'; b.style.animationDelay = (i * 40) + 'ms'; } flap.appendChild(b); }); };
    show(base, false);
    setInterval(function () { if (red() || d.hidden) return; wi = (wi + 1) % words.length; $$('b', flap).forEach(function (b, i) { b.className = 'out'; b.style.animationDelay = (i * 20) + 'ms'; }); setTimeout(function () { show(words[wi], true); }, 340); }, 2800);
  }
  var hero = $('#ex-hero'), h1 = $('[data-x3d]');
  if (hero && PX.fine) {
    hero.addEventListener('pointermove', function (e) {
      if (red()) return; var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      if (h1) { h1.classList.add('is-3d'); h1.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg'); h1.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg'); }
      $$('.fl', hero).forEach(function (f) { var k = +f.getAttribute('data-depth') || 20; f.style.setProperty('--mx', (x * k).toFixed(1) + 'px'); f.style.setProperty('--my', (y * k).toFixed(1) + 'px'); });
    });
    hero.addEventListener('pointerleave', function () { if (h1) { h1.style.setProperty('--rx', '0deg'); h1.style.setProperty('--ry', '0deg'); } });
  }

  /* ---- hero: WebGL particle field (8.4), canvas fallback ---- */
  (function () {
    var cv = $('#xgl'); if (!cv) return; var px = 0.5, py = 0.5, tx = .5, ty = .5;
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
    function fit() { var dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.max(2, hero.clientWidth * dpr); cv.height = Math.max(2, hero.clientHeight * dpr); }
    fit(); addEventListener('resize', fit);
    var gl = null; try { gl = cv.getContext('webgl', { alpha: true, antialias: false }); } catch (e) { gl = null; }
    if (gl) {
      var N = 900, data = new Float32Array(N * 3); for (var i = 0; i < N; i++) { data[i * 3] = Math.random(); data[i * 3 + 1] = Math.random(); data[i * 3 + 2] = Math.random(); }
      var vs = 'attribute vec3 a;uniform float t;uniform vec2 m;uniform vec2 r;void main(){float s=a.z*.6+.2;vec2 p=vec2(a.x,a.y);p.x+=sin(t*.15*s+a.y*9.)*.03;p.y=fract(p.y-t*.012*s);vec2 d=p-m;float f=exp(-dot(d,d)*30.)*.06;p+=normalize(d+1e-4)*f;gl_Position=vec4(p*2.-1.,0.,1.);gl_PointSize=(1.2+a.z*2.6)*r.y/900.+1.;}';
      var fs = 'precision mediump float;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.1,length(c));gl_FragColor=vec4(.83,.75,.64,a*.55);}';
      var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
      if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        gl.useProgram(pr); var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        var al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 3, gl.FLOAT, false, 0, 0);
        var ut = gl.getUniformLocation(pr, 't'), um = gl.getUniformLocation(pr, 'm'), ur = gl.getUniformLocation(pr, 'r');
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        var draw = function (s) { px = lerp(px, tx, .06); py = lerp(py, ty, .06); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(ut, s); gl.uniform2f(um, px, 1 - py); gl.uniform2f(ur, cv.width, cv.height); gl.drawArrays(gl.POINTS, 0, N); };
        draw(0); loop(cv, function (t, s) { if (red()) return; draw(s); }); return;
      }
    }
    var c2 = cv.getContext('2d'); if (!c2) return; var pts = []; for (var j = 0; j < 80; j++) pts.push([Math.random(), Math.random(), Math.random()]);
    var paint = function (s) { c2.clearRect(0, 0, cv.width, cv.height); c2.fillStyle = 'rgba(211,191,162,.5)'; pts.forEach(function (p) { var y = (p[1] - s * .01 * (p[2] + .3)) % 1; if (y < 0) y += 1; c2.beginPath(); c2.arc(p[0] * cv.width, y * cv.height, 1 + p[2] * 2, 0, 7); c2.fill(); }); };
    paint(0); loop(cv, function (t, s) { if (!red()) paint(s); });
  })();

  /* ---- hero: particle logo that follows the pointer (3.4 / 8.3) ---- */
  (function () {
    var cv = $('#xplogo'), fb = $('.xh-logo-fb'); if (!cv || !fb) return; var box = cv.parentNode, ctx = cv.getContext('2d'); if (!ctx) { box.classList.add('no-canvas'); return; }
    var P = [], mx = -999, my = -999, W = cv.width, H = cv.height;
    function build() {
      var s = d.createElement('canvas'); s.width = 76; s.height = 88; var sc = s.getContext('2d'); sc.drawImage(fb, 0, 0, 76, 88);
      var im; try { im = sc.getImageData(0, 0, 76, 88).data; } catch (e) { box.classList.add('no-canvas'); return; }
      var k = Math.min(W / 76, H / 88) * .86, ox = (W - 76 * k) / 2, oy = (H - 88 * k) / 2;
      for (var y = 0; y < 88; y += 2) for (var x = 0; x < 76; x += 2) if (im[(y * 76 + x) * 4 + 3] > 128) { var hx = ox + x * k, hy = oy + y * k; P.push({ x: Math.random() * W, y: Math.random() * H, hx: hx, hy: hy, vx: 0, vy: 0, r: 1.4 + Math.random() * 1.6 }); }
      if (!P.length) box.classList.add('no-canvas');
    }
    function go() { build(); if (!P.length) return;
      cv.setAttribute('aria-label', 'The Pratyeksha mark drawn as a cloud of points that follows your pointer.');
      cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * W / r.width; my = (e.clientY - r.top) * H / r.height; });
      cv.addEventListener('pointerleave', function () { mx = my = -999; });
      var draw = function (still) { ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#d3bfa2'; P.forEach(function (p) {
        if (still) { p.x = p.hx; p.y = p.hy; } else { var dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy; if (dd < 6400) { var f = (1 - dd / 6400) * 5, l = Math.sqrt(dd) + .01; p.vx += dx / l * f; p.vy += dy / l * f; } p.vx += (p.hx - p.x) * .035; p.vy += (p.hy - p.y) * .035; p.vx *= .88; p.vy *= .88; p.x += p.vx; p.y += p.vy; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }); };
      if (red()) draw(true); loop(cv, function () { draw(red()); });
    }
    if (fb.complete && fb.naturalWidth) go(); else { fb.addEventListener('load', go); fb.addEventListener('error', function () { box.classList.add('no-canvas'); }); }
  })();

  /* ---- exploded view on scroll (3.1) ---- */
  (function () {
    var s = $('#ex-explode'); if (!s) return; var tr = $('.xe-track', s), L = $$('.xl', s);
    onScroll(function () { if (red() || !tr) return; var p = scrollP(tr), e = Math.sin(clamp(p * 1.15, 0, 1) * Math.PI); var open = clamp(p * 3, 0, 1) * (1 - clamp((p - .8) * 5, 0, 1));
      tr.style.setProperty('--open', open.toFixed(3)); var el = $('.xe-layers', s); el.style.setProperty('--erx', lerp(0, 58, Math.min(1, e * 2)).toFixed(1) + 'deg'); el.style.setProperty('--erz', lerp(0, -32, Math.min(1, e * 2)).toFixed(1) + 'deg');
      L.forEach(function (l, i) { l.style.setProperty('--z', ((3 - i) * 62 * open - 90).toFixed(1) + 'px'); }); });
  })();

  /* ---- infinite zoom on scroll (3.9) ---- */
  (function () {
    var s = $('#ex-zoom'); if (!s) return; var tr = $('.xz-track', s), Z = $$('.zs', s), n = Z.length;
    onScroll(function () { if (red()) { Z.forEach(function (z) { z.style.transform = z.style.opacity = ''; }); return; } var p = scrollP(tr) * (n - 1);
      Z.forEach(function (z, i) { var t = p - i; var sc, op; if (t < 0) { sc = lerp(.35, 1, clamp(t + 1, 0, 1)); op = clamp(t + 1, 0, 1); } else { sc = 1 + t * 5; op = 1 - clamp(t * 1.5, 0, 1); } if (i === n - 1 && t >= 0) { sc = 1; op = 1; }
        z.style.transform = 'scale(' + sc.toFixed(3) + ')'; z.style.opacity = op.toFixed(3); z.style.visibility = op < .01 ? 'hidden' : 'visible'; z.style.zIndex = String(i); z.setAttribute('aria-hidden', op < .4 ? 'true' : 'false'); }); });
  })();

  /* ---- before / after slider (3.2, 10.10) ---- */
  (function () {
    var c = $('#cmp'), r = $('[data-cmp]'); if (!c || !r) return; var f = function () { c.style.setProperty('--p', r.value + '%'); r.setAttribute('aria-valuetext', r.value + ' percent today, ' + (100 - r.value) + ' percent with Pratyeksha'); }; r.addEventListener('input', f); f();
    if (!red() && 'IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; io.disconnect(); var t0 = performance.now(); (function a(t) { var k = (t - t0) / 1400; if (k >= 1 || r.matches(':active')) { r.value = 50; f(); return; } r.value = Math.round(50 + Math.sin(k * Math.PI * 2) * 25 * (1 - k)); f(); requestAnimationFrame(a); })(t0); }, { threshold: .6 }); io.observe(c); }
  })();

  /* ---- magnetic type (3.6) ---- */
  (function () {
    var m = $('[data-mag]'); if (!m) return; var txt = m.textContent; m.setAttribute('aria-label', txt); m.textContent = ''; var S = [];
    txt.split(' ').forEach(function (w, wi) { var wd = d.createElement('span'); wd.style.cssText = 'display:inline-block;white-space:nowrap'; wd.setAttribute('aria-hidden', 'true'); w.split('').forEach(function (ch) { var s = d.createElement('span'); s.textContent = ch; wd.appendChild(s); S.push(s); }); m.appendChild(wd); m.appendChild(d.createTextNode(' ')); });
    m.addEventListener('pointermove', function (e) { if (red()) return; S.forEach(function (s) { var r = s.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = cx - e.clientX, dy = cy - e.clientY, dd = Math.hypot(dx, dy), f = dd < 110 ? (1 - dd / 110) * 26 : 0; s.style.transform = 'translate(' + (dx / (dd || 1) * f).toFixed(1) + 'px,' + (dy / (dd || 1) * f).toFixed(1) + 'px)'; s.style.transition = 'transform .12s'; }); });
    m.addEventListener('pointerleave', function () { S.forEach(function (s) { s.style.transition = 'transform .5s cubic-bezier(.3,1.5,.5,1)'; s.style.transform = ''; }); });
  })();

  /* ---- gravity headline (3.8) ---- */
  (function () {
    var box = $('[data-grav]'), t = box && $('.grav-t', box); if (!box) return; var txt = t.textContent, B = [], raf = 0, live = false;
    var drop = $('[data-grav-drop]'), back = $('[data-grav-reset]');
    function split() { t.textContent = ''; txt.split(' ').forEach(function (w) { var wd = d.createElement('span'); wd.className = 'gw'; wd.style.cssText = 'display:inline-block;white-space:nowrap'; wd.setAttribute('aria-hidden', 'true'); w.split('').forEach(function (c) { var s = d.createElement('span'); s.textContent = c; wd.appendChild(s); }); t.appendChild(wd); t.appendChild(d.createTextNode(' ')); }); }
    split();
    function start() { if (live) return; var W = box.clientWidth, H = box.clientHeight, sp = $$('.gw > span', t); var rs = sp.map(function (s) { return s.getBoundingClientRect(); }), br = box.getBoundingClientRect();
      B = sp.map(function (s, i) { return { s: s, x: rs[i].left - br.left, y: rs[i].top - br.top, w: rs[i].width, h: rs[i].height, vx: (Math.random() - .5) * 3, vy: 0, drag: false }; });
      box.classList.add('is-live'); B.forEach(function (b) { b.s.style.left = b.x + 'px'; b.s.style.top = b.y + 'px'; }); live = true; t.style.minHeight = (H) + 'px';
      (function step() { if (!live) return; B.forEach(function (b) { if (b.drag) return; b.vy += .55; b.x += b.vx; b.y += b.vy; if (b.y + b.h > H) { b.y = H - b.h; b.vy *= -.45; b.vx *= .96; if (Math.abs(b.vy) < .6) b.vy = 0; } if (b.x < 0) { b.x = 0; b.vx *= -.6; } if (b.x + b.w > W) { b.x = W - b.w; b.vx *= -.6; } b.s.style.left = b.x + 'px'; b.s.style.top = b.y + 'px'; }); raf = requestAnimationFrame(step); })(); }
    function stop() { live = false; cancelAnimationFrame(raf); box.classList.remove('is-live'); split(); t.style.minHeight = ''; }
    drop.addEventListener('click', function () { if (red()) { say('Motion is off, the headline stays in place'); return; } start(); });
    back.addEventListener('click', stop);
    box.addEventListener('pointerdown', function (e) { if (!live) return; var el = e.target.closest('span'), b = B.filter(function (x) { return x.s === el; })[0]; if (!b) return; b.drag = true; var lx = e.clientX, ly = e.clientY; box.setPointerCapture(e.pointerId);
      var mv = function (ev) { b.x += ev.clientX - lx; b.y += ev.clientY - ly; b.vx = (ev.clientX - lx) * .8; b.vy = (ev.clientY - ly) * .8; lx = ev.clientX; ly = ev.clientY; }; var up = function () { b.drag = false; box.removeEventListener('pointermove', mv); box.removeEventListener('pointerup', up); }; box.addEventListener('pointermove', mv); box.addEventListener('pointerup', up); });
  })();

  /* ---- spotlight reveal (3.7) ---- */
  (function () {
    var s = $('[data-spot] .spot-box'); if (!s) return; var b = $('.spot-b', s); if (!PX.fine) { b.removeAttribute('aria-hidden'); b.style.cssText = 'color:#f2e2c0;-webkit-mask-image:none;mask-image:none'; b.style.marginTop = '8px'; s.style.display = 'block'; return; }
    s.addEventListener('pointermove', function (e) { var r = s.getBoundingClientRect(); s.style.setProperty('--sx', (e.clientX - r.left) + 'px'); s.style.setProperty('--sy', (e.clientY - r.top) + 'px'); }); s.addEventListener('pointerleave', function () { s.style.setProperty('--sx', '-300px'); });
    s.tabIndex = 0; s.addEventListener('focus', function () { s.style.setProperty('--sx', '50%'); s.style.setProperty('--sy', '50%'); });
  })();

  /* ---- liquid distortion (3.3) and image displacement (8.5) ---- */
  (function () {
    var l = $('[data-liq]'), ld = $('#liqd'), ds = $('[data-disp]'), dd = $('#dispd'), liqT = 0, liqV = 0;
    if (l && ld) { var amt = 0, tgt = 0; l.addEventListener('pointermove', function () { tgt = 26; }); l.addEventListener('pointerleave', function () { tgt = 0; }); addEventListener('scroll', function () { liqV = 30; }, { passive: true });
      loop(l, function () { if (red()) { ld.setAttribute('scale', 0); return; } liqV *= .92; amt = lerp(amt, Math.max(tgt, liqV), .1); ld.setAttribute('scale', amt.toFixed(1)); var f = (0.012 + Math.sin(liqT += .02) * .004).toFixed(4); $('feTurbulence', l).setAttribute('baseFrequency', f + ' 0.03'); }); }
    if (ds && dd) { var cur = 0, g = 0; ds.addEventListener('pointermove', function (e) { var r = ds.getBoundingClientRect(); g = 30 * (1 - Math.abs((e.clientX - r.left) / r.width - .5) * 1.5); ds.style.setProperty('--dx', ((e.clientX - r.left) / r.width - .5).toFixed(2)); var svg = $('svg g', ds); if (svg) svg.style.transform = 'translate(' + (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + 'px,' + (((e.clientY - r.top) / r.height - .5) * 10).toFixed(1) + 'px)'; }); ds.addEventListener('pointerleave', function () { g = 0; var svg = $('svg g', ds); if (svg) svg.style.transform = ''; });
      loop(ds, function () { if (red()) { dd.setAttribute('scale', 0); return; } cur = lerp(cur, g, .12); dd.setAttribute('scale', cur.toFixed(1)); }); }
  })();

  /* ---- dither burst (3.5) ---- */
  (function () {
    var cv = $('#xdith'), b = $('[data-dith]'), im = $('.xh-logo-fb'); if (!cv) return; var c = cv.getContext('2d'), W = cv.width, H = cv.height, P = [], t0 = -1, ph = 0;
    function build() { var s = d.createElement('canvas'); s.width = 76; s.height = 88; var sc = s.getContext('2d'); sc.drawImage(im, 0, 0); var a; try { a = sc.getImageData(0, 0, 76, 88).data; } catch (e) { return; }
      var k = 2.4, ox = (W - 76 * k) / 2, oy = (H - 88 * k) / 2; for (var y = 0; y < 88; y++) for (var x = 0; x < 76; x++) { var i = (y * 76 + x) * 4; if (a[i + 3] > 128 && ((x + y) % 2 === 0)) { var hx = ox + x * k, hy = oy + y * k, ang = Math.random() * 6.28, sp = 80 + Math.random() * 360; P.push({ hx: hx, hy: hy, dx: Math.cos(ang) * sp, dy: Math.sin(ang) * sp * .5, s: .9 + Math.random() * 1.2 }); } } draw(0); }
    function draw(e) { c.clearRect(0, 0, W, H); c.fillStyle = '#d3bfa2'; var out = Math.sin(e * Math.PI); P.forEach(function (p) { var x = p.hx + p.dx * out, y = p.hy + p.dy * out; if (out > .15) { c.globalAlpha = .9; c.fillRect(x, y, p.s * 3 + out * 8 * Math.abs(p.dx) / 300, p.s); } else { c.globalAlpha = 1; c.fillRect(x, y, p.s, p.s); } }); c.globalAlpha = 1; }
    function run() { if (red()) { say('Motion is off. The mark stays whole.'); return; } var s = performance.now(); (function f(t) { var e = clamp((t - s) / 1800, 0, 1); draw(e); if (e < 1) requestAnimationFrame(f); else draw(0); })(s); }
    if (im.complete && im.naturalWidth) build(); else im.addEventListener('load', build); b.addEventListener('click', run);
    visible(cv, function (v) { if (v && !ph) { ph = 1; setTimeout(function () { if (!red()) run(); }, 400); } });
  })();

  /* ================= Interaction lab ================= */
  var NOTE = function (t) { say(t); };

  /* ---- board: drag-lift with velocity tilt, drop zones, multi-select, button alternatives (1.4, 2.9, 7.6, 12.1, 12.2) ---- */
  (function () {
    var bd = $('#board'); if (!bd) return; var bar = $('#bbar'), sel = [];
    function counts() { $$('.bcol', bd).forEach(function (c) { $('[data-bn]', c).textContent = $$('.tk', c).length; }); bar.hidden = !sel.length; $('[data-sel]', bar).textContent = sel.length + ' selected'; }
    function put(tk, col) { var tgt = $('.bdrop', $('.bcol[data-col="' + col + '"]', bd)), from = tk.getBoundingClientRect(); tgt.appendChild(tk); tk.setAttribute('data-col', col); if (!red() && tk.animate) { var to = tk.getBoundingClientRect(); tk.animate([{ transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); } }
    function mark(tk, on) { tk.setAttribute('aria-pressed', on ? 'true' : 'false'); var i = sel.indexOf(tk); if (on && i < 0) sel.push(tk); if (!on && i > -1) sel.splice(i, 1); }
    var colNames = { new: 'New', cook: 'Cooking', ready: 'Ready' };
    bd.addEventListener('click', function (e) { var tk = e.target.closest('.tk'); if (!tk || tk._dragged) { if (tk) tk._dragged = false; return; } mark(tk, tk.getAttribute('aria-pressed') !== 'true'); counts(); });
    bar.addEventListener('click', function (e) { var m = e.target.closest('[data-move]'), c = e.target.closest('[data-clear]'); if (m) { var n = sel.length; sel.slice().forEach(function (t) { put(t, m.getAttribute('data-move')); mark(t, false); }); NOTE(n + ' moved to ' + colNames[m.getAttribute('data-move')]); } if (c) { sel.slice().forEach(function (t) { mark(t, false); }); } counts(); });
    bd.addEventListener('keydown', function (e) { var tk = e.target.closest('.tk'); if (!tk) return; var order = ['new', 'cook', 'ready'], i = order.indexOf(tk.getAttribute('data-col')); if (e.key === 'ArrowRight' && i < 2 || e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); put(tk, order[i + (e.key === 'ArrowRight' ? 1 : -1)]); counts(); tk.focus(); NOTE('Moved to ' + colNames[tk.getAttribute('data-col')]); } });
    bd.addEventListener('pointerdown', function (e) {
      var tk = e.target.closest('.tk'); if (!tk || e.button > 0) return; var r = tk.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, lx = sx, started = false, ghost = null, over = null, vx = 0;
      var mv = function (ev) {
        if (!started) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return; started = true; tk._dragged = true; ghost = tk.cloneNode(true); ghost.classList.add('is-drag'); ghost.removeAttribute('data-id'); ghost.style.setProperty('--w', r.width + 'px'); d.body.appendChild(ghost); tk.classList.add('ghost'); }
        vx = lerp(vx, ev.clientX - lx, .3); lx = ev.clientX; ghost.style.setProperty('--x', (ev.clientX - sx + r.left) + 'px'); ghost.style.setProperty('--y', (ev.clientY - sy + r.top) + 'px'); ghost.style.setProperty('--rot', clamp(vx * .8, -14, 14).toFixed(1) + 'deg');
        var el = d.elementFromPoint(ev.clientX, ev.clientY), col = el && el.closest('.bcol'); if (over !== col) { if (over) over.classList.remove('is-over'); over = col; if (over) over.classList.add('is-over'); } };
      var up = function () { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!started) return; ghost.remove(); tk.classList.remove('ghost'); if (over) { over.classList.remove('is-over'); var items = sel.length && sel.indexOf(tk) > -1 ? sel.slice() : [tk]; items.forEach(function (t) { put(t, over.getAttribute('data-col')); mark(t, false); }); NOTE(items.length + ' moved to ' + colNames[over.getAttribute('data-col')]); } counts(); setTimeout(function () { tk._dragged = false; }, 0); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
    counts();
  })();

  /* ---- swipe rows with collapse and undo (1.7, 1.10, 4.2, 12.3, 12.7) ---- */
  var toastPush;
  (function () {
    var list = $('#srows'); if (!list) return;
    function remove(li) { var h = li.offsetHeight, nxt = li.nextSibling, par = li.parentNode; li.style.height = h + 'px'; li.getBoundingClientRect(); li.classList.add('gone'); var tm = setTimeout(function () { li.hidden = true; }, red() ? 0 : 320); if (red()) li.hidden = true;
      toastUndo($('.sr-row span', li).textContent + ' removed', function () { clearTimeout(tm); li.hidden = false; li.style.height = ''; li.classList.remove('gone'); $('.sr-row', li).style.removeProperty('--sx'); li.classList.add('back'); setTimeout(function () { li.classList.remove('back'); }, 450); NOTE('Restored'); }); }
    list.addEventListener('click', function (e) { var b = e.target.closest('.sr-x'); if (b) remove(b.closest('.swr')); });
    list.addEventListener('pointerdown', function (e) { var li = e.target.closest('.swr'); if (!li || e.target.closest('button') || e.pointerType === 'mouse' && e.button) return; var row = $('.sr-row', li), sx = e.clientX, sy = e.clientY, dx = 0, on = false;
      var mv = function (ev) { var x = ev.clientX - sx; if (!on) { if (Math.abs(ev.clientY - sy) > 10 && Math.abs(x) < 10) { cl(); return; } if (Math.abs(x) < 8) return; on = true; li.classList.add('dragging'); li.setPointerCapture && li.setPointerCapture(e.pointerId); } dx = Math.min(0, x); row.style.setProperty('--sx', dx + 'px'); };
      var up = function () { cl(); li.classList.remove('dragging'); if (on && dx < -90) remove(li); else row.style.setProperty('--sx', '0px'); }; function cl() { li.removeEventListener('pointermove', mv); li.removeEventListener('pointerup', up); li.removeEventListener('pointercancel', up); }
      li.addEventListener('pointermove', mv); li.addEventListener('pointerup', up); li.addEventListener('pointercancel', up); });
    list.addEventListener('keydown', function (e) { if (e.key === 'Delete' || e.key === 'Backspace') { var li = e.target.closest('.swr'); if (li) remove(li); } });
  })();
  /* a tiny undo toast shared by swipe rows and the alert stack (1.6, 4.2) */
  function toastUndo(msg, undo) {
    var st = $('#tstack'); var t = d.createElement('div'); t.className = 'ts'; t.setAttribute('role', 'status'); t.innerHTML = '<span></span> <button class="btn btn--sm btn--ghost-light" type="button" style="min-height:34px;padding:0 12px;margin-left:8px">Undo</button>'; $('span', t).textContent = msg;
    var close = function () { t.remove(); relayer(); }, tm = setTimeout(close, 6000); $('button', t).addEventListener('click', function () { clearTimeout(tm); undo(); close(); });
    st.insertBefore(t, st.firstChild); relayer(); }
  function relayer() { var st = $('#tstack'); $$('.ts', st).forEach(function (t, i) { t.style.setProperty('--k', i); t.hidden = i > 4; }); st.classList.add('fresh'); setTimeout(function () { st.classList.remove('fresh'); }, 500); }
  (function () {
    var b = $('#toastBtn'), n = 0, msgs = ['Table 7 ordered 2 items', 'Kitchen: Table 3 is ready', 'Bill requested, Table 12', 'Low stock: paneer', 'Pickup 41 collected'];
    if (!b) return; b.addEventListener('click', function () { var st = $('#tstack'), t = d.createElement('div'); t.className = 'ts'; t.innerHTML = '<b>Alert</b> <span></span>'; $('span', t).textContent = msgs[n++ % msgs.length]; st.insertBefore(t, st.firstChild); relayer(); setTimeout(function () { t.remove(); relayer(); }, 9000); NOTE(msgs[(n - 1) % msgs.length]); });
  })();

  /* ---- switch squash (2.1), hold-to-confirm (2.2), liquid heart (2.10), progress button (2.6), copy (7.5), badge (7.9) ---- */
  (function () {
    var sw = $('#swMr'); if (sw) sw.addEventListener('click', function () { var on = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', on); NOTE('Marathi labels ' + (on ? 'on' : 'off')); });
    var h = $('#hold'); if (h) { var p = 0, raf = 0, holding = false, last = 0, txt = $('.hold-t', h);
      function step(t) { var dt = (t - last) / 1000; last = t; p = clamp(p + (holding ? dt / 1 : -dt / .5), 0, 1); h.style.setProperty('--hp', p); if (p >= 1) { holding = false; h.classList.add('done'); txt.textContent = 'Table cleared'; NOTE('Table cleared'); setTimeout(function () { h.classList.remove('done'); txt.textContent = 'Hold to clear the table'; h.style.setProperty('--hp', 0); p = 0; }, 1800); return; } if (p > 0 || holding) raf = requestAnimationFrame(step); else h.classList.remove('is-on'); }
      var go = function () { if (h.classList.contains('done')) return; holding = true; h.classList.add('is-on'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); }, rel = function () { holding = false; };
      h.addEventListener('pointerdown', go); h.addEventListener('pointerup', rel); h.addEventListener('pointerleave', rel); h.addEventListener('pointercancel', rel);
      h.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) go(); } }); h.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') rel(); }); }
    var hr = $('#heart'); if (hr) hr.addEventListener('click', function () { var on = hr.getAttribute('aria-pressed') !== 'true'; hr.setAttribute('aria-pressed', on); NOTE(on ? 'Saved' : 'Removed from saved'); });
    var pb = $('#pbtn'); if (pb) pb.addEventListener('click', function () { if (pb.classList.contains('is-run') || pb.classList.contains('is-ok')) return; var l = $('.pb-l', pb), w = pb.offsetWidth - 36, s = performance.now(), orig = l.textContent; pb.classList.add('is-run'); pb.setAttribute('aria-busy', 'true'); NOTE('Sending');
      (function f(t) { var k = clamp((t - s) / (red() ? 200 : 1400), 0, 1); pb.style.setProperty('--pw', (w * k) + 'px'); if (k < 1) requestAnimationFrame(f); else { pb.classList.remove('is-run'); pb.classList.add('is-ok'); pb.removeAttribute('aria-busy'); l.textContent = 'Sent to kitchen \u2713'; NOTE('Sent to the kitchen'); setTimeout(function () { pb.classList.remove('is-ok'); l.textContent = orig; }, 2000); } })(s); });
    var cp = $('#cpy'); if (cp) cp.addEventListener('click', function () { var done = function () { cp.classList.add('is-ok'); NOTE('Copied'); setTimeout(function () { cp.classList.remove('is-ok'); }, 1600); }; var v = 'hello@pratyeksha'; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, done); else done(); });
    var bell = $('#bell'), bd = $('#bd'), c = 0; if (bell) bell.addEventListener('click', function () { c++; bd.textContent = c; bell.setAttribute('aria-label', 'New order alerts: ' + c); bd.classList.remove('bump'); void bd.offsetWidth; bd.classList.add('bump'); bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring'); NOTE('New order. ' + c + ' alerts'); });
  })();

  /* ---- pull to refresh (7.7) ---- */
  (function () {
    var p = $('#ptr'), l = $('#ptrl'), b = $('#ptrb'), ind = $('.ptr-ind', p), arc = $('#ptrc'), n = 0; if (!p) return; var names = ['Table 2 \u00b7 order in', 'Table 6 \u00b7 paid by UPI', 'Pickup 43 \u00b7 ready', 'Table 11 \u00b7 dessert added'];
    function refresh() { p.style.setProperty('--pd', '54px'); ind.classList.add('spin'); arc.style.strokeDashoffset = 20; setTimeout(function () { var li = d.createElement('li'); li.className = 'new'; li.textContent = names[n++ % names.length]; l.insertBefore(li, l.firstChild); if (l.children.length > 5) l.lastChild.remove(); ind.classList.remove('spin'); p.style.setProperty('--pd', '0px'); p.style.setProperty('--pp', 0); arc.style.strokeDashoffset = 50; NOTE('Updated'); }, red() ? 100 : 900); }
    b.addEventListener('click', refresh);
    p.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button) return; var sy = e.clientY, dy = 0; p.classList.add('dragging'); p.setPointerCapture(e.pointerId);
      var mv = function (ev) { dy = Math.max(0, ev.clientY - sy); var pd = Math.min(90, dy * .5); p.style.setProperty('--pd', pd + 'px'); p.style.setProperty('--pp', clamp(pd / 54, 0, 1)); arc.style.strokeDashoffset = 50 - 50 * clamp(pd / 54, 0, 1); }; var up = function () { p.classList.remove('dragging'); p.removeEventListener('pointermove', mv); p.removeEventListener('pointerup', up); p.removeEventListener('pointercancel', up); if (dy * .5 >= 54) refresh(); else { p.style.setProperty('--pd', '0px'); p.style.setProperty('--pp', 0); } };
      p.addEventListener('pointermove', mv); p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up); });
  })();

  /* ---- inline edit that persists (12.4, 12.10) ---- */
  (function () {
    var e = $('#inl'), m = $('#inlm'); if (!e) return; var k = 'px_demo_name', saved = PX.store && PX.store.get ? PX.store.get(k) : null; if (saved) { e.textContent = saved; m.textContent = saved; }
    e.addEventListener('input', function () { var v = e.textContent.slice(0, 40); m.textContent = v || 'Your Caf\u00e9'; PX.store && PX.store.set && PX.store.set(k, v); });
    e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); e.blur(); NOTE('Saved'); } });
  })();

  /* ---- origin-aware popup (2.7) ---- */
  (function () {
    var b = $('#popb'), m = $('#popm'); if (!b) return; function close() { m.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    b.addEventListener('click', function (e) { var open = m.hidden; if (!open) { close(); return; } m.hidden = false; b.setAttribute('aria-expanded', 'true'); var r = b.getBoundingClientRect(); m.style.setProperty('--o', (r.width / 2) + 'px 0'); $('button', m).focus(); });
    m.addEventListener('click', function (e) { var t = e.target.closest('button'); if (t) { NOTE(t.textContent); close(); b.focus(); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { close(); b.focus(); } if (!m.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); var bs = $$('button', m), i = bs.indexOf(d.activeElement); bs[(i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length].focus(); } });
    d.addEventListener('click', function (e) { if (!m.hidden && !e.target.closest('.pop')) close(); });
  })();

  /* ---- adaptive, dependent choices (12.8, 12.9) ---- */
  (function () {
    var a = $('#adapt'); if (!a) return; var row = $('#adRow'), sum = $('#adsum');
    var SETS = { Restaurant: ['Table QR ordering', 'Kitchen display', 'Split bills', 'Waiter calls', 'Reservations'], 'Caf\u00e9': ['Counter and table QR', 'Loyalty', 'Quick reorder', 'Kitchen display', 'Happy hours'], 'Cloud kitchen': ['Aggregator orders in one screen', 'Kitchen display', 'Packing and dispatch', 'Cost per dish', 'Multi-outlet view'] };
    function draw() { var t = $('input[name="ad-type"]:checked', a).value; row.innerHTML = ''; SETS[t].forEach(function (s, i) { var l = d.createElement('label'); l.className = 'opt'; l.innerHTML = '<input type="checkbox" value=""><span></span>'; $('input', l).value = s; $('span', l).textContent = s; if (i < 2) $('input', l).checked = true; row.appendChild(l); }); upd(); }
    function upd() { var t = $('input[name="ad-type"]:checked', a).value, c = $$('input[type=checkbox]:checked', row).map(function (i) { return i.value; }); sum.textContent = c.length ? 'For a ' + t.toLowerCase() + ': ' + c.join(', ') + '.' : 'Pick at least one to see your setup.'; }
    a.addEventListener('change', function (e) { if (e.target.name === 'ad-type') { draw(); NOTE('Options updated for ' + e.target.value); } else upd(); }); draw();
  })();

  /* ================= Dashboard ================= */
  function el(n, a, p) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var HRS = ['9am', '10', '11', '12', '1pm', '2', '3', '4', '5', '6', '7', '8'], SALES = [12, 18, 31, 52, 64, 48, 30, 26, 38, 61, 72, 44];

  /* expandable stat cards (1.2 / 10.8) */
  $$('#xstats .stat').forEach(function (b) { b.addEventListener('click', function () { var on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); $('.stat-d', b).hidden = !on; }); });

  /* chart morph area / line / bar (10.7) + scrubber (10.6) */
  (function () {
    var s = $('#cmorph'); if (!s) return; var W = 400, H = 180, pl = 10, pb = 22, n = SALES.length, mx = 80, mode = 'area', idx = 6;
    var X = function (i) { return pl + i * (W - 2 * pl) / (n - 1); }, Y = function (v) { return H - pb - v / mx * (H - pb - 12); };
    [0, 40, 80].forEach(function (v) { el('line', { x1: pl, x2: W - pl, y1: Y(v), y2: Y(v), class: 'ax' }, s); });
    HRS.forEach(function (h, i) { if (i % 2 === 0) { var t = el('text', { x: X(i), y: H - 6, 'text-anchor': 'middle', fill: '#b5aa97', 'font-size': 10 }, s); t.textContent = h; } });
    var area = el('path', { class: 'ar' }, s), line = el('path', { class: 'ln' }, s), bars = SALES.map(function () { return el('rect', { class: 'bar', rx: 3, opacity: 0 }, s); }), dot = el('circle', { r: 5, class: 'pt-dot' }, s);
    function lp() { return SALES.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(''); }
    function draw() { var lpth = lp(); line.setAttribute('d', lpth); area.setAttribute('d', lpth + 'L' + X(n - 1) + ' ' + Y(0) + 'L' + X(0) + ' ' + Y(0) + 'Z');
      var a = mode === 'area', l = mode !== 'bar', b = mode === 'bar'; area.style.opacity = a ? 1 : 0; line.style.opacity = l ? 1 : 0; dot.style.opacity = l ? 1 : 0; area.style.transition = line.style.transition = dot.style.transition = red() ? 'none' : 'opacity .5s';
      bars.forEach(function (r, i) { var h = (H - pb) - Y(SALES[i]); r.setAttribute('x', X(i) - 9); r.setAttribute('width', 18); r.setAttribute('y', b ? Y(SALES[i]) : Y(0)); r.setAttribute('height', b ? h : 0); r.setAttribute('opacity', b ? (i === idx ? 1 : .6) : 0); r.style.transition = red() ? 'none' : 'all .6s cubic-bezier(.2,.7,.2,1)'; });
      dot.setAttribute('cx', X(idx)); dot.setAttribute('cy', Y(SALES[idx])); $('#scro').textContent = HRS[idx].replace(/^(\d+)$/, '$1') + ' \u00b7 ' + SALES[idx] + ' orders (sample)'; $('#scr').setAttribute('aria-valuetext', HRS[idx] + ', ' + SALES[idx] + ' sample orders'); }
    $$('.tg [data-ct]').forEach(function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-ct'); $$('.tg [data-ct]').forEach(function (o) { var on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); }); draw(); NOTE(mode + ' chart'); }); });
    $('#scr').addEventListener('input', function (e) { idx = +e.target.value; draw(); }); draw();
  })();

  /* ranking that re-sorts (10.5) */
  (function () {
    var r = $('#rank'), b = $('#rankb'); if (!r) return; 
    b.addEventListener('click', function () { var li = $$('li', r), tops = {}; li.forEach(function (l) { tops[l.getAttribute('data-n')] = l.getBoundingClientRect().top; });
      li.forEach(function (l) { var v = clamp(+l.getAttribute('data-v') + Math.round((Math.random() - .5) * 40), 12, 99); l.setAttribute('data-v', v); $('i', l).style.setProperty('--w', v + '%'); $('b', l).textContent = v; });
      li.sort(function (a, c) { return c.getAttribute('data-v') - a.getAttribute('data-v'); }).forEach(function (l) { r.appendChild(l); });
      if (!red()) $$('li', r).forEach(function (l) { var dy = tops[l.getAttribute('data-n')] - l.getBoundingClientRect().top; if (dy && l.animate) l.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.2,.7,.2,1)' }); });
      NOTE('Top seller: ' + $('li span', r).textContent); });
  })();

  /* live line (10.3) */
  (function () {
    var s = $('#live'); if (!s) return; var N = 24, v = []; for (var i = 0; i < N; i++) v.push(30 + Math.sin(i / 3) * 12 + Math.random() * 8);
    var path = el('path', { class: 'ln' }, s), dot = el('circle', { r: 4, class: 'pt-dot' }, s); [0, 1, 2].forEach(function (k) { el('line', { x1: 0, x2: 400, y1: 20 + k * 50, y2: 20 + k * 50, class: 'ax' }, s); });
    function draw() { var d2 = v.map(function (y, i) { return (i ? 'L' : 'M') + (i * 400 / (N - 1)).toFixed(1) + ' ' + (130 - y * 1.7).toFixed(1); }).join(''); path.setAttribute('d', d2); dot.setAttribute('cx', 400); dot.setAttribute('cy', 130 - v[N - 1] * 1.7); }
    draw(); var tm; visible(s, function (on) { clearInterval(tm); if (on) tm = setInterval(function () { if (red()) return; v.push(clamp(v[N - 1] + (Math.random() - .5) * 14, 10, 70)); v.shift(); draw(); }, 1200); });
  })();

  /* radial progress (10.4) */
  (function () { var f = $('#rfg'); if (!f) return; var go = function () { f.style.strokeDashoffset = 28; }; if (red() || !('IntersectionObserver' in window)) { f.style.transition = 'none'; go(); } else visible(f, function (v) { if (v) go(); }); })();

  /* heatmap with tooltips (10.2) */
  (function () {
    var h = $('#heat'), tip = $('#heatTip'); if (!h) return; var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], hrs = 14; h.appendChild(d.createElement('span'));
    for (var i = 0; i < hrs; i++) { var hh = d.createElement('span'); hh.className = 'hh'; hh.textContent = i % 3 === 0 ? (i + 9) : ''; h.appendChild(hh); }
    days.forEach(function (dn, r) { var l = d.createElement('span'); l.className = 'hlb'; l.textContent = dn; h.appendChild(l); for (var c = 0; c < hrs; c++) { var peak = Math.exp(-Math.pow(c - 4, 2) / 5) + Math.exp(-Math.pow(c - 11, 2) / 6) * 1.1, wk = r > 3 ? 1.2 : .85, v = clamp(peak * wk * .75 + ((r * 7 + c * 3) % 5) / 40, 0, 1), n = Math.round(v * 40); var b = d.createElement('button'); b.type = 'button'; b.className = 'hc'; b.style.setProperty('--a', v.toFixed(2)); b.setAttribute('aria-label', dn + ' ' + (c + 9) + ':00, ' + n + ' orders (sample)'); b.setAttribute('data-t', dn + ' ' + (c + 9) + ':00 \u00b7 ' + n + ' orders (sample)'); h.appendChild(b); } });
    var show = function (e) { var b = e.target.closest('.hc'); if (b) tip.textContent = b.getAttribute('data-t'); }; h.addEventListener('pointerover', show); h.addEventListener('focusin', show);
  })();

  /* interactive globe: drag, wheel/pinch zoom, region highlight (8.8, 10.9, 12.3). Regions and values are illustrative. */
  (function () {
    var cv = $('#globe'); if (!cv) return; var c = cv.getContext('2d'); if (!c) return; var LAND = '__LAND__', A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', Wd = 120, Hd = 60, land = [];
    for (var i = 0; i < LAND.length; i++) { var v = A.indexOf(LAND[i]); for (var b = 5; b >= 0; b--) land.push((v >> b) & 1); }
    var pts = []; for (var r = 0; r < Hd; r++) for (var q = 0; q < Wd; q++) if (land[r * Wd + q]) pts.push([-180 + (q + .5) * 3, 90 - (r + .5) * 3]);
    var REG = [{ n: 'India', lon: 78, lat: 22, r: 14, v: 'Home market' }, { n: 'Gulf', lon: 52, lat: 25, r: 10, v: 'Sample: 6 outlets' }, { n: 'South-East Asia', lon: 105, lat: 8, r: 14, v: 'Sample: 9 outlets' }, { n: 'Europe', lon: 12, lat: 49, r: 14, v: 'Sample: 4 outlets' }, { n: 'North America', lon: -98, lat: 40, r: 18, v: 'Sample: 5 outlets' }];
    var rot = 280, tilt = -14, zoom = 1, vx = .15, drag = false, hot = null, S = cv.width, tip = $('#gTip'), rd = Math.PI / 180;
    function proj(lon, lat) { var l = (lon + rot) * rd, p = lat * rd, t = tilt * rd, x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l), y2 = y * Math.cos(t) - z * Math.sin(t), z2 = y * Math.sin(t) + z * Math.cos(t); return [S / 2 + x * S * .42 * zoom, S / 2 - y2 * S * .42 * zoom, z2]; }
    function draw() { c.clearRect(0, 0, S, S); var R = S * .42 * zoom; c.beginPath(); c.arc(S / 2, S / 2, R, 0, 7); c.fillStyle = '#1c1915'; c.fill(); c.strokeStyle = 'rgba(242,236,225,.18)'; c.stroke();
      c.fillStyle = 'rgba(211,191,162,.55)'; pts.forEach(function (p) { var q = proj(p[0], p[1]); if (q[2] > 0) c.fillRect(q[0] - 1, q[1] - 1, 2.2, 2.2); });
      REG.forEach(function (g) { var q = proj(g.lon, g.lat); if (q[2] <= 0) return; var on = hot === g; c.beginPath(); c.arc(q[0], q[1], (on ? 9 : 5) * Math.min(zoom, 1.4), 0, 7); c.fillStyle = on ? '#fff' : '#d3bfa2'; c.fill(); if (on) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(q[0], q[1], 16, 0, 7); c.stroke(); c.lineWidth = 1; } }); }
    function pick(e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * S / r.width, y = (e.clientY - r.top) * S / r.height, best = null, bd = 22 * zoom; REG.forEach(function (g) { var q = proj(g.lon, g.lat); if (q[2] > 0) { var dd = Math.hypot(q[0] - x, q[1] - y); if (dd < bd) { bd = dd; best = g; } } }); if (best !== hot) { hot = best; tip.textContent = best ? best.n + ': ' + best.v + ' (illustrative)' : 'Illustrative regions and values.'; draw(); } }
    var lx = 0, ly = 0, pts2 = {}, pd = 0;
    cv.addEventListener('pointerdown', function (e) { drag = true; lx = e.clientX; ly = e.clientY; pts2[e.pointerId] = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) { pts2[e.pointerId] && (pts2[e.pointerId] = [e.clientX, e.clientY]); var ks = Object.keys(pts2); if (ks.length === 2) { var a = pts2[ks[0]], b = pts2[ks[1]], dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom = clamp(zoom * dd / pd, .8, 2.2); pd = dd; draw(); return; } if (drag) { rot -= (e.clientX - lx) * .4; tilt = clamp(tilt + (e.clientY - ly) * .25, -50, 50); vx = 0; lx = e.clientX; ly = e.clientY; draw(); } else pick(e); });
    var end = function (e) { delete pts2[e.pointerId]; pd = 0; drag = false; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.shiftKey) return; e.preventDefault(); zoom = clamp(zoom * (e.deltaY < 0 ? 1.08 : .93), .8, 2.2); draw(); }, { passive: false });
    cv.tabIndex = 0; cv.addEventListener('keydown', function (e) { var m = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]; if (m) { e.preventDefault(); rot += m[0]; tilt = clamp(tilt + m[1], -50, 50); vx = 0; draw(); } if (e.key === '+') { zoom = clamp(zoom * 1.1, .8, 2.2); draw(); } if (e.key === '-') { zoom = clamp(zoom / 1.1, .8, 2.2); draw(); } });
    draw(); loop(cv, function () { if (red() || drag || hot) return; rot += vx; draw(); });
  })();

  /* ================= Cards and depth ================= */
  /* carousel with depth, blur, edge elastic (1.9, 6.4, 6.8) */
  (function () {
    var s = $('#carin'), car = $('#car'); if (!s) return; var K = $$('.kc', s);
    function f() { var r = s.getBoundingClientRect(), cx = r.left + r.width / 2; K.forEach(function (k) { var b = k.getBoundingClientRect(), dd = (b.left + b.width / 2 - cx) / r.width, a = Math.min(1, Math.abs(dd) * 1.6); if (red()) { k.style.cssText = ''; return; } k.style.setProperty('--cs', (1 - a * .16).toFixed(3)); k.style.setProperty('--cr', (-dd * 28).toFixed(1) + 'deg'); k.style.setProperty('--cb', (a * 1.2).toFixed(2) + 'px'); k.style.setProperty('--co', (1 - a * .45).toFixed(2)); }); }
    s.addEventListener('scroll', function () { requestAnimationFrame(f); }, { passive: true }); f(); addEventListener('resize', f);
    $$('[data-car]', car).forEach(function (b) { b.addEventListener('click', function () { s.scrollBy({ left: (+b.getAttribute('data-car')) * 280, behavior: red() ? 'auto' : 'smooth' }); }); });
    car.addEventListener('keydown', function (e) { if (e.target !== car) return; if (e.key === 'ArrowRight') s.scrollBy({ left: 280, behavior: 'smooth' }); if (e.key === 'ArrowLeft') s.scrollBy({ left: -280, behavior: 'smooth' }); });
    s.addEventListener('click', function (e) { var b = e.target.closest('.kc-flip'); if (!b) return; var k = b.closest('.kc'), on = k.classList.toggle('flipped'); $$('.kc-f .kc-flip', k).forEach(function (x) { x.tabIndex = on ? -1 : 0; }); $$('.kc-b .kc-flip', k).forEach(function (x) { x.tabIndex = on ? 0 : -1; }); $$('.kc-b .kc-flip', k)[0].tabIndex = on ? 0 : -1; (on ? $('.kc-b .kc-flip', k) : $('.kc-f .kc-flip', k)).focus(); });
    K.forEach(function (k) { $('.kc-b .kc-flip', k).tabIndex = -1; });
    var sx = 0, st = 0; s.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.target.closest('button')) return; sx = e.clientX; st = s.scrollLeft; s.style.scrollSnapType = 'none'; s.setPointerCapture(e.pointerId); s._dn = true; }); s.addEventListener('pointermove', function (e) { if (s._dn) s.scrollLeft = st - (e.clientX - sx); });
    var up = function () { if (!s._dn) return; s._dn = false; s.style.scrollSnapType = ''; }; s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    var ov = 0; s.addEventListener('wheel', function (e) { if (red()) return; var edge = (s.scrollLeft <= 0 && e.deltaX < 0) || (s.scrollLeft + s.clientWidth >= s.scrollWidth - 1 && e.deltaX > 0); if (!edge) return; ov = clamp(ov - e.deltaX * .3, -40, 40); s.style.transform = 'translateX(' + ov + 'px)'; clearTimeout(s._t); s._t = setTimeout(function () { s.style.transition = 'transform .5s cubic-bezier(.3,1.5,.5,1)'; s.style.transform = ''; ov = 0; setTimeout(function () { s.style.transition = ''; }, 520); }, 80); }, { passive: true });
  })();

  /* draggable 3D phone (8.1) */
  (function () {
    var r = $('#rotin'), b = $('#rotb'); if (!r) return; var ry = -24, rx = 8, vy = 0, drag = false, lx = 0, ly = 0;
    var set = function () { r.style.setProperty('--ry', ry.toFixed(1) + 'deg'); r.style.setProperty('--rx', rx.toFixed(1) + 'deg'); };
    r.tabIndex = 0; r.setAttribute('role', 'img'); r.setAttribute('aria-label', 'A 3D phone. Drag or use arrow keys to rotate it.');
    r.addEventListener('pointerdown', function (e) { drag = true; lx = e.clientX; ly = e.clientY; r.setPointerCapture(e.pointerId); }); r.addEventListener('pointermove', function (e) { if (!drag) return; vy = (e.clientX - lx) * .6; ry += vy; rx = clamp(rx - (e.clientY - ly) * .3, -30, 30); lx = e.clientX; ly = e.clientY; set(); }); var up = function () { drag = false; }; r.addEventListener('pointerup', up); r.addEventListener('pointercancel', up);
    r.addEventListener('keydown', function (e) { var m = { ArrowLeft: -15, ArrowRight: 15 }[e.key]; if (m) { e.preventDefault(); ry += m; set(); } });
    b.addEventListener('click', function () { vy = red() ? 0 : 22; if (red()) { ry += 180; set(); } });
    loop(r, function () { if (red()) return; if (!drag) { ry += vy; vy *= .96; if (Math.abs(vy) < .08) vy = 0; } set(); });
  })();

  /* morphing shape (6.3) */
  (function () {
    var p = $('#mpath'); if (!p) return; function shape(k) { var N = 12, out = []; for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2, circ = 70, sq = 70 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) * .86, leaf = 70 * (1 + .25 * Math.cos(2 * a - 1) + .1 * Math.cos(a)); var seq = [circ, sq, leaf], t = k % 3, f = k - Math.floor(k), A = seq[Math.floor(k) % 3], B = seq[(Math.floor(k) + 1) % 3]; var r = lerp(A, B, f * f * (3 - 2 * f)); out.push([100 + Math.cos(a) * r, 100 + Math.sin(a) * r]); } var dd = 'M' + ((out[0][0] + out[N - 1][0]) / 2) + ' ' + ((out[0][1] + out[N - 1][1]) / 2); for (var j = 0; j < N; j++) { var q = out[j], nx = out[(j + 1) % N]; dd += 'Q' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' ' + ((q[0] + nx[0]) / 2).toFixed(1) + ' ' + ((q[1] + nx[1]) / 2).toFixed(1); } return dd + 'Z'; }
    p.setAttribute('d', shape(0)); loop(p, function (t, s) { if (!red()) p.setAttribute('d', shape(Math.max(0, s) / 2.2)); });
  })();

  /* shared-element open (6.10) using FLIP */
  (function () {
    var g = $('#shared'); if (!g) return; g.addEventListener('click', function (e) { var c = e.target.closest('.sc'); if (!c) return; var r = c.getBoundingClientRect(), o = d.createElement('div'), tw = Math.min(innerWidth - 32, 560), th = 300, fx = (innerWidth - tw) / 2, fy = Math.max(16, (innerHeight - th) / 2);
      o.className = 'sc-open'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', c.getAttribute('data-t')); o.innerHTML = '<b></b><p></p><button type="button">Close</button>'; $('b', o).textContent = c.getAttribute('data-t'); $('p', o).textContent = c.getAttribute('data-b');
      o.style.cssText += ';left:' + fx + 'px;top:' + fy + 'px;width:' + tw + 'px;height:' + th + 'px'; d.body.appendChild(o);
      var anim = function (from, to, done) { if (red() || !o.animate) { done && done(); return; } var a = o.animate([{ transform: from, borderRadius: '18px' }, { transform: to, borderRadius: '20px' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }); a.onfinish = function () { done && done(); }; };
      var inv = 'translate(' + (r.left - fx) + 'px,' + (r.top - fy) + 'px) scale(' + (r.width / tw) + ',' + (r.height / th) + ')'; o.style.transformOrigin = '0 0'; anim(inv, 'none');
      var btn = $('button', o); btn.focus(); var close = function () { anim('none', inv, function () { o.remove(); c.focus(); }); d.removeEventListener('keydown', key); }; var key = function (ev) { if (ev.key === 'Escape') close(); if (ev.key === 'Tab') { ev.preventDefault(); btn.focus(); } }; d.addEventListener('keydown', key); btn.addEventListener('click', close); }); })();

  /* scroll typography target and draft clearing on the thank-you flow are handled in fx.js */
})();
