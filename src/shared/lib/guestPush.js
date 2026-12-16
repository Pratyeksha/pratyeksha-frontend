import axios from 'axios';
import API_BASE_URL from './apiBase.js';

// Guest Web Push: one place that asks permission, subscribes this device and links it to the guest's customer records.
const BASE = `${API_BASE_URL}`.replace(/\/$/, '');
const API = /\/api$/.test(BASE) ? BASE : `${BASE}/api`;

export const pushSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;

export const pushPermission = () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

// iPhone/iPad only deliver web push to an installed (Add to Home Screen) app.
export const needsInstallForPush = () => {
  const ua = navigator.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
  return ios && !standalone;
};

// Every restaurant this device has given a name + phone to.
const knownCustomers = () => {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i) || '';
      if (k.startsWith('pratyeksha_customer_history_')) {
        const v = JSON.parse(localStorage.getItem(k) || 'null');
        const phone = String(v?.phone || '').replace(/\D/g, '');
        if (phone.length === 10) out.push({ tenantId: k.replace('pratyeksha_customer_history_', ''), phone });
      } else if (k.startsWith('pratyeksha_phone_')) {
        const phone = String(localStorage.getItem(k) || '').replace(/\D/g, '');
        if (phone.length === 10) out.push({ tenantId: k.replace('pratyeksha_phone_', ''), phone });
      }
    }
  } catch { /* storage blocked */ }
  return out;
};

const keyToBytes = (key) => {
  const pad = '='.repeat((4 - (key.length % 4)) % 4);
  const raw = window.atob((key + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

const getRegistration = async () => {
  let reg = await navigator.serviceWorker.getRegistration('/');
  if (!reg) reg = await navigator.serviceWorker.register('/sw.js');
  return Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 5000))]).then((r) => r || reg);
};

const subscribe = async (reg) => {
  let sub = await reg.pushManager.getSubscription();
  if (sub) return sub;
  const { data } = await axios.get(`${API}/waitlist/vapid-public-key`);
  if (!data?.publicKey) throw new Error('Push is not configured on the server');
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(data.publicKey) });
};

const link = async (sub, extra = []) => {
  const json = sub.toJSON ? sub.toJSON() : sub;
  const seen = new Set();
  const list = [...knownCustomers(), ...extra].filter((c) => c?.tenantId && c?.phone && !seen.has(`${c.tenantId}|${c.phone}`) && seen.add(`${c.tenantId}|${c.phone}`));
  await Promise.all(list.map((c) => axios.post(`${API}/customers/push-subscription`, { tenantId: c.tenantId, phone: c.phone, subscription: json }).catch(() => {})));
  return list.length;
};

/** Must be called from a tap. Returns 'granted' | 'denied' | 'default' | 'unsupported' | 'error'. */
export async function enableGuestPush(extra = []) {
  if (!pushSupported()) return 'unsupported';
  try {
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    if (perm !== 'granted') return perm;
    const reg = await getRegistration();
    const sub = await subscribe(reg);
    await link(sub, extra);
    try { localStorage.setItem('px_push_on', '1'); } catch { /* ignore */ }
    return 'granted';
  } catch (e) {
    console.warn('Push enable failed:', e?.message || e);
    return 'error';
  }
}

/** Quietly re-attach an existing subscription (new phone number entered, subscription rotated). No prompt. */
export async function resyncGuestPush(extra = []) {
  if (!pushSupported() || Notification.permission !== 'granted') return;
  try { const reg = await getRegistration(); const sub = await subscribe(reg); await link(sub, extra); } catch { /* best effort */ }
}
