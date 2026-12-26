import React, { StrictMode, Suspense, lazy, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom'
import './index.css'
import './shared/ui/themeScroll.css'
import axios from 'axios'
// No request may hang forever on a bad network: 45 s default. Slow calls (exports, uploads) pass their own `timeout`.
if (!axios.defaults.timeout) axios.defaults.timeout = 45000
// Every screen is its own download: a guest opening the menu no longer pulls the owner dashboard, kitchen board or admin tools.
/* Guest and kitchen screens use framer-motion; the owner / operator / master portals use `motion` and mount their own
   MotionConfig. The reduced-motion provider is therefore attached per route (loaded together with the screen) instead of around the
   whole app, so a portal never downloads the framer-motion copy it does not use. */
const withMotion = (load) => lazy(() => Promise.all([load(), import('./shared/ui/MotionRoot.jsx')]).then(([m, r]) => ({
  default: function WithMotion(props) { return <r.MotionRoot><m.default {...props} /></r.MotionRoot>; },
})))
const App = withMotion(() => import('./features/guest/App.jsx'))
const OperatorPortal = lazy(() => import('./features/operator/OperatorPortal.jsx'))
const KitchenView = withMotion(() => import('./features/kitchen/KitchenView.jsx'))
const AdvertiserPortal = lazy(() => import('./features/advertiser/AdvertiserPortal.jsx'))
const PratyekshaMasterAdmin = lazy(() => import('./features/master/PratyekshaMasterAdmin.jsx'))
// The marketing site (/landing, /landing/features, /privacy, /terms, /thank-you ...) is pre-rendered static HTML generated from /site at build time,
// and the host serves those files before this app ever loads. This route is only reached by a client-side navigation from inside the app (for example a
// link rendered by the router): it does one full page load so the static page is fetched. A session flag stops any chance of a redirect loop.
const StaticSite = () => {
  const key = 'px-static-site-hop'
  const looped = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(key) === window.location.pathname
  if (!looped) {
    try { sessionStorage.setItem(key, window.location.pathname) } catch { /* private mode */ }
    window.location.replace(window.location.pathname + window.location.search + window.location.hash)
    return null
  }
  return <p style={{ padding: 32, fontFamily: 'system-ui' }}>This page is served as a static page. <a href="/">Back to the app</a></p>
}
const OwnerApp = lazy(() => import('./features/owner/OwnerApp.jsx'))
const OwnerLauncher = lazy(() => import('./features/owner/OwnerApp.jsx').then((m) => ({ default: m.OwnerLauncher })))
const CustomerHome = withMotion(() => import('./features/guest/CustomerHome.jsx'))
const RiderApp = lazy(() => import('./features/rider/RiderApp.jsx'))
const DeliveryApp = withMotion(() => import('./features/guest/delivery/DeliveryApp.jsx'))
function RiderRoute() { const { tenantId } = useParams(); return <RiderApp initialTenant={tenantId || ''} />; }
const FeedbackSuiteFrame = lazy(() => import('./features/feedback/FeedbackSuiteFrame.jsx'))
import { configurePwa } from './shared/lib/pwa.js'
import API_BASE_URL from './shared/lib/apiBase.js'
import { BrandLoader } from './shared/ui/PremiumUI.jsx'
import { loaderMessageFor } from './shared/lib/loaderMessages.js'
import { SubscriptionGate, installSubscriptionInterceptor } from './features/auth/SubscriptionGate.jsx'
import { installRequestOptimizer } from './shared/lib/requestOptimizer.js'
import { installIST } from './shared/lib/ist.js'
installIST()
import PlatformNotice from './features/auth/PlatformNotice.jsx'
import './shared/ui/premium-polish.css'
import { installErrorReporter } from './shared/lib/errorReporter.js'
installErrorReporter()

installRequestOptimizer(); // de-duplicates identical in-flight GETs and caches a few public lists briefly
installSubscriptionInterceptor();

/* Expired subscriptions lock the customer app, KDS and Owner app behind a renewal page. */
function Gated({ children }) {
  const { tenantId } = useParams();
  return <SubscriptionGate tenantId={tenantId}>{children}</SubscriptionGate>;
}

/* Premium launch screen: shown once per page load / PWA launch, continues the static splash in index.html. */
function SplashGate({ children }) {
  const [phase, setPhase] = useState('show'); // show → fade → gone
  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('fade'), 1000);
    const t2 = window.setTimeout(() => setPhase('gone'), 1500);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, []);
  return (
    <>
      {children}
      {phase !== 'gone' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100000, opacity: phase === 'fade' ? 0 : 1, transition: 'opacity .5s ease', pointerEvents: phase === 'fade' ? 'none' : 'auto' }}>
          <BrandLoader message={loaderMessageFor(window.location.pathname)} />
        </div>
      )}
    </>
  );
}

