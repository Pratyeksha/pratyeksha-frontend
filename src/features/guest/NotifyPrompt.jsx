import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bell, BellRing, X, Share } from 'lucide-react';
import { pushSupported, pushPermission, needsInstallForPush, enableGuestPush, resyncGuestPush } from '../../shared/lib/guestPush.js';
import './notifyPrompt.css';

const KEY = 'px_notify_snooze';
const T = {
  en: { title: 'Get live updates', body: 'Table ready, order status and offers, even when this page is closed.', allow: 'Turn on', later: 'Not now', done: 'Notifications are on', blocked: 'Notifications are blocked. Allow them in your browser settings for this site.', ios: 'To get alerts on iPhone, tap Share, then Add to Home Screen, and open Pratyeksha from there.' },
  mr: { title: 'लाइव्ह अपडेट्स मिळवा', body: 'टेबल तयार, ऑर्डर स्थिती आणि ऑफर्स, पेज बंद असतानाही.', allow: 'सुरू करा', later: 'नंतर', done: 'सूचना सुरू आहेत', blocked: 'सूचना ब्लॉक आहेत. ब्राउझर सेटिंग्जमध्ये या साइटसाठी परवानगी द्या.', ios: 'iPhone वर सूचनांसाठी Share दाबा, Add to Home Screen निवडा आणि तिथून Pratyeksha उघडा.' },
};

/** Asks, with a clear reason and a real tap, for permission to send notifications. Mount once per guest screen. */
export default function NotifyPrompt({ lang = 'en', tenantId, phone, delay = 5000 }) {
  const t = T[lang === 'mr' ? 'mr' : 'en'];
  const [state, setState] = useState('hidden'); // hidden | ask | ios | done | blocked
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pushSupported()) return undefined;
    const perm = pushPermission();
    if (perm === 'granted') { resyncGuestPush(tenantId && phone ? [{ tenantId, phone: String(phone).replace(/\D/g, '') }] : []); return undefined; }
    if (perm === 'denied') return undefined;
    let snoozed = false;
    try { if (sessionStorage.getItem('px_notify_seen')) return undefined; } catch { /* ignore */ }
    try { snoozed = Date.now() < Number(localStorage.getItem(KEY) || 0); } catch { /* ignore */ }
    if (snoozed) return undefined;
    const id = setTimeout(() => { try { sessionStorage.setItem('px_notify_seen', '1'); } catch { /* ignore */ } setState(needsInstallForPush() ? 'ios' : 'ask'); }, delay);
    return () => clearTimeout(id);
  }, [tenantId, phone, delay]);

  const snooze = (days) => { try { localStorage.setItem(KEY, String(Date.now() + days * 864e5)); } catch { /* ignore */ } setState('hidden'); };
  const allow = async () => {
    setBusy(true);
    const r = await enableGuestPush(tenantId && phone ? [{ tenantId, phone: String(phone).replace(/\D/g, '') }] : []);
    setBusy(false);
    if (r === 'granted') { setState('done'); setTimeout(() => setState('hidden'), 2200); }
    else if (r === 'denied') { snooze(365); setState('blocked'); setTimeout(() => setState('hidden'), 6000); }
    else snooze(14);
  };

  if (state === 'hidden') return null;
  return createPortal(
    <div className="pxn" role="dialog" aria-live="polite" aria-label={t.title}>
      <span className="pxn-ico">{state === 'done' ? <BellRing size={20} strokeWidth={1.8} /> : state === 'ios' ? <Share size={19} strokeWidth={1.8} /> : <Bell size={20} strokeWidth={1.8} />}</span>
      <div className="pxn-txt">
        <b>{state === 'done' ? t.done : t.title}</b>
        {state !== 'done' && <small>{state === 'blocked' ? t.blocked : state === 'ios' ? t.ios : t.body}</small>}
      </div>
      {state === 'ask' && (
        <div className="pxn-act"><button type="button" className="pxn-go" onClick={allow} disabled={busy}>{t.allow}</button><button type="button" className="pxn-no" onClick={() => snooze(30)}>{t.later}</button></div>
      )}
      {(state === 'blocked' || state === 'ios') && <button type="button" className="pxn-x" aria-label={t.later} onClick={() => snooze(7)}><X size={16} /></button>}
    </div>,
    document.body
  );
}
