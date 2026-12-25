import NotifyPrompt from './NotifyPrompt.jsx';
import ProductGuide from '../../shared/guide/ProductGuide.jsx';
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { istHour } from '../../shared/lib/ist.js';
import axios from 'axios';
import {
  Coffee, UtensilsCrossed, Languages, Search,  ChevronRight, MapPin, Wifi, Sparkles, X, Tag,
  Heart, ScanLine, Shuffle, ShoppingBag, CalendarCheck, Clock, LayoutGrid, RotateCcw,
  Navigation, Map as MapIcon, List as ListIcon, Copy, Share2, Crosshair, ExternalLink, Check, ArrowUp, ArrowUpDown, History, Phone, WifiOff, Leaf, Star,
  CalendarClock, Armchair, Mic, Square, TrendingUp, ChevronDown, BookOpenText, Zap, Store, Quote, ListFilter, ChevronLeft, Bike }  from 'lucide-react';
import ActivityHistory, { useActivity } from './ActivityHistory.jsx';
import { motion, AnimatePresence } from 'framer-motion';
const TenantMap = lazy(() => import('./TenantMap.jsx'));
import { useLocation, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import PwaInstallButton from '../../shared/ui/PwaInstallButton.jsx';
import { fx, PrefsMenu, CustomerExtras, TimeGreeting, useBackClose, useTouchTargets } from './customerFx.jsx';
import SpoonForkIcon from '../../shared/ui/SpoonForkIcon.jsx';
import OffersExplorer from './OffersExplorer.jsx';
import { CupArt, PlateArt } from './chat/chatArt.jsx';
import { AnimatedNumber } from '../../shared/ui/motionKit.jsx';
import { SPRING_SNAPPY } from '../../shared/ui/motionTokens.js';
import { DonutRing, RingGauge, ChartLegend, TimelineStrip } from '../../shared/ui/chartKit.jsx';
import '../../shared/ui/premium-polish.css';
import './homeRefresh.css';
import './appleTheme.css';
import './homeStudio.css';
import './refFx.css';
import './homeLuxe.css';
import ChatLauncher from './chat/ChatLauncher.jsx';
import { useStorefronts, usePlatformStats } from './homeData.js';
import { TileExtras, DealsSection, TonightSection, DetailExtras, HighlightFilter, JoinSheet } from './HomeGrowth.jsx';

import API_BASE_URL, { SOCKET_BASE_URL } from '../../shared/lib/apiBase.js';
import { io } from 'socket.io-client';
import { LIVE_SOCKET_OPTS, onWake } from '../../shared/lib/realtime.js';
import { ensureModelViewer } from './modelViewer.js';
import AdSlot from '../../shared/ui/AdSlot.jsx';

const BASE_URL = API_BASE_URL;
/* The Concierge chat (engine + artwork + styles) is its own chunk: only the small launcher button ships with this page. */
const loadChat = () => import('./chat/ChatAssistant.jsx');
const ChatAssistant = lazy(loadChat);
const logo = '/pratyeksha-logo.png';
const GOLD = '#d3bfa2';
const PAGE = 8;
const SORT_KEY = 'px_home_sort';
const SEARCHES_KEY = 'px_home_searches';
/** First word of the guest's remembered name (saved per outlet by the ordering app). Display only; nothing is sent anywhere. */
const readGuestFirstName = () => {
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith('pratyeksha_customer_history_')) continue;
      const v = JSON.parse(localStorage.getItem(k) || 'null');
      const first = String(v?.name || '').trim().split(/\s+/)[0];
      if (first && first.toLowerCase() !== 'guest') return first.charAt(0).toUpperCase() + first.slice(1);
    }
  } catch { /* storage unavailable */ }
  return '';
};
const FAV_KEY = 'px_home_favs';
const LANG_KEY = 'px_home_lang';
const FILTERS_KEY = 'px_home_filters';
const CACHE_KEY = 'px_home_cache';

/* Marathi / English strings for the directory (the guest's choice is remembered). */
const L = {
  en: {
    heroLive: 'places live now', morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', search: 'Search', all: 'All', cafe: 'Café', dine: 'Dine',
    pickup: 'Pickup', delivery: 'Delivery', orderDelivery: 'Order delivery', deliveryOnly: 'Restaurants that deliver', deliveryBrowse: 'Pick by your location', reservation: 'Reserve', waitlist: 'Waitlist', saved: 'Saved', offers: 'Offers', veg: 'Pure veg', nearMe: 'Near me',
    allAreas: 'All areas', place: 'place', places: 'places', nearest: ' · nearest first', list: 'List', map: 'Map', nothing: 'Nothing found', nothingHint: 'Try “chai”, “misal” or a nearby area name.', madeWith: 'Made with {h} for hungry people',
    welcomeBack: 'Welcome back', pickUp: 'Open menu', dismiss: 'Dismiss',
    clear: 'Clear filters', retry: 'Retry', more: 'more', swipeHint: 'Swipe to see more places', prevPage: 'Previous places', nextPage: 'Next places', of: 'of', recent: 'Recent', trending: 'Trending', clearRecent: 'Clear', saveHint: 'Tap the heart on a place to keep it here. Your go-to spots, one tap away.',
    offlineCached: "Couldn't refresh — showing your last saved list", offline: "You're offline", directions: 'Directions', openMenu: 'Open menu', call: 'Call',
    loadFail: 'Unable to load restaurants.', locDenied: 'Allow location access to sort by distance', locTimeout: 'Could not get your location in time — try again',
    locNA: 'Location is not available on this device', locBusy: 'Location unavailable right now', finding: 'Finding you…', inArea: 'in',
    featured: 'Featured', isNew: 'New',
    didYouMean: 'Did you mean', voice: 'Voice search', listening: 'Listening…', servedAt: 'at',
    reserveNow: 'Reserve a table', joinWaitlist: 'Join the waitlist', orderPickup: 'Order pickup', share: 'Share', copy: 'Copy', googleMaps: 'Google Maps',
    reportBtn: 'Report a problem', reportWhy: 'What is wrong?', rWrong: 'Wrong information', rClosed: 'Closed or moved', rOffer: 'Offer is not valid', rBad: 'Inappropriate', rOther: 'Something else', reportNote: 'Add a note (optional)', reportSend: 'Send report', reportThanks: 'Thank you — we will look into it.', reportFail: 'Could not send. Try again.', reportLimit: 'Too many reports. Please try again later.',
    loadingMap: 'Loading map', noLocation: 'Location not added yet', surprise: 'Surprise me', backToTop: 'Back to top', addrCopied: 'Address copied', copyNA: 'Copy not available',
    nearLandmark: 'Near', validTill: 'Valid till', minBill: 'Min bill', useCode: 'Code', straightLine: 'in a straight line', away: 'away', featuredRail: 'Featured places', statOffers: 'live offers', statPickup: 'offer pickup', statReserve: 'take reservations',
    howTitle: 'How it works', how1t: 'Find', how1: 'Browse cafés & restaurants near you', how2t: 'Order', how2: 'Scan the table QR to order or reserve — no app to install',
    how3t: 'Enjoy', how3: 'Track your order and ask for the bill from your phone', hide: 'Hide', shareView: 'Share this list', linkCopied: 'Link copied',
    ownerTitle: 'Own a café or restaurant?', ownerBody: 'Get your own QR menu, table ordering, reservations and live offers — listed here for every guest.', ownerBtn: 'Get listed',
    hoursTitle: 'Opening hours', sortRec: 'Recommended', sortAz: 'A – Z', sortOffers: 'Most offers', sortSaved: 'Saved first', sort: 'Sort',
    updated: 'Updated', justNow: 'just now', minAgo: 'min ago', hrAgo: 'h ago', dayAgo: 'd ago', refresh: 'Refresh', refreshing: 'Refreshing…',
    pullHint: 'Pull to refresh', releaseHint: 'Release to refresh', suggestions: 'Suggestions', sugArea: 'Area', sugPlaces: 'Places', sugDishes: 'Dishes', sugClose: 'Closest matches', hearing: 'Hearing you…', stopListening: 'Stop listening',
    openNow: 'Open now', closesAt: 'closes', closingSoon: 'Closing soon', closedNow: 'Closed', opensAt: 'opens', tomorrow: 'tomorrow', tempClosed: 'Temporarily closed',
    opensSoon: 'Opens in {n} min', statOpen: 'open now', loadingList: 'Finding good food near you…',
    searchPh: 'Search places, areas, dishes…', searchPhShort: 'Search…', browseMenu: 'Browse by menu', serves: 'Serves', menuCategory: 'Category', tryMenu: 'Try a menu category', sugCategory: 'Category', sugDish: 'Dish',
    open24: 'Open 24 hours', monFri: 'Mon–Fri', satSun: 'Sat–Sun', closedOn: 'Closed on', minShort: 'min', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  mr: {
    heroLive: 'ठिकाणे आता सुरू', morning: 'शुभ प्रभात', afternoon: 'शुभ दुपार', evening: 'शुभ संध्याकाळ', search: 'शोधा', all: 'सर्व', cafe: 'कॅफे', dine: 'डाइन',
    pickup: 'पिकअप', delivery: 'डिलिव्हरी', orderDelivery: 'डिलिव्हरी ऑर्डर करा', deliveryOnly: 'डिलिव्हरी देणारी रेस्टॉरंट्स', deliveryBrowse: 'तुमच्या ठिकाणानुसार निवडा', reservation: 'आरक्षण', waitlist: 'प्रतीक्षा', saved: 'आवडते', offers: 'ऑफर्स', veg: 'शुद्ध शाकाहारी', nearMe: 'जवळ',
    allAreas: 'सर्व भाग', place: 'ठिकाण', places: 'ठिकाणे', nearest: ' · सर्वात जवळचे आधी', list: 'यादी', map: 'नकाशा', nothing: 'काहीही सापडले नाही', nothingHint: '“चहा”, “मिसळ” किंवा जवळचा भाग शोधून पहा.', madeWith: 'भुकेल्या जिवांसाठी {h} ने बनवले',
    welcomeBack: 'पुन्हा स्वागत', pickUp: 'मेनू उघडा', dismiss: 'बंद करा',
    clear: 'फिल्टर काढा', retry: 'पुन्हा प्रयत्न', more: 'आणखी', swipeHint: 'आणखी ठिकाणांसाठी स्वाइप करा', prevPage: 'मागील ठिकाणे', nextPage: 'पुढील ठिकाणे', of: '/', recent: 'अलीकडील', trending: 'ट्रेंडिंग', clearRecent: 'पुसा', saveHint: 'आवडते ठिकाण इथे ठेवण्यासाठी हृदयावर टॅप करा. तुमची नेहमीची ठिकाणे, एका टॅपवर.',
    offlineCached: 'रिफ्रेश झाले नाही — शेवटची जतन केलेली यादी दाखवत आहे', offline: 'तुम्ही ऑफलाइन आहात', directions: 'दिशा', openMenu: 'मेनू उघडा', call: 'कॉल',
    loadFail: 'रेस्टॉरंट लोड करता आले नाहीत.', locDenied: 'अंतरानुसार क्रमवारीसाठी लोकेशनची परवानगी द्या', locTimeout: 'लोकेशन वेळेत मिळाले नाही — पुन्हा प्रयत्न करा',
    locNA: 'या डिव्हाइसवर लोकेशन उपलब्ध नाही', locBusy: 'लोकेशन सध्या उपलब्ध नाही', finding: 'तुमचे लोकेशन शोधत आहे…', inArea: 'येथे',
    featured: 'विशेष', isNew: 'नवीन',
    didYouMean: 'तुम्हाला हे म्हणायचे आहे का', voice: 'आवाजाने शोधा', listening: 'ऐकत आहे…', servedAt: 'येथे',
    reserveNow: 'टेबल आरक्षित करा', joinWaitlist: 'प्रतीक्षा यादीत सामील व्हा', orderPickup: 'पिकअप ऑर्डर करा', share: 'शेअर करा', copy: 'कॉपी', googleMaps: 'गुगल मॅप्स',
    reportBtn: 'समस्या कळवा', reportWhy: 'काय चुकीचे आहे?', rWrong: 'चुकीची माहिती', rClosed: 'बंद किंवा स्थलांतरित', rOffer: 'ऑफर वैध नाही', rBad: 'अयोग्य मजकूर', rOther: 'इतर काही', reportNote: 'टीप लिहा (ऐच्छिक)', reportSend: 'तक्रार पाठवा', reportThanks: 'धन्यवाद — आम्ही तपासू.', reportFail: 'पाठवता आले नाही. पुन्हा प्रयत्न करा.', reportLimit: 'खूप तक्रारी. नंतर प्रयत्न करा.',
    loadingMap: 'नकाशा लोड होत आहे', noLocation: 'स्थान अजून जोडलेले नाही', surprise: 'काहीतरी नवीन सुचवा', backToTop: 'वर जा', addrCopied: 'पत्ता कॉपी केला', copyNA: 'कॉपी उपलब्ध नाही',
    nearLandmark: 'जवळ', validTill: 'वैध', minBill: 'किमान बिल', useCode: 'कोड', straightLine: 'सरळ रेषेत', away: 'दूर', featuredRail: 'विशेष ठिकाणे', statOffers: 'चालू ऑफर्स', statPickup: 'पिकअप देतात', statReserve: 'आरक्षण घेतात',
    howTitle: 'हे कसे चालते', how1t: 'शोधा', how1: 'तुमच्या जवळची कॅफे आणि रेस्टॉरंट्स पाहा', how2t: 'ऑर्डर करा', how2: 'टेबलचा QR स्कॅन करून ऑर्डर किंवा आरक्षण करा — अ‍ॅप नको',
    how3t: 'आनंद घ्या', how3: 'ऑर्डर ट्रॅक करा आणि फोनवरूनच बिल मागवा', hide: 'लपवा', shareView: 'ही यादी शेअर करा', linkCopied: 'लिंक कॉपी झाली',
    ownerTitle: 'तुमचे कॅफे किंवा रेस्टॉरंट आहे का?', ownerBody: 'स्वतःचा QR मेनू, टेबल ऑर्डरिंग, आरक्षण आणि लाइव्ह ऑफर्स मिळवा — प्रत्येक पाहुण्यासाठी येथे सूचीबद्ध.', ownerBtn: 'सूचीत या',
    hoursTitle: 'वेळ', sortRec: 'शिफारस केलेले', sortAz: 'अ – ज्ञ', sortOffers: 'सर्वाधिक ऑफर्स', sortSaved: 'आवडते आधी', sort: 'क्रमवारी',
    updated: 'अपडेट', justNow: 'आत्ताच', minAgo: 'मि. पूर्वी', hrAgo: 'तासांपूर्वी', dayAgo: 'दिवसांपूर्वी', refresh: 'रिफ्रेश', refreshing: 'रिफ्रेश होत आहे…',
    pullHint: 'रिफ्रेश करण्यासाठी खाली ओढा', releaseHint: 'रिफ्रेश करण्यासाठी सोडा', sugPlaces: 'ठिकाणे', sugDishes: 'पदार्थ', sugClose: 'जवळचे जुळणारे', hearing: 'ऐकतोय…', stopListening: 'ऐकणे थांबवा', suggestions: 'सूचना', sugArea: 'भाग',
    openNow: 'आता उघडे', closesAt: 'बंद होईल', closingSoon: 'लवकरच बंद', closedNow: 'बंद', opensAt: 'उघडेल', tomorrow: 'उद्या', tempClosed: 'तात्पुरते बंद',
    opensSoon: '{n} मि. मध्ये उघडेल', statOpen: 'आता उघडे', loadingList: 'जवळचे चविष्ट ठिकाण शोधत आहे…',
    searchPh: 'ठिकाण, भाग, पदार्थ शोधा…', searchPhShort: 'शोधा…', browseMenu: 'मेनूनुसार शोधा', serves: 'उपलब्ध', menuCategory: 'श्रेणी', tryMenu: 'मेनू श्रेणी वापरून पहा', sugCategory: 'श्रेणी', sugDish: 'पदार्थ',
    open24: '२४ तास उघडे', monFri: 'सोम–शुक्र', satSun: 'शनि–रवि', closedOn: 'बंद', minShort: 'मि.', days: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  },
};
const readJson = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v ?? fallback; } catch { return fallback; } };
const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ } };
/* Server data is untrusted shape-wise: keep only outlets with an id, drop duplicates, make activeOffers always an array. */
const normalizeTenants = (raw) => {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const t of raw) {
    if (!t || typeof t !== 'object' || !t.tenantId || seen.has(t.tenantId)) continue;
    seen.add(t.tenantId);
    out.push({ ...t, activeOffers: Array.isArray(t.activeOffers) ? t.activeOffers.filter((o) => o && typeof o === 'object') : [] });
  }
  return out;
};
const RECENT_KEY = 'px_home_recent';
const AREA_KEY = 'px_home_area';

/* localStorage can throw (private mode / blocked) — the page must work without it. */
const readList = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
};
const writeList = (key, list) => { try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* ignore */ } };

const typeOf = (t) => String(t?.businessType || 'Restaurant').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const isCafe = (t) => typeOf(t) === 'cafe' || /\bcaf[eé]s?\b|\bcoffee\b/i.test(String(t?.name || '')); // word match: "Cafeteria Grill" is not a café
const offerValue = (o) => {
  const v = Number(o?.value);
  if (o?.type === 'percent_off') return Number.isFinite(v) ? `${v}% OFF` : 'OFFER';
  if (o?.type === 'fixed_off') return Number.isFinite(v) ? `₹${v} OFF` : 'OFFER';
  if (o?.type === 'free_item') return `FREE ${o.freeItem || 'ITEM'}`;
  return 'HAPPY HOUR';
};
/* "Valid till 30 Oct - Min bill 500 - Code SAVE10": what a diner needs to know before walking in. */
const offerTerms = (o, tr) => {
  const bits = [];
  const d = o?.expiresAt ? new Date(o.expiresAt) : null;
  if (d && !Number.isNaN(d.getTime())) bits.push(`${tr.validTill} ${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}`);
  const mb = Number(o?.minOrder);
  if (Number.isFinite(mb) && mb > 0) bits.push(`${tr.minBill} ${mb}`);
  if (o?.code) bits.push(`${tr.useCode} ${String(o.code).toUpperCase()}`);
  return bits.join(' \u00b7 ');
};
/* The most attractive live offer of an outlet (largest % off first) - shown as the card headline. */
const offerRank = (o) => (o?.type === 'percent_off' ? Number(o.value) || 0 : o?.type === 'fixed_off' ? 1 : 0.5);
const bestOffer = (t) => {
  const list = Array.isArray(t?.activeOffers) ? t.activeOffers : [];
  return list.length ? list.reduce((m, o) => (offerRank(o) > offerRank(m) ? o : m), list[0]) : null;
};
/* Owner-controlled placement: set `featured: true` on a tenant (or config.featured) to pin it first and show it in the Featured row. */
const isFeatured = (t) => t?.featured === true || t?.config?.featured === true;
const isNew = (t) => {
  const d = new Date(t?.createdAt).getTime();
  return Number.isFinite(d) && d <= Date.now() + 864e5 && Date.now() - d < 30 * 864e5;
};
/* Optional "Own a café or restaurant?" card for owners - set to a WhatsApp / contact link (https:, mailto: or tel:). Empty = hidden. */
const OWNER_CTA_URL = '';
const HOW_KEY = 'px_home_how';
const MENU_CACHE_KEY = 'px_home_menu_v1';

/* ── Menu search: the server publishes each outlet's categories and top dishes (GET /tenants/menu-index) so the search bar can answer
   "biryani", "cold coffee" or a Marathi dish name with the outlets that serve it. ── */
const levDist = (a, b) => {
  if (Math.abs(a.length - b.length) > 3) return 9;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[b.length];
};
// Bold the part of a suggestion that the guest typed.
function Hl({ text, q }) {
  const t = String(text || '');
  const k = q ? t.toLowerCase().indexOf(q) : -1;
  if (k < 0) return t;
  return <>{t.slice(0, k)}<mark className="pxs-mk">{t.slice(k, k + q.length)}</mark>{t.slice(k + q.length)}</>;
}
const normQ = (v) => String(v || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
function buildMenuLookup(raw) {
  const map = new Map();
  const cats = new Map();
  for (const [id, e] of Object.entries(raw?.tenants || {})) {
    if (!e || typeof e !== 'object') continue;
    const c = [...(Array.isArray(e.c) ? e.c : []), ...(Array.isArray(e.cm) ? e.cm : [])].filter(Boolean);
    const d = [...(Array.isArray(e.d) ? e.d : []), ...(Array.isArray(e.dm) ? e.dm : [])].filter(Boolean);
    map.set(id, { cats: c.map((x) => ({ raw: x, lc: normQ(x) })), dishes: d.map((x) => ({ raw: x, lc: normQ(x) })) });
    const seen = new Set();
    for (const x of Array.isArray(e.c) ? e.c : []) {
      const k = normQ(x);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      const cur = cats.get(k) || { label: x, n: 0 };
      cur.n += 1;
      cats.set(k, cur);
    }
  }
  const top = [...cats.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label)).slice(0, 10);
  return { map, top };
}
const uniqList = (arr) => [...new Set(arr)];
/* Why does this outlet match the typed text? Priority: name > menu category > dish > area. A multi-word search
   ("veg biryani rajarampuri") matches when every word hits something; the whole phrase is tried first ("cold coffee"). */
function matchWhy(t, q, menu) {
  if (!q) return null;
  const name = normQ(t.name);
  const addr = normQ(`${t.address?.area || ''} ${t.address?.city || ''} ${t.address?.landmark || ''} ${t.address?.street || ''}`);
  const m = menu?.map.get(t.tenantId);
  const hitsFor = (needle) => ({
    name: name.includes(needle),
    area: addr.includes(needle),
    category: m ? m.cats.filter((c) => c.lc.includes(needle)).map((c) => c.raw) : [],
    dish: m ? m.dishes.filter((d) => d.lc.includes(needle)).map((d) => d.raw) : [],
  });
  const any = (h) => h.name || h.area || h.category.length > 0 || h.dish.length > 0;
  let h = hitsFor(q);
  if (!any(h)) {
    const words = q.split(' ').filter(Boolean);
    if (words.length < 2) return null;
    const parts = words.map(hitsFor);
    if (!parts.every(any)) return null;
    h = { name: parts.some((p) => p.name), area: parts.some((p) => p.area), category: uniqList(parts.flatMap((p) => p.category)), dish: uniqList(parts.flatMap((p) => p.dish)) };
  }
  const w = h.name ? 'name' : h.category.length ? 'category' : h.dish.length ? 'dish' : 'area';
  return { w, name: h.name, area: h.area, category: uniqList(h.category).slice(0, 2), dish: uniqList(h.dish).slice(0, 3) };
}

