/**
 * Sponsored slots. Used ONLY by CustomerHome, the Owner app and the Operator portal (never the menu app, kitchen display, login, cart or payment).
 * The server decides what to show (Master Admin → Finance → Ads). Nothing renders when there is no ad or the request fails,
 * so a slot never leaves an empty box. Every ad is labelled "Sponsored".
 *   <AdSlot slot="home_top" tenantId={id} />
 */
import React, { useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../lib/apiBase.js';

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

/** Preview and live rendering share this. `ad` = { id, title, text, cta, label, color, image, advertiser } */
export function AdCard({ ad, format, tone = 'light', tenantId = '', preview = false, innerRef }) {
  const t = tones[tone] || tones.light; const accent = ad.color || '#8a6a3b';
  const Wrap = preview ? 'div' : 'a';
  const props = preview ? {} : { href: goUrl(ad, tenantId), target: '_blank', rel: 'noopener noreferrer sponsored', 'aria-label': `Sponsored: ${ad.title}${ad.advertiser ? `, by ${ad.advertiser}` : ''}. Opens in a new tab.` };
  const tag = <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase', padding: '2px 7px', borderRadius: 99, background: t.chip, color: t.sub }}>Sponsored</span>;
  const base = { display: 'flex', textDecoration: 'none', color: t.fg, border: `1px solid ${t.line}`, borderRadius: 16, overflow: 'hidden', background: t.bg, textAlign: 'left', fontFamily: 'inherit', minHeight: 44, boxSizing: 'border-box', width: '100%' };
  const cta = ad.cta ? <span style={{ alignSelf: 'flex-start', marginTop: 8, padding: '7px 14px', borderRadius: 99, background: accent, color: '#fff', fontSize: 12, fontWeight: 700 }}>{ad.cta}</span> : null;
  const img = ad.image ? <img src={ad.image} alt="" loading="lazy" style={{ width: format === 'banner' ? 120 : 76, objectFit: 'cover', flex: 'none', alignSelf: 'stretch' }} /> : <div aria-hidden="true" style={{ width: 8, flex: 'none', background: accent }} />;
  if (format === 'category') {
    return (
      <Wrap ref={innerRef} {...props} style={{ ...base, alignItems: 'center', gap: 12, padding: '10px 14px' }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: 0.6 }}>{ad.label || 'Presented by'}</span>
        <span style={{ flex: 1, fontSize: 13.5, fontWeight: 700 }}>{ad.title}{ad.text ? <span style={{ fontWeight: 500, color: t.sub }}> · {ad.text}</span> : null}</span>{tag}
      </Wrap>
    );
  }
  if (format === 'supplier') {
    return (
      <Wrap ref={innerRef} {...props} style={{ ...base, flexDirection: 'column', gap: 6, padding: 14, borderTop: `3px solid ${accent}` }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><span style={{ fontSize: 12, color: t.sub, fontWeight: 600 }}>{ad.advertiser}</span>{tag}</span>
        <span style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.3 }}>{ad.title}</span>
        {ad.text ? <span style={{ fontSize: 12.5, color: t.sub, lineHeight: 1.45 }}>{ad.text}</span> : null}{cta}
      </Wrap>
    );
  }
  const compact = format === 'offer' || format === 'sponsored';
  return (
    <Wrap ref={innerRef} {...props} style={{ ...base, alignItems: 'stretch', minHeight: compact ? 64 : 92 }}>
      {img}
      <span style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: compact ? '10px 14px' : '12px 16px', flex: 1, minWidth: 0 }}>
        <span style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>{tag}{ad.advertiser ? <span style={{ fontSize: 11, color: t.sub, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ad.advertiser}</span> : null}</span>
        <span style={{ fontSize: compact ? 14 : 15.5, fontWeight: 700, lineHeight: 1.25 }}>{ad.title}</span>
        {ad.text ? <span style={{ fontSize: 12.5, color: t.sub, lineHeight: 1.4, marginTop: 2 }}>{ad.text}</span> : null}
        {cta}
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
    <section aria-label={ariaLabel} aria-roledescription={n > 1 ? 'carousel' : undefined} style={{ ...style }}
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
