import { useEffect } from 'react';
// Runs a page edge to edge: dark page colour behind it and the app-wide centred/bordered #root column switched off.
// Done in JS as well as CSS because older Android WebViews do not support the CSS :has() rule.
export function useFullBleed(bg = '#0a0a0b') {
  useEffect(() => {
    const root = document.getElementById('root');
    const els = [document.documentElement, document.body];
    const oldBg = els.map((e) => e.style.background);
    const keys = ['width', 'maxWidth', 'margin', 'padding', 'border', 'textAlign', 'display'];
    const oldRoot = root ? keys.map((k) => root.style[k]) : [];
    els.forEach((e) => { e.style.background = bg; });
    if (root) { root.style.width = '100%'; root.style.maxWidth = 'none'; root.style.margin = '0'; root.style.padding = '0'; root.style.border = '0'; root.style.textAlign = 'left'; root.style.display = 'block'; }
    return () => {
      els.forEach((e, i) => { e.style.background = oldBg[i]; });
      if (root) keys.forEach((k, i) => { root.style[k] = oldRoot[i]; });
    };
  }, [bg]);
}
