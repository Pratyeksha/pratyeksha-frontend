import React, { useEffect, useState } from 'react';
import { RefreshCw, Home, ArrowLeft, WifiOff } from 'lucide-react';
import './statusPage.css';

/**
 * One full-screen status page for the whole product: 404, offline, server error, forbidden, maintenance,
 * success (201 created), invalid QR and "not found" for a restaurant. Same layout, motion and tone everywhere.
 *
 *   <StatusPage variant="notfound" lang="en" actions={[{ label: 'Go home', href: '/', primary: true }]} />
 */
const COPY = {
  en: {
    notfound: { code: '404', h: 'This table isn’t on the map', p: 'The page you were looking for has moved, or never existed. Let’s get you back to something delicious.' },
    offline: { code: 'Offline', h: 'You’re offline', p: 'No connection right now. We’ll reconnect the moment you’re back online, and nothing you did is lost.' },
    error: { code: '500', h: 'Something burnt in the kitchen', p: 'We hit an unexpected problem. Your data is safe on the server. Please try again in a moment.' },
    forbidden: { code: '403', h: 'This area is staff only', p: 'You don’t have access to this page. If you think that is a mistake, please contact the restaurant.' },
    maintenance: { code: '503', h: 'Back in a few minutes', p: 'We’re polishing the cutlery. The service is briefly paused for maintenance and will be right back.' },
    success: { code: '201', h: 'All done', p: 'Everything was saved successfully.' },
    invalid: { code: 'QR', h: 'This QR code can’t be verified', p: 'The link was changed, or it isn’t an original Pratyeksha table code. To keep every table’s order and bill safe, the menu stays closed.' },
    restaurant: { code: '404', h: 'We couldn’t find this restaurant', p: 'The outlet may have been renamed or removed. Check the link, or scan the QR code on your table again.' },
    timeout: { code: '408', h: 'That took too long', p: 'The server is slow to respond. Please check your connection and try again.' },
    retry: 'Try again', home: 'Go home', back: 'Go back', back2: 'Reconnecting…', live: 'Back online',
    tag: 'Visualize. Order. Relish.',
  },
  mr: {
    notfound: { code: '404', h: 'हे टेबल नकाशावर नाही', p: 'तुम्ही शोधत असलेले पेज हलवले गेले आहे किंवा अस्तित्वातच नाही. चला, पुन्हा चविष्ट गोष्टींकडे जाऊ.' },
    offline: { code: 'ऑफलाइन', h: 'तुम्ही ऑफलाइन आहात', p: 'सध्या इंटरनेट नाही. तुम्ही ऑनलाइन येताच आम्ही पुन्हा जोडू, आणि तुमचे काहीही गमावले जाणार नाही.' },
    error: { code: '500', h: 'किचनमध्ये काहीतरी करपले', p: 'अनपेक्षित अडचण आली. तुमचा डेटा सर्व्हरवर सुरक्षित आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.' },
    forbidden: { code: '403', h: 'हा भाग फक्त स्टाफसाठी आहे', p: 'या पेजसाठी तुम्हाला परवानगी नाही. चूक वाटत असल्यास कृपया रेस्टॉरंटशी संपर्क साधा.' },
    maintenance: { code: '503', h: 'काही मिनिटांत परत येतो', p: 'आम्ही चमचे-काटे चमकवत आहोत. देखभालीसाठी सेवा थोडा वेळ थांबली आहे.' },
    success: { code: '201', h: 'सर्व पूर्ण झाले', p: 'सर्व काही यशस्वीरीत्या जतन झाले.' },
    invalid: { code: 'QR', h: 'हा QR कोड पडताळता आला नाही', p: 'लिंक बदलली गेली आहे किंवा हा मूळ प्रत्यक्ष टेबल कोड नाही. प्रत्येक टेबलची ऑर्डर आणि बिल सुरक्षित ठेवण्यासाठी मेनू बंद आहे.' },
    restaurant: { code: '404', h: 'हे रेस्टॉरंट सापडले नाही', p: 'आउटलेटचे नाव बदलले किंवा काढले गेले असू शकते. लिंक तपासा किंवा टेबलवरील QR पुन्हा स्कॅन करा.' },
    timeout: { code: '408', h: 'खूप वेळ लागला', p: 'सर्व्हर हळू प्रतिसाद देत आहे. कृपया कनेक्शन तपासून पुन्हा प्रयत्न करा.' },
    retry: 'पुन्हा प्रयत्न करा', home: 'मुख्यपृष्ठ', back: 'मागे जा', back2: 'पुन्हा जोडत आहे…', live: 'पुन्हा ऑनलाइन',
    tag: 'Visualize. Order. Relish.',
  },
};

