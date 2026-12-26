// New-job alert for the rider app: a 5 second ring + vibration, and a system notification when the app is in the background.
// Browsers only allow sound after a tap on the page, so unlockAudio() is called from the first touch / sign-in.
import axios from 'axios';
import { API_BASE_URL } from '../../shared/lib/apiBase.js';

let ctx = null; let ringTimer = null; let endTimer = null;
const ring = (a) => {                                 // one "ding-ding": two quick bell tones
  if (!ctx) return;
  const t0 = ctx.currentTime;
  [[880, 0], [1318, 0.2]].forEach(([f, d]) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.5, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.38);
    o.start(t0 + d); o.stop(t0 + d + 0.42);
  });
};
export function unlockAudio() {
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* no audio */ }
}
export function stopRing() {
  clearInterval(ringTimer); clearTimeout(endTimer); ringTimer = endTimer = null;
  try { navigator.vibrate && navigator.vibrate(0); } catch { /* unsupported */ }
}
export function startRing(ms = 5000) {
  stopRing(); unlockAudio();
  try { navigator.vibrate && navigator.vibrate(Array.from({ length: 8 }, () => [450, 150]).flat()); } catch { /* iPhone does not vibrate */ }
  ring(); ringTimer = setInterval(ring, 700);
  endTimer = setTimeout(stopRing, ms);
}

export const alertsSupported = () => typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
export const alertsPermission = () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

const keyToBytes = (key) => { const pad = '='.repeat((4 - (key.length % 4)) % 4); const raw = window.atob((key + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, (c) => c.charCodeAt(0)); };
const BASE = `${API_BASE_URL}`.replace(/\/$/, ''); const API = /\/api$/.test(BASE) ? BASE : `${BASE}/api`;
const getReg = async () => { let r = await navigator.serviceWorker.getRegistration('/'); if (!r) r = await navigator.serviceWorker.register('/sw.js'); return Promise.race([navigator.serviceWorker.ready, new Promise((res) => setTimeout(() => res(null), 5000))]).then((x) => x || r); };

/** Registers this phone for background alerts. Call from a tap the first time (the permission prompt needs one). */
export async function enableAlerts(token) {
  if (!alertsSupported()) return 'unsupported';
  try {
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    if (perm !== 'granted') return perm;
    const reg = await getReg();
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const { data } = await axios.get(`${API}/waitlist/vapid-public-key`);
      if (!data?.publicKey) return 'local';               // push is not configured on the server: in-app ring still works
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(data.publicKey) });
    }
    await axios.post(`${API}/rider/push`, { subscription: sub.toJSON() }, { headers: { Authorization: `Bearer ${token}` } });
    return 'granted';
  } catch { return 'error'; }
}

/** System notification for the case where the page is open but hidden (another app in front). Same tag as the server push, so it never doubles up. */
export async function showJobNotification(job) {
  try {
    if (!alertsSupported() || Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker.getRegistration('/'); if (!reg) return;
    await reg.showNotification(`New delivery #${job.code}`, { body: `${job.address?.line || 'Open the app to see the address'}`, tag: `job-${job._id}`, renotify: true, requireInteraction: true, vibrate: [600, 200, 600, 200, 600, 200, 600], icon: '/notification-icon.png', badge: '/notification-badge.png', data: { url: window.location.pathname } });
  } catch { /* best effort */ }
}
