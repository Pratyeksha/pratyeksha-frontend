import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Navigation, ChevronRight, Tag, Clock } from 'lucide-react';
import './tenantMap.css';

const lat = (t) => Number(t?.address?.lat);
const lng = (t) => Number(t?.address?.lng);
const okXY = (t) => Number.isFinite(lat(t)) && Number.isFinite(lng(t)) && t?.address?.lat !== null && t?.address?.lat !== '' && t?.address?.lng !== null && t?.address?.lng !== '';
const km = (a, b) => {
  const R = 6371; const r = (d) => (d * Math.PI) / 180;
  const x = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
};
const fmt = (d) => (d < 1 ? `${Math.max(50, Math.round(d * 10) * 100)} m` : `${d < 10 ? d.toFixed(1) : Math.round(d)} km`);
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const T = {
  en: { find: 'Find nearest', nearest: 'Nearest', away: 'away', dir: 'Directions', details: 'View details', hint: 'Tap a logo to see how far it is', finding: 'Locating…', you: 'You', none: 'No outlets with a map location yet' },
  mr: { find: 'सर्वात जवळचे शोधा', nearest: 'सर्वात जवळ', away: 'अंतरावर', dir: 'मार्ग', details: 'तपशील पहा', hint: 'अंतर पाहण्यासाठी लोगोवर टॅप करा', finding: 'शोधत आहे…', you: 'तुम्ही', none: 'अजून कोणत्याही आउटलेटचे लोकेशन नाही' },
};

export default function TenantMap({ places, pos, onLocate, locating, onOpen, lang = 'en', directionsUrl }) {
  const t = T[lang] || T.en;
  const box = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const markers = useRef(new Map());
  const route = useRef(null);
  const youRef = useRef(null);
  const [sel, setSel] = useState(null);
  const pts = useMemo(() => places.filter(okXY), [places]);
  const withDist = useMemo(() => pts.map((p) => ({ p, d: pos ? km(pos, { lat: lat(p), lng: lng(p) }) : null })), [pts, pos]);
  const nearest = useMemo(() => (pos && withDist.length ? withDist.reduce((a, b) => (b.d < a.d ? b : a)).p.tenantId : null), [withDist, pos]);
  const selRow = withDist.find((r) => r.p.tenantId === sel) || null;

  // create map once
  useEffect(() => {
    if (!box.current || map.current) return undefined;
    const m = L.map(box.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, tap: true }).setView([16.7, 74.24], 12);
    // Free forever: OpenStreetMap standard tiles (no key, no account), toned dark in CSS. Falls back to a second free OSM mirror if blocked.
    const mk = (url, sub) => L.tileLayer(url, { maxZoom: 19, subdomains: sub, className: 'pxk-tiles', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });
    let base = mk('https://tile.openstreetmap.org/{z}/{x}/{y}.png', 'abc').addTo(m);
    let swapped = false;
    base.on('tileerror', () => { if (swapped) return; swapped = true; m.removeLayer(base); base = mk('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', 'abc').addTo(m); });
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    m.on('click', () => setSel(null));
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; markers.current.clear(); };
  }, []);

  // markers
  useEffect(() => {
    const m = map.current; if (!m || !layer.current) return;
    layer.current.clearLayers(); markers.current.clear();
    pts.forEach((p) => {
      const icon = L.divIcon({ className: 'pxk', iconSize: [0, 0], html: `<div class="pxk-in" data-id="${esc(p.tenantId)}"><span class="pxk-pin"><img src="/pratyeksha-mark.png" alt="" width="22" height="25"/></span><b>${esc(p.name)}</b></div>` });
      const mk = L.marker([lat(p), lng(p)], { icon, keyboard: true, title: p.name, riseOnHover: true }).addTo(layer.current);
      mk.on('click', (e) => { L.DomEvent.stopPropagation(e); setSel(p.tenantId); });
      markers.current.set(p.tenantId, mk);
    });
    if (pts.length) {
      const b = L.latLngBounds(pts.map((p) => [lat(p), lng(p)]));
      if (pos) b.extend([pos.lat, pos.lng]);
      m.fitBounds(b, { padding: [60, 60], maxZoom: 15 });
    }
  }, [pts]); // eslint-disable-line react-hooks/exhaustive-deps

  // selection: highlight, fly, draw route line
  useEffect(() => {
    const m = map.current; if (!m) return;
    markers.current.forEach((mk, id) => { const el = mk.getElement()?.querySelector('.pxk-in'); if (el) el.classList.toggle('on', id === sel); });
    if (route.current) { route.current.remove(); route.current = null; }
    const p = pts.find((x) => x.tenantId === sel);
    if (p) {
      if (pos) {
        route.current = L.polyline([[pos.lat, pos.lng], [lat(p), lng(p)]], { color: '#e3d3b6', weight: 2.5, dashArray: '2 8', lineCap: 'round', opacity: .9 }).addTo(m);
        m.flyToBounds(L.latLngBounds([[pos.lat, pos.lng], [lat(p), lng(p)]]), { padding: [70, 70], maxZoom: 16, duration: .7 });
      } else m.flyTo([lat(p), lng(p)], Math.max(m.getZoom(), 15), { duration: .7 });
    }
  }, [sel, pts, pos]);

  // user dot
  useEffect(() => {
    const m = map.current; if (!m) return;
    if (youRef.current) { youRef.current.remove(); youRef.current = null; }
    if (pos) youRef.current = L.marker([pos.lat, pos.lng], { icon: L.divIcon({ className: 'pxk', iconSize: [0, 0], html: `<div class="pxk-you"><i></i><b>${esc(t.you)}</b></div>` }), interactive: false, zIndexOffset: -500 }).addTo(m);
  }, [pos, t.you]);

  const pick = (id) => { setSel(id); };
  const goNearest = () => { if (nearest) pick(nearest); };

  return (
    <div className="pxk-wrap">
      <div ref={box} className="pxk-map" role="application" aria-label="Map of outlets" />
      {pts.length === 0 && <div className="pxk-empty">{t.none}</div>}
      <div className="pxk-top">
        {pos && nearest
          ? <button type="button" className="pxk-chip" onClick={goNearest}><Crosshair size={14} strokeWidth={2} /> {t.nearest}</button>
          : <button type="button" className="pxk-chip" onClick={onLocate} disabled={locating}><Crosshair size={14} strokeWidth={2} /> {locating ? t.finding : t.find}</button>}
      </div>
      <div className={`pxk-card${selRow ? ' show' : ''}`} aria-live="polite">
        {selRow ? (
          <>
            <div className="pxk-row">
              <div className="pxk-info">
                <strong>{selRow.p.name}</strong>
                <small>{[selRow.p.address?.area || selRow.p.address?.city].filter(Boolean).join(' · ')}</small>
              </div>
              {selRow.d != null
                ? <span className="pxk-dist"><b>{fmt(selRow.d)}</b> {t.away}{nearest === selRow.p.tenantId && <em>{t.nearest}</em>}</span>
                : <button type="button" className="pxk-locate" onClick={onLocate}>{locating ? t.finding : t.find}</button>}
            </div>
            <div className="pxk-acts">
              <a className="pxk-btn" href={directionsUrl(selRow.p)} target="_blank" rel="noreferrer"><Navigation size={15} strokeWidth={2} /> {t.dir}</a>
              <button type="button" className="pxk-btn primary" onClick={() => onOpen(selRow.p)}>{t.details} <ChevronRight size={16} /></button>
            </div>
          </>
        ) : pts.length > 0 ? <div className="pxk-hint">{t.hint}</div> : null}
      </div>
    </div>
  );
}