const G = (id) => <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f1e3c6" /><stop offset="1" stopColor="#a8875a" /></linearGradient>;

/** Gold line-art illustrations; each animates with CSS only (disabled for reduced motion). */
function Art({ variant }) {
  const common = { viewBox: '0 0 160 160', width: 168, height: 168, 'aria-hidden': true, className: 'sp-svg' };
  const stroke = { fill: 'none', stroke: 'url(#spg)', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (variant === 'offline') return (
    <svg {...common}><defs>{G('spg')}</defs>
      <circle cx="80" cy="80" r="62" fill="rgba(211,191,162,.06)" stroke="rgba(211,191,162,.28)" />
      <path className="sp-arc a3" d="M32 70a68 68 0 0 1 96 0" {...stroke} />
      <path className="sp-arc a2" d="M47 85a46 46 0 0 1 66 0" {...stroke} />
      <path className="sp-arc a1" d="M62 100a24 24 0 0 1 36 0" {...stroke} />
      <circle className="sp-dot" cx="80" cy="116" r="5.5" fill="url(#spg)" />
      <path className="sp-slash" d="M40 40L120 122" {...stroke} strokeWidth="5" />
    </svg>);
  if (variant === 'success') return (
    <svg {...common}><defs>{G('spg')}</defs>
      <circle className="sp-ring" cx="80" cy="80" r="54" {...stroke} strokeWidth="5" />
      <circle cx="80" cy="80" r="54" fill="rgba(211,191,162,.08)" />
      <path className="sp-tick" d="M54 82l17 17 36-38" {...stroke} strokeWidth="7" />
      {[[26, 40], [134, 36], [140, 100], [20, 108], [80, 10]].map(([x, y], i) => <path key={i} className="sp-spark" style={{ animationDelay: `${0.5 + i * 0.12}s`, transformOrigin: `${x}px ${y}px` }} d={`M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}Z`} fill="url(#spg)" />)}
    </svg>);
  if (variant === 'error') return (
    <svg {...common}><defs>{G('spg')}</defs>
      <path className="sp-steam s1" d="M58 56c-8-8 8-14 0-24" {...stroke} strokeWidth="3.5" />
      <path className="sp-steam s2" d="M80 52c-8-8 8-14 0-24" {...stroke} strokeWidth="3.5" />
      <path className="sp-steam s3" d="M102 56c-8-8 8-14 0-24" {...stroke} strokeWidth="3.5" />
      <g className="sp-lid"><path d="M40 78a40 26 0 0 1 80 0Z" {...stroke} /><circle cx="80" cy="46" r="5" fill="url(#spg)" /></g>
      <path d="M36 78h88v22a22 22 0 0 1-22 22H58a22 22 0 0 1-22-22Z" {...stroke} fill="rgba(211,191,162,.07)" />
      <path d="M124 90h18M36 90H18" {...stroke} />
    </svg>);
  if (variant === 'forbidden') return (
    <svg {...common}><defs>{G('spg')}</defs>
      <g className="sp-lock"><path className="sp-shackle" d="M56 72V54a24 24 0 0 1 48 0v18" {...stroke} /><rect x="42" y="72" width="76" height="62" rx="16" {...stroke} fill="rgba(211,191,162,.08)" /><circle cx="80" cy="97" r="7" fill="url(#spg)" /><path d="M80 102v13" {...stroke} /></g>
    </svg>);
  if (variant === 'maintenance') return (
    <svg {...common}><defs>{G('spg')}</defs>
      <g className="sp-gear" style={{ transformOrigin: '80px 80px' }}>
        <circle cx="80" cy="80" r="26" {...stroke} /><circle cx="80" cy="80" r="9" fill="url(#spg)" />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x="74" y="16" width="12" height="20" rx="4" fill="url(#spg)" transform={`rotate(${i * 45} 80 80)`} />)}
      </g>
    </svg>);
  if (variant === 'invalid') return (
    <svg {...common}><defs>{G('spg')}</defs>
      <rect x="14" y="14" width="132" height="132" rx="32" fill="rgba(211,191,162,.06)" stroke="rgba(211,191,162,.3)" />
      {[[34, 34, 1, 1], [126, 34, -1, 1], [34, 126, 1, -1], [126, 126, -1, -1]].map(([x, y, dx, dy], i) => <path key={i} d={`M${x} ${y + dy * 20}V${y}H${x + dx * 20}`} {...stroke} strokeWidth="5" />)}
      {[[56, 56], [70, 56], [98, 56], [56, 84], [98, 98], [70, 98]].map(([x, y], i) => <rect key={i} className="sp-mod" style={{ animationDelay: `${i * 0.25}s` }} x={x} y={y} width="11" height="11" rx="3" fill="rgba(211,191,162,.4)" />)}
      <rect className="sp-beam" x="30" y="78" width="100" height="3" rx="2" fill="url(#spg)" />
    </svg>);
  // notfound / restaurant / timeout: an empty plate with cutlery
  return (
    <svg {...common}><defs>{G('spg')}</defs>
      <g className="sp-plate"><circle cx="80" cy="82" r="46" {...stroke} fill="rgba(211,191,162,.06)" /><circle cx="80" cy="82" r="30" {...stroke} strokeWidth="2.5" opacity=".6" />
        <path className="sp-q" d="M72 74a8.5 8.5 0 1 1 12 7.6c-3 1.6-4 3-4 6" {...stroke} strokeWidth="4.5" /><circle className="sp-q" cx="80" cy="97" r="2.6" fill="url(#spg)" /></g>
      <path d="M22 44v24a7 7 0 0 0 14 0V44M29 44v52" {...stroke} strokeWidth="3.6" />
      <path d="M138 44c-9 6-9 24 0 30v22M138 44v52" {...stroke} strokeWidth="3.6" />
    </svg>);
}

