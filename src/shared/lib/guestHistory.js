/**
 * The guest's own record of reservations, pickups, takeaway orders and queue spots.
 * Kept ONLY in this browser (localStorage) and dropped after 30 days. Nothing is sent to a server and no phone number or name is stored.
 * The menu app writes to it, Customer Home reads it.
 */
export const HISTORY_KEY = 'px_guest_history_v1';
export const HISTORY_DAYS = 30;
const TTL = HISTORY_DAYS * 86400000;
const MAX = 150;
const KINDS = ['reservation', 'pickup', 'takeaway', 'waitlist', 'delivery'];

const safeRead = () => { try { const v = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const safeWrite = (list) => { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch { /* storage blocked or full: history is a convenience */ } };
const valid = (r, now) => r && typeof r.id === 'string' && KINDS.includes(r.kind) && Number(r.createdAt) > 0 && now - Number(r.updatedAt || r.createdAt) < TTL;

/** Newest first, with anything older than 30 days removed (and removed from storage too). */
export function readHistory(now = Date.now()) {
  const all = safeRead(); const keep = all.filter((r) => valid(r, now));
  if (keep.length !== all.length) safeWrite(keep);
  return keep.sort((a, b) => Number(b.updatedAt || b.createdAt) - Number(a.updatedAt || a.createdAt));
}

const str = (v, n) => String(v ?? '').slice(0, n);
/** Create or update one record. `id` must be stable for the same booking/order so status changes update the same row. */
export function recordActivity(rec, now = Date.now()) {
  if (!rec || !rec.id || !KINDS.includes(rec.kind)) return;
  const list = readHistory(now); const id = str(rec.id, 60);
  const old = list.find((r) => r.id === id);
  const next = {
    id, kind: rec.kind, tenantId: str(rec.tenantId || old?.tenantId, 60), tenantName: str(rec.tenantName || old?.tenantName, 80),
    status: str(rec.status || old?.status || 'pending', 24).toLowerCase(),
    itemsCount: Number.isFinite(Number(rec.itemsCount)) ? Math.max(0, Math.round(Number(rec.itemsCount))) : (old?.itemsCount || 0),
    total: Number.isFinite(Number(rec.total)) ? Math.max(0, Number(rec.total)) : (old?.total || 0),
    partySize: Number(rec.partySize) > 0 ? Math.round(Number(rec.partySize)) : (old?.partySize || 0),
    when: str(rec.when || old?.when, 40),
    link: str(rec.link || old?.link, 300), // delivery: the private tracking link (stays on this device)
    createdAt: old?.createdAt || now, updatedAt: now,
  };
  const same = old && ['kind', 'tenantId', 'tenantName', 'status', 'itemsCount', 'total', 'partySize', 'when', 'link'].every((k) => old[k] === next[k]);
  if (same) return;
  safeWrite([next, ...list.filter((r) => r.id !== id)].slice(0, MAX));
  try { window.dispatchEvent(new Event('px-history')); } catch { /* ignore */ }
}

/** Status change for a record that already exists (does nothing for an unknown id). */
export function updateActivityStatus(id, status, now = Date.now()) {
  const list = readHistory(now); const r = list.find((x) => x.id === id); const st = str(status, 24).toLowerCase();
  if (!r || !st || r.status === st) return;
  r.status = st; r.updatedAt = now; safeWrite(list);
  try { window.dispatchEvent(new Event('px-history')); } catch { /* ignore */ }
}
export function removeActivity(id) { safeWrite(safeRead().filter((r) => r.id !== id)); try { window.dispatchEvent(new Event('px-history')); } catch { /* ignore */ } }
export function clearHistory() { try { localStorage.removeItem(HISTORY_KEY); } catch { /* ignore */ } try { window.dispatchEvent(new Event('px-history')); } catch { /* ignore */ } }

/** Plain-language status for a raw server status. `tone`: active (still in progress), done, bad. */
export function describeStatus(raw) {
  const s = String(raw || '').toLowerCase();
  if (/on.?the.?way|out.?for/.test(s)) return { label: 'On the way', tone: 'active' };
  if (/^deliver/.test(s)) return { label: 'Delivered', tone: 'done' };
  if (/cancel|reject|no.?show|expired|declin|fail/.test(s)) return { label: /no.?show/.test(s) ? 'Missed' : 'Cancelled', tone: 'bad' };
  if (/complete|served|paid|done|finish|closed|picked|collected|seated/.test(s)) return { label: /seated/.test(s) ? 'Seated' : 'Completed', tone: 'done' };
  if (/ready/.test(s)) return { label: 'Ready', tone: 'active' };
  if (/prepar|cook|kitchen|progress/.test(s)) return { label: 'Preparing', tone: 'active' };
  if (/call|notif/.test(s)) return { label: 'Called', tone: 'active' };
  if (/confirm|accept/.test(s)) return { label: 'Confirmed', tone: 'active' };
  if (/wait|queue/.test(s)) return { label: 'In queue', tone: 'active' };
  return { label: 'Requested', tone: 'active' };
}