/* ── Loading skeleton: the same geometry as the real list (stats line, count row, 2-up card grid) so nothing jumps when data lands ── */
const SR_ONLY = { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 };
const Sk = ({ w, h, r = 8, d = 0, style }) => <span className="pxh-sk" style={{ display: 'block', width: w, height: h, borderRadius: r, '--d': `${d}s`, ...style }} />;
function SkeletonCard({ i }) {
  const d = (i % 6) * 0.12;
  return (
    <div className="pxh-card pxh-sk-card pxh-sk-in" style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }} aria-hidden="true">
      <div style={{ padding: '14px 14px 13px' }}>
        <Sk w={52} h={52} r={16} d={d} />
        <Sk w={`${58 + ((i * 13) % 26)}%`} h={14} r={7} d={d} style={{ marginTop: 12, marginBottom: 3 }} />
        <div style={{ marginTop: 4, height: 14, display: 'flex', alignItems: 'center' }}><Sk w={`${34 + ((i * 11) % 22)}%`} h={10} r={5} d={d} /></div>
        <Sk w={78} h={19} r={10} d={d} style={{ marginTop: 8 }} />
        <div style={{ marginTop: 11, minHeight: 24, display: 'flex', alignItems: 'center', gap: 9 }}>
          <Sk w={13} h={13} r={7} d={d} /><Sk w={13} h={13} r={7} d={d} /><Sk w={13} h={13} r={7} d={d} />
        </div>
      </div>
      <span className="pxh-sk" style={{ position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: '50%', '--d': `${d}s` }} />
    </div>
  );
}
function ListSkeleton({ label }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span style={SR_ONLY}>{label}</span>
      <div aria-hidden="true">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, margin: '0 0 12px', minHeight: 40 }}>
          <Sk w={112} h={12} r={6} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sk w={104} h={34} r={13} d={0.1} />
            <Sk w={122} h={40} r={13} d={0.2} />
          </div>
        </div>
        <div className="pxh-grid">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} i={i} />)}</div>
      </div>
    </div>
  );
}

/* Dialog accessibility: move focus into the dialog, keep Tab inside it, and give focus back to the opener on close. */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function useFocusTrap(active, ref) {
  useEffect(() => {
    if (!active) return undefined;
    const opener = document.activeElement;
    const node = ref.current;
    const items = () => (node ? [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0) : []);
    const first = items()[0] || node;
    if (first && typeof first.focus === 'function') first.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key !== 'Tab' || !node) return;
      const list = items();
      if (!list.length) { e.preventDefault(); node.focus(); return; }
      const a = list[0];
      const z = list[list.length - 1];
      const cur = document.activeElement;
      if (!node.contains(cur)) { e.preventDefault(); a.focus(); }
      else if (e.shiftKey && cur === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && cur === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus({ preventScroll: true });
    };
  }, [active, ref]);
}

/* "Updated 3 min ago" */
const fmtAgo = (ts, tr) => {
  const sec = Math.max(0, (Date.now() - ts) / 1000);
  if (sec < 45) return tr.justNow;
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} ${tr.minAgo}`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${tr.hrAgo}`;
  return `${Math.round(h / 24)} ${tr.dayAgo}`;
};

/* The audit tool is internal: it only works in dev builds or when the site is built with VITE_ENABLE_LISTING_AUDIT=true. */
const AUDIT_ENABLED = import.meta.env.DEV || import.meta.env.VITE_ENABLE_LISTING_AUDIT === 'true';
/* Listing audit (open the page with ?audit=1): what is still missing on an outlet's public listing. Internal tool, English only. */
const listingGaps = (t) => {
  const g = [];
  if (!isCafe(t) && !t?.branding?.logoUrl) g.push('No logo');
  if (!areaOf(t)) g.push('No area');
  if (!String(t?.address?.street || '').trim()) g.push('No street');
  if (!hasCoords(t)) g.push('No map pin');
  if (String(t?.contact || t?.phone || '').replace(/\D/g, '').length < 7) g.push('No phone');
  if (!t?.hours) g.push('Hours hidden');
  return g;
};

/* ── Opening hours. The server sends `hours` only for outlets whose owner turned on "Show on guest directory"; everything is IST. ── */
const toMin = (str) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  return h < 24 && mi < 60 ? h * 60 + mi : null;
};
const hoursWindow = (hours, day) => {
  if (Array.isArray(hours?.closedDays) && hours.closedDays.includes(day)) return null;
  const blk = day >= 1 && day <= 5 ? hours?.weekday : hours?.weekend;
  const o = toMin(blk?.open);
  const c = toMin(blk?.close);
  return o == null || c == null ? null : { o, c };
};
/* Returns null when we can't say (no / unreadable hours) - the page never claims "Closed" without data. */
const openStatus = (hours, nowMs = Date.now()) => {
  if (!hours || typeof hours !== 'object') return null;
  if (hours.temporarilyClosed === true) return { state: 'closed', temp: true };
  const ist = new Date(nowMs + 330 * 60000);
  const day = ist.getUTCDay();
  const m = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const week = [0, 1, 2, 3, 4, 5, 6].map((d) => hoursWindow(hours, d));
  if (!week.some(Boolean)) return Array.isArray(hours.closedDays) && hours.closedDays.length >= 7 ? { state: 'closed' } : null;
  const today = week[day];
  const yday = week[(day + 6) % 7];
  if (today) {
    const { o, c } = today;
    if (o === c) return { state: 'open', allDay: true };
    if (o < c && m >= o && m < c) return { state: 'open', closesAt: c, minsLeft: c - m };
    if (o > c && m >= o) return { state: 'open', closesAt: c, minsLeft: 1440 - m + c }; // overnight window that started today
  }
  if (yday && yday.o > yday.c && m < yday.c) return { state: 'open', closesAt: yday.c, minsLeft: yday.c - m }; // yesterday's overnight window still running
  if (today && m < today.o) return { state: 'closed', opensAt: today.o, dayOffset: 0, opensDay: day, minsToOpen: today.o - m };
  for (let d = 1; d <= 7; d++) {
    const w = week[(day + d) % 7];
    if (w) return { state: 'closed', opensAt: w.o, dayOffset: d, opensDay: (day + d) % 7 };
  }
  return { state: 'closed' };
};
const fmtClock = (mins) => {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};
const statusLabel = (st, tr) => {
  if (!st) return null;
  if (st.state === 'open') {
    if (st.allDay) return { tone: 'open', text: tr.open24 };
    if (st.minsLeft <= 60) return { tone: 'soon', text: `${tr.closingSoon} · ${st.minsLeft} ${tr.minShort}` };
    return { tone: 'open', text: `${tr.openNow} · ${tr.closesAt} ${fmtClock(st.closesAt)}` };
  }
  if (st.temp) return { tone: 'closed', text: tr.tempClosed };
  if (st.opensAt == null) return { tone: 'closed', text: tr.closedNow };
  if (st.dayOffset === 0 && st.minsToOpen > 0 && st.minsToOpen <= 60) return { tone: 'soon', text: tr.opensSoon.replace('{n}', st.minsToOpen) };
  const when = st.dayOffset === 0 ? '' : st.dayOffset === 1 ? `${tr.tomorrow} ` : `${tr.days[st.opensDay]} `;
  return { tone: 'closed', text: `${tr.closedNow} · ${tr.opensAt} ${when}${fmtClock(st.opensAt)}` };
};
/* Today's open windows in IST minutes (overnight windows split across midnight) - feeds the 24h hours strip. */
const todaySegments = (hours, nowMs = Date.now()) => {
  const segs = [];
  if (!hours || typeof hours !== 'object' || hours.temporarilyClosed === true) return { segs, now: null };
  const ist = new Date(nowMs + 330 * 60000);
  const day = ist.getUTCDay();
  const add = (from, to) => { if (to > from) segs.push({ from, to }); };
  const w = hoursWindow(hours, day);
  const y = hoursWindow(hours, (day + 6) % 7);
  if (w) { if (w.o === w.c) add(0, 1440); else if (w.o < w.c) add(w.o, w.c); else add(w.o, 1440); }
  if (y && y.o > y.c) add(0, y.c);
  return { segs, now: ist.getUTCHours() * 60 + ist.getUTCMinutes() };
};
/* Today's hours in plain words for the Concierge: {day, today (day index), range, off (closed weekday names), temp}. Null when there is nothing to say. */
const todayHours = (hours, nowMs = Date.now(), lang = 'en') => {
  if (!hours || typeof hours !== 'object') return null;
  const days = L[lang === 'mr' ? 'mr' : 'en'].days;
  const d = new Date(nowMs + 330 * 60000).getUTCDay();
  const w = hoursWindow(hours, d);
  const off = (Array.isArray(hours.closedDays) ? hours.closedDays : []).filter((x) => x >= 0 && x <= 6).map((x) => days[x]);
  if (hours.temporarilyClosed === true) return { day: days[d], today: d, range: '—', off, temp: true };
  if (!w && !off.length && hoursRange(hours.weekday) === '—' && hoursRange(hours.weekend) === '—') return null;
  return { day: days[d], today: d, range: w ? (w.o === w.c ? '24 h' : `${fmtClock(w.o)} – ${fmtClock(w.c)}`) : (L[lang === 'mr' ? 'mr' : 'en'].closedNow || 'Closed'), off, temp: false };
};
const hoursRange = (blk) => {
  const o = toMin(blk?.open);
  const c = toMin(blk?.close);
  return o == null || c == null ? '—' : o === c ? '24 h' : `${fmtClock(o)} – ${fmtClock(c)}`;
};

/* ── Discovery analytics: anonymous events (card seen / menu opened / shared / called / directions / saved) that the server
   turns into per-outlet daily counters for the owner's "Guest Discovery" page. Nothing identifies the guest. ── */
const TRACK_URL = `${BASE_URL}/analytics/events`;
const trackQueue = [];
const trackLast = new Map();
let trackTimer = null;
let trackListening = false;
let trackingOff = false;
const setTrackingOff = (v) => { trackingOff = !!v; };
function flushTrack() {
  if (trackTimer) { clearTimeout(trackTimer); trackTimer = null; }
  while (trackQueue.length) {
    const events = trackQueue.splice(0, 50);
    try { fetch(TRACK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ events }), keepalive: true }).catch(() => {}); } catch { /* ignore */ }
  }
}
function enqueueTrack(ev, immediate) {
  trackQueue.push(ev);
  if (!trackListening) {
    trackListening = true;
    window.addEventListener('pagehide', flushTrack);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flushTrack(); });
  }
  // an "open" is followed by navigation to the menu, so send it straight away instead of waiting for the timer
  if (immediate || trackQueue.length >= 20) flushTrack();
  else if (!trackTimer) trackTimer = setTimeout(flushTrack, 4000);
}
const trackBlocked = () => trackingOff || typeof window === 'undefined' || typeof fetch === 'undefined' || navigator.webdriver;
function track(tenantId, type, src, extra) {
  if (!tenantId || trackBlocked()) return;
  const key = `${tenantId}|${type}|${extra?.offerId || ''}`;
  const now = Date.now();
  if (type !== 'impression' && now - (trackLast.get(key) || 0) < 1500) return; // double-tap guard
  trackLast.set(key, now);
  enqueueTrack({ tenantId, type, ...(src ? { src } : {}), ...(extra || {}) }, type === 'open');
}
/* A directory search: which outlets the top results showed and why (name / area / category / dish). The server aggregates the phrase per
   outlet per day (no visitor id); phrases that look like phone numbers or e-mail addresses are never sent. */
const searchSent = new Map();
function trackSearch(term, hits, total) {
  if (trackBlocked()) return;
  const q = normQ(term);
  if (q.length < 2 || q.length > 40 || q.includes('@') || /\d{5,}/.test(q.replace(/\s/g, ''))) return;
  const now = Date.now();
  if (now - (searchSent.get(q) || 0) < 20000) return; // same phrase again within 20 s is not a new search
  searchSent.set(q, now);
  enqueueTrack({ type: 'search', q, hits: hits.slice(0, 12), total }, false);
}
/* An outlet counts as "seen" once per browser session, when at least half its card has been on screen. */
const SEEN_KEY = 'px_home_seen';
const seenIds = (() => { let s; try { s = new Set(JSON.parse(sessionStorage.getItem(SEEN_KEY) || '[]')); } catch { s = new Set(); } return s; })();
const markSeen = (id) => {
  if (seenIds.has(id)) return false;
  seenIds.add(id);
  try { sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seenIds].slice(-200))); } catch { /* ignore */ }
  return true;
};
let imprObs = null;
const imprRef = (el) => {
  if (!el || trackingOff || typeof IntersectionObserver === 'undefined') return;
  const id = el.getAttribute('data-tid');
  if (!id || seenIds.has(id)) return;
  if (!imprObs) {
    imprObs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        imprObs.unobserve(e.target);
        const tid = e.target.getAttribute('data-tid');
        if (tid && markSeen(tid)) track(tid, 'impression');
      }
    }, { threshold: 0.5 });
  }
  imprObs.observe(el);
};
const URL_KEYS = ['q', 'type', 'service', 'area', 'offers', 'veg', 'open'];

const SERVICES = [
  { id: 'delivery', label: 'Delivery', icon: Bike },
  { id: 'pickup', label: 'Pickup', icon: ShoppingBag },
  { id: 'reservation', label: 'Reserve', icon: CalendarCheck },
  { id: 'waitlist', label: 'Waitlist', icon: Clock },
];


/* ── Location helpers: area filter, Google Maps embed + directions, distance ── */
const areaOf = (t) => String(t?.address?.area || t?.address?.city || '').trim();
const hasCoords = (t) => Number.isFinite(Number(t?.address?.lat)) && Number.isFinite(Number(t?.address?.lng)) && t?.address?.lat !== null && t?.address?.lng !== null && t?.address?.lat !== '';
const addressLine = (t) => [t?.address?.street, t?.address?.area, t?.address?.city, [t?.address?.state, t?.address?.pincode].filter(Boolean).join(' ')].map((x) => String(x || '').trim()).filter(Boolean).join(', ');
const mapQuery = (t) => (hasCoords(t) ? `${Number(t.address.lat)},${Number(t.address.lng)}` : [t?.name, addressLine(t)].filter(Boolean).join(', '));
const embedUrl = (t) => `https://www.google.com/maps?q=${encodeURIComponent(mapQuery(t))}&z=16&output=embed`;
const directionsUrl = (t) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery(t))}&travelmode=driving`;
const openMapUrl = (t) => (t?.address?.mapsUrl && /^https:\/\//i.test(t.address.mapsUrl) ? t.address.mapsUrl : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(t))}`);
const hasPlace = (t) => hasCoords(t) || !!addressLine(t);
const distanceKm = (pos, t) => {
  if (!pos || !hasCoords(t)) return null;
  const R = 6371; const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(Number(t.address.lat) - pos.lat); const dLng = rad(Number(t.address.lng) - pos.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(pos.lat)) * Math.cos(rad(Number(t.address.lat))) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
};
const fmtKm = (km) => {
  if (km == null || !Number.isFinite(km)) return '';
  const m = Math.max(50, Math.round(km * 10) * 100); // nearest 100 m, never below 50 m
  if (km < 1 && m < 1000) return `${m} m`; // 0.95-0.999 km used to print "1000 m"
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
};

// ── Hero: 15 short, catchy lines that replace the old "Good morning" greeting ──────────────────────────────
// A new line is picked on every visit (never the same one twice in a row) and the line rotates while the guest browses.
const HERO_EN = [
  "Hungry? We've got you.",
  'Good food is one tap away.',
  'Your next favourite bite is here.',
  'Skip the queue. Savour the moment.',
  'Scan. Order. Enjoy.',
  'Cravings, meet your match.',
  "Tonight's mood: delicious.",
  'Find the table. Find the flavour.',
  'Eat well. Wait less.',
  'Where are we eating today?',
  'Fresh picks, fired up for you.',
  'Treat yourself, you deserve it.',
  'One scan away from dinner.',
  'Taste the neighbourhood.',
  'Make today a delicious one.',
];
const HERO_MR = [
  'भूक लागली? आम्ही आहोत ना!',
  'चविष्ट जेवण, फक्त एका टॅपवर.',
  'तुमची पुढची आवडती डिश इथेच.',
  'रांग नको, फक्त चव!',
  'स्कॅन करा. ऑर्डर करा. आनंद घ्या.',
  'खवय्यांसाठी खास मेजवानी.',
  'आजचा मूड: चविष्ट!',
  'टेबल शोधा, चव शोधा.',
  'मनसोक्त खा, कमी थांबा.',
  'आज जेवायला कुठे जायचं?',
  'ताजे पदार्थ, खास तुमच्यासाठी.',
  'स्वतःला द्या एक छान ट्रीट!',
  'जेवण फक्त एका स्कॅनवर.',
  'आपल्या शहराची चव चाखा.',
  'आजचा दिवस करा चविष्ट!',
];
const HERO_LAST_KEY = 'pxh_hero_last';
const HERO_EVERY_MS = 9000;
const nextHeroIndex = (avoid, n) => {
  if (n < 2) return 0;
  let i;
  do { i = Math.floor(Math.random() * n); } while (i === avoid);
  return i;
};
let heroFirst = null; // picked once per page load, so StrictMode's double render can't pick two different lines
const firstHeroIndex = () => {
  if (heroFirst !== null) return heroFirst;
  let last = -1;
  try { const raw = localStorage.getItem(HERO_LAST_KEY); const v = Number(raw); if (raw !== null && Number.isInteger(v)) last = v; } catch { /* storage blocked */ }
  heroFirst = nextHeroIndex(last, HERO_EN.length);
  try { localStorage.setItem(HERO_LAST_KEY, String(heroFirst)); } catch { /* storage blocked */ }
  return heroFirst;
};
function HeroLine({ lang }) {
  const lines = lang === 'mr' ? HERO_MR : HERO_EN;
  const [i, setI] = useState(firstHeroIndex);
  useEffect(() => {
    let reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* old browser */ }
    if (reduce) return undefined;
    const id = setInterval(() => {
      if (document.hidden) return; // don't churn while the tab is in the background
      setI((prev) => { const n = nextHeroIndex(prev, HERO_EN.length); try { localStorage.setItem(HERO_LAST_KEY, String(n)); } catch { /* storage blocked */ } return n; });
    }, HERO_EVERY_MS);
    return () => clearInterval(id);
  }, []);
  const words = (lines[i % lines.length] || '').split(' ');
  return (
    <div>
      <h1 key={`${lang}-${i}`} className="pxh-hl" lang={lang} aria-live="off">
        {words.map((w, k) => (
          <span key={k} className="pxh-w" style={{ animationDelay: `${k * 70}ms` }}>{w}{k < words.length - 1 ? ' ' : ''}</span>
        ))}
      </h1>
      <div className="pxh-bar" aria-hidden="true"><i key={i} /></div>
    </div>
  );
}

