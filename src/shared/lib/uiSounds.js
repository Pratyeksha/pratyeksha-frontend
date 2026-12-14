// ─────────────────────────────────────────────────────────────────────────────
// Operator UI sounds: soft synthesised feedback for taps, tabs, toggles, confirmations, destructive actions and for the
// RESULT of every save / delete / update request (success chime or error tone). No audio files: everything is built with
// the Web Audio API on the same audio engine as the order alerts.
// Opt out for one element with data-nosound. The user can mute and set the volume (stored on this device).
// ─────────────────────────────────────────────────────────────────────────────
import { getAudioCtx } from './alertSounds.js';

const KEY = 'px_ui_sound';
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return { on: v.on !== false, vol: Number.isFinite(v.vol) ? Math.min(1, Math.max(0, v.vol)) : 0.7 }; } catch { return { on: true, vol: 0.7 }; } };
let prefs = read();
const subs = new Set();
export const getUiSoundPrefs = () => prefs;
export const setUiSoundPrefs = (patch) => { prefs = { ...prefs, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage blocked */ } subs.forEach((f) => f(prefs)); };
export const subscribeUiSound = (f) => { subs.add(f); return () => subs.delete(f); };

// one tone: pitch glide + fast attack/decay envelope
const tone = (ac, { f0, f1 = f0, at = 0, dur = 0.06, vol = 0.08, type = 'sine' }) => {
  const t = ac.currentTime + 0.005 + at;
  const o = ac.createOscillator(); const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const v = Math.max(0.0002, vol * prefs.vol);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.03);
};

const SOUNDS = {
  tap:     (ac) => tone(ac, { f0: 1500, f1: 1100, dur: 0.035, vol: 0.07, type: 'triangle' }),
  nav:     (ac) => { tone(ac, { f0: 880, f1: 1180, dur: 0.05, vol: 0.07 }); },
  on:      (ac) => { tone(ac, { f0: 820, dur: 0.05, vol: 0.07 }); tone(ac, { f0: 1240, at: 0.05, dur: 0.07, vol: 0.07 }); },
  off:     (ac) => { tone(ac, { f0: 1240, dur: 0.05, vol: 0.06 }); tone(ac, { f0: 820, at: 0.05, dur: 0.07, vol: 0.06 }); },
  confirm: (ac) => { tone(ac, { f0: 600, f1: 960, dur: 0.07, vol: 0.09 }); },
  danger:  (ac) => { tone(ac, { f0: 300, f1: 190, dur: 0.09, vol: 0.1, type: 'triangle' }); },
  open:    (ac) => { tone(ac, { f0: 700, f1: 1000, dur: 0.06, vol: 0.05 }); },
  success: (ac) => { tone(ac, { f0: 1318.5, dur: 0.16, vol: 0.09 }); tone(ac, { f0: 1568, at: 0.09, dur: 0.26, vol: 0.09 }); },
  error:   (ac) => { tone(ac, { f0: 233, dur: 0.14, vol: 0.12, type: 'triangle' }); tone(ac, { f0: 175, at: 0.12, dur: 0.22, vol: 0.12, type: 'triangle' }); },
};

let last = 0;
export const playUi = (kind = 'tap') => {
  if (!prefs.on || prefs.vol <= 0) return;
  const now = performance.now();
  if (kind === 'tap' && now - last < 35) return; // never machine-gun
  last = now;
  const ac = getAudioCtx();
  if (!ac || ac.state !== 'running') return;
  try { (SOUNDS[kind] || SOUNDS.tap)(ac); } catch { /* audio unavailable */ }
};

const DANGER = /\b(delete|remove|cancel|void|reject|decline|clear|reset|discard|logout|log out|sign out|revoke|disable|close day|trash|refund)\b|हटव|रद्द|काढ/i;
const CONFIRM = /\b(save|submit|confirm|settle|pay|paid|generate|print|add|create|send|accept|apply|update|done|place|mark|approve|assign|download|export|start|publish|complete|ready|serve|ok|yes|continue|proceed|upload|import|activate|enable|book|seat|merge|split|claim|login|log in|sign in)\b|जतन|पाठवा|जोडा|स्वीकार/i;