export function useOnline() {
  const [on, setOn] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  useEffect(() => {
    const a = () => setOn(true); const b = () => setOn(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}

export default function StatusPage({ variant = 'notfound', lang = 'en', title, message, code, restaurantName = '', actions, onRetry, home = true, detail, embedded = false }) {
  const t = COPY[lang] || COPY.en;
  const c = t[variant] || t.error;
  const online = useOnline();
  const isOffline = variant === 'offline';
  // Offline page recovers by itself when the connection returns.
  useEffect(() => { if (isOffline && online && onRetry) { const id = setTimeout(onRetry, 700); return () => clearTimeout(id); } return undefined; }, [isOffline, online, onRetry]);
  const list = actions || [
    ...(onRetry ? [{ label: t.retry, onClick: onRetry, primary: true, icon: 'retry' }] : []),
    ...(home && variant !== 'success' ? [{ label: t.home, href: '/', primary: !onRetry, icon: 'home' }] : []),
  ];
  const big = code || c.code;
  const digits = /^\d{3}$/.test(String(big));
  return (
    <main className={`sp sp-${variant}${embedded ? ' sp-embedded' : ''}`} role={variant === 'success' ? 'status' : 'alert'} aria-live="polite">
      <div className="sp-grid" aria-hidden="true" />
      <div className="sp-glow" aria-hidden="true" />
      {Array.from({ length: 12 }).map((_, i) => <i key={i} className="sp-p" aria-hidden="true" style={{ left: `${(i * 83) % 100}%`, animationDelay: `${(i % 6) * 0.9}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />)}
      <div className="sp-wrap">
        <div className="sp-art"><Art variant={variant} /></div>
        {digits ? <div className="sp-num" aria-hidden="true">{String(big).split('').map((d, i) => <b key={i} style={{ animationDelay: `${i * 0.12}s` }}>{d}</b>)}</div> : <div className="sp-kicker">{big}</div>}
        {restaurantName && <div className="sp-rest">{restaurantName}</div>}
        <h1>{title || c.h}</h1>
        <p>{message || c.p}</p>
        {detail && <code className="sp-detail">{detail}</code>}
        {isOffline && <div className={`sp-net${online ? ' on' : ''}`}><WifiOff size={14} /> {online ? t.live : t.back2}</div>}
        {list.length > 0 && (
          <div className="sp-actions">
            {list.map((a, i) => {
              const Ic = a.icon === 'retry' ? RefreshCw : a.icon === 'home' ? Home : a.icon === 'back' ? ArrowLeft : null;
              const cls = `sp-btn${a.primary ? ' primary' : ''}`;
              const inner = <>{Ic && <Ic size={16} strokeWidth={2} />}{a.label}</>;
              return a.href ? <a key={i} className={cls} href={a.href} onClick={a.onClick}>{inner}</a> : <button key={i} type="button" className={cls} onClick={a.onClick}>{inner}</button>;
            })}
          </div>
        )}
        <div className="sp-foot"><img src="/notification-icon.png" alt="" width="22" height="22" /> <span>{t.tag}</span></div>
      </div>
    </main>
  );
}
