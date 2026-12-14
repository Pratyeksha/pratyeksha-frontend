// ─────────────────────────────────────────────────────────────────────────────
// Shared realtime settings and helpers for every live screen (kitchen board, operator portal, ...).
// • WebSocket FIRST. Starting on HTTP long-polling and upgrading later added seconds before the first ticket could
//   arrive and let proxies buffer events; polling stays as the fallback for networks that block WebSockets.
// • Fast, endless reconnection (a Wi-Fi blip or a server cold start recovers in a second or two, never gives up).
// • onWake: resync the moment the tab becomes visible, the device comes back online or the page is restored.
// • keepAlive: if a socket sits disconnected (and is not already retrying) nudge it to reconnect.
// ─────────────────────────────────────────────────────────────────────────────
export const LIVE_SOCKET_OPTS = {
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 250,
  reconnectionDelayMax: 3000,
  randomizationFactor: 0.3,
  timeout: 8000,
};

/** Calls `cb` when the screen wakes up or the network returns. Returns a disposer. */
export const onWake = (cb) => {
  let t = null;
  const fire = () => { clearTimeout(t); t = setTimeout(() => { try { cb(); } catch { /* ignore */ } }, 300); };
  const vis = () => { if (document.visibilityState === 'visible') fire(); };
  document.addEventListener('visibilitychange', vis);
  window.addEventListener('online', fire);
  window.addEventListener('focus', fire);
  window.addEventListener('pageshow', fire);
  return () => {
    clearTimeout(t);
    document.removeEventListener('visibilitychange', vis);
    window.removeEventListener('online', fire);
    window.removeEventListener('focus', fire);
    window.removeEventListener('pageshow', fire);
  };
};

/** Every few seconds, reconnect a socket that is down and not already trying. Returns a disposer. */
export const keepAlive = (socket, everyMs = 4000) => {
  const id = setInterval(() => {
    if (document.visibilityState !== 'visible' || navigator.onLine === false) return;
    try { if (!socket.connected && !socket.active) socket.connect(); } catch { /* ignore */ }
  }, everyMs);
  return () => clearInterval(id);
};
