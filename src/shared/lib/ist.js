// Everything the product shows is India Standard Time (Asia/Kolkata), whatever the viewer's device clock says,
// and any duration over 60 minutes is shown in hours.
export const IST = 'Asia/Kolkata';

// Make every Date#toLocale*String and Intl.DateTimeFormat default to IST. An explicit timeZone still wins.
export function installIST() {
  if (typeof window === 'undefined' || window.__pxIST) return;
  window.__pxIST = true;
  for (const k of ['toLocaleString', 'toLocaleTimeString', 'toLocaleDateString']) {
    const orig = Date.prototype[k];
    Date.prototype[k] = function patched(locales, options) {
      return orig.call(this, locales, options && typeof options === 'object' && options.timeZone ? options : { ...(options || {}), timeZone: IST });
    };
  }
  const Orig = Intl.DateTimeFormat;
  const Patched = function DateTimeFormat(locales, options) {
    return new Orig(locales, options && typeof options === 'object' && options.timeZone ? options : { ...(options || {}), timeZone: IST });
  };
  Patched.prototype = Orig.prototype; Patched.supportedLocalesOf = Orig.supportedLocalesOf.bind(Orig);
  try { Intl.DateTimeFormat = Patched; } catch { /* read-only in some engines: the Date patches above still apply */ }
}

// Hour of day (0-23) in IST: for greetings and "good evening" style logic.
export const istHour = (d = new Date()) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: IST, hour: '2-digit', hour12: false }).format(d)) % 24;

// 45 -> "45 min", 60 -> "1 h", 75 -> "1 h 15 min", 150 -> "2 h 30 min". Marathi: "1 तास 15 मि.".
export function fmtMin(total, lang = 'en') {
  const n = Math.round(Number(total));
  if (!Number.isFinite(n) || n < 0) return '—';
  const mr = lang === 'mr';
  if (n <= 60) return mr ? `${n} मि.` : `${n} min`;
  const h = Math.floor(n / 60); const m = n % 60;
  return mr ? `${h} तास${m ? ` ${m} मि.` : ''}` : `${h} h${m ? ` ${m} min` : ''}`;
}
