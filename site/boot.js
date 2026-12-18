/* Runs in <head> before first paint: saved theme, saved motion preference, and the cover for an in-progress page transition. */
(function () {
  var d = document.documentElement;
  try {
    if (localStorage.getItem('px_theme') === 'dark') d.setAttribute('data-theme', 'dark');
    if (localStorage.getItem('px_reduce_motion') === '1') d.setAttribute('data-reduce-motion', '');
  } catch (e) {}
  try {
    var raw = sessionStorage.getItem('pxT');
    if (raw) {
      sessionStorage.removeItem('pxT');
      var o = JSON.parse(raw);
      if (Date.now() - o.t < 4000 && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && !d.hasAttribute('data-reduce-motion')) {
        d.setAttribute('data-tin', o.m);
        d.style.setProperty('--tx', o.x + 'px');
        d.style.setProperty('--ty', o.y + 'px');
      }
    }
  } catch (e) {}
})();