/* Marks customer surfaces (guest home + restaurant menu) so the gold scrollbar theme leaves their hidden scrollbars alone. */
const STAFF_PREFIXES = ['landing', 'master-admin', 'advertiser', 'kitchen', 'operator', 'owner', 'rider', 'feedback-suite'];
function SurfaceFlag() {
  const { pathname } = useLocation();
  useEffect(() => {
    const first = pathname.split('/').filter(Boolean)[0] || '';
    const customer = first === '' || !STAFF_PREFIXES.includes(first);
    if (customer) document.documentElement.setAttribute('data-customer', '1');
    else document.documentElement.removeAttribute('data-customer');
    // light theme (chosen in the guest app) applies to Customer Home + menu app routes only, never to delivery pages or staff screens
    try {
      const light = localStorage.getItem('px_guest_theme') === 'light' && customer;
      if (light) document.documentElement.setAttribute('data-gtheme', 'light'); else document.documentElement.removeAttribute('data-gtheme');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) { if (!meta.dataset.pxDark) meta.dataset.pxDark = meta.getAttribute('content') || '#0e0e0e'; meta.setAttribute('content', light ? '#f4f1ea' : meta.dataset.pxDark); }
    } catch { /* storage blocked */ }
  }, [pathname]);
  return null;
}

class AppErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error) { console.error('[ui-error-boundary]', error); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return <div style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,background:'#0e0e0e',color:'#f7f3eb',fontFamily:'system-ui,sans-serif',textAlign:'center'}}>
      <div><h1 style={{fontSize:20,marginBottom:8,color:"#f7f3eb"}}>Something went wrong</h1><p style={{opacity:.7}}>Please refresh the page. Your saved data remains on the server.</p><button type="button" onClick={() => window.location.reload()} style={{marginTop:16,padding:'10px 16px',borderRadius:8,border:'1px solid #d3bfa2',background:'#d3bfa2',color:'#111',fontWeight:700,cursor:'pointer'}}>Refresh</button></div>
    </div>;
  }
}

const initialPath = window.location.pathname;
if (initialPath.startsWith('/operator')) configurePwa('operator');
else if (initialPath.startsWith('/kitchen')) configurePwa('kitchen');
else if (initialPath === '/' || (!initialPath.startsWith('/landing') && !initialPath.startsWith('/master-admin') && !initialPath.startsWith('/advertiser') && !initialPath.startsWith('/owner'))) configurePwa('customer');