const css = `
html,body{scrollbar-width:none;-ms-overflow-style:none}
html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{width:0;height:0;display:none}
.pxh-sort{display:inline-flex;align-items:center;gap:6px;margin-left:auto;margin-right:8px;border:1px solid rgba(211,191,162,.18);border-radius:13px;padding:0 4px 0 10px;background:rgba(255,255,255,.03);color:rgba(211,191,162,.8)}
.pxh-sort select{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:rgba(255,255,255,.7);font-size:11px;font-weight:800;padding:9px 18px 9px 2px;font-family:inherit;cursor:pointer;outline:none}
.pxh-sort select:disabled{opacity:.45;cursor:not-allowed}
.pxh-sort select option{background:#141414;color:#f7f3eb}
.pxh-top{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:44px;height:44px;border-radius:50%;border:1px solid rgba(211,191,162,.35);background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03)),#121212;color:#d3bfa2;display:grid;place-items:center;cursor:pointer;box-shadow:0 14px 34px rgba(0,0,0,.5);z-index:40;backdrop-filter:blur(10px)}
.pxh-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:4px 8px 10px;margin:-4px -8px -6px}
.pxh-chips::-webkit-scrollbar{display:none}
.pxh-chips,.pxh-areas{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent);padding-right:30px}
.pxh-chip{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(211,191,162,.16);background:rgba(255,255,255,.03);color:rgba(255,255,255,.62);border-radius:22px;padding:8px 13px;font-size:11px;font-weight:800;cursor:pointer;transition:all .18s}
.pxh-chip.on{background:linear-gradient(135deg,#d3bfa2,#bda88a);color:#101010;border-color:transparent;box-shadow:0 6px 18px rgba(211,191,162,.18)}
.pxh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media(min-width:720px){.pxh-grid{grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}}
.pxh-card{position:relative;border:1px solid rgba(211,191,162,.13);border-radius:20px;background:linear-gradient(160deg,#171717,#101010);overflow:hidden;transition:transform .2s,border-color .2s,box-shadow .2s}
.pxh-card:hover{transform:translateY(-3px);border-color:rgba(211,191,162,.35);box-shadow:0 14px 34px rgba(0,0,0,.35)}
.pxh-card>button.main{display:block;width:100%;text-align:left;background:none;border:0;color:#fff;cursor:pointer;padding:14px 14px 13px;font-family:inherit}
.pxh-heart{position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:50%;border:1px solid rgba(211,191,162,.16);background:rgba(10,10,10,.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;cursor:pointer;color:rgba(211,191,162,.6);padding:0;transition:all .18s}
.pxh-heart.on{color:#d3bfa2;border-color:rgba(211,191,162,.5);background:rgba(211,191,162,.14)}
.pxh-rail{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;padding:2px 1px 6px;-webkit-overflow-scrolling:touch}
.pxh-rail::-webkit-scrollbar{display:none}
.pxh-bubble{flex:0 0 auto;width:64px;display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;color:rgba(255,255,255,.7);cursor:pointer;font-family:inherit;padding:0}
.pxh-ring{width:58px;height:58px;border-radius:50%;padding:2px;background:conic-gradient(from 210deg,#d3bfa2,#8a704d,#d3bfa2);display:flex}
.pxh-ring>div{flex:1;border-radius:50%;background:#f7f3eb;display:flex;align-items:center;justify-content:center;overflow:hidden;border:2px solid #0e0e0e}
.pxh-areas{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:2px 8px 4px;margin:0 -8px}
.pxh-areas::-webkit-scrollbar{display:none}
.pxh-area{flex:0 0 auto;display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(211,191,162,.14);background:transparent;color:rgba(255,255,255,.6);border-radius:12px;padding:7px 11px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;transition:all .18s}
.pxh-area b{font-size:9.5px;font-weight:900;color:rgba(211,191,162,.7);background:rgba(211,191,162,.1);border-radius:8px;padding:1px 6px}
.pxh-area.on{border-color:rgba(211,191,162,.55);background:rgba(211,191,162,.12);color:#f7f3eb}
.pxh-seg{display:inline-flex;border:1px solid rgba(211,191,162,.18);border-radius:13px;padding:3px;background:rgba(255,255,255,.03)}
.pxh-seg button{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:rgba(255,255,255,.55);font-size:11px;font-weight:800;padding:7px 12px;border-radius:10px;cursor:pointer;font-family:inherit}
.pxh-seg button.on{background:linear-gradient(135deg,#d3bfa2,#bda88a);color:#101010}
.pxh-sticky{position:sticky;top:0;z-index:60;margin:calc(-14px - env(safe-area-inset-top,0px)) -16px 0;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;background:rgba(14,14,14,.82);-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);transition:border-color .25s,box-shadow .25s;border-bottom:1px solid transparent}
.pxh-sticky.stuck{border-bottom-color:rgba(211,191,162,.16);box-shadow:0 10px 24px rgba(0,0,0,.35)}
.pxh-nav{position:absolute;right:10px;bottom:10px;width:32px;height:32px;border-radius:11px;border:1px solid rgba(211,191,162,.25);background:rgba(211,191,162,.1);color:#d3bfa2;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:all .18s}
.pxh-nav:hover{background:rgba(211,191,162,.2)}
.pxh-mapwrap{display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:860px){.pxh-mapwrap{grid-template-columns:minmax(280px,.8fr) 1.4fr;align-items:start}.pxh-mapwrap .pxh-maplist{max-height:560px;overflow-y:auto}.pxh-mapwrap .pxh-detail{position:sticky;top:14px}}
.pxh-place{display:flex;align-items:center;gap:11px;width:100%;text-align:left;border:1px solid rgba(211,191,162,.12);background:linear-gradient(160deg,#171717,#101010);color:#fff;border-radius:16px;padding:11px 12px;cursor:pointer;font-family:inherit;transition:all .18s}
.pxh-place.on{border-color:rgba(211,191,162,.55);background:linear-gradient(160deg,rgba(211,191,162,.14),#121212)}
.pxh-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border-radius:13px;padding:11px 15px;font-size:12px;font-weight:900;cursor:pointer;font-family:inherit;border:1px solid rgba(211,191,162,.26);background:rgba(211,191,162,.07);color:#d3bfa2;text-decoration:none;transition:all .18s}
.pxh-btn.pri{background:linear-gradient(135deg,#e2d3ba,#d3bfa2 55%,#bda88a);color:#101010;border-color:transparent;box-shadow:0 8px 20px -8px rgba(211,191,162,.55)}
.pxh-ribbon{position:absolute;top:0;left:0;z-index:2;pointer-events:none;display:inline-flex;align-items:center;gap:4px;padding:4px 11px 4px 9px;border-radius:0 0 12px 0;font-size:9px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase}
.pxh-ribbon.feat{background:linear-gradient(135deg,#e2d3ba,#bda88a);color:#101010}
.pxh-ribbon.new{background:rgba(247,243,235,.08);color:#f7f3eb;border:1px solid rgba(247,243,235,.26);border-left:0;border-top:0}
.pxh-card.featured{border-color:rgba(211,191,162,.42);box-shadow:0 10px 30px -14px rgba(211,191,162,.35)}
.pxh-offerpill{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:10px;background:rgba(211,191,162,.12);border:1px solid rgba(211,191,162,.22);color:#d3bfa2;font-size:9.5px;font-weight:900;max-width:100%;overflow:hidden;white-space:nowrap}
.pxh-sec{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:900;letter-spacing:1.6px;text-transform:uppercase;color:rgba(211,191,162,.75);margin:0 0 8px}
.pxh-feat{flex:0 0 auto;width:min(262px,76vw);display:block;text-align:left;border:1px solid rgba(211,191,162,.38);border-radius:20px;background:linear-gradient(150deg,rgba(211,191,162,.18),#121212 64%);color:#fff;padding:14px;cursor:pointer;font-family:inherit;transition:transform .2s,border-color .2s}
.pxh-feat:hover{transform:translateY(-2px);border-color:rgba(211,191,162,.6)}
.pxh-stats{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px;font-size:11px;color:rgba(255,255,255,.5)}
.pxh-stats b{color:#d3bfa2;font-weight:900}
.pxh-how{border:1px solid rgba(211,191,162,.14);border-radius:20px;padding:14px;background:rgba(255,255,255,.025)}
.pxh-how-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.pxh-how-step{display:flex;flex-direction:column;gap:6px;font-size:10.5px;line-height:1.45;color:rgba(255,255,255,.55)}
.pxh-how-step i{width:30px;height:30px;border-radius:10px;background:rgba(211,191,162,.12);border:1px solid rgba(211,191,162,.22);display:flex;align-items:center;justify-content:center}
.pxh-how-step b{font-size:12px;color:#f7f3eb}
.pxh-share{display:inline-flex;align-items:center;justify-content:center;margin-left:8px;width:24px;height:24px;border-radius:8px;border:1px solid rgba(211,191,162,.18);background:transparent;color:#d3bfa2;cursor:pointer;vertical-align:middle;padding:0}
.pxh-owner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;border:1px solid rgba(211,191,162,.3);border-radius:22px;padding:18px;background:linear-gradient(135deg,rgba(211,191,162,.15),#121212 72%)}
.pxh-status{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:10px;font-weight:800;overflow:hidden;white-space:nowrap}
.pxh-status i{width:6px;height:6px;border-radius:50%;flex:0 0 auto;background:currentColor}
.pxh-status span{overflow:hidden;text-overflow:ellipsis}
.pxh-status i{box-sizing:border-box}
.pxh-status.open{color:#ece0c8}.pxh-status.soon{color:#d3bfa2}.pxh-status.closed{color:rgba(247,243,235,.46)}
.pxh-status.soon i{box-shadow:0 0 0 3px rgba(211,191,162,.24)}.pxh-status.closed i{background:transparent;border:1.5px solid currentColor}
.pxh-why{display:flex;align-items:center;gap:5px;margin-top:6px;font-size:10px;color:rgba(247,243,235,.62);overflow:hidden;white-space:nowrap}
.pxh-why span{overflow:hidden;text-overflow:ellipsis}.pxh-why svg{flex:0 0 auto;color:#d3bfa2}
@keyframes pxhSpin{to{transform:rotate(360deg)}}
.pxh-spin{animation:pxhSpin .9s linear infinite}
.pxh-refresh{display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;color:rgba(255,255,255,.45);font-size:11px;font-family:inherit;cursor:pointer;padding:0}
.pxh-refresh:hover:not(:disabled){color:#d3bfa2}
@keyframes pxhShimmer{0%{background-position:-300px 0}100%{background-position:300px 0}}
.pxh-sk{position:relative;overflow:hidden;background:rgba(255,255,255,.05);flex:0 0 auto}
.pxh-sk::after{content:'';position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(100deg,transparent 0%,rgba(211,191,162,.13) 50%,transparent 100%);animation:pxhSweep 1.6s cubic-bezier(.4,0,.2,1) infinite;animation-delay:var(--d,0s)}
@keyframes pxhSweep{to{transform:translateX(100%)}}
.pxh-card.pxh-sk-card,.pxh-card.pxh-sk-card:hover{transform:none;box-shadow:none;border-color:rgba(211,191,162,.13);pointer-events:none}
.pxh-sk-in{animation:pxhSkIn .35s ease both}
.pxh-welcome{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:11px 10px 11px 12px;border-radius:18px;background:linear-gradient(135deg,rgba(211,191,162,.15),rgba(255,255,255,.03));border:1px solid rgba(211,191,162,.3);animation:pxhWord .5s cubic-bezier(.2,.8,.3,1) both}
.pxh-welcome-ico{flex:0 0 auto;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:#14110c;background:linear-gradient(135deg,#e6d6b8,#b99f78)}
.pxh-welcome-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pxh-welcome-txt small{font-size:9px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(211,191,162,.75)}
.pxh-welcome-txt b{font-size:14px;font-weight:700;color:#f7f3eb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pxh-welcome .pxh-btn{flex:0 0 auto;padding:9px 12px}
.pxh-welcome-x{flex:0 0 auto;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:0;cursor:pointer;color:rgba(247,243,235,.5);background:rgba(255,255,255,.05)}
@keyframes pxhSkIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.pxh-hero{position:relative;padding:22px 0 14px}
.pxh-hero>*:not(.pxh-orb){position:relative;z-index:1}
.pxh-orb{position:absolute;border-radius:50%;filter:blur(46px);pointer-events:none;z-index:0;opacity:.55;animation:pxhFloat 9s ease-in-out infinite}
.pxh-orb.a{width:190px;height:190px;left:-60px;top:-34px;background:rgba(211,191,162,.22)}
.pxh-orb.b{width:150px;height:150px;right:0;top:46px;background:rgba(138,112,77,.3);animation-delay:-4.5s}
@keyframes pxhFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(14px,-12px)}}
.pxh-eyebrow{display:flex;align-items:center;gap:8px;min-height:22px;font-size:11px;font-weight:800;color:rgba(211,191,162,.9)}
.pxh-eyebrow.en{letter-spacing:.14em;text-transform:uppercase}
.pxh-live{width:7px;height:7px;border-radius:50%;background:#d3bfa2;flex:0 0 auto;animation:pxhLive 1.8s ease-out infinite}
@keyframes pxhLive{0%{box-shadow:0 0 0 0 rgba(211,191,162,.55)}70%,100%{box-shadow:0 0 0 7px rgba(211,191,162,0)}}
.pxh-hl{margin:10px 0 0;min-height:2.3em;color:#f7f3eb;text-align:left;font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-weight:500;font-size:clamp(28px,7.4vw,44px);line-height:1.14;letter-spacing:-.01em;max-width:18em}
.pxh-hl:lang(mr){letter-spacing:0;line-height:1.3}
.pxh-w{display:inline-block;animation:pxhWord .55s cubic-bezier(.2,.8,.3,1) both}
@keyframes pxhWord{from{opacity:0;transform:translateY(14px);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
.pxh-bar{width:64px;height:3px;border-radius:3px;margin-top:12px;background:rgba(211,191,162,.18);overflow:hidden}
.pxh-bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#d3bfa2,#f1e3c6);transform-origin:left;animation:pxhBar 4.6s linear forwards}
@keyframes pxhBar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.pxh-grid>.pxh-card{animation:pxhCardIn .5s cubic-bezier(.2,.8,.3,1) both}
.pxh-grid>.pxh-card:nth-child(2){animation-delay:.05s}.pxh-grid>.pxh-card:nth-child(3){animation-delay:.1s}.pxh-grid>.pxh-card:nth-child(4){animation-delay:.15s}
.pxh-grid>.pxh-card:nth-child(5){animation-delay:.2s}.pxh-grid>.pxh-card:nth-child(n+6){animation-delay:.25s}
@keyframes pxhCardIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
/* ── Redesign: phone layout is one roomy row per place (avatar left, details right), compact header, full-width featured card ── */
.pxh-sticky img{max-width:112px}
.pxh-feat:only-child{width:100%}
@media(max-width:719px){
.pxh-grid{grid-template-columns:1fr;gap:10px}
.pxh-card>button.main{display:grid;grid-template-columns:56px minmax(0,1fr);column-gap:14px;align-items:start;padding:14px 48px 14px 14px}
.pxh-card>button.main>:first-child{grid-row:1/span 8}
.pxh-card>button.main>:not(:first-child){grid-column:2;min-width:0}
.pxh-card>button.main>:nth-child(2){margin-top:2px!important}
.pxh-card>button.main>div:last-of-type{padding-right:40px}
}
.pxh-card:active{transform:scale(.985)}
@media(max-width:719px){.pxh-card>button.main[style*="padding-top"]{padding-top:40px!important}}
.pxh-pulse{display:flex;align-items:center;gap:16px;margin-top:14px;padding:13px 15px;border:1px solid rgba(211,191,162,.14);border-radius:20px;background:linear-gradient(150deg,rgba(211,191,162,.08),rgba(255,255,255,.02) 60%)}
.pxh-pulse-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.pxh-pulse-t small{font-size:9px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(211,191,162,.75)}
.pxh-pulse-t b{font-size:13px;font-weight:700;color:#f7f3eb;line-height:1.3}
.pxh-pulse-t span{font-size:10.5px;color:rgba(255,255,255,.5)}
.pxh-pulse .pxc-ring-c b{font-size:15px;font-weight:800;color:#f7f3eb;letter-spacing:-.02em}
.pxh-pulse .pxc-ring-c small{font-size:8px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:rgba(211,191,162,.7);margin-top:2px}
.pxh-pulse-mix{display:flex;align-items:center;gap:12px;flex:0 0 auto}
@media(max-width:400px){.pxh-pulse{gap:12px;padding:12px}.pxh-pulse-mix .pxc-legend{display:none}}
.pxh-hint{margin-top:6px;font-size:11.5px;color:rgba(255,255,255,.42);line-height:1.5}
.pxh-made{margin:34px 0 8px;text-align:center;font-size:11px;letter-spacing:.04em;color:rgba(211,191,162,.55)}
.pxh-made i{display:inline-block;font-style:normal;color:#d98a7a;animation:pxhBeat 2.2s ease-in-out infinite}
@keyframes pxhBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}
@media(prefers-reduced-motion:reduce){.pxh-made i{animation:none}}
@media(prefers-reduced-motion:reduce){.pxh-orb,.pxh-live,.pxh-w,.pxh-bar i,.pxh-grid>.pxh-card{animation:none!important}.pxh-bar{display:none}}

/* ── Square tile grid (Swiggy-Dine style) ── */
.pxh-grid.tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media(min-width:720px){.pxh-grid.tiles{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}}
.pxh-grid.tiles>.pxh-card.tile{border-radius:22px;background:#111;perspective:700px}
.pxh-grid.tiles .pxh-card.tile>button.main{display:block;padding:0;width:100%}
.pxh-grid.tiles .pxh-card.tile>button.main>*{grid-column:auto;grid-row:auto}
.pxh-tcover{position:relative;aspect-ratio:1/0.86;overflow:hidden;border-radius:22px 22px 0 0}
.pxh-tart{position:absolute;inset:0;overflow:hidden;display:grid;place-items:center;transition:transform .7s cubic-bezier(.2,.8,.2,1)}
.pxh-card.tile:hover .pxh-tart{transform:scale(1.09)}
.pxh-tfloat{display:block;animation:pxhFloat 5.5s ease-in-out infinite;filter:drop-shadow(0 14px 18px rgba(0,0,0,.55))}
.pxh-orbA,.pxh-orbB{position:absolute;border-radius:50%;filter:blur(18px);opacity:.55;animation:pxhDrift 9s ease-in-out infinite}
.pxh-orbA{width:90px;height:90px;left:-20px;top:-16px;background:var(--tc)}.pxh-orbB{width:70px;height:70px;right:-14px;bottom:10px;background:#8a704d;animation-delay:-4s}
.pxh-spark{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff3d6;box-shadow:0 0 10px 3px rgba(255,243,214,.6);animation:pxhTwinkle 2.6s ease-in-out infinite}.pxh-spark.b{animation-delay:-1.3s;width:4px;height:4px}
.pxh-tshine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%);transform:translateX(-120%);animation:pxhShine 6s ease-in-out infinite}
.pxh-card.tile:nth-child(3n) .pxh-tshine{animation-delay:-2s}.pxh-card.tile:nth-child(3n+1) .pxh-tshine{animation-delay:-4s}
.pxh-tlogo{position:absolute;left:10px;bottom:34px;width:40px;height:40px;border-radius:13px;object-fit:cover;background:#f7f3eb;border:2px solid rgba(255,255,255,.9);box-shadow:0 8px 18px rgba(0,0,0,.45);transition:transform .3s}
.pxh-card.tile:hover .pxh-tlogo{transform:translateY(-3px) rotate(-4deg)}
.pxh-toffer{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:5px;padding:7px 10px;background:linear-gradient(90deg,#e6d6b8,#c9aa88);color:#1a140a;font-size:11px;font-weight:800;letter-spacing:.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;animation:pxhSlideUp .5s .25s cubic-bezier(.2,.8,.2,1) both}
.pxh-toffer b{font-weight:900;text-transform:uppercase}.pxh-toffer em{font-style:normal;opacity:.65;font-weight:700}
.pxh-tbody{padding:11px 12px 13px;min-height:72px}
.pxh-tname{font-size:14px;font-weight:800;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pxh-tmeta{margin-top:4px;display:flex;align-items:center;gap:4px;font-size:10.5px;color:rgba(255,255,255,.45);min-height:14px}
.pxh-tmeta span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pxh-tsvc{margin-top:9px;display:flex;gap:6px;padding-right:38px}
.pxh-tsvc>span{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;color:rgba(211,191,162,.9);background:rgba(211,191,162,.08);border:1px solid rgba(211,191,162,.14);cursor:pointer;transition:transform .2s,background .2s}
.pxh-tsvc>span:hover{transform:translateY(-2px) scale(1.08);background:rgba(211,191,162,.2)}
.pxh-grid.tiles .pxh-heart{top:10px;right:10px;background:rgba(10,10,10,.5)}
.pxh-grid.tiles .pxh-heart.on{animation:pxhPop .45s cubic-bezier(.3,1.6,.5,1)}
.pxh-grid.tiles .pxh-nav{bottom:12px}
.pxh-grid.tiles .pxh-ribbon{top:10px;left:10px;border-radius:99px;padding:4px 10px;border:0;backdrop-filter:blur(6px)}
@keyframes pxhFloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-9px) rotate(2deg)}}
@keyframes pxhDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(18px,12px)}}
@keyframes pxhTwinkle{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.2)}}
@keyframes pxhShine{0%,55%{transform:translateX(-120%)}85%,100%{transform:translateX(120%)}}
@keyframes pxhSlideUp{from{transform:translateY(100%)}to{transform:none}}
@keyframes pxhPop{0%{transform:scale(1)}40%{transform:scale(1.4)}100%{transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.pxh-tfloat,.pxh-orbA,.pxh-orbB,.pxh-spark,.pxh-tshine,.pxh-toffer{animation:none!important}.pxh-card.tile:hover .pxh-tart{transform:none}}

/* ══ Editorial luxe layer: fewer boxes, real typographic hierarchy, hairlines instead of borders ══ */
.pxh-hero{padding:26px 0 8px}
.pxh-eyebrow{font-size:10.5px;letter-spacing:.2em}
.pxh-hl{font-size:clamp(34px,9.4vw,54px);line-height:1.04;font-weight:400;letter-spacing:-.025em;margin-top:14px;max-width:11em;min-height:2.1em;background:linear-gradient(180deg,#fffaf0 30%,#cdb994);-webkit-background-clip:text;background-clip:text;color:transparent}
.pxh-bar{margin-top:16px;width:44px;height:2px}
.pxh-orb.a{width:260px;height:260px;left:-90px;top:-70px;opacity:.5}
.pxh-orb.b{width:200px;height:200px;right:-10px;top:60px;opacity:.4}
.pxh-hero input[role=combobox]{height:54px!important;border-radius:18px!important;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.035))!important;border:1px solid rgba(211,191,162,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 18px 36px -22px rgba(0,0,0,.9)!important;font-size:14.5px!important;transition:border-color .25s,box-shadow .25s!important}
.pxh-hero input[role=combobox]:focus{border-color:rgba(211,191,162,.6)!important;box-shadow:0 0 0 4px rgba(211,191,162,.1),0 18px 40px -20px rgba(211,191,162,.35)!important}
/* section labels: serif title + hairline */
.pxh-sec{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-size:21px;font-weight:400;font-style:italic;letter-spacing:-.01em;text-transform:none;color:#f7f3eb;margin:0 0 12px;gap:10px}
.pxh-sec svg{color:#d3bfa2;width:13px;height:13px}
.pxh-sec::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(211,191,162,.35),transparent);margin-left:4px}
/* city pulse -> one quiet line */
.pxh-ticker{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;margin-top:18px;padding:12px 0;border-top:1px solid rgba(211,191,162,.14);border-bottom:1px solid rgba(211,191,162,.14);font-size:11.5px;color:rgba(247,243,235,.52);letter-spacing:.02em}
.pxh-tk{display:inline-flex;align-items:center;gap:6px}.pxh-tk b{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-size:17px;font-weight:400;color:#ecdcb9;letter-spacing:-.01em}.pxh-tk em{font-style:normal;opacity:.4;margin:0 2px}
/* featured: poster cards */
.pxh-rail{gap:12px;padding-bottom:10px}
.pxh-feat.poster{position:relative;overflow:hidden;width:min(286px,80vw);height:196px;padding:0;border:0;border-radius:24px;background:#120f0a;box-shadow:0 22px 40px -22px rgba(0,0,0,.9),inset 0 0 0 1px rgba(211,191,162,.22);scroll-snap-align:start}
.pxh-feat.poster .pxh-tart{justify-items:end;align-items:start;padding:20px 26px 0 0}
.pxh-feat.poster:hover .pxh-tart{transform:scale(1.06)}
.pxh-rail:has(.poster){scroll-snap-type:x mandatory}
.pxh-pshade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 28%,rgba(8,6,3,.55) 62%,rgba(8,6,3,.92))}
.pxh-pbody{position:absolute;left:16px;right:16px;bottom:14px;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left}
.pxh-pbody strong{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-weight:400;font-size:24px;line-height:1.1;letter-spacing:-.02em;color:#fff8ea}
.pxh-pbody small{font-size:11px;color:rgba(255,248,234,.62)}
.pxh-ppill{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:99px;background:rgba(236,220,185,.92);color:#1a140a;font-size:9.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}
.pxh-pcta{margin-top:8px;display:inline-flex;align-items:center;gap:2px;font-size:11px;font-weight:800;letter-spacing:.04em;color:#ecdcb9;border-bottom:1px solid rgba(236,220,185,.4);padding-bottom:1px;transition:gap .25s}
.pxh-feat.poster:hover .pxh-pcta{gap:7px}
.pxh-feat.poster .pxh-tart{position:absolute;inset:0}
/* how it works: numbered strip, no card */
.pxh-how{border:0;background:none;padding:0}
.pxh-how-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.pxh-how-x{border:0;background:none;color:rgba(255,255,255,.38);font:700 10.5px inherit;font-family:inherit;display:inline-flex;align-items:center;gap:3px;cursor:pointer;letter-spacing:.06em}
.pxh-how-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.pxh-how-list li{display:flex;flex-direction:column;gap:6px;padding-top:12px;border-top:1px solid rgba(211,191,162,.22)}
.pxh-how-list .n{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-size:26px;line-height:1;color:rgba(211,191,162,.5);font-style:italic}
.pxh-how-list b{font-size:12.5px;color:#f7f3eb}.pxh-how-list p{margin:3px 0 0;font-size:10.5px;line-height:1.5;color:rgba(255,255,255,.5)}
/* offers: ticket stubs */
.pxh-oc{position:relative;border:0!important;border-radius:14px!important;background:linear-gradient(135deg,#e6d6b8,#c9aa88)!important;color:#1a140a!important;padding:12px 14px 12px 16px!important;-webkit-mask:radial-gradient(circle 7px at 0 50%,transparent 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 7px at 100% 50%,transparent 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 7px at 0 50%,transparent 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 7px at 100% 50%,transparent 98%,#000) right/51% 100% no-repeat;transition:transform .25s}
.pxh-oc:hover{transform:translateY(-3px) rotate(-.6deg)}
.pxh-oc div,.pxh-oc div div{color:#1a140a!important}.pxh-oc div>div:first-child{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-size:17px!important;font-weight:400!important;letter-spacing:-.01em!important}
.pxh-oc svg{color:#1a140a!important;stroke:#1a140a!important}
/* filter chips: quieter, editorial */
.pxh-chip{border-color:transparent;background:rgba(255,255,255,.045);padding:9px 15px;font-weight:700;letter-spacing:.02em}
.pxh-chip.on{background:#ecdcb9;box-shadow:0 10px 24px -12px rgba(236,220,185,.6)}
.pxh-area{border-radius:99px;border-color:rgba(211,191,162,.1)}
/* tiles: tighter, serif names */
.pxh-tname{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-weight:400;font-size:16px;letter-spacing:-.015em}
.pxh-grid.tiles>.pxh-card.tile{border:0;box-shadow:inset 0 0 0 1px rgba(211,191,162,.12),0 22px 36px -26px rgba(0,0,0,.95)}
.pxh-grid.tiles>.pxh-card.tile:hover{box-shadow:inset 0 0 0 1px rgba(211,191,162,.4),0 26px 44px -24px rgba(0,0,0,.95)}
.pxh-grid.tiles{gap:14px}
@media(prefers-reduced-motion:reduce){.pxh-oc:hover{transform:none}}

/* closing sign-off */
.pxh-foot{margin:44px 0 10px;padding:0 4px;text-align:center;display:flex;flex-direction:column;align-items:center}
.pxh-foot-rule{display:block;width:100%;height:1px;background:linear-gradient(90deg,transparent,rgba(211,191,162,.35),transparent);position:relative;margin-bottom:30px}
.pxh-foot-rule i{position:absolute;left:50%;top:50%;width:9px;height:9px;transform:translate(-50%,-50%) rotate(45deg);background:#0e0e0e;border:1px solid rgba(211,191,162,.6);animation:pxhSpinD 8s linear infinite}
@keyframes pxhSpinD{to{transform:translate(-50%,-50%) rotate(405deg)}}
.pxh-foot-hl{margin:0;font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-weight:400;font-size:clamp(30px,8.5vw,40px);line-height:1.08;letter-spacing:-.025em;color:#f7f3eb}
.pxh-foot-hl em{font-style:italic;background:linear-gradient(100deg,#f1e3c6,#c9aa88 60%,#e6d6b8,#c9aa88);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pxhGild 6s ease-in-out infinite}
@keyframes pxhGild{0%,100%{background-position:0 0}50%{background-position:100% 0}}
.pxh-foot-sub{margin:16px 0 0;font-size:11.5px;letter-spacing:.04em;color:rgba(247,243,235,.45);max-width:260px;line-height:1.6}
.pxh-beat{font-style:normal;display:inline-block;color:#c9786a;animation:pxhBeat 1.8s ease-in-out infinite}
@keyframes pxhBeat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.3)}30%{transform:scale(1.1)}}
.pxh-foot-mark{margin-top:26px;font-size:9px;font-weight:800;letter-spacing:.5em;padding-left:.5em;color:rgba(211,191,162,.35)}
@media(prefers-reduced-motion:reduce){.pxh-foot-rule i,.pxh-foot-hl em,.pxh-beat{animation:none}}

/* ══ Map explorer ══ */
.pxh-mapwrap{display:grid;gap:14px;grid-template-columns:1fr}
.pxh-mapside{display:grid;gap:12px;align-content:start}
.pxh-mapside .pxh-maplist{display:none}
.pxh-stage{border-radius:26px;overflow:hidden;background:#0c0c0c;box-shadow:inset 0 0 0 1px rgba(211,191,162,.2),0 30px 60px -34px rgba(0,0,0,.95)}
.pxh-stage-map{position:relative;height:clamp(320px,62vh,520px);background:linear-gradient(145deg,#1b1b1b,#101010)}
.pxh-stage-map iframe{position:absolute;inset:0;width:100%;height:100%;border:0;filter:invert(.92) hue-rotate(180deg) saturate(.55) contrast(.95) brightness(.95)}
.pxh-stage-empty{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;color:rgba(211,191,162,.5);font-size:12px}
.pxh-stage-fade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(8,8,8,.55),transparent 22%,transparent 55%,rgba(8,8,8,.7))}
.pxh-stage-top{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;gap:8px}
.pxh-stage-pill{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:99px;background:rgba(14,12,9,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(211,191,162,.28);color:#ecdcb9;font-size:11.5px;font-weight:800;text-decoration:none;letter-spacing:.02em}
.pxh-stage-pill.btn{background:linear-gradient(135deg,#e6d6b8,#c9aa88);color:#1a140a;border-color:transparent}
.pxh-stage-card{position:absolute;left:12px;right:12px;bottom:12px;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 12px;border-radius:20px;background:rgba(14,12,9,.88);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(211,191,162,.3);box-shadow:0 20px 40px -20px #000;animation:pxhCardIn .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes pxhCardIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
.pxh-stage-card .inf{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pxh-stage-card strong{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-weight:400;font-size:18px;letter-spacing:-.015em;color:#fff8ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pxh-stage-card small{font-size:11px;color:rgba(255,248,234,.55)}
.pxh-stage-card .go{width:40px;height:40px;border-radius:14px;border:0;cursor:pointer;display:grid;place-items:center;background:linear-gradient(135deg,#e6d6b8,#c9aa88);color:#1a140a}
.pxh-stage-card .off{position:absolute;right:14px;top:-11px;display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:99px;background:#ecdcb9;color:#1a140a;font-size:9.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase}
.pxh-stage-rail{display:flex;gap:9px;overflow-x:auto;padding:12px;scroll-snap-type:x proximity;scrollbar-width:none;background:linear-gradient(180deg,#0f0d0a,#0a0a0a)}
.pxh-stage-rail::-webkit-scrollbar{display:none}
.pxh-chipcard{flex:0 0 auto;scroll-snap-align:start;display:flex;align-items:center;gap:9px;padding:8px 14px 8px 8px;border-radius:16px;border:1px solid rgba(211,191,162,.14);background:rgba(255,255,255,.035);color:#f7f3eb;cursor:pointer;font-family:inherit;transition:all .25s}
.pxh-chipcard .pin{width:32px;height:32px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--tc) 22%,#111);color:var(--tc)}
.pxh-chipcard .tx{display:flex;flex-direction:column;text-align:left;gap:1px}.pxh-chipcard b{font-size:12.5px;font-weight:700;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pxh-chipcard i{font-style:normal;font-size:10.5px;color:rgba(255,255,255,.45)}
.pxh-chipcard.on{background:linear-gradient(135deg,#e6d6b8,#c9aa88);border-color:transparent;color:#1a140a;box-shadow:0 12px 26px -12px rgba(211,191,162,.7)}
.pxh-chipcard.on .pin{background:rgba(26,20,10,.12);color:#1a140a}.pxh-chipcard.on i{color:rgba(26,20,10,.6)}
@media(min-width:860px){
  .pxh-mapwrap{grid-template-columns:minmax(0,1.5fr) minmax(300px,.8fr);align-items:start}
  .pxh-stage{position:sticky;top:14px}.pxh-stage-map{height:560px}
  .pxh-mapside .pxh-maplist{display:grid;gap:8px;max-height:260px;overflow-y:auto;padding-right:2px}
  .pxh-stage-rail{display:none}
}
/* teaser */
.pxh-teaser{position:relative;display:block;width:100%;height:150px;margin-top:16px;padding:0;border:0;border-radius:24px;overflow:hidden;cursor:pointer;text-align:left;font-family:inherit;color:#fff;background:linear-gradient(145deg,#17140e,#0b0a08);box-shadow:inset 0 0 0 1px rgba(211,191,162,.22),0 24px 44px -28px #000;transition:translate .3s,box-shadow .3s}
.pxh-teaser:hover{translate:0 -3px;box-shadow:inset 0 0 0 1px rgba(211,191,162,.5),0 30px 50px -26px #000}
.pxh-tmap{position:absolute;inset:0;width:100%;height:100%;transition:scale 1.2s cubic-bezier(.2,.8,.2,1)}.pxh-teaser:hover .pxh-tmap{scale:1.08}
.pxh-teaser-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,9,7,.92) 8%,rgba(10,9,7,.35) 58%,transparent)}
.pxh-teaser-copy{position:absolute;left:18px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:3px}
.pxh-teaser-copy small{font-size:9.5px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:#c9aa88}
.pxh-teaser-copy strong{font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-weight:400;font-size:24px;letter-spacing:-.02em;line-height:1.1}
.pxh-teaser-copy em{font-style:normal;font-size:11.5px;color:rgba(255,255,255,.55)}
.pxh-teaser-go{position:absolute;right:14px;bottom:14px;display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:99px;background:linear-gradient(135deg,#e6d6b8,#c9aa88);color:#1a140a;font-size:11.5px;font-weight:900}
.pxh-pin{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px}
.pxh-pin i{position:absolute;inset:3px;border-radius:50%;background:#ecdcb9;box-shadow:0 0 0 2px #1a140a}
.pxh-pin::before{content:'';position:absolute;inset:-6px;border-radius:50%;border:1px solid rgba(236,220,185,.6);animation:pxhRipple 2.6s ease-out infinite;animation-delay:inherit}
@keyframes pxhRipple{from{transform:scale(.4);opacity:.9}to{transform:scale(1.5);opacity:0}}
@media(prefers-reduced-motion:reduce){.pxh-pin::before,.pxh-stage-card{animation:none}}
@media(prefers-reduced-motion:reduce){.pxh-spin{animation:none}.pxh-sk::after{animation:none;display:none}.pxh-sk-in{animation:none}.pxh-card{transition:none}}
`;

