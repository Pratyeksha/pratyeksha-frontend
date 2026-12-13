// A guest proves they hold their phone with an SMS code (backend: modules/guest-otp.js). The proof is a token kept on this device for
// one restaurant + one phone number and sent as the `x-guest-verify` header on every request that touches that guest's personal details.
const key = (tenantId, phone) => `px_gv_${tenantId}_${phone}`;

export const getGuestToken = (tenantId, phone) => {
  try {
    const v = JSON.parse(localStorage.getItem(key(tenantId, phone)) || 'null');
    if (v && v.token && new Date(v.expiresAt) > new Date()) return v.token;
  } catch { /* private mode or damaged value */ }
  return '';
};
export const setGuestToken = (tenantId, phone, token, expiresAt) => { try { localStorage.setItem(key(tenantId, phone), JSON.stringify({ token, expiresAt })); } catch { /* private mode */ } };
export const clearGuestToken = (tenantId, phone) => { try { localStorage.removeItem(key(tenantId, phone)); } catch { /* private mode */ } };
/** Axios `headers` for a guest request: the token if this device has one for this number, otherwise nothing. */
export const guestHeaders = (tenantId, phone) => { const t = getGuestToken(tenantId, phone); return t ? { 'x-guest-verify': t } : {}; };
