/**
 * Sponsored slots. Used ONLY by CustomerHome, the Owner app and the Operator portal (never the menu app, kitchen display, login, cart or payment).
 * The server decides what to show (Master Admin → Finance → Ads). Nothing renders when there is no ad or the request fails,
 * so a slot never leaves an empty box. Every ad is labelled "Sponsored".
 *   <AdSlot slot="home_top" tenantId={id} />
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { API_BASE_URL } from '../lib/apiBase.js';
import './adSlot.css';

const SLOT_FORMAT = { home_top: 'banner', home_feed: 'sponsored', order_tracking: 'offer', home_category: 'category', owner_dashboard: 'supplier', owner_reports: 'banner', operator_footer: 'banner' };

function visitorId() {
  try { let v = localStorage.getItem('px_vid'); if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}${Math.random()}`).replace(/[^\w-]/g, '').slice(0, 40); localStorage.setItem('px_vid', v); } return v; } catch { return `s${Math.random().toString(36).slice(2, 12)}`; }
}
const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-reduce-motion'); } catch { return false; } };

// Content blockers hide any address with "/ads/" in it, so the app talks to /sponsor/*. An older server only knows /ads/*: fall back once and remember it.
let route = 'sponsor';
const debug = () => { try { return /[?&]pxads=1/.test(window.location.search); } catch { return false; } };
async function getAds(q, signal) {
  let r = await fetch(`${API_BASE_URL}/${route}/serve?${q}`, { signal });
  if (r.status === 404 && route === 'sponsor') { route = 'ads'; r = await fetch(`${API_BASE_URL}/ads/serve?${q}`, { signal }); }
  return r.ok ? r.json() : { ads: [] };
}

function useAds(slot, { tenantId = '', city = '' } = {}) {
  const [ads, setAds] = useState([]);
  useEffect(() => {
    let live = true; const ctl = new AbortController();
    const q = new URLSearchParams({ slot, ...(tenantId ? { tenantId } : {}), ...(city ? { city } : {}) });
    let retry = 0;
    const go = (left) => getAds(q, ctl.signal).then((d) => { if (!live) return; const list = Array.isArray(d.ads) ? d.ads : []; if (debug()) console.info('[ads]', slot, { tenantId, city }, list.length, 'ad(s)'); setAds(list); })
      .catch((e) => { if (!live || e?.name === 'AbortError') return; if (debug()) console.warn('[ads] could not load', slot, e); if (left > 0) retry = setTimeout(() => go(left - 1), 5000); /* otherwise no ad, which is fine */ });
    go(1);
    return () => { live = false; clearTimeout(retry); ctl.abort(); };
  }, [slot, tenantId, city]);
  return ads;
}

/** Counts an impression once per ad per mount, after half of it has been on screen for a second. */
function useImpression(ref, ad, slot, tenantId, active) {
  const done = useRef(new Set());
  useEffect(() => {
    const el = ref.current; if (!el || !ad || !active || done.current.has(ad.id)) return undefined;
    let timer = 0;
    const fire = () => { done.current.add(ad.id); fetch(`${API_BASE_URL}/${route}/event`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: ad.id, slot, type: 'imp', vid: visitorId(), tenantId }), keepalive: true }).catch(() => {}); };
    if (!('IntersectionObserver' in window)) { timer = setTimeout(fire, 1000); return () => clearTimeout(timer); }
    const io = new IntersectionObserver(([e]) => { clearTimeout(timer); if (e.isIntersecting && e.intersectionRatio >= 0.5 && !document.hidden) timer = setTimeout(fire, 1000); }, { threshold: [0, 0.5] });
    io.observe(el); return () => { io.disconnect(); clearTimeout(timer); };
  }, [ref, ad, slot, tenantId, active]);
}

const goUrl = (ad, tenantId) => `${API_BASE_URL}/${route}/r/${ad.id}?v=${encodeURIComponent(visitorId())}${tenantId ? `&t=${encodeURIComponent(tenantId)}` : ''}`;
const tones = {
  light: { bg: '#fffdf9', fg: '#1c1915', sub: '#5f574a', line: 'rgba(28,25,21,.14)', chip: 'rgba(28,25,21,.07)' },
  dark: { bg: '#1f1f23', fg: '#f4efe6', sub: '#b9b1a3', line: 'rgba(255,255,255,.14)', chip: 'rgba(255,255,255,.09)' }
};

