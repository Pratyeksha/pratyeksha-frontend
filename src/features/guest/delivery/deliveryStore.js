// Everything the delivery screens keep on THIS device (no account needed): current location, address book, customer details, order history.
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: it just will not be remembered */ } };

export const getLoc = () => read('px_deliv_loc', null);
export const setLoc = (v) => write('px_deliv_loc', v);
export const getAddrs = () => read('px_deliv_addrs', []);
export const saveAddr = (a) => { const list = getAddrs().filter((x) => x.id !== a.id); list.unshift(a); write('px_deliv_addrs', list.slice(0, 8)); return list.slice(0, 8); };
export const removeAddr = (id) => { const l = getAddrs().filter((x) => x.id !== id); write('px_deliv_addrs', l); return l; };
export const getCust = () => read('px_deliv_cust', { name: '', phone: '' });
export const setCust = (v) => write('px_deliv_cust', v);
export const getHistory = () => read('px_deliv_orders', []);
export const addHistory = (o) => { const l = [o, ...getHistory().filter((x) => !(x.code === o.code && x.tenantId === o.tenantId))].slice(0, 20); write('px_deliv_orders', l); return l; };
export const getCart = (tenantId) => read(`px_deliv_cart_${tenantId}`, []);
export const setCart = (tenantId, c) => write(`px_deliv_cart_${tenantId}`, c);
export const km = (a, b) => { const R = 6371, r = (d) => (d * Math.PI) / 180; const x = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(x))); };
export const money = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
export const newId = () => `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