function KitchenLauncher() {
  const [saved] = useState(() => { try { return localStorage.getItem('kitchen_tenant_id') || ''; } catch { return ''; } });
  const [id, setId] = useState('');
  const [go, setGo] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (saved) return <Navigate to={`/kitchen/${encodeURIComponent(saved)}`} replace />;
  if (go) return <Navigate to={`/kitchen/${encodeURIComponent(go)}`} replace />;
  // First visit on this device: ask for the outlet ID instead of silently dumping kitchen staff on the guest home page.
  // The outlet is checked before it is remembered, so a typo cannot trap this device on a dead kitchen board.
  const submit = async (e) => {
    e.preventDefault();
    const v = id.trim().toLowerCase();
    if (!v || busy) return;
    setBusy(true); setErr('');
    try {
      const r = await fetch(`${API_BASE_URL}/tenant/${encodeURIComponent(v)}`);
      if (r.status === 404) setErr('No restaurant found with that outlet ID. Check it and try again.');
      else if (!r.ok) setErr('Could not reach the server. Please try again.');
      else setGo(v);
    } catch { setErr('Could not reach the server. Check your internet connection.'); }
    setBusy(false);
  };
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#0e0e0e', color: '#f7f3eb', fontFamily: 'system-ui, sans-serif' }}>
      <form onSubmit={submit} style={{ width: '100%', maxWidth: 360, display: 'grid', gap: 14, textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Kitchen display</h1>
        <p style={{ margin: 0, fontSize: 13, opacity: 0.65 }}>Enter your outlet ID to open this restaurant's kitchen board. This device will remember it.</p>
        <input value={id} onChange={(e) => { setId(e.target.value); setErr(''); }} placeholder="Outlet ID" autoFocus autoCapitalize="none" autoCorrect="off" spellCheck={false}
          style={{ padding: '14px 16px', borderRadius: 12, border: '1px solid rgba(211,191,162,.35)', background: 'rgba(255,255,255,.05)', color: '#f7f3eb', fontSize: 16, outline: 'none' }} />
        {err && <div role="alert" style={{ fontSize: 12.5, color: '#f0a89a' }}>{err}</div>}
        <button type="submit" disabled={!id.trim() || busy} style={{ padding: '14px 16px', borderRadius: 12, border: 0, background: '#d3bfa2', color: '#14110c', fontWeight: 800, fontSize: 14, cursor: id.trim() && !busy ? 'pointer' : 'not-allowed', opacity: id.trim() && !busy ? 1 : 0.5 }}>{busy ? 'Checking…' : 'Open kitchen'}</button>
      </form>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <SplashGate>
      <BrowserRouter>
      <SurfaceFlag />
      <PlatformNotice />
      <Suspense fallback={<BrandLoader message={loaderMessageFor(window.location.pathname)} />}>
      <Routes>
        {/* 1. 🌐 Marketing site: static pages, see StaticSite above */}
        <Route path="/landing/*" element={<StaticSite />} />
        <Route path="/privacy" element={<StaticSite />} />
        <Route path="/terms" element={<StaticSite />} />
        <Route path="/thank-you" element={<StaticSite />} />

        {/* 2. Master Admin (SaaS Control) */}
        <Route path="/master-admin" element={<PratyekshaMasterAdmin />} />
        <Route path="/advertiser" element={<AdvertiserPortal />} />

        {/* 3. Kitchen Route */}
        <Route path="/rider" element={<RiderRoute />} />
        <Route path="/rider/:tenantId" element={<RiderRoute />} />
        <Route path="/delivery" element={<DeliveryApp />} />
        <Route path="/delivery/track/:code" element={<DeliveryApp />} />
        <Route path="/delivery/:tenantId" element={<DeliveryApp />} />
        <Route path="/kitchen" element={<KitchenLauncher />} />
        <Route path="/kitchen/:tenantId" element={<Gated><KitchenView /></Gated>} />

        {/* 4. Operator Portal Route */}
        <Route path="/operator" element={<OperatorPortal />} />

        {/* 5a. Owner App Launcher — this is what the installed PWA icon opens
               (web manifest start_url is "/owner/", with no tenant segment) */}
        <Route path="/owner" element={<OwnerLauncher />} />

        {/* 5b. Owner App Route (Live Dashboard, P&L, Inventory, Staff, etc.) */}
        <Route path="/owner/:tenantId/*" element={<Gated><OwnerApp /></Gated>} />

        {/* 6. Feedback Suite — isolated sub-app; original feedback UI and CSS remain unchanged */}
        <Route path="/feedback-suite/*" element={<FeedbackSuiteFrame />} />

        {/* 7. Customer Menu Route (Dynamic) */}
        {/* Must stay near the bottom — catches /:tenantId */}
        <Route path="/:tenantId" element={<Gated><App /></Gated>} />

        {/* 8. Customer PWA Home — installed app opens here unless a restaurant QR route is active */}
        <Route path="/" element={<CustomerHome />} />

        {/* 9. Default fallback → customer PWA home */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
      </Suspense>
      </BrowserRouter>
      </SplashGate>
    </AppErrorBoundary>
  </StrictMode>
)