const Arrow = ({ s = 14 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>;
const Spark = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.1 5.9 5.9 2.1-5.9 2.1L12 18.5l-2.1-5.9L4 10.5l5.9-2.1z" /></svg>;

/** Preview and live rendering share this. `ad` = { id, title, text, cta, label, color, image, advertiser } */
export function AdCard({ ad, format, tone = 'light', tenantId = '', preview = false, innerRef }) {
  const accent = ad.color || '#8a6a3b';
  const Wrap = preview ? 'div' : 'a';
  const props = preview ? {} : { href: goUrl(ad, tenantId), target: '_blank', rel: 'noopener noreferrer sponsored', 'aria-label': `Sponsored: ${ad.title}${ad.advertiser ? `, by ${ad.advertiser}` : ''}` };
  const cls = `px-ad px-ad-${tone === 'dark' ? 'dark' : 'light'} px-ad-${format}`;
  const st = { '--ac': accent };
  const tag = <span className="px-ad-tag">Sponsored</span>;
  if (format === 'category') {
    return (
      <Wrap ref={innerRef} {...props} className={cls} style={st}>
        <span className="px-ad-pres">{ad.label || 'Presented by'}</span>
        <span className="px-ad-line"><b>{ad.title}</b>{ad.text ? <em> · {ad.text}</em> : null}</span>
        {tag}<span className="px-ad-go"><Arrow s={13} /></span>
      </Wrap>
    );
  }
  if (format === 'supplier') {
    return (
      <Wrap ref={innerRef} {...props} className={cls} style={st}>
        <span className="px-ad-top"><span className="px-ad-adv">{ad.advertiser}</span>{tag}</span>
        <b className="px-ad-title">{ad.title}</b>
        {ad.text ? <span className="px-ad-text">{ad.text}</span> : null}
        <span className="px-ad-cta">{ad.cta || 'View offer'} <Arrow /></span>
      </Wrap>
    );
  }
  const compact = format === 'offer' || format === 'sponsored';
  return (
    <Wrap ref={innerRef} {...props} className={`${cls}${compact ? ' px-ad-compact' : ''}`} style={st}>
      <span className="px-ad-media" aria-hidden="true">
        {ad.image ? <img src={ad.image} alt="" loading="lazy" /> : <span className="px-ad-ph"><Spark /></span>}
      </span>
      <span className="px-ad-body">
        <span className="px-ad-top">{tag}{ad.advertiser ? <span className="px-ad-adv">{ad.advertiser}</span> : null}</span>
        <b className="px-ad-title">{ad.title}</b>
        {ad.text ? <span className="px-ad-text">{ad.text}</span> : null}
        <span className="px-ad-cta">{ad.cta || 'View offer'} <Arrow /></span>
      </span>
    </Wrap>
  );
}

export default function AdSlot({ slot, tenantId = '', city = '', tone = 'light', style, ariaLabel = 'Sponsored', heading = '' }) {
  const ads = useAds(slot, { tenantId, city }); const format = SLOT_FORMAT[slot] || 'banner';
  const [i, setI] = useState(0); const [paused, setPaused] = useState(false);
  const n = ads.length; const idx = n ? i % n : 0;
  useEffect(() => { if (n < 2 || paused || reducedMotion()) return undefined; const t = setInterval(() => setI((x) => x + 1), 6000); return () => clearInterval(t); }, [n, paused]);
  const cur = ads[idx]; const holder = useRef(null);
  useImpression(holder, cur, slot, tenantId, !!cur);
  if (!n) return null;
  if (format === 'supplier') {
    return (
      <section aria-label={ariaLabel} style={{ ...style }}>
        {heading ? <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: (tones[tone] || tones.light).fg }}>{heading}</div> : null}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10 }}>{ads.map((a) => <SupplierItem key={a.id} ad={a} slot={slot} tenantId={tenantId} tone={tone} />)}</div>
      </section>
    );
  }
  return (
    <section aria-label={ariaLabel} aria-roledescription={n > 1 ? 'carousel' : undefined} style={{ minWidth: 0, maxWidth: '100%', ...style }}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div key={cur.id} ref={holder}><AdCard ad={cur} format={format} tone={tone} tenantId={tenantId} /></div>
      {n > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginTop: 4 }}>
          {ads.map((a, k) => <button key={a.id} type="button" aria-label={`Show sponsored message ${k + 1} of ${n}`} aria-current={k === idx} onClick={() => setI(k)} style={{ width: 24, height: 24, padding: 0, border: 0, background: 'none', cursor: 'pointer', display: 'grid', placeItems: 'center' }}><span style={{ width: k === idx ? 16 : 6, height: 6, borderRadius: 3, background: k === idx ? '#8a6a3b' : 'rgba(128,128,128,.5)', transition: reducedMotion() ? 'none' : 'width .25s' }} /></button>)}
        </div>
      )}
    </section>
  );
}
function SupplierItem({ ad, slot, tenantId, tone }) { const r = useRef(null); useImpression(r, ad, slot, tenantId, true); return <div ref={r}><AdCard ad={ad} format="supplier" tone={tone} tenantId={tenantId} /></div>; }