// map a click target to a sound
export const classify = (el) => {
  if (!el || el.closest('[data-nosound]')) return null;
  const c = el.closest('button,[role="button"],[role="tab"],[role="menuitem"],[role="switch"],[role="option"],a[href],summary,label,input,select,[data-sound]');
  if (!c || c.disabled || c.getAttribute('aria-disabled') === 'true') return null;
  const forced = c.getAttribute('data-sound'); if (forced) return forced;
  const tag = c.tagName;
  if (tag === 'INPUT') {
    return null; // typing fields stay silent; checkboxes and radios sound on change
  }
  if (tag === 'SELECT') return null;
  if (tag === 'LABEL') return null;
  const role = c.getAttribute('role');
  if (role === 'switch') return null; // handled via aria-checked flip below
  if (role === 'tab' || c.hasAttribute('aria-selected') || c.closest('nav')) return 'nav';
  const text = `${c.getAttribute('aria-label') || ''} ${c.getAttribute('title') || ''} ${c.textContent || ''}`.slice(0, 80);
  if (DANGER.test(text)) return 'danger';
  if (c.type === 'submit' || CONFIRM.test(text)) return 'confirm';
  return 'tap';
};

const QUIET_URL = /(\/ping|\/heartbeat|\/track|\/analytics|\/presence|\/log\b|\/logs\b|\/telemetry|\/notifications\/(read|seen)|\/auth\/refresh|\/session)/i;
let lastOutcome = 0;
const outcome = (kind) => { const n = performance.now(); if (n - lastOutcome < 300) return; lastOutcome = n; playUi(kind); };

/** Install document-level listeners and axios interceptors. Returns an uninstall function. */
export const installUiSounds = (axios) => {
  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const k = classify(e.target);
    if (k) playUi(k);
  };
  const onChange = (e) => {
    const t = e.target;
    if (!t || t.closest?.('[data-nosound]')) return;
    if (t.tagName === 'INPUT' && (t.type === 'checkbox' || t.type === 'radio')) playUi(t.type === 'radio' || t.checked ? 'on' : 'off');
    else if (t.tagName === 'SELECT') playUi('nav');
  };
  // ARIA switches flip aria-checked: sound the new state
  const mo = new MutationObserver((list) => {
    for (const m of list) {
      if (m.attributeName === 'aria-checked' && m.target.getAttribute('role') === 'switch' && !m.target.closest('[data-nosound]')) {
        playUi(m.target.getAttribute('aria-checked') === 'true' ? 'on' : 'off');
      }
    }
  });
  mo.observe(document.body, { attributes: true, attributeFilter: ['aria-checked'], subtree: true });
  document.addEventListener('pointerdown', onDown, true);
  document.addEventListener('change', onChange, true);
  // dialogs opening
  const seen = new WeakSet();
  const mo2 = new MutationObserver((list) => {
    for (const m of list) m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      const d = n.matches?.('[role="dialog"],[role="alertdialog"]') ? n : n.querySelector?.('[role="dialog"],[role="alertdialog"]');
      if (d && !seen.has(d) && !d.closest('[data-nosound]')) { seen.add(d); playUi('open'); }
    });
  });
  mo2.observe(document.body, { childList: true, subtree: true });

  let reqI = null; let resI = null;
  if (axios) {
    resI = axios.interceptors.response.use((r) => {
      const m = String(r.config?.method || 'get').toLowerCase();
      if (m !== 'get' && m !== 'head' && m !== 'options' && !QUIET_URL.test(String(r.config?.url || ''))) outcome('success');
      return r;
    }, (err) => {
      const cfg = err?.config || {};
      const m = String(cfg.method || 'get').toLowerCase();
      const quiet = QUIET_URL.test(String(cfg.url || '')) || (axios.isCancel && axios.isCancel(err));
      if (!quiet && m !== 'head' && m !== 'options') outcome('error');
      return Promise.reject(err);
    });
  }
  return () => {
    document.removeEventListener('pointerdown', onDown, true);
    document.removeEventListener('change', onChange, true);
    mo.disconnect(); mo2.disconnect();
    if (axios && resI !== null) axios.interceptors.response.eject(resI);
    if (axios && reqI !== null) axios.interceptors.request.eject(reqI);
  };
};
