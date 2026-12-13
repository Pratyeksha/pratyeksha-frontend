// The 3D viewer (~0.5 MB plus a WebGL context) is fetched only when a guest first opens a 3D dish, or a shared dish link.
//
// ensureModelViewer() resolves to true once the <model-viewer> element is defined, false if it could not be loaded.
// It never rejects, so existing callers that ignore the result keep working. A failure is NOT cached, so the next
// call (the "Try again" button, or simply re-opening the dish) starts a fresh attempt instead of staying broken.
//
// Every source below is on the script-src list in vercel.json (ajax.googleapis.com). If you add another host here,
// add it to that CSP too, otherwise the browser blocks the script silently.
const SOURCES = [
  'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js',
  'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js',
];
const PER_SOURCE_TIMEOUT_MS = 12000;

let pending = null;

const isDefined = () => typeof window !== 'undefined' && !!window.customElements?.get('model-viewer');

const loadScript = (src) => new Promise((resolve) => {
  const s = document.createElement('script');
  let done = false;
  const finish = (ok) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    if (!ok) s.remove(); // a failed tag must not block the next attempt
    resolve(ok && isDefined());
  };
  const timer = setTimeout(() => finish(false), PER_SOURCE_TIMEOUT_MS);
  s.type = 'module';
  s.src = src;
  s.async = true;
  s.onload = () => finish(true);
  s.onerror = () => finish(false);
  document.head.appendChild(s);
});

export const ensureModelViewer = () => {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (isDefined()) return Promise.resolve(true);
  if (pending) return pending;
  pending = (async () => {
    for (const src of SOURCES) {
      if (await loadScript(src)) return true;
    }
    return false;
  })().finally(() => { pending = null; });
  return pending;
};