/**
 * AdStrip: one rotating floating card (about 64px) that rotates through every live ad of a slot. Plain by design: a small "Ad" box, the advertiser and
 * headline on one line, and a text link. `sticky` pins it to the bottom of the screen (Owner and Operator); a guest-facing screen would use it inline.
 * The page makes room for it through the --px-adbar variable (see adSlot.css), and it can be closed for a few hours.
 */
const HIDE_KEY = 'px_adbar_hidden_until';
const hiddenNow = () => { try { return Number(localStorage.getItem(HIDE_KEY) || 0) > Date.now(); } catch { return false; } };
export function AdStrip({ slot, tenantId = '', city = '', sticky = false, label = 'Ad', variant = '' }) {
  const ads = useAds(slot, { tenantId, city });
  const [i, setI] = useState(0); const [paused, setPaused] = useState(false); const [hidden, setHidden] = useState(hiddenNow);
  const n = ads.length; const idx = n ? i % n : 0; const cur = ads[idx]; const holder = useRef(null);
  useEffect(() => { if (n < 2 || paused || reducedMotion()) return undefined; const t = setInterval(() => setI((x) => x + 1), 7000); return () => clearInterval(t); }, [n, paused]);
  useImpression(holder, cur, slot, tenantId, !!cur && !hidden);
  const show = !!n && !(sticky && hidden);
  useEffect(() => {
    if (!sticky || !show) return undefined;
    document.documentElement.style.setProperty('--px-adbar', 'calc(86px + env(safe-area-inset-bottom, 0px))'); document.body.classList.add('px-has-adbar');
    return () => { document.documentElement.style.removeProperty('--px-adbar'); document.body.classList.remove('px-has-adbar'); };
  }, [sticky, show]);
  if (!show) return null;
  const close = () => { try { localStorage.setItem(HIDE_KEY, String(Date.now() + 4 * 3600e3)); } catch { /* ignore */ } setHidden(true); };
  const bar = (
    <section className={`px-strip${sticky ? ' px-strip-sticky' : ''}${variant === 'header' ? ' px-strip-hdr' : ''}`} aria-label="Sponsored" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <a key={cur.id} ref={holder} className="px-strip-msg" href={goUrl(cur, tenantId)} target="_blank" rel="noopener noreferrer sponsored" aria-label={`Sponsored: ${cur.title}${cur.advertiser ? `, by ${cur.advertiser}` : ''}`}>
        <span className="px-strip-img" aria-hidden="true">{cur.image ? <img src={cur.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}<em>{String(cur.advertiser || cur.title || 'A').trim().charAt(0).toUpperCase()}</em></span>
        <span className="px-strip-txt">
          <span className="k"><span className="px-strip-tag">{label}</span>{cur.advertiser ? <b>{cur.advertiser}</b> : <b>Sponsored</b>}</span>
          <span className="t">{cur.title}{cur.text ? <i> · {cur.text}</i> : null}</span>
        </span>
        <u>{cur.cta || 'Open'} <span aria-hidden="true">›</span></u>
      </a>
      {n > 1 && <span className="px-strip-dots">{ads.map((a, k) => <button key={a.id} type="button" className={k === idx ? 'on' : ''} aria-label={`Show sponsored message ${k + 1} of ${n}`} onClick={() => setI(k)} />)}</span>}
      {sticky && <button type="button" className="px-strip-x" onClick={close} aria-label="Hide sponsored line for now" title="Hide for 4 hours">×</button>}
    </section>
  );
  return sticky && typeof document !== 'undefined' ? createPortal(bar, document.body) : bar;
}