/* ── Swiggy-Dine-style square tiles: generative cover art (no image downloads), logo chip, offer strip ── */
const TILE_HUES = ['#d3bfa2', '#e0a574', '#c9c58f', '#d9b08c', '#cdb7e0', '#9fc9b8'];
const tileHash = (str) => { let h = 2166136261; const t = String(str || 'x'); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
const tileHue = (t) => TILE_HUES[tileHash(t.tenantId || t.name) % TILE_HUES.length];
function TileArt({ tenant, cafe }) {
  const h = tileHash(tenant.tenantId || tenant.name);
  const Art = cafe ? CupArt : PlateArt;
  const ang = 115 + (h % 7) * 14;
  return (
    <div className="pxh-tart" style={{ background: `radial-gradient(120% 120% at ${15 + (h % 60)}% -10%, color-mix(in srgb, var(--tc) 38%, transparent), transparent 58%), linear-gradient(${ang}deg, #2d2518, #0f0d08)` }}>
      <i className="pxh-orbA" /><i className="pxh-orbB" />
      <span className="pxh-tfloat" style={{ animationDelay: `${(h % 9) * -0.6}s` }}><Art size={104} steam={false} /></span>
      <span className="pxh-spark" style={{ left: `${12 + (h % 20)}%`, top: '22%' }} /><span className="pxh-spark b" style={{ right: `${14 + (h % 18)}%`, top: '38%' }} />
    </div>
  );
}
function TileLogo({ src }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img className="pxh-tlogo" src={src} alt="" loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

const Avatar = ({ t, size = 50, radius = 15 }) => {
  const [imgBroken, setImgBroken] = useState(false);
  // Every café gets the coffee mark (consistent, instantly recognisable); other places show their logo.
  if (isCafe(t)) {
    return (
      <div style={{ width: size, height: size, borderRadius: radius, background: 'linear-gradient(145deg,#f7f3eb,#e9dfcc)', boxShadow: 'inset 0 0 0 1px rgba(138,112,77,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Coffee size={size * 0.46} color="#8a704d" strokeWidth={1.8} />
      </div>
    );
  }
  return (
    <div className="px-keep" style={{ width: size, height: size, borderRadius: radius, background: '#f7f3eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
      {t.branding?.logoUrl && !imgBroken
        ? <img src={t.branding.logoUrl} alt="" onError={() => setImgBroken(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <UtensilsCrossed size={size * 0.42} color="#8a704d" />}
    </div>
  );
};

/* Map + navigate card for one outlet (used in the Map view and in the quick sheet). */

/* A shared dish link (/?place=<outlet>&dish=<id>): the restaurant's spot on the home with the dish's 3D preview straight away. */
const DISH_L = {
  en: { menu: 'Open menu', place: 'Restaurant details', close: 'Close', half: 'Half', full: 'Full', no3d: 'No 3D preview for this dish yet', drag: 'Drag to rotate · pinch to zoom', veg: 'Veg', nonveg: 'Non-veg', gone: 'This dish is not available right now', shared: 'Shared with you', loading: 'Loading the dish…', share: 'Share', copied: 'Link copied', more: 'More 3D dishes here', viewing: 'Now viewing' },
  mr: { menu: 'मेनू उघडा', place: 'रेस्टॉरंट माहिती', close: 'बंद करा', half: 'अर्धा', full: 'पूर्ण', no3d: 'या पदार्थाचा 3D प्रीव्ह्यू अजून नाही', drag: 'फिरवण्यासाठी ओढा · झूमसाठी पिंच करा', veg: 'शाकाहारी', nonveg: 'मांसाहारी', gone: 'हा पदार्थ सध्या उपलब्ध नाही', shared: 'तुमच्यासाठी शेअर केले', loading: 'पदार्थ लोड होत आहे…', share: 'शेअर करा', copied: 'लिंक कॉपी केली', more: 'इथले आणखी 3D पदार्थ', viewing: 'सध्या पाहत आहात' },
};
function DishShare({ tenant, item, loading, lang, onClose, onMenu, onPlace, others = [], onPick }) {
  const L = DISH_L[lang] || DISH_L.en;
  const mr = lang === 'mr';
  const name = item ? ((mr && item.name_mr) || item.name) : '';
  const prices = item ? [item.priceHalf ? [L.half, item.priceHalf] : null, item.priceFull ? [L.full, item.priceFull] : null, !item.priceHalf && !item.priceFull && item.price ? ['', item.price] : null].filter(Boolean) : [];
  const ings = item && Array.isArray(item.ingredients) ? item.ingredients.filter((x) => typeof x === 'string').slice(0, 6) : [];
  const ref = useRef(null);
  const [note, setNote] = useState('');
  const noteT = useRef(null);
  useEffect(() => () => clearTimeout(noteT.current), []);
  const shareAgain = async () => {
    if (!item) return;
    const url = `${window.location.origin}/?place=${encodeURIComponent(tenant.tenantId)}&dish=${encodeURIComponent(item._id)}`;
    try {
      if (navigator.share) { await navigator.share({ title: item.name, text: `${item.name} — ${tenant.name}`, url }); fx.success(); return; }
      await navigator.clipboard.writeText(url);
      fx.success(); setNote(L.copied); clearTimeout(noteT.current); noteT.current = setTimeout(() => setNote(''), 1800);
    } catch { /* cancelled */ }
  };
  useEffect(() => { ref.current?.focus(); const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  useEffect(() => { if (item?.modelUrl) ensureModelViewer(); }, [item?.modelUrl]);
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={name || tenant.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 1100, background: 'rgba(0,0,0,.72)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <motion.div ref={ref} tabIndex={-1} initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} transition={{ type: 'spring', damping: 26, stiffness: 260 }} onClick={(e) => e.stopPropagation()}
        style={{ outline: 'none', width: 'min(520px,100%)', maxHeight: '94dvh', overflowY: 'auto', borderRadius: '26px 26px 0 0', background: 'linear-gradient(180deg,#1a1713,#0f0e0c)', border: '1px solid rgba(211,191,162,.22)', borderBottom: 0, boxShadow: '0 -20px 60px rgba(0,0,0,.6)', position: 'relative', paddingBottom: 'calc(18px + env(safe-area-inset-bottom,0px))' }}>
        <button type="button" onClick={onClose} aria-label={L.close} style={{ ...iconBtn, position: 'absolute', top: 12, right: 12, zIndex: 4, width: 36, height: 36, background: 'rgba(12,12,12,.8)' }}><X size={16} color={GOLD} /></button>
        <div style={{ padding: '18px 20px 10px' }}>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: mr ? 0 : '.16em', textTransform: mr ? 'none' : 'uppercase', color: 'rgba(211,191,162,.7)', display: 'flex', alignItems: 'center', gap: 6 }}><Share2 size={11} />{L.shared}</div>
          <div style={{ marginTop: 6, fontSize: 13, fontWeight: 700, color: GOLD, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={13} />{(mr && tenant.name_mr) || tenant.name}{tenant.area ? <span style={{ opacity: .6, fontWeight: 500 }}> · {tenant.area}</span> : null}</div>
        </div>
        <div style={{ margin: '0 16px', height: 'min(46dvh,320px)', borderRadius: 20, overflow: 'hidden', position: 'relative', background: 'radial-gradient(circle at 50% 40%,#2a251d,#0b0a08)', border: '1px solid rgba(211,191,162,.14)' }}>
          {loading && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'rgba(211,191,162,.7)', fontSize: 12 }}>{L.loading}</div>}
          {!loading && item?.modelUrl && (
            <>
              <model-viewer key={item._id} src={item.modelUrl} camera-controls auto-rotate ar ar-modes="webxr scene-viewer quick-look" shadow-intensity="1.2" exposure="0.9" style={{ width: '100%', height: '100%' }} />
              <div aria-hidden="true" style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', pointerEvents: 'none', fontSize: 10, color: 'rgba(255,255,255,.55)', whiteSpace: 'nowrap', background: 'rgba(0,0,0,.35)', padding: '4px 10px', borderRadius: 99 }}>{L.drag}</div>
            </>
          )}
          {!loading && (!item || !item.modelUrl) && (
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center', padding: 20, color: 'rgba(211,191,162,.6)', fontSize: 12 }}>
              <div><UtensilsCrossed size={34} strokeWidth={1.2} style={{ opacity: .6 }} /><div style={{ marginTop: 10 }}>{item ? L.no3d : L.gone}</div></div>
            </div>
          )}
        </div>
        {item && (
          <div style={{ padding: '14px 20px 0' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <span aria-label={item.isVeg ? L.veg : L.nonveg} style={{ marginTop: 5, width: 14, height: 14, flexShrink: 0, border: `1.5px solid ${item.isVeg ? '#d3bfa2' : '#f1e9d8'}`, borderRadius: 3, display: 'grid', placeItems: 'center' }}><i style={{ width: 6, height: 6, borderRadius: item.isVeg ? '50%' : 0, background: item.isVeg ? '#d3bfa2' : '#f1e9d8', clipPath: item.isVeg ? undefined : 'polygon(50% 0,100% 100%,0 100%)' }} /></span>
              <h2 style={{ margin: 0, fontSize: 21, lineHeight: 1.2, color: '#f7f3eb', fontFamily: mr ? 'inherit' : "'-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif', serif" }}>{name}</h2>
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, color: GOLD, fontWeight: 800, fontSize: 15 }}>{prices.map(([l, p]) => <span key={l + p}>{l ? `${l} ` : ''}₹{p}</span>)}</div>
            {ings.length > 0 && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>{ings.map((x, i) => <motion.span key={x} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 + i * .05 }} style={{ fontSize: 11, padding: '4px 10px', borderRadius: 99, border: '1px solid rgba(211,191,162,.2)', color: 'rgba(247,243,235,.75)' }}>{x}</motion.span>)}</div>}
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, padding: '16px 20px 0' }}>
          <button type="button" className="pxh-btn" onClick={onMenu} style={{ flex: '1 1 0' }}>{L.menu} <ChevronRight size={14} /></button>
          <button type="button" className="pxh-btn ghost" onClick={onPlace} style={{ flex: '1 1 0', background: 'transparent', border: '1px solid rgba(211,191,162,.35)', color: GOLD }}>{L.place}</button>
        </div>
        {item && (
          <div style={{ padding: '10px 20px 0' }}>
            <button type="button" className="pxh-btn ghost" onClick={shareAgain} style={{ width: '100%', background: 'transparent', border: '1px dashed rgba(211,191,162,.35)', color: GOLD, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Share2 size={14} />{note || L.share}</button>
          </div>
        )}
        {others.length > 0 && (
          <div style={{ padding: '16px 0 0' }}>
            <div style={{ padding: '0 20px 8px', fontSize: 11, fontWeight: 800, color: 'rgba(211,191,162,.7)', letterSpacing: mr ? 0 : '.1em', textTransform: mr ? 'none' : 'uppercase' }}>{L.more}</div>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '0 20px 4px', scrollbarWidth: 'none' }}>
              {others.map((o) => (
                <button key={o._id} type="button" onClick={() => { fx.tap?.(); onPick(o); }} style={{ flex: '0 0 auto', maxWidth: 190, padding: '8px 14px', borderRadius: 99, border: '1px solid rgba(211,191,162,.3)', background: 'rgba(211,191,162,.06)', color: '#f7f3eb', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{(mr && o.name_mr) || o.name}</button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* Guest "report this listing" — goes to Master Admin › Discovery › Reported listings. Five reports an hour per device on the server. */
function ReportListing({ t, tr }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('wrong_info');
  const [note, setNote] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | done | fail | limit
  const send = async () => {
    setState('sending');
    try { await axios.post(`${BASE_URL}/public/listing-report`, { tenantId: t.tenantId, reason, note }, { timeout: 10000 }); setState('done'); }
    catch (e) { setState(e?.response?.status === 429 ? 'limit' : 'fail'); }
  };
  const reasons = [['wrong_info', tr.rWrong], ['closed', tr.rClosed], ['bad_offer', tr.rOffer], ['inappropriate', tr.rBad], ['other', tr.rOther]];
  if (state === 'done') return <div role="status" style={{ marginTop: 12, fontSize: 11.5, color: GOLD, display: 'flex', alignItems: 'center', gap: 5 }}><Check size={12} />{tr.reportThanks}</div>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} style={{ marginTop: 12, background: 'none', border: 0, padding: '6px 0', color: 'rgba(255,255,255,.45)', fontSize: 11, textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit' }}>{tr.reportBtn}</button>;
  return (
    <div style={{ marginTop: 12, padding: 12, borderRadius: 14, border: '1px solid rgba(211,191,162,.2)', background: 'rgba(255,255,255,.03)' }}>
      <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.7)', marginBottom: 8 }}>{tr.reportWhy}</div>
      <div role="radiogroup" aria-label={tr.reportWhy} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {reasons.map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={reason === id} onClick={() => setReason(id)} className="pxh-btn" style={{ padding: '6px 10px', fontSize: 11, borderColor: reason === id ? GOLD : undefined, color: reason === id ? GOLD : undefined }}>{label}</button>)}
      </div>
      <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} rows={2} placeholder={tr.reportNote} aria-label={tr.reportNote} style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical', padding: '8px 10px', borderRadius: 10, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(0,0,0,.25)', color: '#fff', fontSize: 12, fontFamily: 'inherit' }} />
      {(state === 'fail' || state === 'limit') && <div role="alert" style={{ marginTop: 6, fontSize: 11, color: '#d3bfa2' }}>{state === 'limit' ? tr.reportLimit : tr.reportFail}</div>}
      <button type="button" className="pxh-btn" onClick={send} disabled={state === 'sending'} style={{ marginTop: 8, padding: '8px 14px', fontSize: 11.5 }}>{tr.reportSend}</button>
    </div>
  );
}

/* ── Map explorer: real Google map for the selected place, floating info chip + snap carousel of nearby places ── */
/* Teaser on the home list: stylised city map with live pins; tapping opens the map explorer */

function PlaceDetail({ t, pos, onOrder, onService, tr, noMap = false, sf = { stores: {}, highlights: {} }, dl = null }) {
  const [note, setNote] = useState('');
  const km = distanceKm(pos, t);
  const flashTimer = useRef(null);
  useEffect(() => () => { if (flashTimer.current) window.clearTimeout(flashTimer.current); }, []);
  const flash = (m) => {
    setNote(m);
    if (flashTimer.current) window.clearTimeout(flashTimer.current); // a second tap used to be wiped by the first timer
    flashTimer.current = window.setTimeout(() => setNote(''), 2200);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${t.name}${addressLine(t) ? ', ' + addressLine(t) : ''}`); flash(tr.addrCopied); }
    catch { flash(tr.copyNA); }
  };
  const share = async () => {
    // Share the restaurant's page on this platform (so a listing spreads through the app), with the map link in the text.
    const pageUrl = `${window.location.origin}/?place=${encodeURIComponent(t.tenantId)}`;
    const mapLine = hasPlace(t) ? `\n${openMapUrl(t)}` : '';
    const data = { title: t.name, text: `${t.name}${addressLine(t) ? ' - ' + addressLine(t) : ''}${mapLine}`, url: pageUrl };
    try {
      if (navigator.share) { await navigator.share(data); track(t.tenantId, 'share'); }
      else { await navigator.clipboard.writeText(`${data.text}\n${data.url}`); flash(tr.linkCopied); track(t.tenantId, 'share'); }
    } catch { /* cancelled */ }
  };
  const placeable = hasPlace(t);
  const rawPhone = String(t?.contact || t?.phone || '').trim();
  const callHref = rawPhone.replace(/\D/g, '').length >= 7 ? `tel:${rawPhone.replace(/[^\d+]/g, '')}` : '';
  const lab = t.hours ? statusLabel(openStatus(t.hours), tr) : null;
  const off = Array.isArray(t.hours?.closedDays) ? t.hours.closedDays.filter((d) => d >= 0 && d <= 6) : [];
  const seg = t.hours ? todaySegments(t.hours) : { segs: [], now: 0 };
  const todayText = t.hours ? hoursRange((new Date(Date.now() + 330 * 60000).getUTCDay() % 6 === 0) ? t.hours.weekend : t.hours.weekday) : '';
  const TypeIcon = isCafe(t) ? Coffee : UtensilsCrossed;
  const services = [...(dl ? [['delivery', Bike, tr.orderDelivery]] : []), ['reservation', CalendarClock, tr.reserveNow], ['waitlist', Armchair, tr.joinWaitlist], ['pickup', ShoppingBag, tr.orderPickup]]
    .filter(([id]) => onService && (id === 'delivery' || (t.config?.customerFeatures || {})[id] !== false));
  return (
    <div className="pxh-detail pxd">
      {!noMap && (
        <div className="pxd-map">
          <div className="pxd-map-ph"><MapPin size={24} /><span>{placeable ? tr.loadingMap : tr.noLocation}</span></div>
          {placeable && <iframe key={t.tenantId} title={`Map of ${t.name}`} src={embedUrl(t)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
          {km != null && <span className="pxd-dist"><Navigation size={12} /> {fmtKm(km)}</span>}
        </div>
      )}
      <div className="pxd-body">
        <div className="pxh-dhead pxd-head">
          <Avatar t={t} size={52} radius={16} />
          <div className="pxd-id">
            <h3>{t.name}</h3>
            <div className="pxd-sub"><TypeIcon size={13} /><span>{isCafe(t) ? tr.cafe : tr.restaurant}</span>{areaOf(t) && <><i>·</i><span>{areaOf(t)}</span></>}</div>
          </div>
          {lab && <span className={`pxh-status pxd-pill ${lab.tone}`}><i /><span>{lab.text}</span></span>}
        </div>

        <div className="pxd-actions" role="group" aria-label={t.name}>
          {placeable && <a className="pxd-act pri" href={directionsUrl(t)} target="_blank" rel="noopener noreferrer" onClick={() => track(t.tenantId, 'directions')}><Navigation size={20} /><span>{tr.directions}</span></a>}
          {onOrder && <button type="button" className="pxd-act" onClick={() => onOrder(t)}><BookOpenText size={20} /><span>{tr.openMenu}</span></button>}
          {callHref && <a className="pxd-act" href={callHref} onClick={() => track(t.tenantId, 'call')}><Phone size={20} /><span>{tr.call}</span></a>}
          <button type="button" className="pxd-act" onClick={share}><Share2 size={20} /><span>{tr.share}</span></button>
        </div>

        {(addressLine(t) || t.hours || callHref) && (
          <div className="pxd-list">
            {(addressLine(t) || t.address?.landmark) && (
              <div className="pxd-row">
                <span className="pxd-ico"><MapPin size={17} /></span>
                <div className="pxd-txt">
                  <b>{addressLine(t)}</b>
                  {t.address?.landmark && <small>{tr.nearLandmark} {t.address.landmark}</small>}
                </div>
                <div className="pxd-tools">
                  <button type="button" aria-label={tr.copy} onClick={copy}><Copy size={16} /></button>
                  {placeable && <a aria-label={tr.googleMaps} href={openMapUrl(t)} target="_blank" rel="noopener noreferrer" onClick={() => track(t.tenantId, 'directions')}><ExternalLink size={16} /></a>}
                </div>
              </div>
            )}
            {t.hours && (
              <details className="pxd-row pxd-hours">
                <summary>
                  <span className="pxd-ico"><Clock size={17} /></span>
                  <div className="pxd-txt"><b>{todayText || (tr.hoursTitle || 'Hours')}</b><small>{lab?.text || tr.hoursTitle}</small></div>
                  <ChevronDown size={16} className="pxd-chev" />
                </summary>
                <div className="pxd-hours-body">
                  {seg.segs.length > 0 && <TimelineStrip segments={seg.segs} nowMin={seg.now} ariaLabel={`${tr.hoursTitle || 'Hours'} - ${lab?.text || ''}`} />}
                  <div><span>{tr.monFri}</span><span>{hoursRange(t.hours.weekday)}</span></div>
                  <div><span>{tr.satSun}</span><span>{hoursRange(t.hours.weekend)}</span></div>
                  {off.length > 0 && <div className="pxd-off"><span>{tr.closedOn}</span><span>{off.map((d) => tr.days[d]).join(', ')}</span></div>}
                </div>
              </details>
            )}
            {callHref && (
              <a className="pxd-row" href={callHref} onClick={() => track(t.tenantId, 'call')}>
                <span className="pxd-ico"><Phone size={17} /></span>
                <div className="pxd-txt"><b>{rawPhone}</b></div>
              </a>
            )}
          </div>
        )}

        <DetailExtras t={t} store={sf.stores[t.tenantId]} labels={sf.highlights} offers={(t.activeOffers || []).filter((o) => o && o._id)} offerLabel={offerValue} offerTerms={(o) => offerTerms(o, tr)} />

        {dl && <div className="pxd-dl"><Bike size={14} /><span>{dl.open ? 'Delivering now' : 'Delivery closed right now'} · up to {dl.radiusKm} km · min ₹{dl.minOrder}{dl.freeAbove > 0 ? ` · free above ₹${dl.freeAbove}` : ''}</span></div>}
        {services.length > 0 && (
          <div className="pxd-svc">
            {services.map(([id, Icon, label]) => (
              <button key={id} type="button" onClick={() => onService(t, id)}><Icon size={18} strokeWidth={1.9} /><span>{label}</span><ChevronRight size={15} className="chv" aria-hidden="true" /></button>
            ))}
          </div>
        )}
        {note && <div role="status" className="pxd-note"><Check size={13} /> {note}</div>}
        <ReportListing t={t} tr={tr} />
      </div>
    </div>
  );
}

/* Everything the Concierge needs from this file's helpers, so the chat chunk stays decoupled from the home screen's internals. */
const CHAT_KIT = { L, todayHours, openStatus, statusLabel, bestOffer, offerValue, offerTerms, offerRank, distanceKm, fmtKm, areaOf, isCafe, addressLine, hoursRange, matchWhy, isFeatured, directionsUrl, hasPlace };

export default function CustomerHome() {
  useTouchTargets();
  const navigate = useNavigate();
  const location = useLocation();
  // Last good list is cached: the page paints instantly, refreshes in the background, and still works offline.
  const [tenants, setTenants] = useState(() => normalizeTenants(readJson(CACHE_KEY, null)?.list));
  const [loading, setLoading] = useState(() => normalizeTenants(readJson(CACHE_KEY, null)?.list).length === 0);
  const [loadError, setLoadError] = useState('');
  const [fromCache, setFromCache] = useState(false);
  const [fresh, setFresh] = useState(false); // true once the list has come from the network in this visit
  const [menuLookup, setMenuLookup] = useState(() => { try { const c = JSON.parse(sessionStorage.getItem(MENU_CACHE_KEY) || 'null'); return c?.data ? buildMenuLookup(c.data) : null; } catch { return null; } });
  const menuReq = useRef(false);
  const listSig = useRef('');
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  const [lang, setLang] = useState(() => { try { return localStorage.getItem(LANG_KEY) === 'mr' ? 'mr' : 'en'; } catch { return 'en'; } });
  // Coming back to the list returns to where you were; a first-visit tip points at the shuffle button.
  const homeRestored = useRef(false);
  useEffect(() => {
    let t; const onScroll = () => { window.clearTimeout(t); t = window.setTimeout(() => { try { sessionStorage.setItem('px_home_scroll', String(Math.round(window.scrollY))); } catch { /* ignore */ } }, 200); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.clearTimeout(t); };
  }, []);
  useEffect(() => {
    if (homeRestored.current || loading || !tenants.length) return;
    homeRestored.current = true;
    try { const sp = new URLSearchParams(window.location.search); if (sp.get('place')) return; const y = Number(sessionStorage.getItem('px_home_scroll')); if (y > 300) window.setTimeout(() => window.scrollTo(0, y), 250); } catch { /* ignore */ }
  }, [loading, tenants.length]);
  useEffect(() => {
    if (loading || !tenants.length) return undefined;
    let seen = true; try { seen = localStorage.getItem('px_home_tip') === '1'; } catch { /* ignore */ }
    if (seen) return undefined;
    const id = window.setTimeout(() => { if (window.scrollY < 80 && !document.hidden && !document.querySelector('.pxc-root')) { try { localStorage.setItem('px_home_tip', '1'); } catch { /* ignore */ } fx.toast(lang === 'mr' ? 'टीप: शफल बटण दाबा, आश्चर्याची निवड मिळेल' : 'Tip: tap the shuffle button for a surprise pick'); } }, 14000);
    return () => window.clearTimeout(id);
  }, [loading, tenants.length, lang]);
  // Tapping the logo in the sticky header scrolls back to the top.
  useEffect(() => {
    const img = document.querySelector('.pxh-sticky img');
    if (!img) return undefined;
    const go = () => { fx.tap?.(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    img.style.cursor = 'pointer'; img.addEventListener('click', go);
    return () => img.removeEventListener('click', go);
  }, [loading]);
  useEffect(() => {
    const prev = document.title;
    if (tenants.length) document.title = lang === 'mr' ? `Pratyeksha · ${tenants.length} ठिकाणे` : `Pratyeksha · ${tenants.length} place${tenants.length === 1 ? '' : 's'} to eat`;
    return () => { document.title = prev; };
  }, [tenants.length, lang]);
  const tr = L[lang];
  // A shared link (?type=cafe&service=pickup&area=rajarampuri&offers=1&q=...) opens exactly that view; otherwise the guest's saved filters apply.
  const [init] = useState(() => {
    let qp; try { qp = new URLSearchParams(location.search); } catch { qp = new URLSearchParams(); }
    const urlView = URL_KEYS.some((k) => qp.has(k));
    // ?notrack=1 (staff / owners checking their own listing) stops this browser from counting; ?notrack=0 turns counting back on. Audit mode never counts.
    try { if (qp.get('notrack') === '1') localStorage.setItem('px_notrack', '1'); else if (qp.get('notrack') === '0') localStorage.removeItem('px_notrack'); } catch { /* ignore */ }
    let muted = false; try { muted = localStorage.getItem('px_notrack') === '1'; } catch { /* ignore */ }
    setTrackingOff(muted || (AUDIT_ENABLED && qp.get('audit') === '1'));
    const sf = urlView ? {} : readJson(FILTERS_KEY, {});
    const type = urlView ? qp.get('type') : sf?.filter;
    const svc = urlView ? qp.get('service') : sf?.service;
    let storedArea = 'all'; try { storedArea = localStorage.getItem(AREA_KEY) || 'all'; } catch { /* ignore */ }
    return {
      urlView,
      filter: ['all', 'cafe', 'restaurant'].includes(type) ? type : 'all',
      service: urlView && svc === 'delivery' ? 'delivery' : null, // pickup / reserve / waitlist are common to every outlet; only the delivery filter exists
      favOnly: !urlView && sf?.favOnly === true,
      offersOnly: urlView ? qp.get('offers') === '1' : sf?.offersOnly === true,
      vegOnly: urlView ? qp.get('veg') === '1' : sf?.vegOnly === true,
      openOnly: urlView ? qp.get('open') === '1' : sf?.openOnly === true,
      query: urlView ? String(qp.get('q') || '').slice(0, 60) : '',
      audit: AUDIT_ENABLED && qp.get('audit') === '1',
      area: urlView ? String(qp.get('area') || 'all').trim().toLowerCase().slice(0, 60) || 'all' : storedArea,
    };
  });
  const [filter, setFilter] = useState(init.filter);
  const [service, setService] = useState(init.service);
  // Restaurants that have switched on home delivery (public list; refreshed every 5 minutes).
  const [deliv, setDeliv] = useState({});
  useEffect(() => {
    let off = false;
    const load = () => axios.get(`${API_BASE_URL}/delivery/places`).then((r) => { if (!off) setDeliv(Object.fromEntries((r.data?.places || []).map((p) => [p.tenantId, p]))); }).catch(() => {});
    load(); const t = setInterval(load, 300000);
    window.addEventListener('px:home-changed', load);
    return () => { off = true; clearInterval(t); window.removeEventListener('px:home-changed', load); };
  }, []);
  const [favOnly, setFavOnly] = useState(init.favOnly);
  const [offersOnly, setOffersOnly] = useState(init.offersOnly);
  const [vegOnly, setVegOnly] = useState(init.vegOnly);
  const [openOnly, setOpenOnly] = useState(init.openOnly);
  const [query, setQuery] = useState(init.query);
  const qNorm = normQ(query);
  const [limit, setLimit] = useState(PAGE);
  const [notification, setNotification] = useState(null);
  const [favs, setFavs] = useState(() => readList(FAV_KEY));
  const sf = useStorefronts();
  const platformStats = usePlatformStats();
  const [hlFilter, setHlFilter] = useState([]);
  const [recent, setRecent] = useState(() => readList(RECENT_KEY));
  const [lastPlace, setLastPlace] = useState(() => { try { const v = JSON.parse(localStorage.getItem('px_last_place') || 'null'); return v && v.tenantId ? v : null; } catch { return null; } });
  const [showAllOffers, setShowAllOffers] = useState(false);
  const [allOffers, setAllOffers] = useState([]);
  const [offersLoading, setOffersLoading] = useState(false);
  const [offersError, setOffersError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [area, setArea] = useState(init.area);
  const [view, setView] = useState('list');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState(() => { try { return localStorage.getItem(SORT_KEY) || 'recommended'; } catch { return 'recommended'; } });
  const [guestName] = useState(readGuestFirstName);
  const [showTop, setShowTop] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const activity = useActivity();
  const trackRef = useRef(null); const catSentRef = useRef(null);
  const [catsStuck, setCatsStuck] = useState(false);
  const [pg, setPg] = useState(0);
  const [swipeSeen, setSwipeSeen] = useState(() => { try { return localStorage.getItem('px_swipe_seen') === '1'; } catch { return false; } });
  const [, setStuck] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searches, setSearches] = useState(() => readList(SEARCHES_KEY));
  // What other guests are searching for this week (anonymous, server-aggregated); fetched once, the first time the search box is used.
  const [trending, setTrending] = useState([]);
  const trendTried = useRef(false);
  const [pos, setPos] = useState(null);
  const [nearMe, setNearMe] = useState(false);
  const [geoMsg, setGeoMsg] = useState('');
  useEffect(() => {
    if (!searchOpen || trendTried.current) return;
    trendTried.current = true;
    fetch(`${BASE_URL}/analytics/trending`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && Array.isArray(j.terms)) setTrending(j.terms.slice(0, 8)); }).catch(() => {});
  }, [searchOpen]);
  const [sheetTenant, setSheetTenant] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const warmChat = useCallback(() => { loadChat().catch(() => { /* offline: retried on open */ }); }, []);
  // Fetch the chat code when the browser is idle (skipped on Data Saver / 2G); the button also warms it on hover or touch.
  useEffect(() => {
    const c = navigator.connection;
    if (c?.saveData || /2g/.test(c?.effectiveType || '')) return undefined;
    const id = window.setTimeout(warmChat, 4500);
    return () => window.clearTimeout(id);
  }, [warmChat]);
  useEffect(() => {
    if (!chatOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [chatOpen]);
  useBackClose([[!!sheetTenant, () => setSheetTenant(null)], [showAllOffers, () => setShowAllOffers(false)], [scanning, () => setScanning(false)], [chatOpen, () => setChatOpen(false)], [joinOpen, () => setJoinOpen(false)]]);
  const [sharedDish, setSharedDish] = useState(null); // { tenant, item|null, loading }
  const sharedHandled = useRef(false);
  const [howHidden, setHowHidden] = useState(() => { try { return localStorage.getItem(HOW_KEY) === '1'; } catch { return false; } });
  const [linkMsg, setLinkMsg] = useState('');
  const linkTimer = useRef(null);
  const auditTimer = useRef(null);
  useEffect(() => () => { clearTimeout(linkTimer.current); clearTimeout(auditTimer.current); }, []);
  const [updatedAt, setUpdatedAt] = useState(() => { const t = readJson(CACHE_KEY, null)?.t; return Number.isFinite(t) ? t : null; });
  const [, setTick] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [pull, setPull] = useState(0);
  const [sugIdx, setSugIdx] = useState(-1);
  const [incompleteOnly, setIncompleteOnly] = useState(false);
  const [auditMsg, setAuditMsg] = useState('');
  const refreshingRef = useRef(false);
  const pullRef = useRef(0);
  const dialogOpenRef = useRef(false);
  // keep the "Updated … ago" label fresh
  useEffect(() => { const id = setInterval(() => setTick((n) => n + 1), 30000); return () => clearInterval(id); }, []);

  const canLocate = typeof navigator !== 'undefined' && !!navigator.geolocation;

  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const hadCache = useRef(tenants.length > 0);
  const menuCtrl = useRef(null);
  // The menu screen is a separate download now; fetch it quietly while the guest browses so tapping a restaurant is instant.
  useEffect(() => {
    const save = navigator.connection?.saveData;
    if (save) return undefined;
    const idle = typeof window.requestIdleCallback === 'function';
    const go = () => { import('./App.jsx').catch(() => {}); };
    const id = idle ? window.requestIdleCallback(go, { timeout: 5000 }) : setTimeout(go, 3500);
    return () => { if (idle) window.cancelIdleCallback(id); else clearTimeout(id); };
  }, []);
  useEffect(() => () => { menuCtrl.current?.abort(); }, []);

  const load = useCallback((signal, silent = false) => {
    if (!silent) { setLoading(true); setLoadError(''); }
    return axios.get(`${BASE_URL}/tenants/active`, { timeout: 10000, headers: { 'Cache-Control': 'no-cache' }, signal })
      .then((res) => {
        if (!alive.current) return;
        const list = normalizeTenants(res.data);
        const sig = JSON.stringify(list);
        const now = Date.now();
        if (sig !== listSig.current) { // an unchanged list keeps the same array: no re-filter / re-render of every card, no storage rewrite
          listSig.current = sig;
          setTenants(list);
          writeJson(CACHE_KEY, { t: now, list });
        }
        setFromCache(false);
        setFresh(true);
        setLoadError('');
        setUpdatedAt(now);
      })
      .catch((err) => {
        if (axios.isCancel(err) || !alive.current) return;
        const raw = readJson(CACHE_KEY, null);
        const cached = normalizeTenants(raw?.list);
        if (cached.length) { setTenants(cached); setFromCache(true); setLoadError(''); if (Number.isFinite(raw?.t)) setUpdatedAt(raw.t); return; }
        if (!silent) { setTenants([]); setLoadError(err?.response?.data?.error || ''); }
      })
      .finally(() => { if (!signal?.aborted && alive.current) setLoading(false); });
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal, hadCache.current);
    return () => ctrl.abort();
  }, [load]);

  // Live updates: open / closed, offers, delivery on/off and menu changes reach this screen about a second after the restaurant makes them,
  // with no refresh. The server sends a content-free "home_changed" ping; each phone waits a random 0-500 ms (so thousands of phones do not
  // hit the server in the same instant) and then re-reads the public list silently.
  useEffect(() => {
    let wait = null;
    const kick = () => {
      if (wait || document.hidden) return;
      wait = setTimeout(() => { wait = null; load(undefined, true); window.dispatchEvent(new Event('px:home-changed')); }, Math.random() * 500);
    };
    const sock = io(SOCKET_BASE_URL, LIVE_SOCKET_OPTS);
    sock.on('connect', () => sock.emit('join_home'));
    sock.on('home_changed', kick);
    const off = onWake(() => { if (!sock.connected) sock.connect(); load(undefined, true); });
    return () => { clearTimeout(wait); off(); sock.removeAllListeners(); sock.disconnect(); };
  }, [load]);

  // Menu index for category / dish search. Loaded once per visit: shortly after the list, or at once when the guest focuses the search box.
  const ensureMenu = useCallback(() => {
    if (menuReq.current) return;
    menuReq.current = true;
    try { const c = JSON.parse(sessionStorage.getItem(MENU_CACHE_KEY) || 'null'); if (c?.data && Date.now() - c.t < 10 * 60 * 1000) return; } catch { /* ignore */ }
    menuCtrl.current = new AbortController();
    axios.get(`${BASE_URL}/tenants/menu-index`, { timeout: 12000, signal: menuCtrl.current.signal })
      .then((res) => {
        if (!alive.current || !res.data || typeof res.data !== 'object') return;
        setMenuLookup(buildMenuLookup(res.data));
        try { sessionStorage.setItem(MENU_CACHE_KEY, JSON.stringify({ t: Date.now(), data: res.data })); } catch { /* ignore */ }
      })
      .catch((err) => { if (!axios.isCancel(err)) menuReq.current = false; }); // search keeps working on names / areas; try again on the next focus
  }, []);
  useEffect(() => {
    if (loading || !tenants.length) return undefined;
    // Data-saver / low-memory phones: fetch the dish index only when the guest actually uses search.
    try { if (navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return undefined; } catch { /* ignore */ }
    // Wait for an idle moment (or 2.5 s at most) so the dish index never competes with first paint.
    const idle = typeof window.requestIdleCallback === 'function';
    const id = idle ? window.requestIdleCallback(ensureMenu, { timeout: 2500 }) : setTimeout(ensureMenu, 2500);
    return () => { if (idle) window.cancelIdleCallback(id); else clearTimeout(id); };
  }, [loading, tenants.length, ensureMenu]);

  // Refresh when the guest comes back to the tab or the connection returns (at most once a minute), and track online state.
  useEffect(() => {
    let last = Date.now();
    const refresh = () => { if (document.hidden || Date.now() - last < 60000) return; last = Date.now(); load(undefined, true); };
    const goOnline = () => { setOnline(true); last = Date.now(); load(undefined, true); };
    const goOffline = () => setOnline(false);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [load]);

  // Remember the guest's filters between visits.
  // (a visit through a shared link doesn't overwrite the guest's own saved filters)
  useEffect(() => { if (!init.urlView) writeJson(FILTERS_KEY, { filter, service, favOnly, offersOnly, vegOnly, openOnly }); }, [init.urlView, filter, service, favOnly, offersOnly, vegOnly, openOnly]);
  // Manual refresh (button + pull-down on touch screens).
  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    setRefreshing(true);
    try { await load(undefined, true); } finally {
      refreshingRef.current = false;
      if (alive.current) setRefreshing(false);
    }
  }, [load]);

  useEffect(() => {
    let startY = null;
    let startX = 0;
    const clear = () => { startY = null; if (pullRef.current) { pullRef.current = 0; setPull(0); } };
    const onStart = (e) => {
      if (e.touches.length !== 1 || window.scrollY > 0 || dialogOpenRef.current || refreshingRef.current) { startY = null; return; }
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
    };
    const onMove = (e) => {
      if (startY == null) return;
      const dy = e.touches[0].clientY - startY;
      const dx = Math.abs(e.touches[0].clientX - startX);
      if (dy <= 0 || dx > dy || window.scrollY > 0) { if (pullRef.current) { pullRef.current = 0; setPull(0); } return; }
      const p = Math.min(1, dy / 90);
      if (p >= 1 ? pullRef.current < 1 : Math.abs(p - pullRef.current) > 0.04) { pullRef.current = p; setPull(p); }
    };
    const onEnd = () => { const ready = pullRef.current >= 1; clear(); if (ready) refresh(); };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });
    window.addEventListener('touchcancel', clear, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', clear);
    };
  }, [refresh]);

  const chooseLang = (next) => { setLang(next); try { localStorage.setItem(LANG_KEY, next); } catch { /* ignore */ } fx.toast(next === 'mr' ? 'भाषा: मराठी' : 'Language: English'); };

  const offersReq = useRef(0);
  const loadAllOffers = async () => {
    // The sheet must open even if a previous request is still running: closing it mid-load and tapping the tag again used
    // to do nothing at all (the early return came before setShowAllOffers(true)).
    setShowAllOffers(true);
    const reqId = (offersReq.current += 1);
    setOffersLoading(true);
    setOffersError('');
    try {
      const res = await axios.get(`${BASE_URL}/offers/current/all?limit=500`, { timeout: 10000 });
      if (reqId !== offersReq.current) return;
      setAllOffers(Array.isArray(res.data?.offers) ? res.data.offers : []);
    } catch (err) {
      if (reqId !== offersReq.current) return;
      setAllOffers([]);
      setOffersError(err?.response?.data?.error || 'Unable to load offers.');
    } finally {
      if (reqId === offersReq.current) setOffersLoading(false);
    }
  };

  // A dismissed banner used to come straight back whenever the restaurant list reloaded (Retry, refresh). Remember the dismissal
  // for the current link; a new notification link shows again.
  const dismissedNote = useRef('');
  // Shared dish link: /?place=<outlet>&dish=<id> -> the restaurant's spot with the 3D preview of that dish.
  useEffect(() => {
    if (sharedHandled.current || !tenants.length) return undefined;
    let qp; try { qp = new URLSearchParams(location.search); } catch { return undefined; }
    const pid = qp.get('place'); const did = qp.get('dish');
    if (!pid) return undefined;
    const tenant = tenants.find((x) => x.tenantId === pid);
    sharedHandled.current = true;
    if (!tenant) return undefined;
    if (!did) { setSheetTenant(tenant); try { const u = new URL(window.location.href); u.searchParams.delete('place'); window.history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); } catch { /* ignore */ } return undefined; }
    setSharedDish({ tenant, item: null, loading: true });
    // Not aborted when `tenants` refreshes (that would leave the sheet loading forever); only ignored after the page is gone.
    axios.get(`${BASE_URL}/menu/${encodeURIComponent(pid)}`, { timeout: 10000 })
      .then((r) => {
        if (!alive.current) return;
        const all = (Array.isArray(r.data) ? r.data : []).filter((m) => m && m.isAvailable !== false);
        const item = all.find((m) => String(m._id) === String(did)) || null;
        setSharedDish({ tenant, item, loading: false, all });
      })
      .catch(() => { if (alive.current) setSharedDish({ tenant, item: null, loading: false, all: [] }); });
    return undefined;
  }, [tenants, location.search]);
  const closeSharedDish = useCallback(() => {
    setSharedDish(null);
    try { const u = new URL(window.location.href); u.searchParams.delete('place'); u.searchParams.delete('dish'); window.history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); } catch { /* ignore */ }
  }, []);

  const viewedPx = useRef('');
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tenantId = params.get('tenantId');
    if (params.get('notification') === '1' && tenantId) {
      if (dismissedNote.current === location.search) return;
      // Report "viewed" once per opened notification link (analytics: reach -> delivered -> clicked -> viewed).
      const px = params.get('px');
      if (px && px.includes(':') && viewedPx.current !== px) {
        viewedPx.current = px;
        const [kind, ...rest] = px.split(':');
        const visitor = (() => { try { let v = localStorage.getItem('px_visitor'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('px_visitor', v); } return v; } catch { return ''; } })();
        const send = (endpoint) => axios.post(`${API_BASE_URL}/push-track`, { tenantId, kind, refId: rest.join(':'), event: 'viewed', endpoint, visitor }).catch(() => {});
        (async () => {
          let endpoint = '';
          try { const reg = await navigator.serviceWorker?.getRegistration?.(); endpoint = (await reg?.pushManager?.getSubscription?.())?.endpoint || ''; } catch { /* anonymous visitor id is used instead */ }
          send(endpoint);
        })();
      }
      const tenant = tenants.find((t) => t.tenantId === tenantId);
      setNotification(tenant ? `Update from ${tenant.name}` : 'You have a restaurant update');
    }
  }, [location.search, tenants]);

  const openTenant = (tenant, src = 'list', service = null) => {
    // Directory selection is not a QR/table scan, so no table number is attached.
    if (!tenant?.tenantId) return;
    // An open from the result list while a search is active is credited to the search (with the phrase), and the search itself is sent first.
    const fromSearch = src === 'list' && qNorm.length >= 2;
    if (fromSearch) sendSearchNow();
    track(tenant.tenantId, 'open', fromSearch ? 'search' : src, fromSearch ? { q: qNorm } : undefined);
    setRecent((prev) => {
      const next = [tenant.tenantId, ...prev.filter((id) => id !== tenant.tenantId)].slice(0, 8);
      writeList(RECENT_KEY, next);
      return next;
    });
    const svc = ['reservation', 'waitlist', 'pickup', 'delivery'].includes(service) ? `&service=${service}` : '';
    navigate(`/${encodeURIComponent(tenant.tenantId)}?entry=home${svc}`);
  };

  const toggleFav = (id, el) => {
    if (!favs.includes(id)) { track(id, 'save'); fx.like(el); fx.toast(lang === 'mr' ? `जतन केले · तुमच्या यादीत ${favs.length + 1}` : `Saved · ${favs.length + 1} in your list`); }
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      writeList(FAV_KEY, next);
      return next;
    });
  };

  const minuteKey = Math.floor(Date.now() / 60000); // re-evaluates "Open now" every minute (the page re-renders every 30 s)
  const filtered = useMemo(() => {
    const q = normQ(query);
    const list = tenants.filter((t) => {
      if (hlFilter.length && !hlFilter.every((h) => (sf.stores[t.tenantId]?.highlights || []).includes(h))) return false;
      const cafe = isCafe(t);
      if (filter === 'cafe' && !cafe) return false;
      if (filter === 'restaurant' && cafe) return false;
      if (service === 'delivery' ? !deliv[t.tenantId] : (service && (t.config?.customerFeatures || {})[service] === false)) return false;
      if (favOnly && !favs.includes(t.tenantId)) return false;
      if (offersOnly && !(t.activeOffers || []).length) return false;
      if (vegOnly && t.config?.onlyVeg !== true) return false;
      if (init.audit && incompleteOnly && !listingGaps(t).length) return false;
      if (openOnly && openStatus(t.hours, minuteKey * 60000)?.state !== 'open') return false;
      if (area !== 'all' && areaOf(t).toLowerCase() !== area) return false;
      return !q || !!matchWhy(t, q, menuLookup);
    });
    // With Near me on, distance is the tie-breaker for every sort, and the sole order for "Recommended".
    const dist = (t) => (nearMe && pos ? (distanceKm(pos, t) ?? 1e9) : 0);
    if (sort === 'az') list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    else if (sort === 'offers') list.sort((a, b) => ((b.activeOffers?.length || 0) - (a.activeOffers?.length || 0)) || (dist(a) - dist(b)));
    else if (sort === 'saved') list.sort((a, b) => (Number(favs.includes(b.tenantId)) - Number(favs.includes(a.tenantId))) || (dist(a) - dist(b)));
    else if (nearMe && pos) list.sort((a, b) => dist(a) - dist(b));
    else {
      // recommended: featured placements first, then outlets that are open (or have no hours on file) before ones known to be closed
      const closedRank = (t) => (openStatus(t.hours, minuteKey * 60000)?.state === 'closed' ? 1 : 0);
      list.sort((a, b) => Number(isFeatured(b)) - Number(isFeatured(a)) || closedRank(a) - closedRank(b));
    }
    return list;
  }, [tenants, filter, service, favOnly, offersOnly, vegOnly, incompleteOnly, init.audit, openOnly, minuteKey, favs, query, menuLookup, area, nearMe, pos, sort, hlFilter, sf.stores, deliv]);

  useEffect(() => {
    const onScroll = () => { setShowTop(window.scrollY > 520); setStuck(window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const chooseSort = (v) => { setSort(v); try { localStorage.setItem(SORT_KEY, v); } catch { /* ignore */ } const lab = { recommended: tr.sortRec, az: tr.sortAz, offers: tr.sortOffers, saved: tr.sortSaved }[v]; if (lab) fx.toast(`${tr.sort}: ${lab}`); };
  const rememberSearch = (term) => {
    const t = String(term || '').trim();
    if (t.length < 2) return;
    const next = [t, ...searches.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 5);
    setSearches(next); writeList(SEARCHES_KEY, next);
  };

  // Autocomplete: places, menu categories and dishes (with how many places serve them), then areas. Prefix matches rank first.
  const suggestions = useMemo(() => {
    const q = qNorm;
    if (!q) return [];
    const places = [];
    const areas = new Map();
    const cats = new Map();
    const dishes = new Map();
    const bump = (map, lc, raw, seen, tname, tn) => {
      if (seen.has(lc)) return;
      seen.add(lc);
      const cur = map.get(lc) || { kind: '', text: raw, n: 0, names: [], rank: lc.startsWith(q) ? 0 : 1 };
      cur.n += 1;
      if (tname && cur.names.length < 3) { cur.names.push(tname); (cur.ts || (cur.ts = [])).push(tn); }
      map.set(lc, cur);
    };
    for (const t of tenants) {
      const name = String(t.name || '').trim();
      const ln = normQ(name);
      if (name && ln.includes(q) && ln !== q) places.push({ kind: 'place', text: name, sub: areaOf(t), cafe: isCafe(t), rank: ln.startsWith(q) ? 0 : 1 });
      const a = areaOf(t);
      const la = normQ(a);
      if (a && la.includes(q) && la !== q && !areas.has(la)) areas.set(la, { kind: 'area', text: a, rank: la.startsWith(q) ? 0 : 1 });
      const m = menuLookup?.map.get(t.tenantId);
      if (m) {
        const seenC = new Set();
        const seenD = new Set();
        for (const c of m.cats) if (c.lc.includes(q)) bump(cats, c.lc, c.raw, seenC, t.name, t);
        for (const d of m.dishes) if (d.lc.includes(q)) bump(dishes, d.lc, d.raw, seenD, t.name, t);
      }
    }
    const byRank = (x, y) => x.rank - y.rank || (y.n || 0) - (x.n || 0) || x.text.localeCompare(y.text);
    const out = [
      ...places.sort(byRank).slice(0, 3),
      ...[...dishes.values()].sort(byRank).slice(0, 4).map((c) => ({ ...c, kind: 'dish' })),
      ...[...cats.values()].sort(byRank).slice(0, 2).map((c) => ({ ...c, kind: 'category' })),
      ...[...areas.values()].sort(byRank).slice(0, 2),
    ];
    // Typo tolerance: with few exact hits, add the closest dishes / categories by edit distance, each with the places that serve it.
    if (q.length >= 3 && out.filter((x) => x.kind !== 'area').length < 2) {
      const max = q.length <= 4 ? 1 : 2;
      const fz = new Map();
      for (const t of tenants) {
        const m = menuLookup?.map.get(t.tenantId);
        if (!m) continue;
        for (const d of [...m.dishes, ...m.cats]) {
          if (d.lc.includes(q) || fz.has(d.lc) && fz.get(d.lc).ts.some((x) => x.tenantId === t.tenantId)) continue;
          const words = [d.lc, ...d.lc.split(' ').filter((w) => w.length >= 3)];
          const dist = Math.min(...words.map((w) => levDist(q, w)));
          if (dist > max) continue;
          const cur = fz.get(d.lc) || { kind: 'fuzzy', text: d.raw, n: 0, ts: [], d: dist };
          cur.n += 1; if (cur.ts.length < 3) cur.ts.push(t);
          fz.set(d.lc, cur);
        }
      }
      out.push(...[...fz.values()].sort((x, y) => x.d - y.d || y.n - x.n).slice(0, 4));
    }
    return out;
  }, [tenants, qNorm, menuLookup, tr]);
  const showSug = searchOpen && query.trim().length > 0 && suggestions.length > 0;

  // Typos / near misses: when nothing matches, offer the closest place, area, category or dish (edit distance, not a guess).
  const didYouMean = useMemo(() => {
    const q = qNorm;
    if (q.length < 3 || filtered.length > 0) return '';
    const lev = (a, b) => {
      if (Math.abs(a.length - b.length) > 3) return 9;
      let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
      return prev[b.length];
    };
    const max = q.length <= 4 ? 1 : 2;
    let best = null;
    const consider = (raw) => {
      const text = String(raw || '').trim(); if (!text) return;
      const lc = normQ(text);
      const parts = [lc, ...lc.split(' ').filter((w) => w.length >= 3)];      // the whole phrase or any single word of it
      for (const p of parts) { const d = lev(q, p); if (d <= max && (!best || d < best.d)) best = { d, text }; }
    };
    for (const t of tenants) {
      consider(t.name); consider(areaOf(t));
      const m = menuLookup?.map.get(t.tenantId);
      if (m) { for (const c of m.cats) consider(c.raw); for (const d of m.dishes) consider(d.raw); }
    }
    return best && normQ(best.text) !== q ? best.text : '';
  }, [tenants, qNorm, menuLookup, filtered.length]);

  const [listening, setListening] = useState(false);
  const [hearing, setHearing] = useState(false);       // the browser has detected speech (bars get livelier)
  const [interim, setInterim] = useState('');          // what has been heard so far, shown live in the bar
  const recRef = useRef(null);
  const speechCtor = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  const endVoice = () => { setListening(false); setHearing(false); setInterim(''); recRef.current = null; };
  const stopVoice = () => { try { recRef.current?.stop(); } catch { /* ignore */ } endVoice(); };
  const startVoice = () => {
    if (!speechCtor || listening) return;
    try {
      const rec = new speechCtor();
      rec.lang = lang === 'mr' ? 'mr-IN' : 'en-IN'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
      rec.onspeechstart = () => setHearing(true);
      rec.onspeechend = () => setHearing(false);
      rec.onresult = (e) => {
        let text = '';
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0]?.transcript || '';
        const fin = e.results[e.results.length - 1]?.isFinal;
        text = text.replace(/[.!?]+$/, '').trim();
        if (fin && text) { setQuery(text); setSearchOpen(true); setInterim(''); } else setInterim(text);
      };
      rec.onend = endVoice; rec.onerror = endVoice;
      recRef.current = rec;
      setListening(true); rec.start();
      try { navigator.vibrate?.(12); } catch { /* ignore */ }
    } catch { endVoice(); }
  };
  useEffect(() => () => { try { recRef.current?.abort(); } catch { /* ignore */ } }, []);
  // The search that the current results answer: sent once the guest stops typing (and straight away when they open a result).
  const sendSearchNow = () => {
    if (qNorm.length < 2) return;
    trackSearch(qNorm, filtered.slice(0, 12).map((t) => ({ id: t.tenantId, w: matchWhy(t, qNorm, menuLookup)?.w || 'name' })), filtered.length);
  };
  useEffect(() => {
    if (qNorm.length < 2 || loading || !tenants.length) return undefined;
    const id = setTimeout(sendSearchNow, 1300);
    return () => clearTimeout(id);
  }, [qNorm, filtered, loading, tenants.length, menuLookup]); // eslint-disable-line react-hooks/exhaustive-deps
  const pickSuggestion = (text) => { setQuery(text); rememberSearch(text); setSearchOpen(false); setSugIdx(-1); };

  // Area chips are built from the real outlets (counts respect the other filters, not the area itself).
  const areaChips = useMemo(() => {
    const q = normQ(query);
    const counts = new Map();
    for (const t of tenants) {
      const a = areaOf(t); if (!a) continue;
      const cafe = isCafe(t);
      if (filter === 'cafe' && !cafe) continue;
      if (filter === 'restaurant' && cafe) continue;
      if (service === 'delivery' ? !deliv[t.tenantId] : (service && (t.config?.customerFeatures || {})[service] === false)) continue;
      if (favOnly && !favs.includes(t.tenantId)) continue;
      if (offersOnly && !(t.activeOffers || []).length) continue;
      if (vegOnly && t.config?.onlyVeg !== true) continue;
      if (init.audit && incompleteOnly && !listingGaps(t).length) continue;
      if (openOnly && openStatus(t.hours, minuteKey * 60000)?.state !== 'open') continue;
      if (q && !matchWhy(t, q, menuLookup)) continue;
      const k = a.toLowerCase(); const cur = counts.get(k) || { key: k, label: a, n: 0 };
      cur.n += 1; counts.set(k, cur);
    }
    const list = [...counts.values()].sort((x, y) => y.n - x.n || x.label.localeCompare(y.label));
    if (area !== 'all' && !counts.has(area)) list.unshift({ key: area, label: area.replace(/\b\w/g, (c) => c.toUpperCase()), n: 0 });
    return list;
  }, [tenants, filter, service, favOnly, offersOnly, vegOnly, incompleteOnly, init.audit, openOnly, minuteKey, favs, query, menuLookup, area, deliv]);

  const chooseArea = (key) => { setArea(key); try { localStorage.setItem(AREA_KEY, key); } catch { /* ignore */ } };

  const geoReq = useRef(0);
  const toggleNear = () => {
    // geoMsg holds a translation KEY (not text), so the message follows the language toggle
    if (nearMe || geoMsg === 'finding') { geoReq.current += 1; setNearMe(false); setGeoMsg(''); return; }
    if (!navigator.geolocation) { setGeoMsg('locNA'); return; }
    setGeoMsg('finding');
    const reqId = (geoReq.current += 1);
    navigator.geolocation.getCurrentPosition(
      (p) => { if (reqId !== geoReq.current) return; setPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setNearMe(true); setGeoMsg(''); },
      (err) => { if (reqId === geoReq.current) setGeoMsg(err?.code === 1 ? 'locDenied' : err?.code === 3 ? 'locTimeout' : 'locBusy'); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 120000 }
    );
  };

  const locateOnly = () => {
    if (geoMsg === 'finding') return;
    if (!navigator.geolocation) { setGeoMsg('locNA'); return; }
    setGeoMsg('finding');
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setGeoMsg(''); },
      (err) => { setGeoMsg(err?.code === 1 ? 'locDenied' : err?.code === 3 ? 'locTimeout' : 'locBusy'); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 120000 }
    );
  };

  // Any filter change goes back to the first page.
  useEffect(() => { try { trackRef.current?.scrollTo({ left: 0, behavior: 'auto' }); } catch { /* ignore */ } setPg(0); }, [filter, service, favOnly, offersOnly, vegOnly, openOnly, incompleteOnly, query, area, nearMe, sort]);
  useEffect(() => { setLimit(PAGE); }, [filter, service, favOnly, offersOnly, vegOnly, openOnly, incompleteOnly, query, area, nearMe, sort]);


  const byId = useMemo(() => new Map(tenants.map((t) => [t.tenantId, t])), [tenants]);
  // Ads can be aimed at a city: use the city most of the listed places are in.
  const adCity = useMemo(() => { const c = {}; let best = ''; for (const t of tenants) { const k = String(t.address?.city || '').trim(); if (k) { c[k] = (c[k] || 0) + 1; if (!best || c[k] > c[best]) best = k; } } return best; }, [tenants]);

  const dealCards = useMemo(() => filtered.flatMap((t) => (t.activeOffers || []).filter((o) => o && o._id).map((o) => ({ ...o, _tenant: t }))).slice(0, 14), [filtered]);
  const totalOffers = useMemo(() => tenants.reduce((n, t) => n + (Array.isArray(t.activeOffers) ? t.activeOffers.length : 0), 0), [tenants]);

  const featuredList = useMemo(() => tenants.filter(isFeatured), [tenants]);
  const stats = useMemo(() => ({
    pickup: tenants.filter((t) => t.config?.customerFeatures?.pickup !== false).length,
    reserve: tenants.filter((t) => t.config?.customerFeatures?.reservation !== false).length,
  }), [tenants]);
  // Hidden when every outlet is flagged pure-veg (the schema default is true, so the flag may simply never have been set) - a filter that keeps everything is noise and could mislabel non-veg places.
  const anyVeg = useMemo(() => tenants.some((t) => t.config?.onlyVeg === true) && tenants.some((t) => t.config?.onlyVeg !== true), [tenants]);
  const anyHours = useMemo(() => tenants.some((t) => openStatus(t.hours, minuteKey * 60000)), [tenants, minuteKey]);
  const openCount = useMemo(() => tenants.filter((t) => openStatus(t.hours, minuteKey * 60000)?.state === 'open').length, [tenants, minuteKey]);
  // A saved Offers / Pure-veg filter that no longer matches anything would show an empty list with no visible chip to turn off.
  useEffect(() => {
    // Only judge a saved filter against live data: an older cached list (no hours / offers yet) must not wipe the guest's choice.
    if (loading || !fresh || !tenants.length) return;
    if (offersOnly && totalOffers === 0) setOffersOnly(false);
    if (vegOnly && !anyVeg) setVegOnly(false);
    if (openOnly && !anyHours) setOpenOnly(false);
  }, [loading, fresh, tenants.length, offersOnly, vegOnly, openOnly, totalOffers, anyVeg, anyHours]);

  const surprise = () => {
    if (!filtered.length) return;
    openTenant(filtered[Math.floor(Math.random() * filtered.length)], 'surprise');
  };

  const hour = istHour();
  const greeting = hour < 12 ? tr.morning : hour < 17 ? tr.afternoon : tr.evening;
  const greetingLine = guestName ? `${greeting}, ${guestName}` : greeting;
  const visible = filtered.slice(0, limit);
  const resetFilters = () => { setFilter('all'); setService(null); setFavOnly(false); setOffersOnly(false); setVegOnly(false); setOpenOnly(false); setIncompleteOnly(false); setQuery(''); chooseArea('all'); };
  const activeFilterCount = (openOnly ? 1 : 0) + (offersOnly ? 1 : 0) + (vegOnly ? 1 : 0) + hlFilter.length + (area !== 'all' || nearMe ? 1 : 0) + (sort !== 'recommended' ? 1 : 0);
  const hasFilters = hlFilter.length > 0 || filter !== 'all' || service || favOnly || offersOnly || vegOnly || openOnly || incompleteOnly || query || area !== 'all';
  const hasMore = filtered.length > limit;
  const showFeatured = !loading && !hasFilters && view === 'list' && featuredList.length > 0;
  const showHow = !howHidden && !loading && tenants.length > 0 && !hasFilters && !recent.length && !favs.length;
  const hideHow = () => { setHowHidden(true); try { localStorage.setItem(HOW_KEY, '1'); } catch { /* ignore */ } };
  const ownerCtaOk = /^(https?:|mailto:|tel:)/i.test(OWNER_CTA_URL);
  const auditRows = useMemo(() => (init.audit ? tenants.map((t) => ({ name: t.name || t.tenantId, gaps: listingGaps(t) })).filter((r) => r.gaps.length) : []), [init.audit, tenants]);
  const copyAudit = async () => {
    const text = auditRows.length ? auditRows.map((r) => `${r.name} — ${r.gaps.join(', ')}`).join('\n') : 'All listings are complete';
    try {
      await navigator.clipboard.writeText(text);
      setAuditMsg('Report copied');
    } catch { setAuditMsg('Copy not available'); }
    clearTimeout(auditTimer.current);
    auditTimer.current = setTimeout(() => setAuditMsg(''), 2200);
  };

  // Link to exactly this filtered view - owners share it on Instagram / WhatsApp, guests land on the same list.
  const viewLink = () => {
    const p = new URLSearchParams();
    if (query.trim()) p.set('q', query.trim().slice(0, 60));
    if (filter !== 'all') p.set('type', filter);
    if (service) p.set('service', service);
    if (area !== 'all') p.set('area', area);
    if (offersOnly) p.set('offers', '1');
    if (vegOnly) p.set('veg', '1');
    if (openOnly) p.set('open', '1');
    const qs = p.toString();
    return `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ''}`;
  };
  const shareView = async () => {
    const url = viewLink();
    try {
      if (navigator.share) { await navigator.share({ title: 'Pratyeksha', url }); return; }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setLinkMsg(tr.linkCopied);
        clearTimeout(linkTimer.current);
        linkTimer.current = setTimeout(() => setLinkMsg(''), 2200);
      }
    } catch { /* cancelled or blocked - nothing to do */ }
  };

  // Category bar sticks under the search dock; its compact look switches on once it is pinned.
  useEffect(() => {
    const dock = document.querySelector('.pxh-searchdock'); const root = document.documentElement;
    const dh = () => Math.round(dock ? dock.getBoundingClientRect().height : 60);
    const setH = () => root.style.setProperty('--pxh-dock-h', `${dh()}px`);
    setH(); let ro; if (dock && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(setH); ro.observe(dock); }
    const sEl = catSentRef.current; let io;
    if (sEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([e]) => setCatsStuck(!e.isIntersecting && e.boundingClientRect.top < dh()), { rootMargin: `-${dh()}px 0px 0px 0px` });
      io.observe(sEl);
    }
    return () => { ro?.disconnect(); io?.disconnect(); root.style.removeProperty('--pxh-dock-h'); };
  }, [loading, view]);
  const trackStep = () => { const el = trackRef.current; const c = el?.querySelector('.pxh-card'); return c ? c.offsetWidth + 12 : (el?.clientWidth || 300); };
  const goPage = (d) => { const el = trackRef.current; if (el) el.scrollBy({ left: d * trackStep(), behavior: 'smooth' }); };
  const onTrackScroll = (e) => {
    const el = e.currentTarget; const st = trackStep();
    setPg(Math.round(el.scrollLeft / st));
    if (el.scrollLeft > 10 && !swipeSeen) { setSwipeSeen(true); try { localStorage.setItem('px_swipe_seen', '1'); } catch { /* ignore */ } }
    if (hasMore && el.scrollLeft + el.clientWidth > el.scrollWidth - st * 1.3) setLimit((n) => n + PAGE);
  };

  // Infinite scroll: load the next page when the sentinel nears the viewport (the "+N more" button stays as a fallback).
  const sentinelRef = useRef(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) setLimit((n) => n + PAGE); }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, limit, view, loading]);

  // Dialogs: Escape closes them and the page behind stops scrolling.
  const dialogOpen = !!sheetTenant || showAllOffers || scanning;
  useEffect(() => {
    if (!dialogOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') { setSheetTenant(null); setShowAllOffers(false); setScanning(false); } };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [dialogOpen]);
  dialogOpenRef.current = dialogOpen;
  const sheetRef = useRef(null);
  const offersRef = useRef(null);
  useFocusTrap(!!sheetTenant, sheetRef);
  useFocusTrap(showAllOffers, offersRef);
  // Keep the page from scrolling behind an open sheet.
  useEffect(() => {
    if (!sheetTenant && !showAllOffers) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [sheetTenant, showAllOffers]);

  return (
    <main style={{ minHeight: '100dvh', background: 'radial-gradient(900px 420px at 50% -10%, rgba(211,191,162,.10), transparent 60%), #0e0e0e', color: '#fff', fontFamily: '-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif', textAlign: 'left', boxShadow: '0 0 0 100vmax #0e0e0e', clipPath: 'inset(0 -100vmax)' }}>
      <style>{css}</style>
      {(pull > 0 || refreshing) && (
        <div aria-hidden="true" style={{ position: 'fixed', top: 'calc(env(safe-area-inset-top, 0px) + 10px)', left: '50%', zIndex: 1200, pointerEvents: 'none', transform: `translate(-50%, ${refreshing ? 0 : Math.round(pull * 22) - 22}px)`, opacity: refreshing ? 1 : pull, display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 20, background: 'rgba(20,20,20,.94)', border: '1px solid rgba(211,191,162,.3)', color: GOLD, fontSize: 11, fontWeight: 800 }}>
          <RotateCcw size={13} className={refreshing ? 'pxh-spin' : undefined} style={refreshing ? undefined : { transform: `rotate(${Math.round(pull * 270)}deg)` }} />
          {refreshing ? tr.refreshing : pull >= 1 ? tr.releaseHint : tr.pullHint}
        </div>
      )}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: 'calc(14px + env(safe-area-inset-top, 0px)) 16px 28px' }}>

        {/* ── Top bar: install · logo · scan · offers ── */}
        {/* ── Greeting + search ── */}
        <section className="pxh-hero pxb-hero">
          <div className="pxb-row">
            <div className={`pxh-eyebrow ${lang === 'mr' ? 'mr' : 'en'}`}>
              <TimeGreeting lang={lang} name={guestName || ''} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto' }}>
              <button type="button" className="pxh-lang" onClick={() => chooseLang(lang === 'en' ? 'mr' : 'en')} aria-label={lang === 'en' ? 'मराठी' : 'English'}>
                <Languages size={14} strokeWidth={2} /><span>{lang === 'en' ? 'मराठी' : 'English'}</span>
              </button>
              <PwaInstallButton kind="customer" compact />
              <PrefsMenu lang={lang} /><CustomerExtras lang={lang} banner={false} topButton={false} toasts />
            </div>
          </div>
          <div className="pxb-logocard"><video className="pxb-logovid" src="/pratyeksha-logo.mp4" poster={logo} autoPlay loop muted playsInline preload="auto" controls={false} disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-label="Pratyeksha" onContextMenu={(e) => e.preventDefault()} /></div>
          {init.audit && !loading && tenants.length > 0 && (
            <div role="region" aria-label="Listing audit" style={{ marginTop: 12, padding: '10px 12px', border: '1px solid rgba(211,191,162,.4)', background: 'rgba(211,191,162,.08)', borderRadius: 14, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, fontSize: 11.5, color: 'rgba(255,255,255,.8)' }}>
              <b style={{ color: '#d3bfa2' }}>Audit mode</b>
              <span>{auditRows.length} of {tenants.length} listings incomplete</span>
              <span style={{ flex: 1 }} />
              <button type="button" className={`pxh-area${incompleteOnly ? ' on' : ''}`} aria-pressed={incompleteOnly} onClick={() => setIncompleteOnly(!incompleteOnly)}>{incompleteOnly ? 'Show all' : 'Only incomplete'}</button>
              <button type="button" className="pxh-area" onClick={copyAudit}>Copy report</button>
              {auditMsg && <span role="status" style={{ color: '#d3bfa2' }}>{auditMsg}</span>}
            </div>
          )}
        </section>


        {/* ── Search: first thing under the header, pinned while scrolling ── */}
        <div className="pxh-searchdock">
          <div className={`pxs${listening ? ' is-listening' : ''}${hearing ? ' is-hearing' : ''}`}>
            <div className="pxs-box">
              <Search size={17} className="pxs-ic" aria-hidden="true" />
              <input value={query} onFocus={() => { setSearchOpen(true); ensureMenu(); }} onBlur={() => { rememberSearch(query); setTimeout(() => setSearchOpen(false), 150); }} onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && showSug) { e.preventDefault(); setSugIdx((i) => (i + 1) % suggestions.length); }
                else if (e.key === 'ArrowUp' && showSug) { e.preventDefault(); setSugIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1)); }
                else if (e.key === 'Escape' && showSug) { e.preventDefault(); setSearchOpen(false); setSugIdx(-1); }
                else if (e.key === 'Enter') {
                  if (showSug && sugIdx >= 0 && suggestions[sugIdx]) { e.preventDefault(); pickSuggestion(suggestions[sugIdx].text); } else rememberSearch(query);
                  e.currentTarget.blur();
                }
              }} onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); setSugIdx(-1); }} placeholder={listening ? '' : (typeof window !== 'undefined' && window.innerWidth < 360 ? tr.searchPhShort : tr.searchPh)} aria-label={tr.search}
                role="combobox" aria-expanded={showSug} aria-controls="pxh-sug" aria-autocomplete="list" aria-activedescendant={showSug && sugIdx >= 0 ? `pxh-sug-${sugIdx}` : undefined} />
              {listening && (
                <div className="pxs-live" role="status" aria-live="polite">
                  <span className="pxs-wave" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
                  <span className="pxs-say">{interim || (hearing ? tr.hearing : tr.listening)}</span>
                </div>
              )}
              {query && !listening && <button type="button" className="pxs-x" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}
              {speechCtor && (
                <button type="button" className={`pxs-mic${listening ? ' on' : ''}`} onClick={listening ? stopVoice : startVoice} aria-pressed={listening} aria-label={listening ? tr.stopListening : tr.voice} title={listening ? tr.stopListening : tr.voice}>
                  <span className="pxs-ring" aria-hidden="true" /><span className="pxs-ring r2" aria-hidden="true" />
                  {listening ? <Square size={13} fill="currentColor" /> : <Mic size={18} />}
                </button>
              )}
              {showSug && (
                <div id="pxh-sug" role="listbox" aria-label={tr.suggestions} className="pxs-sug">
                  {suggestions.map((sg, i) => (
                    <div role="option" id={`pxh-sug-${i}`} key={`${sg.kind}-${sg.text}`} aria-selected={i === sugIdx} className={`pxs-row${i === sugIdx ? ' on' : ''}`} onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setSugIdx(i)}>
                      {(i === 0 || suggestions[i - 1].kind !== sg.kind) && <div className="pxs-grp">{{ place: tr.sugPlaces, category: tr.sugCategory, dish: tr.sugDishes, area: tr.sugArea, fuzzy: tr.sugClose }[sg.kind]}</div>}
                      <div className="pxs-line">
                        <button type="button" className="pxs-main" onClick={() => pickSuggestion(sg.text)}>
                          <span className="pxs-ico">{sg.kind === 'area' ? <MapPin size={14} /> : sg.kind === 'category' ? <LayoutGrid size={14} /> : (sg.kind === 'dish' || sg.kind === 'fuzzy') ? <Sparkles size={14} /> : sg.cafe ? <Coffee size={14} /> : <UtensilsCrossed size={14} />}</span>
                          <span className="pxs-t"><Hl text={sg.text} q={qNorm} /></span>
                          <span className="pxs-sub">{sg.kind === 'place' || sg.kind === 'area' ? sg.sub : (sg.n > 1 ? `${sg.n} ${tr.places}` : '')}</span>
                        </button>
                        {(sg.kind === 'dish' || sg.kind === 'category' || sg.kind === 'fuzzy') && sg.ts?.length > 0 && (
                          <div className="pxs-at">
                            <span>{tr.servedAt}</span>
                            {sg.ts.map((t) => <button type="button" key={t.tenantId} onClick={() => { setSearchOpen(false); rememberSearch(sg.text); openTenant(t, 'search'); }}>{t.name}</button>)}
                            {sg.n > sg.ts.length && <button type="button" className="more" onClick={() => pickSuggestion(sg.text)}>+{sg.n - sg.ts.length}</button>}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button type="button" className={`pxs-sur pxs-flt${activeFilterCount ? ' has' : ''}`} onClick={() => setFilterOpen(true)} aria-haspopup="dialog" aria-label={activeFilterCount ? `Filters, ${activeFilterCount} on` : 'Filters'} title="Filters"><ListFilter size={18} />{activeFilterCount > 0 && <b className="pxs-fn">{activeFilterCount}</b>}</button>
            <button type="button" className="pxs-sur" onClick={surprise} disabled={!filtered.length} aria-label={tr.surprise} title={tr.surprise}><Shuffle size={18} /></button>
          </div>
        {query.trim() && didYouMean && (
          <div role="status" style={{ marginTop: 10, fontSize: 12.5, color: 'rgba(255,255,255,.6)' }}>
            {tr.didYouMean} <button type="button" onClick={() => { setQuery(didYouMean); setSearchOpen(false); }} style={{ background: 'transparent', border: 0, color: GOLD, fontWeight: 800, fontSize: 12.5, cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>{didYouMean}</button>?
          </div>
        )}
        </div>


        {(fromCache || !online) && (
          <div role="status" style={{ marginTop: 14, padding: '9px 14px', border: '1px solid rgba(211,191,162,.18)', background: 'rgba(211,191,162,.05)', borderRadius: 14, display: 'flex', gap: 9, alignItems: 'center', fontSize: 11.5, color: 'rgba(255,255,255,.7)' }}>
            <WifiOff size={14} color={GOLD} /> {fromCache ? tr.offlineCached : tr.offline}
          </div>
        )}

        {notification && (
          <div style={{ marginTop: 14, padding: '11px 14px', border: '1px solid rgba(211,191,162,.18)', background: 'rgba(211,191,162,.06)', borderRadius: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
            <img src="/notification-icon.png" alt="Pratyeksha" width={34} height={34} style={{ borderRadius: 10, flexShrink: 0, display: 'block' }} />
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.78)', flex: 1 }}>{notification}</div>
            <button type="button" onClick={() => { dismissedNote.current = location.search; setNotification(null); }} aria-label="Dismiss" style={{ border: 0, background: 'transparent', color: GOLD, cursor: 'pointer', display: 'flex' }}><X size={15} /></button>
          </div>
        )}




        {searchOpen && !query && (searches.length > 0 || trending.length > 0 || menuLookup?.top.length > 0) && (
          <div className="pxh-qs">
        {searchOpen && !query && searches.length > 0 && (
          <div className="pxh-areas pxh-qrow" role="list" aria-label="Recent searches">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 800, letterSpacing: 1.4, color: 'rgba(255,255,255,.4)', textTransform: 'uppercase', flex: '0 0 auto' }}><History size={12} /> {tr.recent}</span>
            {searches.map((t) => (
              <button type="button" key={t} role="listitem" className="pxh-area" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQuery(t); setSearchOpen(false); }}>{t}</button>
            ))}
            <button type="button" className="pxh-area" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSearches([]); writeList(SEARCHES_KEY, []); }} aria-label={tr.clearRecent}><X size={11} /> {tr.clearRecent}</button>
          </div>
        )}

        {searchOpen && !query && trending.length > 0 && (
          <div className="pxh-areas pxh-qrow" role="list" aria-label={tr.trending}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 800, letterSpacing: 1.4, color: 'rgba(255,255,255,.4)', textTransform: 'uppercase', flex: '0 0 auto' }}><TrendingUp size={12} /> {tr.trending}</span>
            {trending.slice(0, 8).map((t) => (
              <button type="button" key={t} role="listitem" className="pxh-area" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQuery(t); setSearchOpen(false); }}>{t}</button>
            ))}
          </div>
        )}

        {searchOpen && !query && menuLookup?.top.length > 0 && (
          <div className="pxh-areas pxh-qrow" role="list" aria-label={tr.browseMenu}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 800, letterSpacing: 1.4, color: 'rgba(255,255,255,.4)', textTransform: 'uppercase', flex: '0 0 auto' }}><LayoutGrid size={12} /> {tr.browseMenu}</span>
            {menuLookup.top.map((c) => (
              <button type="button" key={c.label} role="listitem" className="pxh-area" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQuery(c.label); setSearchOpen(false); }}>{c.label} <span style={{ opacity: .55 }}>{c.n}</span></button>
            ))}
          </div>
        )}

          </div>
        )}

        {/* ── Welcome back: the place the guest last ordered from ── */}
        {(() => {
          if (!lastPlace) return null;
          const place = tenants.find((x) => x.tenantId === lastPlace.tenantId);
          if (!place) return null;
          return (
            <div className="pxh-welcome" role="region" aria-label={tr.welcomeBack}>
              <div className="pxh-welcome-ico"><History size={18} /></div>
              <div className="pxh-welcome-txt"><small>{tr.welcomeBack}</small><b>{(lang === 'mr' && place.name_mr) || place.name || lastPlace.name}</b></div>
              <button type="button" className="pxh-btn" onClick={() => openTenant(place, 'resume')}>{tr.pickUp} <ChevronRight size={14} /></button>
              <button type="button" className="pxh-welcome-x" aria-label={tr.dismiss} onClick={() => { setLastPlace(null); try { localStorage.removeItem('px_last_place'); } catch { /* blocked */ } }}><X size={14} /></button>
            </div>
          );
        })()}

        {/* ── Sponsored: top banner and category sponsor (Master Admin → Finance → Ads) ── */}
        {!qNorm && (
          <div style={{ display: 'grid', gap: 8, margin: '4px 0 12px' }}>
            <AdSlot slot="home_top" city={adCity} tone="dark" />
            <AdSlot slot="home_category" city={adCity} tone="dark" />
          </div>
        )}

        {/* ── Categories: square glass tiles, scroll sideways. Other filters live in the Filters sheet. ── */}
        <div ref={catSentRef} aria-hidden="true" style={{ height: 1, marginBottom: -1 }} />
        <div className={`pxh-cats${catsStuck ? ' stuck' : ''}`} role="toolbar" aria-label="Categories">
          {[
            ['all', LayoutGrid, tr.all, filter === 'all' && !service && !favOnly && !offersOnly && !vegOnly && !openOnly, resetFilters],
            ['cafe', Coffee, tr.cafe, filter === 'cafe', () => setFilter(filter === 'cafe' ? 'all' : 'cafe')],
            ['restaurant', UtensilsCrossed, tr.dine, filter === 'restaurant', () => setFilter(filter === 'restaurant' ? 'all' : 'restaurant')],
            ['delivery', Bike, tr.delivery, service === 'delivery', () => setService(service === 'delivery' ? null : 'delivery')],
            ['saved', Heart, tr.saved, favOnly, () => setFavOnly(!favOnly)],
            ['activity', History, lang === 'mr' ? 'इतिहास' : 'Activity', activityOpen, () => setActivityOpen(true)],
          ].map(([id, Ico, label, on, fn]) => (
            <motion.button key={id} whileTap={{ scale: 0.94 }} transition={SPRING_SNAPPY} type="button" className={`pxh-cat${on ? ' on' : ''}`} aria-pressed={on} onClick={fn}>
              {id === 'activity'
                ? <span className="pxn-ic"><Ico size={20} strokeWidth={1.8} />{activity.active > 0 && <b>{activity.active}</b>}</span>
                : <Ico size={20} strokeWidth={1.8} fill={id === 'saved' && favOnly ? 'currentColor' : 'none'} />}<span>{label}</span>
            </motion.button>
          ))}
        </div>

        {geoMsg && <div role="status" style={{ marginTop: 6, fontSize: 11, color: 'rgba(211,191,162,.75)' }}>{tr[geoMsg] || ''}</div>}

        {/* ── Featured placements ── */}
        {showFeatured && view === 'list' && (
          <section style={{ marginTop: 18 }} aria-label={tr.featuredRail}>
            <div className="pxh-sec"><Star size={12} fill="currentColor" /> {tr.featuredRail}</div>
            <div className="pxh-rail">
              {featuredList.slice(0, 10).map((t) => {
                const best = bestOffer(t);
                const km = distanceKm(pos, t);
                return (
                  <button type="button" key={t.tenantId} className="pxh-feat poster" ref={imprRef} data-tid={t.tenantId} onClick={() => openTenant(t, 'featured')} aria-label={`Open ${t.name}`} style={{ '--tc': tileHue(t) }}>
                    <TileArt tenant={t} cafe={isCafe(t)} />
                    <span className="pxh-tshine" aria-hidden="true" />
                    <span className="pxh-pshade" aria-hidden="true" />
                    <span className="pxh-pbody">
                      {best && <span className="pxh-ppill"><Tag size={10} /> {offerValue(best)}</span>}
                      <strong>{t.name}</strong>
                      <small>{[areaOf(t), km != null ? fmtKm(km) : ''].filter(Boolean).join(' · ')}</small>
                      <span className="pxh-pcta">{tr.openMenu} <ChevronRight size={13} /></span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Deals guests can claim (each claim is a consented lead for that owner) ── */}
        {!loading && view === 'list' && !query.trim() && (
          <DealsSection offers={dealCards} offerLabel={offerValue} offerTerms={(o) => offerTerms(o, tr)} onOpenPlace={(t) => openTenant(t, 'offers')} Avatar={Avatar} />
        )}

        {/* ── Specials and events owners posted ── */}
        {!loading && view === 'list' && !query.trim() && !hasFilters && (
          <TonightSection tenants={tenants} stores={sf.stores} onOpenPlace={(t) => openTenant(t, 'list')} Avatar={Avatar} />
        )}

        {/* ── Restaurants ── */}
        <section id="pxg-places" style={{ marginTop: 14, scrollMarginTop: 80 }}>
          {!loading && !loadError && filtered.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, rowGap: 8, flexWrap: 'wrap', margin: '0 0 12px' }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)', fontWeight: 700, letterSpacing: .3 }}>
                {filtered.length} {filtered.length === 1 ? tr.place : tr.places}{area !== 'all' && areaChips.find((a) => a.key === area) ? ` ${tr.inArea} ${areaChips.find((a) => a.key === area).label}` : ''}{nearMe ? tr.nearest : ''}
                <button type="button" className="pxh-share" onClick={shareView} aria-label={tr.shareView} title={tr.shareView}><Share2 size={12} /></button>
                {linkMsg && <span role="status" style={{ marginLeft: 8, color: GOLD }}>{linkMsg}</span>}
              </div>
              <div className="pxh-seg" role="tablist" aria-label="View">
                <button type="button" role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}><ListIcon size={13} /> {tr.list}</button>
                <button type="button" role="tab" aria-selected={view === 'map'} className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}><MapIcon size={13} /> {tr.map}</button>
              </div>
            </div>
          )}
          {loading ? (
            <ListSkeleton label={tr.loadingList} />
          ) : loadError ? (
            <div style={{ border: '1px solid rgba(211,191,162,.12)', borderRadius: 20, padding: '38px 20px', textAlign: 'center', background: 'rgba(255,255,255,.02)' }}>
              <Wifi size={22} color={GOLD} />
              <div style={{ marginTop: 10, fontSize: 13, color: 'rgba(255,255,255,.6)' }}>{loadError || (online ? tr.loadFail : tr.offline)}</div>
              <button type="button" onClick={() => load()} style={{ marginTop: 14, border: '1px solid rgba(211,191,162,.28)', background: 'rgba(211,191,162,.08)', color: GOLD, borderRadius: 12, padding: '9px 16px', fontWeight: 900, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' }}><RotateCcw size={13} /> {tr.retry}</button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ border: '1px solid rgba(211,191,162,.1)', borderRadius: 20, padding: '38px 20px', textAlign: 'center', background: 'rgba(255,255,255,.02)' }}>
              <Sparkles size={22} color={GOLD} />
              <div style={{ marginTop: 10, fontSize: 13, color: 'rgba(255,255,255,.55)' }}>{favOnly && !favs.length ? tr.saveHint : tr.nothing}</div>
              {!(favOnly && !favs.length) && <div className="pxh-hint">{tr.nothingHint}</div>}
              {qNorm && menuLookup?.top.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, color: 'rgba(255,255,255,.4)', textTransform: 'uppercase', marginBottom: 8 }}>{tr.tryMenu}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, justifyContent: 'center' }}>
                    {menuLookup.top.slice(0, 6).map((c) => <button type="button" key={c.label} className="pxh-area" onClick={() => setQuery(c.label)}>{c.label}</button>)}
                  </div>
                </div>
              )}
              {hasFilters && <button type="button" onClick={resetFilters} style={{ marginTop: 14, border: '1px solid rgba(211,191,162,.28)', background: 'rgba(211,191,162,.08)', color: GOLD, borderRadius: 12, padding: '9px 16px', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>{tr.clear}</button>}
            </div>
          ) : (
            <div hidden={view === 'map'}>
              {service === 'delivery' && <div className="pxh-dlbar"><Bike size={15} /><span>{tr.deliveryOnly}</span><button type="button" onClick={() => navigate('/delivery')}>{tr.deliveryBrowse} <ChevronRight size={13} /></button></div>}
              <div className="pxh-trackwrap">
              <div className="pxh-grid tiles pxh-track" ref={trackRef} onScroll={onTrackScroll} tabIndex={0} role="region" aria-label={tr.swipeHint}>
                {visible.map((tenant, i) => {
                  const features = tenant.config?.customerFeatures || {};
                  const isFav = favs.includes(tenant.tenantId);
                  const offers = Array.isArray(tenant.activeOffers) ? tenant.activeOffers.length : 0;
                  const best = bestOffer(tenant);
                  const featured = isFeatured(tenant);
                  const badge = featured ? 'feat' : isNew(tenant) ? 'new' : '';
                  const gaps = init.audit ? listingGaps(tenant) : [];
                  const st = statusLabel(openStatus(tenant.hours), tr);
                  const why = qNorm.length >= 2 ? matchWhy(tenant, qNorm, menuLookup) : null;
                  return (
                    <React.Fragment key={tenant.tenantId}>
                    <motion.div className={`pxh-card tile${featured ? ' featured' : ''}`} ref={imprRef} data-tid={tenant.tenantId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.03, duration: 0.25 }} whileTap={{ scale: 0.985 }}>
                      {badge && <span className={`pxh-ribbon ${badge}`}>{badge === 'feat' ? <><Star size={9} fill="currentColor" /> {tr.featured}</> : tr.isNew}</span>}
                      <button type="button" className="main" onClick={() => (hasPlace(tenant) ? setSheetTenant(tenant) : openTenant(tenant))} aria-label={`Open ${tenant.name}`}>
                        <div className="pxh-tcover" style={{ '--tc': tileHue(tenant) }}>
                          <TileArt tenant={tenant} cafe={isCafe(tenant)} />
                          <span className="pxh-tshine" aria-hidden="true" />
                          {tenant.branding?.logoUrl && <TileLogo src={tenant.branding.logoUrl} />}
                          <span className="pxh-seal" aria-hidden="true">{isCafe(tenant) ? <Coffee size={16} strokeWidth={1.9} /> : <UtensilsCrossed size={16} strokeWidth={1.9} />}</span>
                          {st && <span className={`pxh-live ${st.tone}`}><i aria-hidden="true" />{st.text}</span>}
                          {best && <span className="pxh-toffer"><Tag size={11} /> <b>{offerValue(best)}</b>{offers > 1 ? <em> +{offers - 1} more</em> : null}</span>}
                        </div>
                        <div className="pxh-tbody">
                          <div className="pxh-ttype">{isCafe(tenant) ? <Coffee size={12} strokeWidth={2} /> : <UtensilsCrossed size={12} strokeWidth={2} />}{isCafe(tenant) ? (lang === 'mr' ? 'कॅफे' : 'Café') : (lang === 'mr' ? 'रेस्टॉरंट' : 'Restaurant')}{offers > 0 && <span className="pxh-tdeal"><Tag size={10} strokeWidth={2.2} />{offers}</span>}</div>
                          <div className="pxh-tname">{tenant.name}</div>
                          <div className="pxh-tmeta">
                            {areaOf(tenant) && <><MapPin size={13} strokeWidth={1.8} /> <span>{areaOf(tenant)}{distanceKm(pos, tenant) != null ? ` · ${fmtKm(distanceKm(pos, tenant))}` : ''}</span></>}
                          </div>
                          <TileExtras store={sf.stores[tenant.tenantId]} labels={sf.highlights} />
                          {why && !why.name && (why.dish.length > 0 || why.category.length > 0) && (
                            <div className="pxh-why"><Search size={10} /><span>{why.dish.length ? `${tr.serves}: ${why.dish.slice(0, 2).join(', ')}` : `${tr.menuCategory}: ${why.category.join(', ')}`}</span></div>
                          )}
                          <div className="pxh-tact">
                            {SERVICES.map(({ id, label, icon: Icon }) => (id === 'delivery' ? !!deliv[tenant.tenantId] : features[id] !== false) && (
                              <span key={id} role="button" tabIndex={0} aria-label={`${tr[id] || label} - ${tenant.name}`}
                                onClick={(e) => { e.stopPropagation(); openTenant(tenant, 'list', id); }}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openTenant(tenant, 'list', id); } }}><Icon size={15} strokeWidth={1.8} /><em>{tr[id] || label}</em></span>
                            ))}
                            {hasPlace(tenant) && (
                              <span role="button" tabIndex={0} className="dir" aria-label={`Map and directions for ${tenant.name}`}
                                onClick={(e) => { e.stopPropagation(); setSheetTenant(tenant); }}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setSheetTenant(tenant); } }}><Navigation size={15} strokeWidth={1.8} /></span>
                            )}
                          </div>
                          {init.audit && (
                          <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {gaps.length === 0
                              ? <span style={{ fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 8, background: 'rgba(211,191,162,.14)', color: '#ece0c8' }}>Complete</span>
                              : gaps.map((g) => <span key={g} style={{ fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 8, background: 'rgba(211,191,162,.14)', color: '#d3bfa2' }}>{g}</span>)}
                          </div>
                        )}
                        </div>
                      </button>
                      <button type="button" className={`pxh-heart${isFav ? ' on' : ''}`} data-fx="like" onClick={(e) => toggleFav(tenant.tenantId, e.currentTarget)} aria-label={isFav ? 'Remove from saved' : 'Save'} aria-pressed={isFav}>
                        <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </motion.div>
                    </React.Fragment>
                  );
                })}
              {hasMore && (
                <div className="pxh-moreslide">
                  <button type="button" onClick={() => setLimit((n) => n + PAGE)}>+{Math.min(PAGE, filtered.length - limit)} {tr.more}<ChevronRight size={16} /></button>
                </div>
              )}
              </div>
              {!swipeSeen && visible.length > 2 && (
                <div className="pxh-swipehint" aria-hidden="true"><ChevronRight size={22} strokeWidth={2.4} /><ChevronRight size={22} strokeWidth={2.4} /></div>
              )}
              </div>
              {visible.length > 2 && (
                <div className="pxh-trackbar">
                  <span className="pxh-rail2" aria-hidden="true"><i style={{ width: `${Math.min(100, ((pg * 2 + 2) / Math.max(filtered.length, 1)) * 100)}%` }} /></span>
                  <span className="pxh-arrows">
                    <button type="button" onClick={() => goPage(-1)} disabled={pg <= 0} aria-label={tr.prevPage}><ChevronLeft size={18} /></button>
                    <button type="button" onClick={() => goPage(1)} disabled={!hasMore && (pg + 1) * 2 >= visible.length} aria-label={tr.nextPage}><ChevronRight size={18} /></button>
                  </span>
                </div>
              )}
              {!qNorm && visible.length >= 4 && <div style={{ marginTop: 14 }}><AdSlot slot="home_feed" city={adCity} tone="dark" /></div>}
            </div>
          )}
        </section>

        {/* ── Map: every active outlet, logo markers, nearest distance ── */}
        {!loading && !loadError && view === 'map' && (
          <section id="pxg-map" className="pxh-mapsec" aria-label={tr.map} style={{ marginTop: 12, scrollMarginTop: 80 }}>
            <Suspense fallback={<div className="pxk-wrap" style={{ height: 420 }} />}>
              <TenantMap places={filtered} pos={pos} locating={geoMsg === 'finding'} lang={lang} onLocate={locateOnly} onOpen={(t) => setSheetTenant(t)} directionsUrl={directionsUrl} />
            </Suspense>
          </section>
        )}

        {/* ── How it works (first-time guests only) ── */}
        {showHow && (
          <section style={{ marginTop: 18 }} aria-label={tr.howTitle}>
            <div className="pxh-how">
              <div className="pxh-how-head">
                <div className="pxh-sec" style={{ margin: 0 }}>{tr.howTitle}</div>
                <button type="button" onClick={hideHow} aria-label={tr.hide} className="pxh-how-x">{tr.hide} <X size={11} /></button>
              </div>
              <ol className="pxh-how-list">
                {[[tr.how1t, tr.how1], [tr.how2t, tr.how2], [tr.how3t, tr.how3]].map(([h, d], i) => (
                  <li key={i}><span className="n">0{i + 1}</span><div><b>{h}</b><p>{d}</p></div></li>
                ))}
              </ol>
            </div>
          </section>
        )}


        {!loading && !loadError && (
          <footer className="pxh-foot pxq-wrap">
            <figure className="pxq">
              <span className="pxq-glyph" aria-hidden="true"><Quote size={22} strokeWidth={1.6} /></span>
              <blockquote className="pxq-text" lang={lang}>{lang === 'mr' ? <>छान जेवा.<em>पुन्हा भेटूया.</em></> : <>Eat well.<em>See you at the table.</em></>}</blockquote>
              <span className="pxq-rule" aria-hidden="true"><i /></span>
              <figcaption className="pxq-by">{lang === 'mr' ? 'कोल्हापुरात, खवय्यांसाठी प्रेमाने बनवले' : 'Crafted in Kolhapur, for people who love good food'} <Heart size={12} aria-hidden="true" /></figcaption>
            </figure>
            <button type="button" className="pxq-join" onClick={() => setJoinOpen(true)}>
              <span className="pxq-join-ic" aria-hidden="true"><Store size={18} strokeWidth={1.8} /></span>
              <span className="pxq-join-tx"><b>{lang === 'mr' ? 'कॅफे किंवा रेस्टॉरंट आहे?' : 'Own a café or restaurant?'}</b><small>{lang === 'mr' ? 'आमच्यासोबत जोडा' : 'Join with us'}</small></span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
            <span className="pxh-foot-mark">PRATYEKSHA</span>
          </footer>
        )}
      </div>

      <AnimatePresence>
        {sharedDish && (
          <DishShare key="dish-share" tenant={sharedDish.tenant} item={sharedDish.item} loading={sharedDish.loading} lang={lang} onClose={closeSharedDish}
            others={(sharedDish.all || []).filter((m) => m.modelUrl && (!sharedDish.item || m._id !== sharedDish.item._id)).slice(0, 12)}
            onPick={(o) => setSharedDish((d) => (d ? { ...d, item: o } : d))}
            onMenu={() => { const t = sharedDish.tenant; closeSharedDish(); openTenant(t, 'share'); }}
            onPlace={() => { const t = sharedDish.tenant; closeSharedDish(); setSheetTenant(t); }} />
        )}
      </AnimatePresence>
      {/* ── Map & directions sheet ── */}
      {createPortal(<AnimatePresence>
        {sheetTenant && (
          <motion.div role="dialog" aria-modal="true" aria-label={`Map of ${sheetTenant.name}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetTenant(null)} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(5,5,5,.82)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} ref={sheetRef} tabIndex={-1} onClick={(e) => e.stopPropagation()} style={{ outline: 'none', width: 'min(560px,100%)', maxHeight: '92dvh', overflowY: 'auto', borderRadius: '24px 24px 0 0', position: 'relative' }}>
              <button type="button" onClick={() => setSheetTenant(null)} aria-label="Close" style={{ ...iconBtn, position: 'absolute', top: 12, right: 12, zIndex: 3, width: 34, height: 34, background: 'rgba(12,12,12,.8)' }}><X size={16} color={GOLD} /></button>
              <PlaceDetail t={sheetTenant} sf={sf} pos={pos} tr={tr} onOrder={(t) => { setSheetTenant(null); openTenant(t, 'map'); }} onService={(t, id) => { setSheetTenant(null); openTenant(t, 'map', id); }} dl={deliv[sheetTenant.tenantId] || null} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}

      {/* ── All offers ── */}
      {createPortal(<AnimatePresence>
        {showAllOffers && (
          <motion.div role="dialog" aria-modal="true" aria-label="All offers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAllOffers(false)} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(5,5,5,.82)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} ref={offersRef} tabIndex={-1} onClick={(e) => e.stopPropagation()} style={{ outline: 'none', width: 'min(900px,100%)', maxHeight: '86dvh', overflow: 'hidden', border: '1px solid rgba(211,191,162,.18)', borderBottom: 0, borderRadius: '24px 24px 0 0', background: 'linear-gradient(160deg,#181818,#0d0d0d)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderBottom: '1px solid rgba(211,191,162,.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: GOLD, fontSize: 11, letterSpacing: 2.2, fontWeight: 900 }}><Tag size={14} /> OFFERS</div>
                <button type="button" onClick={() => setShowAllOffers(false)} aria-label="Close" style={{ width: 34, height: 34, borderRadius: 11, border: '1px solid rgba(211,191,162,.16)', background: 'rgba(255,255,255,.03)', color: GOLD, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={16} /></button>
              </div>
              <div style={{ overflowY: 'auto', padding: 14, WebkitOverflowScrolling: 'touch', paddingBottom: 'calc(14px + env(safe-area-inset-bottom, 0px))' }}>
                {offersLoading ? (
                  <div style={{ minHeight: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.38)', fontSize: 12 }}>Loading…</div>
                ) : offersError ? (
                  <div style={{ minHeight: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.48)', fontSize: 12, textAlign: 'center' }}>{offersError}</div>
                ) : allOffers.length === 0 ? (
                  <div style={{ minHeight: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.38)', fontSize: 12, textAlign: 'center', padding: '0 24px', lineHeight: 1.6 }}>{lang === 'mr' ? 'सध्या ऑफर्स नाहीत. लवकरच पुन्हा पाहा!' : 'No offers right now. Check back soon, good deals show up here first.'}</div>
                ) : (
                  <OffersExplorer offers={allOffers} lang={lang} Avatar={Avatar} onOpen={(offer) => { const tenant = offer.tenant || {}; setShowAllOffers(false); if (offer._id) track(tenant.tenantId, 'offer', null, { offerId: String(offer._id) }); openTenant(tenant, 'offers'); }} />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}

      <NotifyPrompt lang={lang} />
      {scanning && createPortal(<QrScanner onClose={() => setScanning(false)} onPath={(path) => { setScanning(false); try { if (/[?&]table=/.test(path)) sessionStorage.setItem('pratyeksha_fresh_scan', '1'); } catch { /* ignore */ } navigate(path); }} />, document.body)}
      {joinOpen && createPortal(<JoinSheet stats={platformStats} href={`${window.location.origin}/landing/demo`} onClose={() => setJoinOpen(false)} />, document.body)}
      {/* Portalled to <body>: <main> is transformed during pull-to-refresh, which would turn position:fixed into position:relative-to-main. */}
      {!chatOpen && !loading && tenants.length > 0 && createPortal(
        <ChatLauncher label={lang === 'mr' ? 'विचारा' : 'Ask'} lifted={showTop} onOpen={() => { fx.tap?.(); loadChat().then(() => setChatOpen(true), () => setChatOpen(true)); }} onWarm={warmChat} />,
        document.body
      )}
      {createPortal(<AnimatePresence>
        {chatOpen && (
          <Suspense fallback={null}>
            <ChatAssistant
              tenants={tenants} menu={menuLookup} pos={pos} lang={lang} kit={CHAT_KIT} favs={favs} guestName={readGuestFirstName()} online={online}
              onClose={() => setChatOpen(false)} onLang={chooseLang} onPos={setPos}
              onOpenTenant={(t, src, service) => openTenant(t, src === 'chat' ? 'chat' : 'list', service)}
              onShown={(ids) => ids.forEach((id) => track(id, 'chatshow'))}
            />
          </Suspense>
        )}
      </AnimatePresence>, document.body)}
      <ProductGuide role="guest" autoOffer={false} side="left" launcher={!sheetTenant && !showAllOffers && !scanning && !chatOpen} />
      {createPortal(      <nav className="pxn" aria-label={lang === 'mr' ? 'द्रुत क्रिया' : 'Quick actions'}>
          <button type="button" className={`pxn-i${view === 'map' ? ' on' : ''}`} onClick={() => { setView('map'); setTimeout(() => { try { document.querySelector('.pxh-seg')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* ignore */ } }, 60); }} aria-label={tr.map}>
            <MapIcon size={20} strokeWidth={1.8} /><span>{tr.map}</span>
          </button>
          <button type="button" className="pxn-i pxn-scan" onClick={() => setScanning(true)} aria-label="Scan table QR">
            <ScanLine size={22} strokeWidth={2} /><span>{lang === 'mr' ? 'स्कॅन' : 'Scan'}</span>
          </button>
          <button type="button" className="pxn-i" onClick={loadAllOffers} aria-label="All offers">
            <span className="pxn-ic"><Tag size={20} strokeWidth={1.8} />{totalOffers > 0 && <b>{totalOffers > 99 ? '99+' : totalOffers}</b>}</span><span>{tr.offers}</span>
          </button>
        </nav>, document.body)}
      <ActivityHistory open={activityOpen} onClose={() => setActivityOpen(false)} lang={lang} list={activity.list} />
      {showTop && (
        <button type="button" className="pxh-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={tr.backToTop}><ArrowUp size={18} /></button>
      )}

        {filterOpen && createPortal(
          <div className="pxg-scrim" onClick={() => setFilterOpen(false)} role="presentation">
            <div className="pxg-sheet pxf-sheet" role="dialog" aria-modal="true" aria-label="Filters" tabIndex={-1} onClick={(e) => e.stopPropagation()} ref={(el) => { if (el && !el.dataset.f) { el.dataset.f = '1'; el.focus(); } }} onKeyDown={(e) => { if (e.key === 'Escape') setFilterOpen(false); }}>
              <button type="button" className="pxg-x" onClick={() => setFilterOpen(false)} aria-label="Close"><X size={18} /></button>
              <h3 className="pxf-h">Filters</h3>
              {(anyHours || totalOffers > 0 || anyVeg) && <div className="pxf-grp"><div className="pxf-l">Show only</div>
                <div className="pxf-row">
                  {anyHours && <button type="button" className={`pxh-chip${openOnly ? ' on' : ''}`} aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)}><Clock size={13} /> {tr.openNow}</button>}
                  {totalOffers > 0 && <button type="button" className={`pxh-chip${offersOnly ? ' on' : ''}`} aria-pressed={offersOnly} onClick={() => setOffersOnly(!offersOnly)}><Tag size={13} /> {tr.offers}</button>}
                  {anyVeg && <button type="button" className={`pxh-chip${vegOnly ? ' on' : ''}`} aria-pressed={vegOnly} onClick={() => setVegOnly(!vegOnly)}><Leaf size={13} /> {tr.veg}</button>}
                </div>
              </div>}
              {!loading && <div className="pxf-grp pxf-hlg"><div className="pxf-l">What the place offers</div><HighlightFilter labels={sf.highlights} stores={sf.stores} tenants={tenants} value={hlFilter} onChange={setHlFilter} /></div>}
              <div className="pxf-grp pxf-two"><div className="pxf-l">Area and order</div><div className="pxf-sel">
              {(areaChips.length > 0 || canLocate) && (
                <label className="pxh-sort pxh-sort-area" title={tr.allAreas}>
                  <MapPin size={12} />
                  <select aria-label={tr.allAreas} value={nearMe ? '__near' : area}
                    onChange={(e) => { const v = e.target.value; if (v === '__near') { if (!nearMe) toggleNear(); } else { if (nearMe) toggleNear(); chooseArea(v); } }}>
                    <option value="all">{tr.allAreas}</option>
                    {canLocate && <option value="__near">{tr.nearMe}</option>}
                    {areaChips.map((a) => <option key={a.key} value={a.key}>{a.label} ({a.n})</option>)}
                  </select>
                </label>
              )}
              <label className="pxh-sort" title={tr.sort}>
                <ArrowUpDown size={12} />
                <select aria-label={tr.sort} value={sort} onChange={(e) => chooseSort(e.target.value)}>
                  <option value="recommended">{tr.sortRec}</option>
                  <option value="az">{tr.sortAz}</option>
                  <option value="offers">{tr.sortOffers}</option>
                  <option value="saved">{tr.sortSaved}</option>
                </select>
              </label>
              </div></div>
              <div className="pxf-foot">
                <button type="button" className="pxf-clear" disabled={!activeFilterCount} onClick={() => { setOpenOnly(false); setOffersOnly(false); setVegOnly(false); setHlFilter([]); chooseArea('all'); if (nearMe) toggleNear(); chooseSort('recommended'); }}>Clear</button>
                <button type="button" className="pxf-done" onClick={() => setFilterOpen(false)}>Show {filtered.length} {filtered.length === 1 ? tr.place : tr.places}</button>
              </div>
            </div>
          </div>, document.body)}
    </main>
  );
}

const iconBtn = { width: 40, height: 40, borderRadius: 13, border: '1px solid rgba(211,191,162,.18)', background: 'rgba(255,255,255,.04)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0 };

/* ── In-app table QR scanner (BarcodeDetector). Only same-origin links are followed. ── */
function QrScanner({ onClose, onPath }) {
  const videoRef = useRef(null);
  const [message, setMessage] = useState('');
  const onPathRef = useRef(onPath);
  onPathRef.current = onPath;
  const dlgRef = useRef(null);
  useFocusTrap(true, dlgRef);

  useEffect(() => {
    let stream = null;
    let timer = null;
    let alive = true;
    let busy = false;
    let lastBad = '';
    (async () => {
      try {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (!alive) { stream.getTracks().forEach((t) => t.stop()); return; }
        const video = videoRef.current;
        if (!video) { stream.getTracks().forEach((t) => t.stop()); return; } // camera light used to stay on
        video.srcObject = stream;
        await video.play().catch(() => {});
        timer = window.setInterval(async () => {
          if (busy || !video.videoWidth) return;
          busy = true;
          try {
            const codes = await detector.detect(video);
            const raw = codes?.[0]?.rawValue;
            if (raw && alive) {
              let target = null;
              try {
                const u = new URL(raw, window.location.origin);
                if (u.origin === window.location.origin) target = `${u.pathname}${u.search}${u.hash}`;
              } catch { /* not a URL */ }
              if (target) { alive = false; onPathRef.current(target); }
              else if (raw !== lastBad) { lastBad = raw; setMessage('Not a Pratyeksha table code'); }
            }
          } catch { /* transient decode error */ }
          busy = false;
        }, 350);
      } catch (err) {
        if (alive) setMessage(err?.name === 'NotAllowedError' ? 'Allow camera access to scan' : 'Camera unavailable');
      }
    })();
    return () => {
      alive = false;
      if (timer) window.clearInterval(timer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const [torch, setTorch] = useState(false);
  const [canTorch, setCanTorch] = useState(false);
  useEffect(() => {
    const v = videoRef.current; if (!v) return undefined;
    const iv = window.setInterval(() => {
      const tr0 = v.srcObject?.getVideoTracks?.()[0];
      if (tr0) { try { setCanTorch(!!tr0.getCapabilities?.().torch); } catch { /* ignore */ } window.clearInterval(iv); }
    }, 400);
    return () => window.clearInterval(iv);
  }, []);
  const toggleTorch = async () => {
    const tr0 = videoRef.current?.srcObject?.getVideoTracks?.()[0];
    if (!tr0) return;
    try { await tr0.applyConstraints({ advanced: [{ torch: !torch }] }); setTorch(!torch); } catch { /* unsupported */ }
  };
  const unsupported = typeof window !== 'undefined' && !('BarcodeDetector' in window);
  const note = message || (unsupported ? 'This browser cannot scan here. Open your phone camera and point it at the table QR.' : '');
  return (
    <div ref={dlgRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Scan table QR" className="pxs2">
      <video ref={videoRef} className="pxs2-video" playsInline muted />
      <div className="pxs2-top">
        <button type="button" className="pxs2-round" onClick={onClose} aria-label="Close scanner"><X size={18} /></button>
        <h2>Scan table QR</h2>
        {canTorch && <button type="button" className={`pxs2-round${torch ? ' on' : ''}`} onClick={toggleTorch} aria-label="Toggle torch" aria-pressed={torch}><Zap size={17} /></button>}
      </div>
      <div className="pxs2-stage">
        <div className="pxs2-frame" aria-hidden="true"><i /><i /><i /><i /><b /></div>
      </div>
      <div className="pxs2-bottom">
        <div className={`pxs2-card${note ? ' warn' : ''}`}>
          <ScanLine size={22} strokeWidth={1.7} />
          <div><b>{note ? 'Heads up' : 'Align the code inside the frame'}</b><small>{note || 'It is on your table. We will open that table menu automatically.'}</small></div>
        </div>
      </div>
    </div>
  );
}
