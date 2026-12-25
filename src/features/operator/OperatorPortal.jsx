import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import RollText from '../../shared/ui/RollText.jsx';
import { askConfirm } from '../../shared/ui/askConfirm.jsx';
import { announce, useStaffA11y } from '../../shared/lib/a11y.js';
import CommandPalette from '../../shared/ui/CommandPalette.jsx';
import SidebarHandle from '../../shared/ui/SidebarHandle.jsx';
import PanelBoundary from '../../shared/ui/PanelBoundary.jsx';
import { useSideWidth, SideGrip } from '../../shared/ui/useSideWidth.jsx';
import ProductGuide, { openGuide } from '../../shared/guide/ProductGuide.jsx';
import SupportContact from '../auth/SupportContact.jsx';
import axios from 'axios';
import { io } from 'socket.io-client';
import PwaInstallButton from '../../shared/ui/PwaInstallButton.jsx';
import { LIVE_SOCKET_OPTS, onWake, keepAlive } from '../../shared/lib/realtime.js';
import UiSoundHost from '../../shared/ui/UiSoundHost.jsx';
import '../../shared/ui/bklit.css';
import '../../shared/ui/hover-fx.css';

import { SOCKET_BASE_URL } from '../../shared/lib/apiBase.js';
import { OPERATOR_AUTH_EVENT, getOperatorToken } from '../auth/operatorAuth.js';
import { SubscriptionGate, RenewalReminder, ExpiredPage } from '../auth/SubscriptionGate.jsx';
import StaffLogin from '../auth/StaffLogin.jsx';
import { isTwoFactorChallenge } from '../auth/twoFactor.js';

 // the crossed spoon & fork replaces the bell everywhere


import BillRequestsPanel from './BillRequestsPanel.jsx';

import OpsSuite from './OpsSuite.jsx';
import { ALLERGENS } from '../../shared/lib/allergens.js';

import { playAlertSound, callOut, speak, formatAlertTime } from '../../shared/lib/alertSounds.js';


 
import { motion, AnimatePresence, MotionConfig } from 'motion/react'; // the real Motion package (same API as framer-motion)

// HTML-escape for the document builders below (purchase order, salary slip, invoice). Anything typed by a person must go through this
// before it is placed in a string that is later assigned to innerHTML, or `<img onerror=...>` in a vendor / staff / address field would run.


import { UtensilsCrossed, ReceiptIndianRupee, BarChart3, ClipboardList, FileClock, UserRoundCog, CheckCircle2, MessageSquare, Sparkles, AlertTriangle, CookingPot, Layers, Calendar, ChevronLeft, ChevronRight, User, ShieldCheck, Zap, ShoppingBag, X, ChefHat, Users, UserCheck, Hash, TableProperties, ArrowRightCircle, CircleDot, Droplets, IceCream, Package2, Citrus, Droplet, Wind, Milk, Candy, Box, CalendarClock, Star, Wallet, FileText, AlignJustify, CircleHelp, Package, Tag, Megaphone, Crown, AlertCircle, ShoppingCart, Copy, Wrench, IndianRupee, Bike } from 'lucide-react';
import { BASE_URL, OpBars, OpDonut, OpVisualGrid, asArr, billFinalAmount, rollupByDate, styles } from './operatorShared.jsx';
import PendingTab from './tabs/PendingTab.jsx';
import DaycloseTab from './tabs/DaycloseTab.jsx';
import PayablesTab from './tabs/PayablesTab.jsx';
import MenuTab from './tabs/MenuTab.jsx';
import CustomersTab from './tabs/CustomersTab.jsx';
import MarketingTab from './tabs/MarketingTab.jsx';
import BillingTab from './tabs/BillingTab.jsx';
import IntelligenceTab from './tabs/IntelligenceTab.jsx';
import InsightsTab from './tabs/InsightsTab.jsx';
import AuditTab from './tabs/AuditTab.jsx';
import AssistTab from './tabs/AssistTab.jsx';
import ManagementTab from './tabs/ManagementTab.jsx';
import InventoryTab from './tabs/InventoryTab.jsx';
import RecipesTab from './tabs/RecipesTab.jsx';
import ReservationsTab from './tabs/ReservationsTab.jsx';
import DeliveryTab from './tabs/DeliveryTab.jsx';
import ExtrasTab from './tabs/ExtrasTab.jsx';
import { createGenerateSalarySlip } from './handlers/createGenerateSalarySlip.js';
import { createDownloadAllTodaysInvoices } from './handlers/createDownloadAllTodaysInvoices.js';
import { createExportToExcel } from './handlers/createExportToExcel.js';
import { createHandleFinalSettle } from './handlers/createHandleFinalSettle.js';
import { createRecommendationCard } from './handlers/createRecommendationCard.jsx';
import { createGenerateOnlineBill } from './handlers/createGenerateOnlineBill.js';
import { createGenerateBill } from './handlers/createGenerateBill.js';
import { createGeneratePurchaseOrderPDF } from './handlers/createGeneratePurchaseOrderPDF.js';
import { AdStrip } from '../../shared/ui/AdSlot.jsx';
import { createHandleAssistQuery } from './handlers/createHandleAssistQuery.js';
import { createRefreshAssistRealtimeData } from './handlers/createRefreshAssistRealtimeData.js';

/* Shown on a waitlist / pickup / reservation card when the guest changed it after booking, so staff re-check the details before confirming. */


// The manager-PIN prompt lives inside the component; the interceptor below reaches it through this holder.
let managerPinAsker = null;

// ADD near the top of OperatorPortal.jsx, after imports:
axios.interceptors.response.use(
  res => res,
  async (error) => {
    const config = error.config;
    // ONE place handles "this action needs the manager PIN" for every screen (discounts, stock changes, voids): ask for the PIN, then send
    // the same request again with it in the x-approval-pin header. Up to three tries; Cancel gives up and shows the original message.
    const approvalCode = error.response?.data?.code;
    if (config && managerPinAsker && (approvalCode === 'APPROVAL_REQUIRED' || approvalCode === 'APPROVAL_INVALID') && (config.__pinTries || 0) < 3) {
      config.__pinTries = (config.__pinTries || 0) + 1;
      const pin = await managerPinAsker(error.response.data.error);
      if (pin) {
        config.headers = config.headers || {};
        config.headers['x-approval-pin'] = pin;
        return axios(config);
      }
      return Promise.reject(error);
    }
    // Only idempotent reads are retried. Retrying a POST (new order, payment, bill settlement) after a network drop can run it
    // twice, because the server may already have processed the first attempt.
    const method = String(config?.method || 'get').toLowerCase();
    const isIdempotent = method === 'get' || method === 'head';
    const isRetryable = isIdempotent && (error.response?.status === 503 || error.code === 'ERR_NETWORK');
    if (isRetryable && !config._retried) {
      config._retried = true;
      await new Promise(r => setTimeout(r, 1500));
      return axios(config);
    }
    return Promise.reject(error);
  }
);


/* ── Operator visual cards: real Bklit charts in the portal's brass palette (tokens live on .bk-scope-op in bklit.css) ── */


/** min(100%, N) keeps every card inside a 320px screen; the grid collapses to one column on phones. */


/** Donut + value list. rows: [{label, value}] (zero/negative rows are dropped). */


/** Ranked bars card (Bklit horizontal bars). rows: [{label, value}] */


// One cached <audio> per URL: `new Audio(url).play()` on every socket event re-requested the file and leaked a node each time.


// GET /api/admin/analytics returns `salesData` with ONE ROW PER BILL ({_id: date, revenue, count: 1, cash, upi, card, discount, source}).
// Several screens treated each row as a whole day: the calendar heatmap showed a single bill per date (and coloured profit/loss from
// it), the daily-revenue chart plotted one point per bill, and the Excel "daily" / GST date-summary sheets listed bills as days with
// per-bill rounding. This folds the rows into one entry per date (sorted); totals are unchanged.


// Announcement times are entered, stored and shown as IST. The quick presets used the DEVICE clock (setHours / getFullYear /
// toTimeString), so on a tablet or laptop not set to IST "Tonight 7PM" landed at the wrong hour once parsed as IST.


// One source of truth for the amount payable after a discount. The same maths was copy-pasted four times (settle confirm,
// final settle, amount-in-words, bill total) and had drifted: the two on-screen copies let a >100% discount show a NEGATIVE
// total while the settle handlers clamped it, and none of them stopped a negative discount from INCREASING the bill.
// Quantity actually used for one portion once trimming / cooking loss is counted (yield 80 = only 80% of what is used reaches the plate).


// What the guest pays on the bill split into its parts (for the on-screen rows): food, service charge, GST, total.


const getPaletteCommands = () => [...Array.from(document.querySelectorAll('nav button.p-nav-btn')).map((b, i) => ({ id: `t${i}`, label: b.getAttribute('title') || b.textContent.trim(), group: 'Tab', run: () => b.click() })).filter(c => c.label), { id: 'tour', label: 'Take a Product Tour', group: 'Help', run: () => openGuide({ tour: true }) }, { id: 'tabtour', label: 'Tour this screen', group: 'Help', run: () => openGuide({ title: document.querySelector('.p-nav-btn[aria-current]')?.getAttribute('title') }) }];

const OperatorPortalInner = () => {
  useStaffA11y();
  const socket = useMemo(() => io(SOCKET_BASE_URL, { ...LIVE_SOCKET_OPTS, withCredentials: true, timeout: 20000 }), []);

  // Use the same validator as every API call: an expired or legacy token must not count as signed in.
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!getOperatorToken());
  // The server answered 401 OPERATOR_AUTH_REQUIRED (old / expired session): back to the login form instead of a dashboard of errors.
  useEffect(() => {
    const onAuthRequired = () => setIsAuthenticated(false);
    window.addEventListener(OPERATOR_AUTH_EVENT, onAuthRequired);
    return () => window.removeEventListener(OPERATOR_AUTH_EVENT, onAuthRequired);
  }, []);
  const [loginData, _setLoginData] = useState({ username: '', password: '' });
  const [expiredInfo, setExpiredInfo] = useState(null);
  const [activeTab, setActiveTab] = useState('pending'); 
  const [deliveryNew, setDeliveryNew] = useState(0);
  const [sideHidden, setSideHidden] = useState(() => { try { return localStorage.getItem('px_side_operator') === '0'; } catch { return false; } });
  const sw = useSideWidth('op', 272, 230, 400);
  const toggleSide = () => setSideHidden((v) => { const n = !v; try { localStorage.setItem('px_side_operator', n ? '0' : '1'); } catch { /* ignore */ } return n; });
  const [orderZone, _setOrderZone] = useState('all'); 
  const [searchQuery, setSearchQuery] = useState("");
  // ── viewDate drives the month selector in INSIGHTS and month picker in MANAGEMENT
  const [viewDate, setViewDate] = useState(new Date());
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [checkoutRequests, setCheckoutRequests] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  // (kept in sync below) lets delayed callbacks check which table is open NOW instead of the one from when they were created
  const [tableBill, setTableBill] = useState(null);
  const [discount, setDiscount] = useState(0); 
  const [paymentModes, setPaymentModes] = useState({ cash: 0, upi: 0, card: 0 });
  const [activePaymentType, setActivePaymentType] = useState('full'); 
  const [selectedSingleMode, setSelectedSingleMode] = useState('cash');
  const [waiterRequests, setWaiterRequests] = useState([]);
const [notif, setNotif] = useState({ show: false, msg: '', type: 'success', subtype: '' });
  const [confirmModal, setConfirmModal] = useState({ show: false, title: '', subtitle: '', onConfirm: null });
  const [wipingStaffId, setWipingStaffId] = useState(null); 

const [ingredientAlerts, setIngredientAlerts] = useState([]);
// Big on-screen alerts for new reservations / pickup requests. They stay until the operator clicks the cross.
const [callAlerts, setCallAlerts] = useState([]);
  const [isDownloadingAllBills, setIsDownloadingAllBills] = useState(false);

  // ── EXTRA ITEMS (Cold drinks, Ice creams, etc.)
const [extraItems, setExtraItems] = useState([]);
const [extraItemsLoading, setExtraItemsLoading] = useState(false);
// Replace existing newExtraItem state:
const [newExtraItem, setNewExtraItem] = useState({
  name: '', category: 'Cold Drinks', price: '', costPrice: '', // ← ADD costPrice
  unit: 'piece', currentStock: '', description: '', isAvailable: true, image: ''
});
const [extraRestockModal, setExtraRestockModal] = useState(null); // { item, qty }
const [extraRestockQty, setExtraRestockQty] = useState('');

const _categoryIcons = {
  'Cold Drinks':     <Droplets   size={13} color="#d3bfa2" />,
  'Ice Cream':       <IceCream   size={13} color="#d3bfa2" />,
  'Packaged Snacks': <Package2   size={13} color="#d3bfa2" />,
  'Juices':          <Citrus     size={13} color="#d3bfa2" />,
  'Mineral Water':   <Droplet    size={13} color="#d3bfa2" />,
  'Tobacco':         <Wind       size={13} color="#d3bfa2" />,
  'Dairy':           <Milk       size={13} color="#d3bfa2" />,
  'Sweets':          <Candy      size={13} color="#d3bfa2" />,
  'Other':           <Box        size={13} color="#d3bfa2" />,
};

const _categoryIconsLg = {
  'Cold Drinks':     <Droplets   size={16} color="#d3bfa2" />,
  'Ice Cream':       <IceCream   size={16} color="#d3bfa2" />,
  'Packaged Snacks': <Package2   size={16} color="#d3bfa2" />,
  'Juices':          <Citrus     size={16} color="#d3bfa2" />,
  'Mineral Water':   <Droplet    size={16} color="#d3bfa2" />,
  'Tobacco':         <Wind       size={16} color="#d3bfa2" />,
  'Dairy':           <Milk       size={16} color="#d3bfa2" />,
  'Sweets':          <Candy      size={16} color="#d3bfa2" />,
  'Other':           <Box        size={16} color="#d3bfa2" />,
};


const [_extraItemsInBill, _setExtraItemsInBill] = useState([]);
const [_showExtraItemPicker, _setShowExtraItemPicker] = useState(false);
const [_extraItemPickerSearch, _setExtraItemPickerSearch] = useState('');

const [editDishModal, setEditDishModal] = useState(null); // holds the dish being edited
const [editDishData, setEditDishData] = useState({});

const [recipes, setRecipes] = useState([]);

const [extraItemSearchQuery, setExtraItemSearchQuery] = useState('');
const [extraItemEditModal, setExtraItemEditModal] = useState(null);
const [extraItemEditData, setExtraItemEditData] = useState({});
const [activeExtraCategory, setActiveExtraCategory] = useState('All');

const [aggregatorConfig, setAggregatorConfig] = useState({ swiggy: { enabled: false }, zomato: { enabled: false } });
const [_sessionAlerts, setSessionAlerts] = useState([]); // [{ platform, message }]
const [_showAggregatorSettings, _setShowAggregatorSettings] = useState(false);
const [_aggregatorEditData, setAggregatorEditData] = useState({ swiggy: {}, zomato: {} });
const [incomingAggregatorOrders, setIncomingAggregatorOrders] = useState([]); // queue of orders awaiting accept/reject
  const [aggRejectReason, setAggRejectReason] = useState('Kitchen too busy'); // why the operator turns a platform order down
  const [pinPrompt, setPinPrompt] = useState(null);   // { message, resolve } while the manager PIN is being asked for
  const [pinValue, setPinValue] = useState('');
  const askManagerPin = (message) => new Promise(resolve => { setPinValue(''); setPinPrompt({ message, resolve }); });
  const closePinPrompt = (value) => { const p = pinPrompt; setPinPrompt(null); setPinValue(''); if (p) p.resolve(value); };
  useEffect(() => { managerPinAsker = askManagerPin; return () => { if (managerPinAsker === askManagerPin) managerPinAsker = null; }; }); // lets the request handler open the PIN prompt
const [activeAggregatorPopup, setActiveAggregatorPopup] = useState(null);     // the one currently shown

// ── Customer Intelligence ──
const [customerDir, setCustomerDir]           = useState({ customers: [], summary: {} });
const [customerSegFilter, setCustomerSegFilter] = useState('all');
const [customerSearch, setCustomerSearch]     = useState('');
const [customerLoading, setCustomerLoading]   = useState(false);
const [customerProfile, setCustomerProfile]   = useState(null); // drawer
  const [purchaseOrderModal, setPurchaseOrderModal] = useState(null);
 
// ── Marketing ──
const [offers, setOffers]                     = useState([]);
const [campaigns, setCampaigns]               = useState([]);
const [pushAnalytics, setPushAnalytics]         = useState(null);   // { summary, byKind, items } from /push-analytics
const [pushKind, setPushKind]                   = useState('all');
const [pushDays, setPushDays]                   = useState(30);
const [pushLoading, setPushLoading]             = useState(false);
const [mktReady, setMktReady]                   = useState({ announcements:false, offers:false, campaigns:false }); // false until the first fetch settles -> skeleton
const [marketingSubTab, setMarketingSubTab] = useState('offers');
  // Master Admin › Control › Feature switch: a feature switched off for this restaurant disappears from its portal.
  const [offFeatures, setOffFeatures] = useState([]);
  useEffect(() => { let live = true; const t = localStorage.getItem('active_tenant'); if (!t) return; axios.get(`${BASE_URL}/public/feature-flags/${encodeURIComponent(t)}`).then(r => { if (live && Array.isArray(r.data?.disabled)) setOffFeatures(r.data.disabled); }).catch(() => {}); return () => { live = false; }; }, []);
const [announcements, setAnnouncements] = useState([]);
const [newAnnouncement, setNewAnnouncement] = useState({
  title: '', message: '', type: 'offer', accentColor: 'gold', icon: 'tag',
  discountValue: '', discountType: 'percent',
  startDate: '', startTime: '',       // ← NEW: scheduled start
  expiryDate: '', expiryTime: ''
});
const [newOffer, setNewOffer]                 = useState({
  title: '', type: 'percent_off', value: '', freeItem: '',
  minOrder: '', maxUses: '', perCustomerLimit: '', categoryId: '', happyStart: '', happyEnd: '', expiresAt: ''
});
const [newCampaign, setNewCampaign]           = useState({
  title: '', body: '', segment: 'all', customPhones: ''
});
const [campaignSending, setCampaignSending]   = useState(false);
 
  // ── IST today string — used for billing HUD and daily breakdowns
const [istTodayStr, setIstTodayStr] = useState(() => new Date(Date.now() + 330*60*1000).toISOString().split('T')[0]);
const [minuteTick, setMinuteTick] = useState(0); // re-evaluates time-based lists (e.g. the "Delayed" orders filter) as minutes pass
useEffect(() => {
  // keep "today" correct if the portal stays open past IST midnight
  const id = setInterval(() => {
    setIstTodayStr(new Date(Date.now() + 330*60*1000).toISOString().split('T')[0]);
    setMinuteTick(t => t + 1);
  }, 60000);
  return () => clearInterval(id);
}, []);

  const tenantId = localStorage.getItem('active_tenant') || '';
  // Marketing > Directory Insights: guest-directory activity (views, searches, offer taps, timing) + marketing performance.
  const loadDiscovery = useCallback((days) => axios.get(`${BASE_URL}/operator/discovery/${tenantId}`, { params: { days } }).then(r => r.data), [tenantId]);
  const _logoPath = '/pratyeksha-logo.png';

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [inventory, setInventory] = useState([]);
  const [staff, setStaff] = useState([]);
  const [rosterSearchQuery, setRosterSearchQuery] = useState("");
  const [topPerformers, setTopPerformers] = useState([]);
  const [_bottomPerformers, setBottomPerformers] = useState([]);
  const [activePriceEditItem, setActivePriceEditItem] = useState(null);
  const [pendingDeleteStaff, setPendingDeleteStaff] = useState(null);
  const [tenantConfig, setTenantConfig] = useState(null);

  const [queueSearch, setQueueSearch] = useState('');
  const [pickupPaymentModal, setPickupPaymentModal] = useState(null); // { entry } | null
  const [pickupSplit, setPickupSplit] = useState({ on: false, cash: '', upi: '', card: '' }); // split the pickup / counter bill across cash, UPI and card
const [pickupPaymentMethod, setPickupPaymentMethod] = useState('cash');
  const [wastageAnalytics, setWastageAnalytics] = useState(null);

  // ── These are re-fetched whenever viewDate changes (month selector)
  const [trendsData, setTrendsData] = useState(null);
  const [hourlyAnalytics, setHourlyAnalytics] = useState({ hourly: [], dayOfWeek: [] });
  const [prepTimeData, setPrepTimeData] = useState(null);
  const [profitabilityData, setProfitabilityData] = useState([]);
  const [procurementData, setProcurementData] = useState([]);
const [vendors, setVendors] = useState([]);
const [tableRevenueData, setTableRevenueData] = useState({ revenueByTable: {}, maxRevenue: 0 });
const [floorEditMode, setFloorEditMode] = useState(false);
const [draggingTable, setDraggingTable] = useState(null);
const [localFloorLayout, setLocalFloorLayout] = useState(null); // null = use tenantConfig's saved layout
const [joinMode, setJoinMode] = useState(false);
const [pendingJoinSelection, setPendingJoinSelection] = useState([]);
const [activeTableTicket, setActiveTableTicket] = useState(null); // tableNumber whose popover is open
const [quickReserveTable, setQuickReserveTable] = useState(null); // tableNumber being reserved
const [quickReserveDraft, setQuickReserveDraft] = useState({ customerName: '', customerPhone: '', partySize: 2 });
const [showVendorPanel, setShowVendorPanel] = useState(false);
const [newVendorDraft, setNewVendorDraft] = useState({ name: '', contactPerson: '', phone: '', email: '', paymentTerms: 'COD', leadTimeDays: 1 });
const [editingVendorId, setEditingVendorId] = useState(null);
  const [staffEfficiency, setStaffEfficiency] = useState([]);
  const [categoryRankings, setCategoryRankings] = useState({});

const [newInventoryItem, setNewInventoryItem] = useState({ itemName: '', unit: 'gm', currentStock: '', minThreshold: '', costPrice: '', purchasePrice: '', vendor: '', expiryDate: '' });  const [activeRecipeItemId, setActiveRecipeItemId] = useState('');
  const [recipeIngredientRows, setRecipeIngredientRows] = useState([{ inventoryId: '', quantityUsed: '' }]);
  const [recipeHalfFactor, setRecipeHalfFactor] = useState('0.5'); // share of the recipe a HALF plate uses
  const [inventorySearchQuery, setInventorySearchQuery] = useState('');
  // ── NEW: recipe search
  const [recipeSearchQuery, setRecipeSearchQuery] = useState('');
  const [_lowStockAlerts, setLowStockAlerts] = useState([]);

  const [isSettling, setIsSettling] = useState(false);
  const selectedTableRef = useRef(null);
  selectedTableRef.current = selectedTable;
  const settlingRef = useRef(false); // state is async: two taps in one tick both saw isSettling=false
const [isSubmittingRestock, setIsSubmittingRestock] = useState(false);
const [isSubmittingExtraRestock, setIsSubmittingExtraRestock] = useState(false);
const [isSettlingPickup, setIsSettlingPickup] = useState(false);

  const [inventorySuggestions, setInventorySuggestions] = useState([]);
const [showSuggestions, setShowSuggestions] = useState(false);
// ADD after: const [showSuggestions, setShowSuggestions] = useState(false);
const [purchaseHistoryItem, setPurchaseHistoryItem] = useState(null); // drawer
const [purchaseHistoryData, setPurchaseHistoryData] = useState(null);
const [purchaseHistoryLoading, setPurchaseHistoryLoading] = useState(false);
const [selectedExistingItem, setSelectedExistingItem] = useState(null);

const [monthlySalaryRecords, setMonthlySalaryRecords] = useState([]); // per-month records
const [salaryEditModal, setSalaryEditModal] = useState(null); // { staffId, name, currentSalary }
const [salaryEditValue, setSalaryEditValue] = useState('');
const [salaryEditPassword, setSalaryEditPassword] = useState('');
const [payPrompt, setPayPrompt] = useState(null);      // staff salary payment waiting for the operator password
const [payPassword, setPayPassword] = useState('');
const [payBusy, setPayBusy] = useState(false);
const [dayCloseDay, setDayCloseDay] = useState(null);       // Daily Close: the selected day
const [dayCloseCounted, setDayCloseCounted] = useState(''); // Daily Close: cash counted in the drawer
const todayISTForm = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const [payables, setPayables] = useState(null);
const [payablesFilter, setPayablesFilter] = useState('all');
const [payableForm, setPayableForm] = useState({ vendorName: '', invoiceNo: '', amount: '', billDate: todayISTForm(), dueDate: '', notes: '' });
const [expenseForm, setExpenseForm] = useState({ category: 'utilities', description: '', amount: '', spentOn: todayISTForm() });
const [complianceItems, setComplianceItems] = useState([]);
const [complianceForm, setComplianceForm] = useState({ name: '', authority: '', reference: '', issuedOn: '', expiresOn: '', notes: '' });
const [equipmentData, setEquipmentData] = useState({ items: [], logs: [] });
const [equipForm, setEquipForm] = useState({ name: '', location: '', serviceEveryDays: '90', lastServicedOn: '' });
const [expenseList, setExpenseList] = useState({ items: [], total: 0 });
const [shiftNotes, setShiftNotes] = useState([]);
const [shiftForm, setShiftForm] = useState({ shift: 'Morning', author: '', note: '', priority: 'normal' });
const [shiftView, setShiftView] = useState('open');
const fetchShiftNotes = async () => {
  try { const r = await axios.get(`${BASE_URL}/admin/shift-notes/${tenantId}`); setShiftNotes(r.data.notes || []); }
  catch { showNotif('Could not load the shift log', 'error'); }
};
const fetchCompliance = async () => {
  try { const r = await axios.get(`${BASE_URL}/admin/compliance/${tenantId}`); setComplianceItems(r.data.items || []); }
  catch { showNotif('Could not load compliance records', 'error'); }
};
const fetchEquipment = async () => {
  try { const r = await axios.get(`${BASE_URL}/admin/equipment/${tenantId}`); setEquipmentData({ items: r.data.items || [], logs: r.data.logs || [] }); }
  catch { showNotif('Could not load equipment', 'error'); }
};
const fetchExpenses = async () => {
  try { const r = await axios.get(`${BASE_URL}/admin/expenses/${tenantId}?month=${todayISTForm().slice(0, 7)}`); setExpenseList(r.data); }
  catch { showNotif('Could not load running costs', 'error'); }
};
// Dialogs belong to the screen they were opened on. Switching tabs closes them, so a dialog never sits over another tab.
useEffect(() => {
  setShowAddDishModal(false); setEditDishModal(null); setActiveTableTicket(null); setAssignTableModal(null);
  setPickupPaymentModal(null); setReservationEditModal(null); setPurchaseHistoryItem(null); setPurchaseOrderModal(null);
  setPayPrompt(null); setSalaryEditModal(null); setExtraItemEditModal(null); setExtraRestockModal(null);
  setActivePriceEditItem(null); setPendingDeleteDish(null);
}, [activeTab]);
const fetchPayables = async () => {
  try { const r = await axios.get(`${BASE_URL}/admin/payables/${tenantId}`); setPayables(r.data); }
  catch { showNotif('Could not load payables', 'error'); }
};
useEffect(() => {
  if (activeTab === 'payables') { fetchPayables(); fetchExpenses(); }
  if (activeTab === 'compliance') fetchCompliance();
  if (activeTab === 'equipment') fetchEquipment();
  if (activeTab === 'pending') { fetchPayables(); fetchCompliance(); fetchEquipment(); }
  if (activeTab === 'shiftlog') fetchShiftNotes();
  if (activeTab === 'payables') fetchExpenses();
}, [activeTab]);
const storedTableCount = parseInt(localStorage.getItem('table_count'), 10) || 12; // value captured at login
// The floor map, table pickers and staffing maths used ONLY the login-time value, so changing the number of tables (master admin /
// onboarding) left every operator screen on the old count until they logged out and in. The live tenant config wins when loaded.
const tableCount = Number(tenantConfig?.tableCount) >= 1 ? Math.floor(Number(tenantConfig.tableCount)) : storedTableCount;

const [extraAnalytics, setExtraAnalytics] = useState(null);
const [_extraAnalyticsLoading, setExtraAnalyticsLoading] = useState(false);

  // ── attendanceLogs holds MONTHLY logs (for ledger count) + today (for clock-in UI)
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [ledgerSortConfig, setLedgerSortConfig] = useState({ key: 'name', direction: 'asc' });
  
const [showAddDishModal, setShowAddDishModal] = useState(false);
const [newDish, setNewDish] = useState({
  name: '', name_mr: '', categoryId: '', price: '', priceHalf: '', priceFull: '',
  isVeg: false, isChefSpecial: false, isAvailable: true,
  ingredients: { en: '', mr: '' }, spicylevel: '', tags: ''
});
const [pendingDeleteDish, setPendingDeleteDish] = useState(null);
const [categories, setCategories] = useState([]);
const [auditLogs, setAuditLogs] = useState([]);
const [auditExpanded, setAuditExpanded] = useState({}); // category key -> show every record (only the newest 8 were reachable before)
  const occupiedTables = useMemo(() => [
    ...new Set(orders.filter(o => ['pending','ready','served'].includes(o.status)).filter(o => o.tableNumber != null).map(o => o.tableNumber.toString()))
  ], [orders]);
// ── OPERATOR ASSISTANT ──
const [assistMessages, setAssistMessages] = useState([
  { role: 'system', text: 'Hello. Ask me anything about your restaurant — orders, revenue, stock, staff, or menu performance.', ts: new Date() }
]);
const [assistInput,    setAssistInput]    = useState('');
const [assistLoading,  setAssistLoading]  = useState(false);
const assistEndRef = useRef(null);
const [assistFilterCat, setAssistFilterCat] = useState('ALL');
const [waitlistAnalytics, setWaitlistAnalytics] = useState(null);
const [aggregatorAnalytics, setAggregatorAnalytics] = useState(null);

const [aiBrain, setAiBrain] = useState(null);

const fetchAiBrain = useCallback(async () => {
  try {
    const r = await axios.get(`${BASE_URL}/admin/analytics/ai-brain/${tenantId}`);
    setAiBrain(r.data);
  } catch { /* non-fatal */ }
}, [tenantId]);

const fetchAuditLogs = useCallback(async () => {
  try {
const r = await axios.get(`${BASE_URL}/admin/audit/${tenantId}?limit=100`);

setAuditLogs(asArr(r.data));
  } catch { showNotif('Could not load the audit log', 'error'); }
}, [tenantId]);


const [menuVegFilter, setMenuVegFilter] = useState('all'); // 'all' | 'veg' | 'nonveg'
  const [newStaff, setNewStaff] = useState({
    name: '', role: 'Waiter', age: '', contact: '', address: '',
    shiftType: 'Day Shift',
    joiningDate: (() => {
      const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
      return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    })(),
    baseSalary: '', assignedTables: [], cookingRole: '' 
  });

  const [attendanceDate, setAttendanceDate] = useState(() => {
    const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  });

const [discountType, setDiscountType] = useState('percent'); // 'percent' | 'flat'
const [discountReason, setDiscountReason] = useState('');
const [tipAmount, setTipAmount] = useState(''); // optional tip received with this bill (kept outside the taxed total)
  // Gift card / loyalty reward used to pay part of the bill. `tenderInfo` is what the server said they would cover for a bill of `forDue`.
  const [giftCodeIn, setGiftCodeIn] = useState('');
  const [giftAmountIn, setGiftAmountIn] = useState('');
  const [rewardCodeIn, setRewardCodeIn] = useState('');
  const [tenderInfo, setTenderInfo] = useState(null); // { forDue, giftApply, rewardApply, giftBalance, rewardValue, error }
const [editingPresets, setEditingPresets] = useState(false);
const [newPresetDraft, setNewPresetDraft] = useState({ label: '', type: 'percent', value: '' });

  const [_inventoryLoading, setInventoryLoading] = useState(false);
  // ─────────────────────────────────────────────────────
  // FETCH FUNCTIONS
  // ─────────────────────────────────────────────────────

const [assignTableModal, setAssignTableModal] = useState(null);
const [waitlistEntries,  setWaitlistEntries]  = useState([]);
const [pickupEntries,    setPickupEntries]     = useState([]);
const [reservationEntries, setReservationEntries] = useState([]);
const [avgWaitData,      setAvgWaitData]       = useState(null);
const [queueTab,         setQueueTab]          = useState('waitlist');
// Latest fetchers for the long-lived socket effect (declared further down); refs avoid stale closures without re-subscribing the socket.
const fetchTurnTimeDataRef = useRef(() => {});
const fetchTableRevenueDataRef = useRef(() => {});
const fetchReservationNoShowDataRef = useRef(() => {});
const [reservationViewDate, setReservationViewDate] = useState(() => {
  const d = new Date(Date.now() + 330 * 60000) /* IST wall-clock as UTC fields: re-parsing toLocaleString as local time gave yesterday's date 00:00-05:30 IST */;
  return d.toISOString().split('T')[0];
});
const [reservationEditModal, setReservationEditModal] = useState(null);


// ═══════════════════════════════════════════════════════════════
// ADD THIS HOOK near the top of OperatorPortal, after your
// existing state declarations (around line where acknowledgedTables is defined)
// ═══════════════════════════════════════════════════════════════

// Tracks the oldest active order's createdAt per table
// Shape: { "3": Date, "7": Date, ... }
const [tableTimerStartMap, setTableTimerStartMap] = useState({});
// Elapsed minutes per table — updated every 30s by a single interval
const [tableElapsedMap, setTableElapsedMap] = useState({});

// Rebuild tableTimerStartMap whenever orders list changes
useEffect(() => {
  const map = {};
  orders.forEach(order => {
    if (!['pending', 'ready', 'served'].includes(order.status)) return;
    const tbl = order.tableNumber?.toString();
    if (!tbl) return;
    const t = new Date(order.createdAt).getTime();
    if (!map[tbl] || t < map[tbl]) map[tbl] = t; // keep oldest
  });
  setTableTimerStartMap(map);
}, [orders]);

// Single interval that recalculates ALL elapsed times every 30s
useEffect(() => {
  const calc = () => {
    const now = Date.now();
    const elapsed = {};
    Object.entries(tableTimerStartMap).forEach(([tbl, startMs]) => {
      elapsed[tbl] = Math.floor((now - startMs) / 60000);
    });
    setTableElapsedMap(elapsed);
  };
  calc(); // immediate first calc
  const id = setInterval(calc, 30000);
  return () => clearInterval(id);
}, [tableTimerStartMap]);

// ── HELPER — formats minutes into display string ──────────────
const formatTableTimer = (mins) => {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

// ── HELPER — returns timer colour from the gold/amber palette only ──
// No red, green, blue anywhere.
const getTimerStyle = (mins) => {
  if (mins >= 30) return { color: '#d3bfa2', fontWeight: '900' };  // gold primary — critical age
  if (mins >= 15) return { color: '#b8a283', fontWeight: '800' };  // amber warning
  if (mins >= 5)  return { color: '#8a704d', fontWeight: '700' };  // gold-deep — warming up
  return { color: '#a6a6a6',    fontWeight: '600' };                  // muted — fresh
};

const prevWaitCount = useRef(null); // announce queue changes to screen readers
useEffect(() => {
  const n = waitlistEntries.length;
  if (prevWaitCount.current !== null && prevWaitCount.current !== n) {
    announce(n > prevWaitCount.current ? `Waitlist: ${n} waiting, a new party joined` : `Waitlist: ${n} waiting`);
  }
  prevWaitCount.current = n;
}, [waitlistEntries.length]);
const queueErrShown = useRef(false); // tell the operator ONCE per outage that the live queue is stale
const fetchCounterQueue = useCallback(async () => {
  try {
    const [qRes, aRes, rRes] = await Promise.all([
      axios.get(`${BASE_URL}/waitlist/${tenantId}`),
      axios.get(`${BASE_URL}/waitlist/avg-wait/${tenantId}`),
      axios.get(`${BASE_URL}/reservations/${tenantId}?date=${reservationViewDate}`)
        .catch(() => ({ data: [] }))
    ]);
    const allWaitlist = qRes.data.waitlist || [];
    const allPickup   = qRes.data.pickupQueue || [];
    setWaitlistEntries(
      allWaitlist.filter(e =>
        !['assigned','seated','settled','no-show','completed'].includes(e.status)
      )
    );
    setPickupEntries(
      allPickup.filter(e =>
        !['settled','completed','cancelled'].includes(e.status)
      )
    );
    setReservationEntries(asArr(rRes.data));
    setAvgWaitData(aRes.data);
    queueErrShown.current = false;
  } catch {
    // Silent failure left yesterday's waitlist / pickup queue on screen as if it were live.
    if (!queueErrShown.current) { queueErrShown.current = true; showNotif('Could not refresh the waitlist / pickup queue — the list may be out of date', 'error'); }
  }
}, [tenantId, reservationViewDate]);

const fetchAnnouncements = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/announcements/${tenantId}`);
    setAnnouncements(asArr(res.data));
  } catch { setAnnouncements([]); }
  finally { setMktReady(p => p.announcements ? p : { ...p, announcements: true }); }
}, [tenantId]);


// Fetch wastage analytics for current month
const _fetchWastageAnalytics = useCallback(async () => {
  try {
    const month = viewDate.getFullYear() + '-' + String(viewDate.getMonth() + 1).padStart(2, '0');
    const res = await axios.get(`${BASE_URL}/wastage/analytics/${tenantId}?month=${month}`);
    setWastageAnalytics(res.data);
  } catch (err) {
    console.error('Wastage analytics fetch failed:', err.message);
    setWastageAnalytics({ totalCost: 0, totalEntries: 0, byReason: {}, topWasted: [], dailyTrend: [], monthLabel: '' });
  }
}, [tenantId, viewDate]);

// // Add this right after your existing waitlistEntries state
// useEffect(() => {
//   setWaitlistEntries(prev => 
//     prev.filter(e => e.status === 'waiting' || e.status === 'pending')
//   );
// }, [waitlistEntries.length]);


const fetchExtraAnalytics = useCallback(async () => {
  setExtraAnalyticsLoading(true);
  try {
    const res = await axios.get(`${BASE_URL}/extra-items/analytics/${tenantId}`);
    setExtraAnalytics(res.data || null);
  } catch { setExtraAnalytics(null); }
  finally { setExtraAnalyticsLoading(false); }
}, [tenantId]);


const initialFetchSeq = useRef(0);
const analyticsFetchSeq = useRef(0);
const fetchInitialData = useCallback(async (opts) => {
    // Socket-driven refreshes pass { skipMenu: true }: the menu already updates through its own socket events, and
    // re-downloading the whole menu on every order status change was the heaviest request during service.
    const skipMenu = opts && opts.skipMenu === true;
    const seq = ++initialFetchSeq.current;
    try {
      const [orderRes, menuRes, waiterRes] = await Promise.all([
        axios.get(`${BASE_URL}/admin/orders/${tenantId}/operator`),
        skipMenu ? Promise.resolve(null) : axios.get(`${BASE_URL}/menu/${tenantId}`),
        axios.get(`${BASE_URL}/admin/waiter-requests/${tenantId}`).catch(() => ({ data: [] }))
      ]);
      if (seq !== initialFetchSeq.current) return; // newer fetch in flight; don't let an older response overwrite it
      setOrders(asArr(orderRes.data));
      if (menuRes) setMenuItems(asArr(menuRes.data));
      setWaiterRequests(asArr(waiterRes.data)); 
      fetchCounterQueue();
    } catch (err) { console.error("Data Sync Error:", err); }
  }, [tenantId, fetchCounterQueue]);


  const _fetchAggregatorConfig = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/tenant/aggregator-config/${tenantId}`);
    setAggregatorConfig(res.data);
    setAggregatorEditData(res.data);
  } catch { /* silent */ }
}, [tenantId]);

// REPLACE fetchAnalytics entirely:
 
const fetchAnalytics = useCallback(async () => {
  const aSeq = ++analyticsFetchSeq.current;
  try {
    const istNow = new Date(new Date().getTime() + 330*60*1000);
    const todayStr = istNow.toISOString().split('T')[0];
    const selectedMonthStr = viewDate.getFullYear() + '-' + String(viewDate.getMonth()+1).padStart(2,'0');
 
    // Check if viewDate is the current month — hourly only makes sense for today
    const isCurrentMonth =
      viewDate.getFullYear() === istNow.getUTCFullYear() &&
      viewDate.getMonth()    === istNow.getUTCMonth();
 
    // For past months, use the last day of that month as the "date" for hourly
    const hourlyDate = isCurrentMonth
      ? todayStr
      : `${selectedMonthStr}-01`; // will return minimal data for past months (expected)
 
const results = await Promise.allSettled([
      axios.get(`${BASE_URL}/admin/analytics/${tenantId}?month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/admin/analytics/hourly/${tenantId}?date=${hourlyDate}&month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/admin/analytics/trends/${tenantId}?month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/admin/analytics/preptime/${tenantId}?month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/admin/analytics/profitability/${tenantId}?month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/admin/analytics/procurement/${tenantId}`),
      axios.get(`${BASE_URL}/admin/analytics/staff-efficiency/${tenantId}?month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/admin/analytics/waitlist/${tenantId}?month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/wastage/analytics/${tenantId}?month=${selectedMonthStr}`),
      axios.get(`${BASE_URL}/extra-items/analytics/${tenantId}`),
      // ── NEW: swiggy/zomato aggregator analytics ──
      axios.get(`${BASE_URL}/admin/analytics/aggregator/${tenantId}?month=${selectedMonthStr}`),
    ]);
 
    const [
      analyticsRes, hourlyRes, trendsRes, prepRes,
      profitRes, procureRes, staffEffRes, waitlistRes,
      wastageRes, extraRes, aggregatorRes
    ] = results;
 
    if (aSeq !== analyticsFetchSeq.current) return; // stale response (month changed meanwhile)
    const val = (r, fallback) => (r.status === 'fulfilled' && r.value.data != null) ? r.value.data : fallback;
 
    // A failed request silently became "no data": the screens showed Rs 0 revenue / empty charts with no hint that loading had failed.
    const failedParts = [['sales', analyticsRes], ['hourly', hourlyRes], ['trends', trendsRes], ['profitability', profitRes]].filter(([, r]) => r.status === 'rejected').map(([n]) => n);
    if (failedParts.length) showNotif(`Could not load ${failedParts.join(', ')} analytics — figures on screen may be incomplete`, 'error');

    setAnalytics(val(analyticsRes, { salesData: [] }).salesData || []);
    setTopPerformers(val(analyticsRes, { topItems: [] }).topItems || []);
    setBottomPerformers(val(analyticsRes, { bottomItems: [] }).bottomItems || []);
    setCategoryRankings(val(analyticsRes, { categoryRankings: {} }).categoryRankings || {});
    setHourlyAnalytics({
      hourly:    val(hourlyRes, { hourly: [] }).hourly    || [],
      dayOfWeek: val(hourlyRes, { dayOfWeek: [] }).dayOfWeek || []
    });
    setTrendsData(val(trendsRes, null));
    setPrepTimeData(val(prepRes, null));
    setProfitabilityData(asArr(val(profitRes, [])));
    setProcurementData(asArr(val(procureRes, [])));
    setStaffEfficiency(val(staffEffRes, { efficiency: [] }).efficiency || []);
 
    const waitlistData = val(waitlistRes, null);
    setWaitlistAnalytics(waitlistData);
 
    // ── NEW: set wastage and extra analytics from combined fetch ──
 setWastageAnalytics(val(wastageRes, null));
    setExtraAnalytics(val(extraRes, null));
    setAggregatorAnalytics(val(aggregatorRes, { enabled: false, swiggy: null, zomato: null }));
 
  } catch (err) { console.error("Analytics fetch error:", err); }
}, [tenantId, viewDate]); 

const salaryFetchSeq = useRef(0);
const fetchMonthlySalary = useCallback(async (monthStr) => {
  const mySeq = ++salaryFetchSeq.current; // a slow answer for an earlier month used to overwrite the month now on screen
  try {
    const res = await axios.get(`${BASE_URL}/staff/salary/${tenantId}/${monthStr}`);
    if (mySeq === salaryFetchSeq.current) setMonthlySalaryRecords(asArr(res.data));
  } catch { if (mySeq === salaryFetchSeq.current) setMonthlySalaryRecords([]); }
}, [tenantId]);

const fetchManagementData = useCallback(async () => {
  setInventoryLoading(true);
  try {
    const [invRes, staffRes, menuRes, catRes] = await Promise.all([
      axios.get(`${BASE_URL}/inventory/${tenantId}`).catch(() => ({ data: [] })),
      axios.get(`${BASE_URL}/staff/${tenantId}`).catch(() => ({ data: [] })),
      axios.get(`${BASE_URL}/menu/${tenantId}`).catch(() => ({ data: [] })),
      axios.get(`${BASE_URL}/categories/${tenantId}`).catch(() => ({ data: [] }))
    ]);
    // ADD after the existing Promise.all in fetchManagementData:
const tenantRes = await axios.get(`${BASE_URL}/tenant/${tenantId}`).catch(() => ({ data: null }));
if (tenantRes.data) setTenantConfig(tenantRes.data);
    setInventory(asArr(invRes.data));
    setStaff(asArr(staffRes.data));
    setMenuItems(asArr(menuRes.data));
    setCategories(asArr(catRes.data));
    // ← ENSURE THIS IS HERE:
    const monthPrefix = viewDate.getFullYear() + '-' + String(viewDate.getMonth() + 1).padStart(2, '0');
    fetchMonthlySalary(monthPrefix);
    fetchCounterQueue ();
  } catch (err) { console.error("Management Sync Error", err); }
  finally { setInventoryLoading(false); }
}, [tenantId, viewDate, fetchMonthlySalary,fetchCounterQueue ]);


// ADD after fetchManagementData:
const fetchPurchaseHistory = useCallback(async (itemId) => {
    setPurchaseHistoryLoading(true);
    try {
        const res = await axios.get(`${BASE_URL}/inventory/item/${itemId}/history?tenantId=${encodeURIComponent(tenantId)}`);
        setPurchaseHistoryData(res.data);
    } catch { setPurchaseHistoryData(null); }
    finally { setPurchaseHistoryLoading(false); }
}, [tenantId]);

const fetchExtraItems = useCallback(async () => {
  setExtraItemsLoading(true);
  try {
    const res = await axios.get(`${BASE_URL}/extra-items/${tenantId}`);
    setExtraItems(asArr(res.data));
  } catch { setExtraItems([]); }
  finally { setExtraItemsLoading(false); }
}, [tenantId]);

const submitExtraRestock = async () => {
  if (isSubmittingExtraRestock) return; // block the Enter-key path and the button click from both firing
  if (!extraRestockQty || Number(extraRestockQty) <= 0) return showNotif('Enter a valid quantity', 'error');
  setIsSubmittingExtraRestock(true);
  try {
    await axios.patch(`${BASE_URL}/extra-items/item/${extraRestockModal._id}/restock`, { addQty: Number(extraRestockQty), tenantId });
    showNotif(`${extraRestockModal.name} restocked +${extraRestockQty}`);
    setExtraRestockModal(null);
    setExtraRestockQty('');
    fetchExtraItems();
  } catch (err) { showNotif(err?.response?.data?.error || 'Restock failed', 'error'); }
  finally { setIsSubmittingExtraRestock(false); }
};


// (removed) deductExtraItemStock: it PATCHed /restock, so calling it would have ADDED stock. Deductions happen server-side with the order.


useEffect(() => {
  if (!isAuthenticated) return;
  const monthPrefix = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
  fetchMonthlySalary(monthPrefix);
}, [isAuthenticated, viewDate, fetchMonthlySalary]);

// AI brain (90-day aggregation), audit log and extra-item analytics do not depend on viewDate: they used to be refetched
// on every date-navigation click because they shared the effect below. Load them once per login.
useEffect(() => {
  if (isAuthenticated) {
    fetchExtraAnalytics();
    fetchAiBrain();
    fetchAuditLogs();
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [isAuthenticated]);

useEffect(() => {
  if (isAuthenticated) {
    fetchAnalytics();
    const monthPrefix = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
    if (activeTab === 'management') fetchMonthlySalary(monthPrefix);
  }
}, [isAuthenticated, viewDate, fetchAnalytics, fetchMonthlySalary, fetchExtraAnalytics]);

  useEffect(() => {
    // The staff room (new orders, waiter calls, bills...) needs this restaurant's token; the token is read at emit time because this socket is created before login.
    const joinRestaurant = () => socket.emit("join_restaurant", tenantId, getOperatorToken());
    const ingredientAlertTimers = new Set();
    const ingredientAlertByName = new Map(); // ingredientName -> its auto-dismiss timer
    // inventory_updated / low_stock_alert fire once per ingredient touched by an order; each one re-downloaded inventory, staff,
    // menu, categories, tenant and salary. Coalesce a burst into one refresh.
    let mgmtRefreshTimer = null;
    let liveSyncTimer = null;
    const refreshManagementSoon = () => {
      if (mgmtRefreshTimer) clearTimeout(mgmtRefreshTimer);
      mgmtRefreshTimer = setTimeout(() => { mgmtRefreshTimer = null; fetchManagementData(); }, 700);
    };
    // Events emitted while the socket was down are never replayed: refetch on every RE-connect.
    let hasConnectedOnce = socket.connected;
    let stopWake = null; let stopKeepAlive = null; let safetyTimer = null; let lastSafetyRef = Date.now();
    const resyncOnReconnect = () => {
      if (hasConnectedOnce) { fetchInitialData(); fetchCounterQueue(); fetchManagementData(); fetchAnalytics(); }
      hasConnectedOnce = true;
    };

    if (isAuthenticated) {
      socket.connect();
      socket.on('connect', joinRestaurant);
      socket.on('connect', resyncOnReconnect);
      if (socket.connected) joinRestaurant();
      fetchInitialData();
      fetchManagementData();
      stopWake = onWake(() => { if (!socket.connected) socket.connect(); fetchInitialData({ skipMenu: true }); fetchCounterQueue(); });
      stopKeepAlive = keepAlive(socket, 3000);
      // Safety net for a half-dead socket: a light refresh every 20 s while visible, every 5 s while the socket is down.
      safetyTimer = setInterval(() => {
        if (document.visibilityState !== 'visible' || navigator.onLine === false) return;
        const now = Date.now();
        if (now - lastSafetyRef < (socket.connected ? 20000 : 5000) - 500) return;
        lastSafetyRef = now; fetchInitialData({ skipMenu: true }); fetchCounterQueue();
      }, 2500);
      fetchTurnTimeDataRef.current();
      fetchTableRevenueDataRef.current();
      fetchReservationNoShowDataRef.current();

      // Generic live sync: any write to this restaurant (from any device or module) refreshes every tab here without a manual reload.
      socket.on('tenant_data_changed', (d) => {
        if (d && d.tenantId && String(d.tenantId) !== String(tenantId)) return;
        if (liveSyncTimer) clearTimeout(liveSyncTimer);
        liveSyncTimer = setTimeout(() => {
          liveSyncTimer = null;
          fetchInitialData({ skipMenu: true }); fetchCounterQueue(); fetchManagementData(); fetchAnalytics();
          try { window.dispatchEvent(new CustomEvent('px:data-changed', { detail: d || {} })); } catch { /* ignore */ }
        }, 400);
      });
      socket.on('delivery_incoming', (data) => {
        setDeliveryNew(n => n + 1); playAlertSound('aggregator'); showNotif('New home-delivery order');
        // Same centre-of-screen popup as other online orders, so nobody misses a delivery. Skipped when auto-accept already sent it to the kitchen.
        if (data && data._id && !data.auto) {
          const o = { ...data, platform: 'delivery', orderId: data.code, customerName: data.customerName || 'Delivery customer', customerPhone: data.customerPhone || '' };
          setIncomingAggregatorOrders(prev => (prev.find(x => x._id === o._id) ? prev : [...prev, o]));
          setActiveAggregatorPopup(prev => prev || o);
        } window.dispatchEvent(new CustomEvent('px:delivery-changed')); });
      socket.on('delivery_updated', () => { window.dispatchEvent(new CustomEvent('px:delivery-changed')); });
      socket.on("new_order", (order) => { 
        playAlertSound('order'); 
        showNotif(`Order Update: Table ${order?.tableNumber ?? ''}`); 
        fetchInitialData({ skipMenu: true }); 
      });
      socket.on("staff_wiped_live", (data) => {
        setStaff(prev => prev.filter(m => m._id !== data.staffId));
        setAttendanceLogs(prev => prev.filter(log => log.staffId !== data.staffId));
        showNotif("Roster sync updated.", "info");
      });
      socket.on('push_stats_updated', () => { if (pushRefreshRef.current) pushRefreshRef.current(); });
      socket.on('campaign_sent', () => { if (pushRefreshRef.current) pushRefreshRef.current(); });
      socket.on('inventory_updated', () => {
        refreshManagementSoon();
      });

      socket.on("low_stock_alert", (data) => {
        playAlertSound('lowStock');
        showNotif(`LOW STOCK: ${data.itemName} — only ${data.currentStock}${data.unit} left`, "error");
        setLowStockAlerts(prev => {
          const exists = prev.find(a => a.itemName === data.itemName);
          // Keep one alert per item but show the LATEST figures: keeping the first one left "only 3 left" on screen after the stock fell to 0.
          return exists ? prev.map(a => (a.itemName === data.itemName ? data : a)) : [...prev, data];
        });
        refreshManagementSoon(); // refresh inventory numbers
      });
      socket.on('inventory_expiry_alert', (data) => {
  playAlertSound('expiry');
  showNotif(`${data.itemName} expires in ${data.daysLeft} day${data.daysLeft>1?'s':''} — use first (FEFO)`, 'error');
  setInventory(prev => prev.map(i =>
    i._id === data.itemId ? { ...i, batchExpiry: data.batchExpiry, _expiryAlert: true } : i
  ));
});
      socket.on('ingredient_out_of_stock', (data) => {
    playAlertSound('ingredientOut');
    setIngredientAlerts(prev => {
        // Deduplicate: if same ingredient already has an active alert, replace it
        const filtered = prev.filter(a => a.ingredientName !== data.ingredientName);
        return [
            {
                id:             `${data.ingredientName}-${Date.now()}`,
                ingredientName: data.ingredientName,
                affectedDishes: data.affectedDishes || [],
                dishCount:      data.dishCount || 0,
                autoHidden:     data.autoHidden || false,
                alertAt:        data.alertAt || new Date().toISOString(),
                dismissed:      false,
            },
            ...filtered,
        ].slice(0, 10); // keep at most 10 active alerts
    });
 
    // Auto-dismiss after 60 seconds so the screen doesn't fill up
    // A repeat alert for the same ingredient replaces the card, but the FIRST alert's timer still fired and removed the NEW card early.
    const prevTimer = ingredientAlertByName.get(data.ingredientName);
    if (prevTimer) { clearTimeout(prevTimer); ingredientAlertTimers.delete(prevTimer); }
    const alertTimer = setTimeout(() => {
        ingredientAlertTimers.delete(alertTimer);
        ingredientAlertByName.delete(data.ingredientName);
        setIngredientAlerts(prev => prev.filter(a => a.ingredientName !== data.ingredientName));
    }, 60000);
    ingredientAlertTimers.add(alertTimer);
    ingredientAlertByName.set(data.ingredientName, alertTimer);
});
      socket.on("new_waiter_request", (request) => {
        playAlertSound('waiter');
        showNotif(`Service Request: Table ${request.tableNumber}`, "info");
        setWaiterRequests(prev => [request, ...prev]);
      });
socket.on("menu_updated", (updatedItem) => {
  if (!updatedItem) return;
  setMenuItems(prev => {
    const exists = prev.some(i => i._id === updatedItem._id);
    if (exists) {
      return prev.map(item => item._id === updatedItem._id ? updatedItem : item);
    }
    return [...prev, updatedItem];
  });
}); 
socket.on('menu_refresh', () => {
  // Outlet menu was copied in from another outlet: reload menu and categories.
  axios.get(`${BASE_URL}/menu/${tenantId}`).then(r => setMenuItems(asArr(r.data))).catch(() => {});
  axios.get(`${BASE_URL}/categories/${tenantId}`).then(r => setCategories(asArr(r.data))).catch(() => {});
});
socket.on('menu_bulk_updated', (items) => {
  // Previously the Operator never listened to this event and only caught up through the full menu refetch on each order refresh.
  if (Array.isArray(items)) setMenuItems(items);
});
socket.on('menu_item_restored', ({ itemId, item }) => {
  setMenuItems(prev =>
    prev.map(i => i._id === itemId ? { ...i, ...item } : i)
  );
});
socket.on("table_occupied_live", (data) => {
    setOrders(prevOrders => {
        const exists = prevOrders.some(
            o => o.tableNumber === data.tableNumber && o.status === 'pending'
        );
        if (!exists) {
            return [{
                _id: `live-stub-${Date.now()}`,
                tenantId,
                tableNumber: data.tableNumber,
                status: 'pending',
                items: [],
                createdAt: new Date()
            }, ...prevOrders];
        }
        return prevOrders;
    });
    playAlertSound('table');
});

      socket.on("menu_item_deleted", ({ itemId }) => {
  setMenuItems(prev => prev.filter(m => m._id !== itemId));
  showNotif("Menu item removed by operator", "info");
});

socket.on('new_waitlist_entry', (data) => {
  fetchCounterQueue();
  // The server sends { entry }; reading data.customerName directly always showed "Guest".
  const e = data?.entry || data || {};
  const who = String(e.customerName || 'Guest').trim() || 'Guest';
  if (e.mode === 'pickup') {
    // PICKUP requested → own bell + the system calls it out + a closable alert on screen
    const when = e.scheduledPickupTime ? formatAlertTime(e.scheduledPickupTime) : '';
    const sentence = `New pickup order. ${who} has requested a pickup${when ? ` at ${when}` : ' as soon as possible'}.`;
    callOut('pickup', sentence, { repeat: 2 });
    setCallAlerts(prev => [{ id: `pk-${e._id || Date.now()}-${Date.now()}`, kind: 'pickup', name: who, phone: e.customerPhone || '', time: when || 'ASAP', requestedAt: formatAlertTime(new Date()), sentence, amount: e.totalAmount }, ...prev].slice(0, 8));
    showNotif(`Pickup request  ${who}${when ? `  ${when}` : ''}`, 'info', 'pickup');
  } else {
    playAlertSound('waitlist');
    showNotif(`New walk-in  ${who}  Party of ${e.partySize || '?'}`, 'info', 'waitlist');
  }
});

socket.on('upi_payment_failed', (data) => {
  // The guest says the UPI payment failed. Staff see the real reason and can take payment at the counter.
  const amt = Number(data?.amount); const amtText = Number.isFinite(amt) ? amt.toFixed(2).replace(/\.00$/, '') : '';
  const tableText = String(data?.tableNumber || '').trim();
  const why = { limit: 'a limit exceeded message', declined: 'the payment being declined', noopen: 'the UPI app not opening', other: 'a problem' }[data?.reason] || 'a problem';
  const sentence = `Table ${tableText} reports a UPI payment of ${amtText} rupees failed with ${why}. Please help the guest.`;
  callOut('cancelled', sentence, { repeat: 1 });
  setCallAlerts(prev => [{ id: `uf-${tableText}-${Date.now()}`, kind: 'payment', failed: true, reason: data?.reason, name: String(data?.name || '').trim() || `Table ${tableText}`, table: tableText, amount: amtText, requestedAt: formatAlertTime(new Date()), sentence }, ...prev].slice(0, 8));
  showNotif(`UPI payment problem  Table ${tableText}  ${amtText}`, 'error');
});

socket.on('upi_payment_claimed', (data) => {
  // A guest tapped "I've paid" after paying through a UPI app. Staff must verify it in their UPI / bank app, then settle the table.
  const amt = Number(data?.amount);
  const amtText = Number.isFinite(amt) ? amt.toFixed(2).replace(/\.00$/, '') : '';
  const tableText = String(data?.tableNumber || '').trim();
  const who = String(data?.name || '').trim();
  const sentence = `Table ${tableText} says a UPI payment of ${amtText} rupees is done. Please verify and settle.`;
  callOut('payment', sentence, { repeat: 1 });
  setCallAlerts(prev => [{ id: `up-${tableText}-${Date.now()}`, kind: 'payment', name: who || `Table ${tableText}`, table: tableText, amount: amtText, requestedAt: formatAlertTime(new Date()), sentence }, ...prev].slice(0, 8));
  showNotif(`UPI payment claimed  Table ${tableText}  ${amtText}`, 'info');
});

socket.on('tables_updated', (d) => {
  if (!d || !Number.isFinite(Number(d.tableCount))) return;
  setTenantConfig(p => ({ ...p, tableCount: d.tableCount, ...(Array.isArray(d.floorLayout) ? { floorLayout: d.floorLayout } : {}) }));
  setLocalFloorLayout(null);
});

socket.on('new_reservation', (data) => {
  fetchCounterQueue();
  const r = data?.reservation || data || {};
  const who = String(r.customerName || 'Guest').trim() || 'Guest';
  const when = r.reservationTime ? formatAlertTime(r.reservationTime) : '';
  const sentence = `New reservation. ${who} has booked a table for ${r.partySize || 'some'} ${Number(r.partySize) === 1 ? 'person' : 'people'}${when ? ` at ${when}` : ''}.`;
  // RESERVATION → own bell + the system calls out name and time + a closable alert on screen
  callOut('reservation', sentence, { repeat: 2 });
  setCallAlerts(prev => [{ id: `rs-${r._id || Date.now()}-${Date.now()}`, kind: 'reservation', name: who, phone: r.customerPhone || '', time: when || '—', partySize: r.partySize, requestedAt: formatAlertTime(new Date()), sentence }, ...prev].slice(0, 8));
  showNotif(`Reservation  ${who}  ${r.partySize || '?'} pax  ${when}`, 'info', 'reservation');
});

socket.on('reservation_updated', () => fetchCounterQueue());

socket.on('waitlist_cancelled', (data) => {
  fetchCounterQueue();
  playAlertSound('cancelled');
  showNotif(
    `Waitlist cancelled — ${data?.customerName || 'Guest'}`,
    'error', 'waitlist'
  );
});

socket.on('waitlist_assigned', (data) => {
  fetchCounterQueue();
  playAlertSound('assigned');
  fetchInitialData();
  showNotif(
    `Table assigned — ${data?.customerName || 'Guest'} → T${data?.tableNumber || '?'}`,
    'success', 'waitlist'
  );
});

socket.on('waitlist_updated', () => fetchCounterQueue());

socket.on('pickup_ready', (data) => {
  fetchCounterQueue();
  playAlertSound('pickupReady');
  showNotif(
    `Pickup ready — ${data?.customerName || 'Customer'} · ₹${data?.totalAmount?.toLocaleString() || '?'}`,
    'success', 'pickup'
  );
});

      socket.on("bill_requested", (data) => {
        if (data?.tableNumber == null) return;
        setCheckoutRequests(prev => [...new Set([...prev, data.tableNumber.toString()])]);
        playAlertSound('bill');
        showNotif(`Settlement Request: Table ${data.tableNumber}`);
      });
socket.on('order_voided', () => {
  fetchInitialData({ skipMenu: true });
  fetchAnalytics();
});
// Offer changes made on another device (or by the owner) were emitted but nothing here listened, so the offers list stayed stale until a tab switch.
socket.on('offer_updated', () => { fetchOffers(); });
socket.on('offer_deleted', () => { fetchOffers(); });
socket.on("order_status_updated", (data) => {
  if (data && data.status === 'settled') {
    setCheckoutRequests(prev => prev.filter(t => t !== data.tableNumber?.toString()));
    fetchInitialData({ skipMenu: true });
    fetchAnalytics();
  } else if (['pending', 'ready', 'served', 'rejected'].includes(data?.status)) {
    // Only refresh orders list — skip analytics
    fetchInitialData({ skipMenu: true });
  }
});
socket.on('order_modification_detected', (data) => {
  if (data?.replaced) showNotif(`Table ${data.tableNumber}: customer REPLACED their order — kitchen notified`);
});
// ── New aggregator order arrives — fires the center-screen popup, NOT the pending list ──
      socket.on('aggregator_order_incoming', (data) => {
        playAlertSound('aggregator');
        setIncomingAggregatorOrders(prev => {
          const exists = prev.find(o => o._id === data._id);
          return exists ? prev : [...prev, data];
        });
        setActiveAggregatorPopup(prev => prev || data); // show immediately if nothing else is showing
      });

      // ── Operator (possibly on another device/tab) already decided — clear it everywhere ──
      socket.on('aggregator_order_decided', ({ orderId }) => {
        setIncomingAggregatorOrders(prev => prev.filter(o => o._id !== orderId));
        setActiveAggregatorPopup(prev => (prev?._id === orderId ? null : prev));
      });

socket.on('aggregator_session_expired', (data) => {
  setSessionAlerts(prev => {
    if (prev.find(a => a.platform === data.platform)) return prev;
    return [...prev, data];
  });
  playAlertSound('sessionExpired');
  showNotif(data.message, 'error');
});

socket.on('aggregator_session_restored', (data) => {
  setSessionAlerts(prev => prev.filter(a => a.platform !== data.platform));
  showNotif(`${data.platform.toUpperCase()} session restored`, 'success');
});
    }
    return () => {
      socket.off('connect', joinRestaurant);
      socket.off('connect', resyncOnReconnect);
      // Remove every listener owned by this effect. Without this, dependency
      // changes could stack handlers and cause duplicate fetches/notifications.
      [
        'new_order', 'staff_wiped_live', 'inventory_updated', 'low_stock_alert',
        'inventory_expiry_alert', 'ingredient_out_of_stock', 'new_waiter_request',
        'menu_updated', 'menu_bulk_updated', 'menu_refresh', 'menu_item_restored', 'table_occupied_live', 'menu_item_deleted',
        'new_waitlist_entry', 'new_reservation', 'tables_updated', 'upi_payment_claimed', 'upi_payment_failed', 'reservation_updated', 'waitlist_cancelled',
        'waitlist_assigned', 'waitlist_updated', 'pickup_ready', 'bill_requested',
        'order_voided', 'order_status_updated', 'order_modification_detected', 'aggregator_order_incoming',
        'aggregator_order_decided', 'aggregator_session_expired', 'aggregator_session_restored',
        'push_stats_updated', 'campaign_sent', 'tenant_data_changed', 'offer_updated', 'offer_deleted', 'delivery_incoming', 'delivery_updated'
      ].forEach(event => socket.off(event));
      ingredientAlertTimers.forEach(clearTimeout);
      ingredientAlertTimers.clear();
      ingredientAlertByName.clear();
      if (mgmtRefreshTimer) clearTimeout(mgmtRefreshTimer);
      if (liveSyncTimer) clearTimeout(liveSyncTimer);
      if (stopWake) stopWake(); if (stopKeepAlive) stopKeepAlive(); if (safetyTimer) clearInterval(safetyTimer);
      socket.disconnect();
    };
}, [isAuthenticated, tenantId, socket, fetchInitialData, fetchAnalytics, fetchManagementData, fetchCounterQueue]);
  // ── Attendance: fetch monthly logs when management tab opens or viewDate changes
  const fetchAttendanceForDate = useCallback(async (targetDate) => {
    try {
      const res = await axios.get(`${BASE_URL}/staff/attendance/log/${tenantId}/${targetDate}`);
      setAttendanceLogs(prev => {
        // Merge daily logs into existing set without blowing away monthly logs
        const dailyLogs = asArr(res.data);
        const otherLogs = prev.filter(l => l.date !== targetDate);
        return [...otherLogs, ...dailyLogs];
      });
    } catch (err) { console.error(err); }
  }, [tenantId]);

// Month logs (drives payroll) and the selected day's logs used to be fetched together and the month response REPLACED the whole list.
// If it landed after the day response, a selected day outside the viewed month vanished; and every change of the attendance date
// re-downloaded the entire month. Now: month effect merges only that month's rows; day effect has its own dependency.
useEffect(() => {
  if (activeTab !== 'management') return;
  let stale = false;
  const monthPrefix = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
  axios.get(`${BASE_URL}/staff/attendance/log/${tenantId}/${monthPrefix}`)
    .then(r => { if (!stale) setAttendanceLogs(prev => [...prev.filter(l => !String(l.date || '').startsWith(monthPrefix)), ...asArr(r.data)]); })
    .catch(()=>{});
  fetchMonthlySalary(monthPrefix);
  return () => { stale = true; };
}, [activeTab, viewDate, fetchMonthlySalary, tenantId]);

useEffect(() => {
  if (activeTab === 'management') fetchAttendanceForDate(attendanceDate);
}, [activeTab, attendanceDate, fetchAttendanceForDate]);

// The floor view's "on duty now" counts need TODAY's punches even when the Management tab was never opened this session.
useEffect(() => {
  if (isAuthenticated) fetchAttendanceForDate(istTodayStr);
}, [isAuthenticated, istTodayStr, fetchAttendanceForDate]);

const customerSearchTimer = useRef(null);
useEffect(() => () => { if (customerSearchTimer.current) clearTimeout(customerSearchTimer.current); }, []);
const customerDirSeq = useRef(0);
const fetchCustomerDir = useCallback(async (seg = 'all', search = '') => {
  // Every keystroke in the search box fires a request; a slow earlier response could overwrite the newer one (stale list for the typed text).
  const mySeq = ++customerDirSeq.current;
  setCustomerLoading(true);
  try {
    const res = await axios.get(
      `${BASE_URL}/customers/directory/${encodeURIComponent(tenantId)}?segment=${encodeURIComponent(seg)}&search=${encodeURIComponent(search)}&limit=300`
    );
    if (mySeq !== customerDirSeq.current) return;
    setCustomerDir(res.data || { customers: [], summary: {} });
  } catch { if (mySeq === customerDirSeq.current) setCustomerDir({ customers: [], summary: {} }); }
  finally { if (mySeq === customerDirSeq.current) setCustomerLoading(false); }
}, [tenantId]);
 
const customerProfileSeq = useRef(0);
const fetchCustomerProfile = useCallback(async (phone) => {
  const mySeq = ++customerProfileSeq.current; // click customer A then B: A's slower reply used to replace B's profile
  try {
    const res = await axios.get(`${BASE_URL}/customers/profile/${encodeURIComponent(tenantId)}/${encodeURIComponent(phone)}`);
    if (mySeq === customerProfileSeq.current) setCustomerProfile(res.data);
  } catch (err) {
    if (mySeq !== customerProfileSeq.current) return;
    setCustomerProfile(null);
    showNotif(err?.response?.data?.error || 'Could not load this customer', 'error'); // used to do nothing at all
  }
}, [tenantId]); // NOT [.., showNotif]: showNotif is declared far below, so naming it here would hit its temporal dead zone at render time
 
const fetchOffers = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/offers/${tenantId}`);
    setOffers(asArr(res.data));
  } catch { setOffers([]); }
  finally { setMktReady(p => p.offers ? p : { ...p, offers: true }); }
}, [tenantId]);
 
const fetchCampaigns = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/campaigns/${tenantId}`);
    setCampaigns(asArr(res.data));
  } catch { setCampaigns([]); }
  finally { setMktReady(p => p.campaigns ? p : { ...p, campaigns: true }); }
}, [tenantId]);


const pushFetchSeq = useRef(0);
const fetchPushAnalytics = useCallback(async () => {
  const mySeq = ++pushFetchSeq.current;
  setPushLoading(true);
  try {
    const r = await axios.get(`${BASE_URL}/push-analytics/${tenantId}`, { params: { days: pushDays, ...(pushKind !== 'all' ? { kind: pushKind } : {}) } });
    if (mySeq === pushFetchSeq.current) setPushAnalytics(r.data);
  } catch { if (mySeq === pushFetchSeq.current) setPushAnalytics(prev => prev || { summary: null, byKind: {}, items: [], error: true }); }
  finally { if (mySeq === pushFetchSeq.current) setPushLoading(false); }
}, [tenantId, pushDays, pushKind]);
const pushRefreshRef = useRef(() => {});
pushRefreshRef.current = fetchPushAnalytics;
useEffect(() => {
  if (activeTab !== 'marketing' || marketingSubTab !== 'analytics') return undefined;
  fetchPushAnalytics();
  const id = setInterval(() => { if (!document.hidden) fetchPushAnalytics(); }, 30000); // clicks keep arriving after the send; also refreshed instantly by the socket event below
  return () => clearInterval(id);
}, [activeTab, marketingSubTab, fetchPushAnalytics]);

const aggregatorDecisionBusy = useRef(false);
const handleAggregatorAccept = async (order, prepTime = 30) => {
  if (aggregatorDecisionBusy.current) return;
  aggregatorDecisionBusy.current = true;
  try {
    if (order.source === 'delivery') {
      // Home delivery has its own accept/reject route (Swiggy and Zomato orders keep using the aggregator route below)
      await axios.patch(`${BASE_URL}/admin/delivery/${encodeURIComponent(tenantId)}/orders/${order.deliveryId || order.deliveryInfo?.id}/decision`, { decision: 'accept', prepTime: 20 });
      showNotif('Home delivery order accepted — sent to kitchen', 'success');
      setIncomingAggregatorOrders(prev => prev.filter(o => o._id !== order._id));
      setActiveAggregatorPopup(null);
      window.dispatchEvent(new CustomEvent('px:delivery-changed'));
      fetchInitialData();
      return;
    }
    await axios.patch(`${BASE_URL}/admin/orders/${order._id}/aggregator-decision`, {
      decision: 'accept',
      prepTime,
      tenantId
    });
    showNotif(`${order.platform?.toUpperCase() || 'Aggregator'} order accepted — sent to kitchen`, 'success');
    setIncomingAggregatorOrders(prev => prev.filter(o => o._id !== order._id));
    setActiveAggregatorPopup(null);
    fetchInitialData(); // refresh pending/KDS list immediately
  } catch (err) {
    showNotif(err.response?.data?.error || 'Failed to accept order', 'error');
  } finally { aggregatorDecisionBusy.current = false; }
};

const handleAggregatorReject = async (order) => {
  if (aggregatorDecisionBusy.current) return;
  aggregatorDecisionBusy.current = true;
  try {
    if (order.source === 'delivery') {
      await axios.patch(`${BASE_URL}/admin/delivery/${encodeURIComponent(tenantId)}/orders/${order.deliveryId || order.deliveryInfo?.id}/decision`, { decision: 'reject', reason: aggRejectReason });
      showNotif('Home delivery order rejected', 'info');
      setIncomingAggregatorOrders(prev => prev.filter(o => o._id !== order._id));
      setActiveAggregatorPopup(null);
      window.dispatchEvent(new CustomEvent('px:delivery-changed'));
      return;
    }
    await axios.patch(`${BASE_URL}/admin/orders/${order._id}/aggregator-decision`, {
      decision: 'reject',
      reason: aggRejectReason,   // kept on the order so the owner can see WHY platform orders are being turned down
      tenantId
    });
    showNotif(`${order.platform?.toUpperCase() || 'Aggregator'} order rejected`, 'info');
    setIncomingAggregatorOrders(prev => prev.filter(o => o._id !== order._id));
    setActiveAggregatorPopup(null);
  } catch (err) {
    showNotif(err.response?.data?.error || 'Failed to reject order', 'error');
  } finally { aggregatorDecisionBusy.current = false; }
};

// When the active popup is dismissed, show the next queued one if any
useEffect(() => {
  if (!activeAggregatorPopup && incomingAggregatorOrders.length > 0) {
    setActiveAggregatorPopup(incomingAggregatorOrders[0]);
  }
}, [activeAggregatorPopup, incomingAggregatorOrders]);

  // ─────────────────────────────────────────────────────
  // COMPUTED VALUES
  // ─────────────────────────────────────────────────────
const currentMonthAnalytics = useMemo(() => {
  if (!analytics || !Array.isArray(analytics)) return [];
  const monthStr = (viewDate.getMonth()+1).toString().padStart(2,'0');
  const yearStr = viewDate.getFullYear().toString();
  return analytics.filter(d => d._id && d._id.startsWith(`${yearStr}-${monthStr}`));
}, [analytics, viewDate]);

const purchaseRecommendations = useMemo(() => {
  if (!procurementData?.length) return [];
  return procurementData
    .filter(item => item.daysRemaining !== null && item.daysRemaining <= 4)
    .map(item => {
      const targetDays = 14;
      // "Buy now" was the whole 14-day need, ignoring the stock already on the shelf (over-ordering), and 0 for an empty item with no
      // usage history. Order the SHORTFALL up to the target; with no history fall back to twice the minimum threshold.
      const usage = Number(item.avgDailyUsage) || 0;
      const targetStockQty = usage > 0 ? Math.ceil(usage * targetDays) : (Number(item.minThreshold) || 0) * 2;
      const recommended = Math.max(0, Math.ceil(targetStockQty - (Number(item.currentStock) || 0)));
      const wac = item.weightedAvgCost || item.costPrice || 0;
      return {
        ...item,
        recommendedQty: recommended,
        estimatedCost:  Math.round(recommended * wac),
        urgency: item.daysRemaining <= 1 ? 'critical' : item.daysRemaining <= 2 ? 'high' : 'medium'
      };
    })
    .sort((a, b) => (a.daysRemaining ?? 99) - (b.daysRemaining ?? 99));
}, [procurementData]);

  const stats = useMemo(() => {
    const revenue = currentMonthAnalytics.reduce((a,b) => a+(b.revenue||0), 0);
    const count   = currentMonthAnalytics.reduce((a,b) => a+(b.count||0), 0);
    // Real loyalty from trendsData
    const loyaltyRate = trendsData?.customers?.total > 0
      ? trendsData.customers.repeatPct
      : 0;
    return { revenue, avg: count > 0 ? (revenue/count).toFixed(0) : 0, loyaltyRate };
  }, [currentMonthAnalytics, trendsData]);


  const canonicalMonthRevenue = stats.revenue;


  // ── SINGLE CANONICAL REVENUE SOURCE for all insights sections ──
// Always reads from settled invoices in analytics (same as stats.revenue)
const _insightsRevenue = useMemo(() => {
  const rev   = currentMonthAnalytics.reduce((a, b) => a + (b.revenue || 0), 0);
  const count = currentMonthAnalytics.reduce((a, b) => a + (b.count  || 0), 0);
  // `gst` held the pre-tax value and `taxable` held the tax (names swapped). Unused today, but a trap for the next screen that reads them.
  const taxable = rev > 0 ? rev / (1 + ((tenantConfig?.config?.cgstPercentage ?? 2.5) + (tenantConfig?.config?.sgstPercentage ?? 2.5)) / 100) : 0;
  return {
    gross:    Math.round(rev),
    count,
    taxable:  Math.round(taxable),
    gst:      Math.round(rev - taxable),
    avg:      count > 0 ? Math.round(rev / count) : 0,
    period:   `${viewDate.toLocaleString('en-IN', { month: 'long' })} ${viewDate.getFullYear()}`
  };
}, [currentMonthAnalytics, tenantConfig, viewDate]);


const hudLiveCounterBreakdown = useMemo(() => {
  const fallback = { total: 0, direct: 0, takeaway: 0, online: 0 };
  if (!analytics?.length) return fallback;
 
  const istNow = new Date(new Date().getTime() + 330*60*1000);
  const isCurrentMonth =
    viewDate.getFullYear() === istNow.getUTCFullYear() &&
    viewDate.getMonth()    === istNow.getUTCMonth();
 
  // For current month: show today's live invoice count (original behaviour)
  // For past months: show total for the selected month
  const entriesToSum = isCurrentMonth
    ? analytics.filter(d => d._id === istTodayStr)
    : currentMonthAnalytics;
 
  if (!entriesToSum.length) return fallback;
let direct = 0, takeaway = 0, online = 0, pickup = 0, reservation = 0, waitlist = 0;
entriesToSum.forEach(entry => {
  const src = (entry.source || 'direct').toLowerCase();
  if      (src === 'takeaway')                      takeaway    += (entry.count || 1);
  else if (src === 'zomato' || src === 'swiggy' || src === 'delivery') online += (entry.count || 1);
  else if (src === 'counter-pickup')                pickup      += (entry.count || 1);
  else if (src === 'reservation')                   reservation += (entry.count || 1);
  else if (src === 'waitlist')                      waitlist    += (entry.count || 1);
  else                                              direct      += (entry.count || 1);
});
return { total: direct + takeaway + online + pickup + reservation + waitlist, direct, takeaway, online, pickup, reservation, waitlist };
}, [analytics, istTodayStr, viewDate, currentMonthAnalytics]);


const filteredOrders = useMemo(() => {
  return orders.filter(order => {
    // 'served' and 'settled' never appear in the live orders panel
    if (order.status === 'served' || order.status === 'settled') return false;
    // 'ready' orders: show in a separate "READY" section — exclude from pending list
    if (order.status === 'ready') return false;
    if (order.source === 'counter-pickup') return false;
    const minutes = Math.floor((new Date() - new Date(order.createdAt)) / 60000);
    if (orderZone === 'delayed') return minutes >= 15;
    if (orderZone === 'fresh')   return minutes < 15;
    return true;
  });
}, [orders, orderZone, minuteTick]); // minuteTick: an order turning 15 min old never moved into "Delayed" until the next order event

// Separate list: orders marked READY by kitchen — awaiting waiter to serve
const _readyOrders = useMemo(() => (
  orders.filter(o => o.status === 'ready')
), [orders]);

const dailySettlementBreakdown = useMemo(() => {
  let cashSum=0, upiSum=0, cardSum=0;
  if (analytics?.length) {
    const istNow = new Date(new Date().getTime() + 330*60*1000);
    const isCurrentMonth =
      viewDate.getFullYear() === istNow.getUTCFullYear() &&
      viewDate.getMonth()    === istNow.getUTCMonth();
 
    const entriesToSum = isCurrentMonth
      ? analytics.filter(d => d._id === istTodayStr)
      : currentMonthAnalytics;
 
    entriesToSum.forEach(r => {
      cashSum += Number(r.cash || 0);
      upiSum  += Number(r.upi  || 0);
      cardSum += Number(r.card || 0);
    });
  }
  return { cash: cashSum, upi: upiSum, card: cardSum, gross: cashSum+upiSum+cardSum };
}, [analytics, istTodayStr, viewDate, currentMonthAnalytics]);

// ── OPERATOR ASSISTANT: REALTIME SNAPSHOT ──
// Fetch the actual server snapshot and return it. State setters are also updated,
// but the returned values are what the current question uses, so React render
// timing can never make an answer stale.
const refreshAssistRealtimeData = useCallback(createRefreshAssistRealtimeData({
  extraAnalytics, extraItems, menuItems, orders, procurementData, profitabilityData, setAnalytics,
  setAttendanceLogs, setExtraAnalytics, setExtraItems, setMenuItems, setOrders, setProcurementData,
  setProfitabilityData, setStaff, setWaiterRequests, staff, tenantId, viewDate, waiterRequests
}), [tenantId, orders, menuItems, waiterRequests, profitabilityData, procurementData,
    staff, extraItems, extraAnalytics, viewDate]);

// ── OPERATOR ASSISTANT: answer from real data ──
const handleAssistQuery = useCallback(createHandleAssistQuery({
  assistEndRef, assistInput, refreshAssistRealtimeData, setAssistInput, setAssistLoading,
  setAssistMessages, tenantId
}), [assistInput, analytics, orders, procurementData, profitabilityData, staff, attendanceLogs,
    occupiedTables, waiterRequests, menuItems, extraItems, extraAnalytics,
    dailySettlementBreakdown, tenantId, viewDate, refreshAssistRealtimeData]);


  const dailyRows = useMemo(() => rollupByDate(currentMonthAnalytics), [currentMonthAnalytics]);

  const advancedStats = useMemo(() => {
    const sources = { direct: 0, zomato: 0, swiggy: 0, takeaway: 0 };
    currentMonthAnalytics.forEach(day => {
      const k = day.source ? day.source.toLowerCase() : 'direct';
      if (Object.hasOwn(sources, k)) sources[k] += Number(day.revenue||0);
      else sources.direct += Number(day.revenue||0);
    });
    return { sources };
  }, [currentMonthAnalytics]);

  const filteredStaff = useMemo(() => {
    let list = staff.filter(m => (m.name || '').toLowerCase().includes(rosterSearchQuery.toLowerCase()));
    if (ledgerSortConfig.key) {
      list.sort((a,b) => {
        let vA = a[ledgerSortConfig.key], vB = b[ledgerSortConfig.key];
        if (ledgerSortConfig.key === 'baseSalary') { vA = Number(a.baseSalary)||0; vB = Number(b.baseSalary)||0; }
        if (ledgerSortConfig.key === 'monthlyAttendance') {
          const p = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
          vA = attendanceLogs.filter(l => (l.staffId===a._id||l.staffId?.toString()===a._id?.toString()) && l.date?.startsWith(p)).length;
          vB = attendanceLogs.filter(l => (l.staffId===b._id||l.staffId?.toString()===b._id?.toString()) && l.date?.startsWith(p)).length;
        }
        if (ledgerSortConfig.key === 'joiningDate') { vA = new Date(a.joiningDate||0).getTime(); vB = new Date(b.joiningDate||0).getTime(); }
        if (vA < vB) return ledgerSortConfig.direction === 'asc' ? -1 : 1;
        if (vA > vB) return ledgerSortConfig.direction === 'asc' ?  1 : -1;
        return 0;
      });
    }
    return list;
  }, [staff, rosterSearchQuery, ledgerSortConfig, attendanceLogs, viewDate]);


// Replace existing totalPayrollValue useMemo
const _totalPayrollValue = useMemo(() => {
  const monthStr = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
  
  return filteredStaff.reduce((acc, m) => {
    const monthRec = monthlySalaryRecords.find(r =>
      r.staffId?.toString() === m._id?.toString() && r.monthStr === monthStr
    );
    const status  = monthRec?.status  || 'Unpaid';
    const salary  = monthRec?.baseSalary || m.baseSalary;
    return status === 'Paid' ? acc : acc + (Number(salary) || 0);
  }, 0);
}, [filteredStaff, monthlySalaryRecords, viewDate]);

const liveFloorIntelligence = useMemo(() => {
  // Only use TODAY's attendance for live count
  // Used the attendance-panel's date picker value: browsing yesterday's attendance changed the "on duty now" counts on the floor view.
  const todayPunches = attendanceLogs.filter(l =>
    l.date === istTodayStr && l.clockIn && !l.clockOut
  );
  const presentIds = todayPunches.map(l => l.staffId?.toString());
  const present = staff.filter(s => presentIds.includes(s._id?.toString()));

  const covered = [...new Set(present.flatMap(s => s.assignedTables || []))]
    .sort((a, b) => Number(a) - Number(b));

  return {
    activeChefs: present.filter(s => s.role === 'Chef').length,
    activeHelpers: present.filter(s => s.role === 'Helper').length,
    activeWaiters: present.filter(s => s.role === 'Waiter').length,
    coveredCount: covered.length,
    coveredList: covered.map(t => `T${t}`).join(', ') || 'NONE'
  };
}, [staff, attendanceLogs, istTodayStr]);

  const insightsData = useMemo(() => {
const margins = menuItems.map(m => {
  // Try to get real margin from profitabilityData first
  const profRow = profitabilityData.find(p => p.name === m.name || p.menuItemId === m._id);
  if (profRow?.marginPct != null) return { name: m.name, margin: Number(profRow.marginPct).toFixed(0) };
  // Fall back to costPrice only if explicitly set — never fabricate 50%
  if (m.costPrice && m.price) {
    return { name: m.name, margin: (((m.price - m.costPrice) / m.price) * 100).toFixed(0) };
  }
  return { name: m.name, margin: 0 };
}).sort((a, b) => b.margin - a.margin).slice(0, 3);
    const peakHour = hourlyAnalytics.hourly.length
      ? hourlyAnalytics.hourly.reduce((a,b)=>b.orderCount>a.orderCount?b:a, hourlyAnalytics.hourly[0])?.hour || 0
      : 0;
    const digest = `Monthly revenue: ₹${stats.revenue.toLocaleString()}. Peak activity around ${peakHour}:00. ${margins[0]?.name||'Top dish'} leads margins at ${margins[0]?.margin}%.`;
    return { margins, digest };
  }, [menuItems, stats.revenue, hourlyAnalytics, profitabilityData]);

  const hotDishes = useMemo(() => {
  const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
  const recentOrders = orders.filter(o =>
    new Date(o.createdAt).getTime() > twoHoursAgo &&
    ['pending','ready','served','settled'].includes(o.status)
  );
  const countMap = {};
recentOrders.forEach(o => {
  (o.items || []).forEach(it => {
    if (it.isExtraItem || it.extraItemId) return; // ← skip extra items
    if (!it.name) return;
    countMap[it.name] = (countMap[it.name] || 0) + (Number(it.quantity) || 1);
  });
});

  // Return set of dish names ordered 3+ times in last 2h
  return new Set(Object.entries(countMap).filter(([,v]) => v >= 3).map(([k]) => k));
}, [orders]);
const tableOccupancyBreakdown = useMemo(() => {
  const total     = tableCount;
  const allTables = Array.from({ length: total }, (_, i) => (i + 1).toString());

  const billPendingTables = new Set(
    (waiterRequests || [])
      .filter(r => r.requestType === 'bill' && r.status === 'pending')
      .map(r => r.tableNumber?.toString())
  );
  const reservedTables = new Set(
    (reservationEntries || [])
      .filter(r => r.status === 'confirmed' && r.assignedTable)
      .map(r => r.assignedTable?.toString())
  );
  const occupied = new Set(occupiedTables.map(t => t.toString()));

  const breakdown = allTables.map(t => {
    if (billPendingTables.has(t) && occupied.has(t)) return 'bill_pending';
    if (occupied.has(t)) return 'occupied';
    if (reservedTables.has(t)) return 'reserved';
    return 'free';
  });

  return {
    free:         breakdown.filter(s => s === 'free').length,
    occupied:     breakdown.filter(s => s === 'occupied').length,
    bill_pending: breakdown.filter(s => s === 'bill_pending').length,
    reserved:     breakdown.filter(s => s === 'reserved').length,
    total,
    occupancyRate: Math.round((breakdown.filter(s => s !== 'free').length / total) * 100)
  };
}, [occupiedTables, waiterRequests, reservationEntries, tableCount]);
const [turnTimeData, setTurnTimeData] = useState(null); // { today, yesterday, last7Days }
const fetchTurnTimeData = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/admin/analytics/table-turn-time/${tenantId}`);
    setTurnTimeData(res.data);
  } catch { setTurnTimeData(null); }
}, [tenantId]);

const fetchTableRevenueData = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/admin/analytics/table-revenue-today/${tenantId}`);
    setTableRevenueData(res.data);
  } catch { setTableRevenueData({ revenueByTable: {}, maxRevenue: 0 }); }
}, [tenantId]);

const [reservationNoShowData, setReservationNoShowData] = useState(null); // { total, noShows, noShowPct, windowDays }
const fetchReservationNoShowData = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/admin/analytics/reservation-noshow/${tenantId}`);
    setReservationNoShowData(res.data);
  } catch { setReservationNoShowData(null); }
}, [tenantId]);
fetchTurnTimeDataRef.current = fetchTurnTimeData;
fetchTableRevenueDataRef.current = fetchTableRevenueData;
fetchReservationNoShowDataRef.current = fetchReservationNoShowData;

const [dailyCostData, setDailyCostData] = useState({}); // { 'YYYY-MM-DD': { revenue, cost, profit } }
const fetchDailyCostData = useCallback(async () => {
  try {
    const monthStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}`;
    const res = await axios.get(`${BASE_URL}/admin/analytics/daily-cost/${tenantId}?month=${monthStr}`);
    const map = {};
    (res.data?.days || []).forEach(d => { map[d.date] = d; });
    setDailyCostData(map);
  } catch { setDailyCostData({}); }
}, [tenantId, viewDate]);

// ── Build the working floor layout: saved layout if it exists, else an auto-arranged
// grid from tableCount so the heatmap is usable on day one with zero setup ──
// ── Add / remove tables (saved on the server; every screen and every device follows tenantConfig.tableCount) ──
const [tablesBusy, setTablesBusy] = useState(false);
const changeTables = async (op) => {
  if (tablesBusy) return;
  const n = Number(tenantConfig?.tableCount) || 0;
  if (op === 'remove' && !(await askConfirm({ title: `Remove Table ${n}?`, body: `Tables are numbered 1 to ${n}, so the highest-numbered table is the one removed. It must have no open order, bill or reservation.`, confirmLabel: `Remove Table ${n}`, cancelLabel: 'Keep it' }))) return;
  setTablesBusy(true);
  try {
    const r = await axios.post(`${BASE_URL}/admin/tables/${encodeURIComponent(tenantId)}/${op}`);
    setTenantConfig(p => ({ ...p, tableCount: r.data.tableCount, ...(r.data.floorLayout ? { floorLayout: r.data.floorLayout } : {}) }));
    setLocalFloorLayout(null);                       // drop any unsaved local arrangement so the map matches the saved tables
    showNotif(op === 'add' ? `Table ${r.data.added} added` : `Table ${r.data.removed} removed`, 'success');
  } catch (e) { showNotif(e?.response?.data?.error || 'Could not change tables', 'error'); }
  finally { setTablesBusy(false); }
};
const releaseTableLock = async () => {
  const t = window.prompt('Release the ordering lock for which table number?\n(Use only if the guest who ordered lost their phone or cleared their browser while still seated.)');
  if (!t || !t.trim()) return;
  try {
    const r = await axios.post(`${BASE_URL}/admin/table-lock/release`, { tenantId, tableNumber: t.trim() });
    showNotif(r.data?.released ? `Table ${t.trim()} unlocked. The next guest to order becomes its ordering guest.` : `Table ${t.trim()} was not locked.`, r.data?.released ? 'success' : 'info');
  } catch (e) { showNotif(e?.response?.data?.error || 'Could not release the table', 'error'); }
};

const floorLayout = useMemo(() => {
  if (localFloorLayout) return localFloorLayout;
  const saved = tenantConfig?.floorLayout || [];
  const count = tenantConfig?.tableCount || 12;
  const perRow = Math.max(3, Math.ceil(Math.sqrt(count * 2.4)));
  const rows = Math.ceil(count / perRow);
  const defaults = Array.from({ length: count }, (_, i) => ({
    tableNumber: String(i + 1),
    x: 8 + (i % perRow) * (84 / Math.max(1, perRow - 1 || 1)),
    y: 12 + Math.floor(i / perRow) * (72 / Math.max(1, rows - 1 || 1)),
    seats: 4,
    groupId: ''
  }));
  // Keep every table that was placed, and give any table without a saved position its default spot.
  // Before this, tables missing from the saved layout were not drawn at all.
  const placed = new Set(saved.map(t => String(t.tableNumber)));
  return [...saved, ...defaults.filter(d => !placed.has(d.tableNumber))];
}, [localFloorLayout, tenantConfig]);

// Returns true only when the layout was really saved. Callers used to announce "Tables joined" (and clear their selection)
// even when the save had just failed, leaving the floor map and the real layout out of step.
const saveFloorLayout = async (layout) => {
  try {
    await axios.patch(`${BASE_URL}/tenant/floor-layout/${tenantId}`, { floorLayout: layout });
    setTenantConfig(p => ({ ...p, floorLayout: layout }));
    setLocalFloorLayout(null);
    return true;
  } catch (err) { showNotif(err?.response?.data?.error || 'Could not save floor layout', 'error'); return false; }
};

const revenueColor = (tableNumber) => {
  const rev = (tableRevenueData.revenueByTable || {})[tableNumber] || 0;
  const max = tableRevenueData.maxRevenue || 1;
  if (rev === 0) return { bg: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.08)', text: '#92929a' };
  const intensity = Math.min(1, rev / max); // 0 → 1
  // Interpolate from a dim gold to a deep, saturated gold as spend increases
  const alpha = 0.12 + intensity * 0.68;
  return {
    bg: `rgba(211,191,162,${alpha})`,
    border: `rgba(211,191,162,${Math.min(1, alpha + 0.25)})`,
    text: intensity > 0.5 ? '#0c0c0c' : '#d3bfa2'
  };
};

// ── Table-level helpers for the floor map's deeper interactions ──
const getTableOrders = (tableNumber) =>
  orders.filter(o => o.tableNumber?.toString() === tableNumber?.toString() && ['pending', 'ready', 'served'].includes(o.status));

// Waiter hands the food over: ready -> served (nothing ever moved an order out of "ready" before, so tables stayed "ready" until billing).
const markOrdersServed = async (list) => {
  const ids = (list || []).map(o => o._id).filter(Boolean);
  if (!ids.length) return;
  setOrders(prev => prev.map(o => (ids.includes(o._id) ? { ...o, status: 'served' } : o)));   // instant feedback
  try {
    await Promise.all(ids.map(id => axios.patch(`${BASE_URL}/admin/orders/${id}`, { status: 'served', tenantId })));
  } catch (e) {
    window.alert(e?.response?.data?.error || 'Could not mark served. Try again.');
  } finally { fetchInitialData({ skipMenu: true }); }
};

const getTableOrderStatus = (tableNumber) => {
  const tOrders = getTableOrders(tableNumber);
  if (tOrders.length === 0) return null;
  if (tOrders.some(o => o.status === 'pending')) return 'pending';   // cooking — amber
  if (tOrders.some(o => o.status === 'ready'))   return 'ready';     // ready to serve — green
  return 'served';                                                   // eating — blue
};

const ORDER_STATUS_RING = {
  pending: '#b8a283',  // amber — in the kitchen
  ready:   '#ecdcb9',  // green — ready to serve
  served:  '#b8a47f',  // blue — being enjoyed
};

const hasServiceCall = (tableNumber) =>
  waiterRequests.some(r => r.tableNumber?.toString() === tableNumber?.toString());

const getJoinedGroup = (tableNumber, layout) => {
  // Strict === meant table 5 (number) never matched layout entry '5' (string): the joined group was silently ignored when billing.
  const table = layout.find(t => String(t.tableNumber) === String(tableNumber));
  if (!table?.groupId) return [tableNumber];
  return layout.filter(t => t.groupId === table.groupId).map(t => t.tableNumber);
};

const toggleJoinSelection = (tableNumber) => {
  setPendingJoinSelection(prev =>
    prev.includes(tableNumber) ? prev.filter(t => t !== tableNumber) : [...prev, tableNumber]
  );
};

const confirmJoinTables = async () => {
  if (pendingJoinSelection.length < 2) { showNotif('Select at least 2 tables to join', 'error'); return; }
  const groupId = `grp_${Date.now()}`;
  const next = floorLayout.map(t =>
    pendingJoinSelection.includes(t.tableNumber) ? { ...t, groupId } : t
  );
  if (!(await saveFloorLayout(next))) return; // keep the selection so the operator can retry
  setPendingJoinSelection([]);
  setJoinMode(false);
  showNotif(`Tables ${pendingJoinSelection.join(', ')} joined`);
};

const unjoinTable = async (tableNumber) => {
  const next = floorLayout.map(t => t.tableNumber === tableNumber ? { ...t, groupId: '' } : t);
  if (!(await saveFloorLayout(next))) return;
  showNotif(`Table ${tableNumber} unjoined`);
};

const cancelReservation = async (reservationId) => {
  try {
    await axios.patch(`${BASE_URL}/reservations/${reservationId}`, { status: 'cancelled', tenantId });
    showNotif('Reservation cancelled');
    fetchCounterQueue();
  } catch (err) { showNotif(err?.response?.data?.error || 'Could not cancel reservation', 'error'); }
};

const submitQuickReserve = async () => {
  const ps = Number(quickReserveDraft.partySize);
  if (!(ps >= 1 && ps <= 50)) { showNotif('Party size must be between 1 and 50', 'error'); return; }
  try {
    await axios.post(`${BASE_URL}/admin/tables/${tenantId}/${quickReserveTable}/quick-reserve`, quickReserveDraft);
    showNotif(`Table ${quickReserveTable} reserved`);
    setQuickReserveTable(null);
    setQuickReserveDraft({ customerName: '', customerPhone: '', partySize: 2 });
    fetchCounterQueue();   // ← this is what actually populates reservationEntries (fetchInitialData does not touch it)
  } catch (err) { showNotif(err?.response?.data?.error || 'Could not reserve table', 'error'); }
};

  // ─────────────────────────────────────────────────────
  // ACTIONS
  // ─────────────────────────────────────────────────────
const notifTimerRef = useRef(null);
const showNotif = useCallback((msg, type = 'success', subtype = '') => {
  setNotif({ show: true, msg, type, subtype });
  if (typeof msg === 'string') announce(msg, type === 'error' ? 'assertive' : 'polite');
  if (notifTimerRef.current) clearTimeout(notifTimerRef.current); // an older toast's timer must not hide the newer one early
  notifTimerRef.current = setTimeout(() => setNotif(p => ({ ...p, show: false })), 5000);
}, []);

const fetchVendors = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/vendors/${tenantId}`);
    setVendors(res.data || []);
  } catch { setVendors([]); }
}, [tenantId]);

const saveVendor = async () => {
  if (!newVendorDraft.name?.trim()) return showNotif('Vendor name is required', 'error');
  if (newVendorDraft.phone && String(newVendorDraft.phone).replace(/\D/g, '').length < 10) return showNotif('Enter a valid phone number (at least 10 digits)', 'error');
  if (newVendorDraft.leadTimeDays !== '' && !(Number(newVendorDraft.leadTimeDays) >= 0)) return showNotif('Lead time must be 0 days or more', 'error');
  if (newVendorDraft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(newVendorDraft.email).trim())) return showNotif('Enter a valid vendor email address', 'error');
  if (pickupFiringRef.current.has('vendor-save')) return; // double-click created the vendor twice
  pickupFiringRef.current.add('vendor-save');
  try {
    if (editingVendorId) {
      await axios.patch(`${BASE_URL}/vendors/${tenantId}/${editingVendorId}`, newVendorDraft);
      showNotif('Vendor updated');
    } else {
      await axios.post(`${BASE_URL}/vendors/${tenantId}`, newVendorDraft);
      showNotif('Vendor added');
    }
    setNewVendorDraft({ name: '', contactPerson: '', phone: '', email: '', paymentTerms: 'COD', leadTimeDays: 1 });
    setEditingVendorId(null);
    fetchVendors();
  } catch (err) { showNotif(err?.response?.data?.error || 'Could not save vendor', 'error'); }
  finally { pickupFiringRef.current.delete('vendor-save'); }
};

const deleteVendor = async (id) => {
  try {
    await axios.delete(`${BASE_URL}/vendors/${tenantId}/${id}`);
    fetchVendors();
    fetchManagementData();
    showNotif('Vendor removed');
  } catch (err) { showNotif(err?.response?.data?.error || 'Could not remove vendor', 'error'); }
};

const linkIngredientVendor = async (inventoryItemId, vendorId) => {
  try {
    await axios.patch(`${BASE_URL}/inventory/item/${inventoryItemId}/vendor`, { vendorId: vendorId || null, tenantId });
    fetchManagementData();
  } catch { showNotif('Could not link vendor', 'error'); }
};

const generatePurchaseOrderPDF = createGeneratePurchaseOrderPDF({
  procurementData, showNotif, tenantConfig
});

const saveDiscountPresets = async (nextPresets) => {
  try {
    await axios.patch(`${BASE_URL}/tenant/profile/${tenantId}`, { 'config.discountPresets': nextPresets });
    setTenantConfig(p => ({ ...p, config: { ...p.config, discountPresets: nextPresets } }));
  } catch (err) { showNotif(err?.response?.data?.error || 'Could not save presets', 'error'); }
};

const addDiscountPreset = () => {
  const val = parseFloat(newPresetDraft.value);
  // Invalid input used to be ignored silently, and a 150% preset could be saved (it then made the bill total 0).
  if (!newPresetDraft.label.trim()) { showNotif('Give the preset a name', 'error'); return; }
  if (isNaN(val) || val <= 0) { showNotif('Enter a discount value above 0', 'error'); return; }
  if (newPresetDraft.type === 'percent' && val > 100) { showNotif('A percentage discount cannot exceed 100%', 'error'); return; }
  if ((tenantConfig?.config?.discountPresets || []).some(p => String(p.label).toLowerCase() === newPresetDraft.label.trim().toLowerCase())) { showNotif('A preset with this name already exists', 'error'); return; }
  const next = [...(tenantConfig?.config?.discountPresets || []), { label: newPresetDraft.label.trim(), type: newPresetDraft.type, value: val }];
  saveDiscountPresets(next);
  setNewPresetDraft({ label: '', type: 'percent', value: '' });
};

const removeDiscountPreset = (idx) => {
  const next = (tenantConfig?.config?.discountPresets || []).filter((_, i) => i !== idx);
  saveDiscountPresets(next);
};

  const requestLedgerSort = (key) => {
    setLedgerSortConfig(prev => ({ key, direction: prev.key===key && prev.direction==='asc' ? 'desc' : 'asc' }));
  };

  const changeMonth = (offset) => {
    setViewDate(prev => { const d=new Date(prev); d.setMonth(d.getMonth()+offset); return d; });
  };

  // Called by the new sign-in page: resolve = signed in (page reloads); throw Error(message) = shown inline under the form.
  // Resolves { twoFactor } when the password was right and an authenticator code is needed next.
  const finishLogin = (data) => {
    localStorage.setItem('pratyeksha_token', data.token);
    localStorage.setItem('active_tenant', data.tenantId);
    localStorage.setItem('table_count', data.tableCount);
    setIsAuthenticated(true);
    window.location.reload();
  };
  const handleLogin = async (creds) => {
    try {
      const res = await axios.post(`${BASE_URL}/admin/login`, creds || loginData);
      if (isTwoFactorChallenge(res.data)) return { twoFactor: res.data };
      finishLogin(res.data);
    } catch (err) {
      const d = err?.response?.data;
      if (err?.response?.status === 402 && d?.code === 'SUBSCRIPTION_EXPIRED') { setExpiredInfo(d); return; }
      // Every failure (server asleep, no network, 500) was once reported as "Invalid Credentials", so operators kept retyping a correct password.
      if (!err?.response) throw new Error('Cannot reach the server. Check your internet connection and try again.');
      if (err.response.status === 429) throw new Error(d?.error || 'Too many attempts. Please wait a few minutes and try again.');
      if (err.response.status === 401 || err.response.status === 403 || err.response.status === 404) throw new Error('Incorrect username or PIN.');
      throw new Error(d?.error || 'Sign-in failed. Please try again in a moment.');
    }
  };

  const handleLogout = () => {
    setConfirmModal({ show:true, title:"Terminate Session", subtitle:"Closing dashboard and clearing cache.",
      onConfirm: ()=>{ localStorage.clear(); window.location.reload(); } });
  };

const billLoadSeq = useRef(0);
const generateBill = createGenerateBill({
  billLoadSeq, floorLayout, getJoinedGroup, orders, setDiscount, setDiscountReason, setPaymentModes,
  setSelectedTable, setTableBill, setTenantConfig, showNotif, tenantConfig, tenantId
});

const generateOnlineBill = createGenerateOnlineBill({
  setDiscount, setDiscountReason, setPaymentModes, setSelectedTable, setTableBill, setTenantConfig,
  showNotif, tenantConfig, tenantId
});

// What gift card / reward cover for the bill as it stands now. Only counts while the bill total has not changed since it was checked.
const tenderCover = (finalAmt) => (tenderInfo && !tenderInfo.error && Math.abs(tenderInfo.forDue - finalAmt) < 0.005 ? (tenderInfo.giftApply || 0) + (tenderInfo.rewardApply || 0) : 0);
const checkTenders = async () => {
    if (!tableBill) return;
    const due = billFinalAmount(tableBill, discountType, discount);
    if (!giftCodeIn.trim() && !rewardCodeIn.trim()) { setTenderInfo(null); return; }
    try {
      const params = { due };
      if (giftCodeIn.trim()) { params.giftCard = giftCodeIn.trim(); if (Number(giftAmountIn) > 0) params.giftAmount = Number(giftAmountIn); }
      if (rewardCodeIn.trim()) params.reward = rewardCodeIn.trim();
      const r = await axios.get(`${BASE_URL}/admin/tender-check/${tenantId}`, { params });
      setTenderInfo({ forDue: due, giftApply: r.data.giftCard?.apply || 0, rewardApply: r.data.reward?.apply || 0, giftBalance: r.data.giftCard?.balance, rewardValue: r.data.reward?.value });
    } catch (err) {
      setTenderInfo({ forDue: due, error: err?.response?.data?.error || 'Could not check the code' });
    }
};
const clearTenders = () => { setGiftCodeIn(''); setGiftAmountIn(''); setRewardCodeIn(''); setTenderInfo(null); };

const settleBill = () => {
    if (isSettling) return;
const cgstPct        = parseFloat(tableBill.cgstPct) / 100;
const sgstPct        = parseFloat(tableBill.sgstPct) / 100;
const _preDiscountTotal = billFinalAmount(tableBill, 'flat', 0);
// A flat ₹ discount comes straight off the final bill (what a cashier actually means
// by "₹50 off") — NOT off the pre-tax subtotal with tax then recalculated on what's
// left, which silently produces a different, smaller final number than the ₹ amount
// the operator actually typed in. A % discount is mathematically identical either way,
// so it's still computed off the subtotal for a clean line-item breakdown.
const finalAmt = billFinalAmount(tableBill, discountType, discount);
const _discountedSub  = Math.round((finalAmt / (1 + cgstPct + sgstPct)) * 100) / 100;

// Codes typed in but not checked against THIS bill total: ask the cashier to apply them first (the total may have changed since).
    if ((giftCodeIn.trim() || rewardCodeIn.trim()) && (!tenderInfo || tenderInfo.error || Math.abs(tenderInfo.forDue - finalAmt) >= 0.005)) {
        showNotif(tenderInfo?.error || 'Press Apply to check the gift card / reward code against this bill first', 'error'); return;
    }
    const amountToCollect = Math.round((finalAmt - tenderCover(finalAmt)) * 100) / 100;
    if (activePaymentType === 'split' && amountToCollect > 0) {
        const total = Number(paymentModes.cash || 0) + Number(paymentModes.upi || 0) + Number(paymentModes.card || 0);
        if (Math.round(total * 100) !== Math.round(amountToCollect * 100)) { showNotif(`Mismatch: ₹${total} vs ₹${amountToCollect}`, "error"); return; }
    }
    setConfirmModal({
        show: true, title: 'Finalize Table Settlement?',
        subtitle: `Total: ₹${Number.isInteger(finalAmt) ? finalAmt : Number(finalAmt).toFixed(2)} | Paid by: ${activePaymentType === 'split' ? `Cash ₹${Number(paymentModes.cash || 0)} · UPI ₹${Number(paymentModes.upi || 0)} · Card ₹${Number(paymentModes.card || 0)}` : String(selectedSingleMode || '').toUpperCase()}`,
        onConfirm: handleFinalSettle
    });
};

const fetchRecipes = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/recipes/${tenantId}`);
    setRecipes(res.data || []);
  } catch { setRecipes([]); }
}, [tenantId]);

useEffect(() => {
    if (activeTab === 'billing' || activeTab === 'reservations') fetchCounterQueue();
    if (activeTab === 'inventory' || activeTab === 'recipes') fetchManagementData();
    if (activeTab === 'inventory') fetchVendors();
    if (activeTab === 'customers') fetchCustomerDir(customerSegFilter, customerSearch);
    if (activeTab === 'marketing') { fetchOffers(); fetchCampaigns(); fetchAnnouncements(); }
    if (activeTab === 'extras') fetchExtraItems();
    if (activeTab === 'insights') { fetchAnalytics(); fetchDailyCostData(); }
    if (activeTab === 'audit') fetchAuditLogs();
    if (activeTab === 'recipes') fetchRecipes();
}, [
    activeTab,
    fetchManagementData,
    fetchExtraItems,
    fetchCounterQueue,
    fetchAnalytics,
    // ← FIXED: added missing deps
    fetchCustomerDir,
    fetchOffers,
    fetchCampaigns,
    fetchAnnouncements,
    fetchRecipes,
    fetchVendors,
    customerSegFilter,
    customerSearch,
]);
 
 // ── EXTRA ITEMS: realtime stock sync, low-stock sound alert, auto-hide on zero ──
useEffect(() => {
  if (!socket) return;

  const lowStockAudio = { play: () => { playAlertSound('lowStock'); return Promise.resolve(); } };
  const outOfStockAudio = { play: () => { playAlertSound('outOfStock'); return Promise.resolve(); } };

  const handleItemUpdated = (updatedItem) => {
    setExtraItems(prev =>
      prev.map(i => (i._id === updatedItem._id ? updatedItem : i))
    );
  };

  const handleLowStock = (data) => {
    lowStockAudio.play().catch(() => {}); // browsers may block autoplay until first user interaction
    showNotif(`LOW STOCK: ${data.name} — only ${data.currentStock} ${data.unit}s left`, 'warning');
  };

  const handleOutOfStock = (data) => {
    outOfStockAudio.play().catch(() => {});
    showNotif(`${data.name} is OUT OF STOCK — auto-hidden from menu`, 'error');
  };

  const handleBackInStock = (data) => {
    showNotif(`${data.name} restocked — back on menu`, 'success');
  };

  socket.on('extra_item_updated', handleItemUpdated);
  socket.on('extra_item_low_stock', handleLowStock);
  socket.on('extra_item_out_of_stock', handleOutOfStock);
  socket.on('extra_item_back_in_stock', handleBackInStock);

  return () => {
    socket.off('extra_item_updated', handleItemUpdated);
    socket.off('extra_item_low_stock', handleLowStock);
    socket.off('extra_item_out_of_stock', handleOutOfStock);
    socket.off('extra_item_back_in_stock', handleBackInStock);
  };
}, [socket, showNotif]);

useEffect(() => {
  if (activeTab === 'pending') fetchCounterQueue();
}, [activeTab, fetchCounterQueue]);

const SectionHeader = ({ icon, title, subtitle }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: '12px',
    margin: '36px 0 16px', paddingBottom: '12px',
    borderBottom: '1px solid rgba(211,191,162,0.12)'
  }}>
    <div style={{
      width: '34px', height: '34px', borderRadius: '10px',
      background: 'rgba(211,191,162,0.06)', border: '1px solid rgba(211,191,162,0.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#d3bfa2'
    }}>{icon}</div>
    <div>
      <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '2.5px', textTransform: 'uppercase' }}>{title}</h3>
      {subtitle && <p style={{ margin: '2px 0 0', fontSize: '0.62rem', color: '#a6a6a6', fontWeight: '600' }}>{subtitle}</p>}
    </div>
  </div>
);


const RecommendationCard = createRecommendationCard({

});
// ── ADD with your other fetch functions ──


// ── ADD in your useEffect that responds to tab changes ──
useEffect(() => {
  if (activeTab === 'recipes') {
    fetchRecipes();
  }
}, [activeTab, fetchRecipes]);

// If the guest was shown an approved bill for this table, pre-fill the settlement with exactly that discount.
useEffect(() => {
  if (!selectedTable || selectedTable === 'Online' || selectedTable === 'Counter') return undefined;
  let alive = true;
  axios.get(`${BASE_URL}/admin/bill-requests/${encodeURIComponent(tenantId)}`).then((r) => {
    const b = (Array.isArray(r.data) ? r.data : []).find((x) => x.status === 'sent' && x.bill && (String(x.tableNumber) === String(selectedTable) || (x.joinedTables || []).map(String).includes(String(selectedTable))));
    if (!alive || !b) return;
    setDiscountType('flat'); setDiscount(Number(b.bill.settleDiscount?.discount) || 0); setDiscountReason('Approved bill');
    showNotif(`Approved bill applied: the guest was shown ₹${Number(b.bill.total).toFixed(2)}`, 'info');
  }).catch(() => {});
  return () => { alive = false; };
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [selectedTable, tenantId]);

const handleFinalSettle = createHandleFinalSettle({
  activePaymentType, clearTenders, discount, discountReason, discountType, fetchAnalytics,
  fetchInitialData, fetchManagementData, fetchTableRevenueData, fetchTurnTimeData, floorLayout,
  generateBill, getJoinedGroup, giftAmountIn, giftCodeIn, isSettling, paymentModes, rewardCodeIn,
  selectedSingleMode, selectedTable, selectedTableRef, setActivePaymentType, setConfirmModal,
  setDiscount, setDiscountReason, setIsSettling, setOrders, setPaymentModes, setSelectedTable,
  setTableBill, setTipAmount, settlingRef, showNotif, tableBill, tenantId, tenderInfo, tipAmount
});
  const updateMenu = async (itemId, updateData) => {
    try {
      const res = await axios.patch(`${BASE_URL}/menu-item/${itemId}`, { ...updateData, tenantId });
      // The socket 'menu_updated' broadcast (which fires the instant this PATCH saves,
      // and reaches this same browser since it's in the tenant room) is what keeps
      // menuItems in sync — it carries the full authoritative document. Calling
      // fetchInitialData() here as well kicked off a second, independent refetch that
      // could resolve out of order against it and the caller's own optimistic update,
      // which is what was causing a dish to visibly hide then flash back to visible.
      socket.emit("menu_change_detected", { tenantId, itemId, updateData: res.data });
      showNotif("Price/Visibility Synced Live");
      return res.data;
    } catch { showNotif("Sync Failed","error"); }
  };

  const completeWaiterRequest = async (requestId) => {
    try {
      await axios.patch(`${BASE_URL}/admin/waiter-requests/${requestId}/complete`, { tenantId });
      setWaiterRequests(prev=>prev.filter(r=>r._id!==requestId));
      showNotif("Service Call Resolved");
    } catch { showNotif("Error clearing request","error"); }
  };

const [acknowledgedTables, setAcknowledgedTables] = useState({});
  const getTableMood = useCallback((tableId) => {
  const tableOrders = orders.filter(o =>
    o.tableNumber === tableId.toString() &&
    ['pending','ready'].includes(o.status)
  );
  if (!tableOrders.length) return null;
  const oldest = Math.min(...tableOrders.map(o => new Date(o.createdAt).getTime()));
  const mins = (Date.now() - oldest) / 60000;
  if (mins < 10) return { level: 'fresh',   color: 'rgba(211,191,162,0.12)', pulse: false };
  if (mins < 20) return { level: 'warm',    color: 'rgba(184,162,131,0.25)',  pulse: false };
  if (mins < 30) return { level: 'hot',     color: 'rgba(184,162,131,0.45)',  pulse: true  };
  return           { level: 'critical', color: 'rgba(154,90,42,0.35)',  pulse: true  };
}, [orders]);


const [ordersData, setOrdersData] = useState([]);
const ordersDataRef = useRef([]);
const pickupFiringRef = useRef(new Set()); // pickup entries whose kitchen ticket is being created (double-click guard)
// The invoice register export used the 1000 newest orders (ALL statuses) loaded once at page open: bills settled after
// that were missing from the daily export and monthly/annual exports were silently truncated. Reload settled bills right before exporting.
const refreshOrdersForExport = useCallback(async () => {
  try {
    const r = await axios.get(`${BASE_URL}/orders/${tenantId}?limit=5000&status=settled`);
    const list = Array.isArray(r.data) ? r.data : [];
    ordersDataRef.current = list;
    setOrdersData(list);
    // The API caps this at the 5000 NEWEST orders. Hitting the cap means older bills are silently missing from the invoice register
    // (annual / long-month exports), so say so instead of exporting an incomplete register as if it were complete.
    if (list.length >= 5000) showNotif('Invoice register is limited to the newest 5000 orders — older bills are not included. Export a shorter period.', 'error');
  } catch { /* keep whatever was loaded */ }
}, [tenantId, showNotif]);

useEffect(() => {
  if (!tenantId) return;
  axios.get(`${BASE_URL}/orders/${tenantId}?limit=1000`)
    .then(r => {
      setOrdersData(r.data || []);
      ordersDataRef.current = r.data || [];
    })
    .catch(() => {
      setOrdersData([]);
    });
}, [tenantId]);
const fetchIncomingAggregatorOrders = useCallback(async () => {
  try {
    const res = await axios.get(`${BASE_URL}/admin/orders/${tenantId}/aggregator-incoming`);
    const list = (res.data || []).map(order => ({
      _id: order._id,
      platform: order.source,
      orderId: order.aggregatorOrderId,
      customerName: order.aggregatorCustomer?.name || order.customerName || 'Online Customer',
      customerPhone: order.aggregatorCustomer?.phone || order.customerPhone || '',
      source: order.source, deliveryId: order.deliveryId, deliveryInfo: order.deliveryInfo,
      items: order.items || [],
      grandTotal: order.billDetails?.grandTotal || 0,
      createdAt: order.createdAt
    }));
    setIncomingAggregatorOrders(list);
    // Functional update: depending on activeAggregatorPopup made this callback (and the effect below) re-run and refetch
    // every time the popup changed, and re-opened a popup the operator had just closed.
    if (list.length > 0) setActiveAggregatorPopup(prev => prev || list[0]);
  } catch { /* silent */ }
}, [tenantId]);


useEffect(() => {
  if (isAuthenticated) {
    fetchIncomingAggregatorOrders();
  }
}, [isAuthenticated, fetchIncomingAggregatorOrders]);


// CSV export for the registers. Values are quoted so commas and line breaks in notes cannot break the file.
const downloadCsv = (fileName, headers, rows) => {
  const esc = (v) => { const t = v == null ? '' : String(v); return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const body = [headers, ...rows].map(r => r.map(esc).join(',')).join('\r\n');
  const blob = new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const istDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
const csvButton = (onClick, title = 'Export CSV') => (
  <button type="button" onClick={onClick} title={title} style={{ padding: '8px 14px', borderRadius: '9px', cursor: 'pointer', background: 'transparent', border: '1px solid rgba(211,191,162,0.25)', color: '#d3bfa2', fontSize: '0.58rem', fontWeight: '900', letterSpacing: '0.7px', whiteSpace: 'nowrap', marginLeft: 'auto' }}>EXPORT CSV</button>
);

const SEG_META = {
  all:       { label:'All',      color:'#d3bfa2', bg:'rgba(211,191,162,0.1)'  },
  new:       { label:'New',      color:'#ecdcb9', bg:'rgba(138,154,126,0.12)' },
  regular:   { label:'Regular',  color:'#8a704d', bg:'rgba(138,112,77,0.12)'  },
  loyal:     { label:'Loyal',    color:'#d9c8a6', bg:'rgba(217,200,166,0.12)'  },
  'at-risk': { label:'At-Risk',  color:'#b8a283', bg:'rgba(184,162,131,0.12)'  },
  champion:  { label:'Champion', color:'#d3bfa2', bg:'rgba(211,191,162,0.15)' },
};

const SEG_ICONS_COMPONENT = {
  new:       <UserCheck  size={12}/>,
  regular:   <User       size={12}/>,
  loyal:     <Star       size={12}/>,
  'at-risk': <AlertCircle size={12}/>,
  champion:  <Crown      size={12}/>,
};

const _cgstPct = (tenantConfig?.config?.cgstPercentage ?? 2.5) / 100;   // e.g. 0.025
const _sgstPct = (tenantConfig?.config?.sgstPercentage ?? 2.5) / 100;
const _totalGstPct = _cgstPct + _sgstPct;                                 // e.g. 0.05

const exportToExcel = useCallback(createExportToExcel({
  _cgstPct, _sgstPct, _totalGstPct, aggregatorAnalytics, analytics, canonicalMonthRevenue,
  extraAnalytics, filteredStaff, inventory, monthlySalaryRecords, ordersDataRef, profitabilityData,
  showNotif, staff, staffEfficiency, tenantConfig, tenantId, topPerformers, trendsData, viewDate,
  waitlistAnalytics, wastageAnalytics
}),[analytics,inventory,topPerformers,profitabilityData,staffEfficiency,staff,filteredStaff,monthlySalaryRecords,attendanceDate,tenantConfig,tenantId,viewDate,showNotif,extraAnalytics,wastageAnalytics,waitlistAnalytics,trendsData,hourlyAnalytics,ordersData,aggregatorAnalytics,canonicalMonthRevenue,_cgstPct,_sgstPct,_totalGstPct]);


const downloadAllTodaysInvoices = useCallback(createDownloadAllTodaysInvoices({
  setIsDownloadingAllBills, showNotif, tenantId
}), [tenantId, showNotif]);

const _generateSalarySlip = useCallback(createGenerateSalarySlip({
  attendanceLogs, monthlySalaryRecords, showNotif, tenantConfig, tenantId, viewDate
}), [viewDate, attendanceLogs, tenantConfig, tenantId, monthlySalaryRecords, showNotif]);

const renderMonthHeatmap = () => {
  const year=viewDate.getFullYear(), month=viewDate.getMonth();
  const daysInMonth=new Date(year,month+1,0).getDate(), firstDay=new Date(year,month,1).getDay();
  const maxRev=Math.max(...dailyRows.map(a=>a.revenue||0),1);

  const grid=[];
  for(let x=0;x<firstDay;x++) grid.push(<div key={`p${x}`} style={styles.heatSquareEmpty}/>);
  for(let i=1;i<=daysInMonth;i++){
    const dateStr=`${year}-${(month+1).toString().padStart(2,'0')}-${i.toString().padStart(2,'0')}`;
    const dayData = dailyRows.find(d=>d._id===dateStr);
    const rev = dayData?.revenue || 0;
    // Real per-day ingredient cost from actual orders/recipes — see /api/admin/analytics/daily-cost.
    // Falls back to 0 (shown as "cost data unavailable") rather than a fake ratio guess if the
    // backend hasn't returned data for this day yet (e.g. still loading, or genuinely no orders).
    const realCost = dailyCostData[dateStr]?.cost;
    const hasCostData = realCost != null;
    const isProfitable = rev > 0 && (!hasCostData || rev > realCost);
    const isBreakeven  = rev > 0 && hasCostData && !isProfitable;

    grid.push(
      <motion.div key={i} whileHover={{scale:1.1,zIndex:10}}
        title={rev > 0 ? `₹${rev.toLocaleString()} revenue${hasCostData ? ` · Cost ₹${realCost.toLocaleString()} · Profit ₹${(rev-realCost).toLocaleString()}` : ' · Cost data unavailable'}${hasCostData ? (isProfitable?' · PROFITABLE':' · BREAK-EVEN') : ''}` : 'No revenue'}
        style={{
          ...styles.heatSquare,
          background: rev > 0
            ? isProfitable
              ? `rgba(211,191,162,${Math.max(0.2, rev/maxRev)})`
              : 'rgba(138,112,77,0.2)'
            : '#121212',
          border: isProfitable && rev>(maxRev*0.7)
            ? '1px solid #d3bfa2'
            : isBreakeven
              ? '1px solid rgba(138,112,77,0.4)'
              : '1px solid rgba(211,191,162,0.16)',
          position:'relative'
        }}>
        <span style={{fontSize:'0.75rem',color:rev>(maxRev*0.5)?'#0c0c0c':'#a6a6a6',fontWeight:'800'}}>{i}</span>
        {/* Breakeven indicator dot */}
        {isBreakeven && (
          <div style={{
            position:'absolute',bottom:'4px',right:'4px',
            width:'4px',height:'4px',borderRadius:'50%',
            background:'#8a704d'
          }}/>
        )}
      </motion.div>
    );
  }
  return grid;
};

  // ─────────────────────────────────────────────────────
  // LOGIN SCREEN
  // ─────────────────────────────────────────────────────
  if (!isAuthenticated && expiredInfo) return (
    <ExpiredPage name={expiredInfo.name} planExpiry={expiredInfo.planExpiry} graceDays={expiredInfo.graceDays} graceEndsAt={expiredInfo.graceEndsAt} reason={expiredInfo.reason} onSignOut={() => setExpiredInfo(null)} />
  );
  if (!isAuthenticated) return <StaffLogin variant="operator" onLogin={handleLogin} onTwoFactorDone={finishLogin} />;

  // ─────────────────────────────────────────────────────
  // MAIN RENDER — NOTE: ALL tab panels are siblings under <section>,
  // NOT nested inside modal AnimatePresence blocks
  // ─────────────────────────────────────────────────────
  return (
    <div style={styles.dashboard} className="p-dash">
      <CommandPalette getCommands={getPaletteCommands} placeholder="Jump to a tab…" />
      <ProductGuide role="operator" onNavigate={(t) => setActiveTab(t)} launcher={false} currentTab={activeTab} />
      <BillRequestsPanel tenantId={tenantId} socket={socket} notify={showNotif} />
      {/* RESERVATION / PICKUP CALL-OUT ALERTS — stay on screen until the operator clicks the cross */}
      {callAlerts.length > 0 && (
        <div role="alert" aria-live="assertive" style={{ position: 'fixed', top: 'calc(14px + env(safe-area-inset-top, 0px))', right: 14, zIndex: 100000, display: 'flex', flexDirection: 'column', gap: 10, width: 'min(380px, calc(100vw - 28px))', maxHeight: 'calc(100vh - 28px)', overflowY: 'auto' }}>
          {callAlerts.map(a => (
            <div key={a.id} style={{ position: 'relative', background: 'linear-gradient(160deg,#1c1812,#100e0a)', border: '1px solid rgba(211,191,162,0.45)', borderRadius: 18, padding: '16px 44px 16px 16px', boxShadow: '0 18px 50px rgba(0,0,0,0.65)', color: '#fff' }}>
              <button type="button" onClick={() => setCallAlerts(prev => prev.filter(x => x.id !== a.id))} aria-label="Close alert" title="Close"
                style={{ position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: '50%', border: '1px solid rgba(211,191,162,0.35)', background: 'rgba(211,191,162,0.1)', color: '#d3bfa2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                <X size={16} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(211,191,162,0.12)', border: '1px solid rgba(211,191,162,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {a.kind === 'pickup' ? <ShoppingBag size={19} color="#d3bfa2" /> : a.kind === 'payment' ? <IndianRupee size={19} color="#d3bfa2" /> : <CalendarClock size={19} color="#d3bfa2" />}
                </div>
                <div>
                  <div style={{ fontSize: '0.6rem', fontWeight: 900, letterSpacing: 2, color: 'rgba(211,191,162,0.75)' }}>{a.kind === 'pickup' ? 'NEW PICKUP REQUEST' : a.kind === 'payment' ? (a.failed ? 'UPI PAYMENT PROBLEM' : 'UPI PAYMENT CLAIMED') : 'NEW RESERVATION'}</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f7f3eb', lineHeight: 1.2 }}>{a.name}</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: '0.78rem', color: 'rgba(255,255,255,0.78)' }}>
                {a.kind === 'payment'
                  ? <span><b style={{ color: '#d3bfa2' }}>Table {a.table}</b> · ₹{a.amount} · {a.failed ? `guest reports: ${({ limit: 'limit exceeded', declined: 'declined', noopen: 'app did not open', other: 'other problem' })[a.reason] || 'problem'}. Offer another way or take payment at the counter` : 'verify in your UPI app, then settle'}</span>
                  : <span><b style={{ color: '#d3bfa2' }}>{a.kind === 'pickup' ? 'Pickup at' : 'Reserved for'}</b> {a.time}</span>}
                {a.kind === 'reservation' && a.partySize ? <span><b style={{ color: '#d3bfa2' }}>Party</b> {a.partySize}</span> : null}
                {a.phone ? <span><b style={{ color: '#d3bfa2' }}>Phone</b> {a.phone}</span> : null}
                <span style={{ color: 'rgba(255,255,255,0.5)' }}>Received {a.requestedAt}</span>
              </div>
              <button type="button" onClick={() => speak(a.sentence)} style={{ marginTop: 10, background: 'transparent', border: '1px solid rgba(211,191,162,0.3)', color: '#d3bfa2', borderRadius: 10, fontSize: '0.62rem', fontWeight: 800, letterSpacing: 1, padding: '6px 10px', cursor: 'pointer' }}>REPEAT ANNOUNCEMENT</button>
            </div>
          ))}
        </div>
      )}

      {/* TOAST */}
{/* TOAST */}
<AnimatePresence>
  {notif.show && (() => {
    const iconMap = {
      waitlist:    <Users size={15} />,
      pickup:      <ShoppingBag size={15} />,
      reservation: <CalendarClock size={15} />,
    };
    const colorMap = {
      success: '#d3bfa2',
      error:   '#9a5a2a',
      info:    '#8a704d',
    };
    const bgMap = {
      waitlist:    'rgba(211,191,162,0.06)',
      pickup:      'rgba(138,112,77,0.08)',
      reservation: 'rgba(217,200,166,0.07)',
    };
    const accentColor = colorMap[notif.type] || '#d3bfa2';
    const icon = iconMap[notif.subtype] || <Zap size={15} />;
    const subtypeLabel = {
      waitlist:    'WALK-IN',
      pickup:      'PICKUP',
      reservation: 'RESERVATION',
    }[notif.subtype];

    return (
      <motion.div
        initial={false}
        animate={{ x: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        style={{
          ...styles.toast,
          borderLeft: `3px solid ${accentColor}`,
          background: bgMap[notif.subtype] || 'rgba(13,13,13,0.97)',
          backdropFilter: 'blur(12px)',
          display: 'flex', flexDirection: 'column', gap: '3px',
          padding: '12px 16px', minWidth: '260px', maxWidth: '340px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: accentColor, flexShrink: 0 }}>{icon}</span>
          {subtypeLabel && (
            <span style={{
              fontSize: '0.48rem', fontWeight: '900', letterSpacing: '1.5px',
              color: accentColor, opacity: 0.7,
              background: `${accentColor}18`,
              padding: '2px 7px', borderRadius: '4px'
            }}>
              {subtypeLabel}
            </span>
          )}
        </div>
        <div style={{
          fontSize: '0.72rem', fontWeight: '700', color: '#fff',
          lineHeight: 1.4, paddingLeft: '23px'
        }}>
          {notif.msg}
        </div>
      </motion.div>
    );
  })()}
</AnimatePresence>

 
{/* MOBILE OVERLAY BACKDROP */}
{sidebarOpen && (
  <div
    onClick={() => setSidebarOpen(false)}
    style={{
      display: 'none',
      position: 'fixed', inset: 0,
      background: 'rgba(8,8,10,0.7)',
      zIndex: 8999,
    }}
    className="p-mob-backdrop"
  />
)}
 
<SidebarHandle open={!sideHidden} onToggle={toggleSide} edge={sw.w + 12} />
<SideGrip edge={sw.w + 12} {...sw} show={!sideHidden} />
<aside style={styles.sidebar} className={`p-sidebar ${sidebarOpen ? 'p-sidebar-open' : ''}${sideHidden ? ' p-side-hide' : ''}`} aria-hidden={sideHidden ? 'true' : undefined}>
 
  {/* ── Logo / Brand block ── */}
  <div style={{
    padding:'28px 22px 20px',
    borderBottom:'1px solid rgba(211,191,162,0.06)',
    flexShrink:0
  }}>
    {/* Logo row */}
    <div style={{display:'flex',alignItems:'center',gap:'11px',marginBottom:'18px'}}>
      <div style={{ background:'#f7f3eb', borderRadius:10, padding:'7px 10px 6px', display:'flex', flexDirection:'column', gap:4, width:'100%', maxWidth:'205px', boxSizing:'border-box', overflow:'hidden', alignItems:'flex-start' }}>
        <img src="/pratyeksha-logo.png" alt="Pratyeksha" style={{ width:'100%', maxWidth:'184px', height:'42px', objectFit:'contain', objectPosition:'left center', display:'block' }} />
        <div style={{fontSize:'0.5rem',color:'#6b6b64',fontWeight:'800',letterSpacing:'1px'}}>OPERATOR TERMINAL</div>
      </div>
    </div>
 
  </div>
 
  {/* ── Navigation ── */}
  <div style={{...styles.sidebarTop,padding:'14px 14px',flex:1,minHeight:0,overflowY:'auto',overflowX:'hidden'}} className="p-sidebar-top no-sb">
    {/* Section labels + nav items */}
    {[
      {
        section: 'OPERATIONS',
        items: [
          {id:'pending',      label:'Live Kitchen',    icon:<CookingPot size={16}/>,   badge: orders.filter(o=>o.status==='pending').length},
          {id:'delivery',     label:'Home Delivery',   icon:<Bike size={16}/>, badge: deliveryNew || null},
          {id:'billing',      label:'Billing Hub',     icon:<ReceiptIndianRupee size={16}/>, badge: null},
          {id:'dayclose',      label:'Daily Close',     icon:<ClipboardList size={16}/>, badge: null},
          {id:'opssuite',       label:'Ops Suite',       icon:<Layers size={16}/>, badge: null},
          {id:'payables',       label:'Payables',        icon:<Wallet size={16}/>, badge: (payables?.bills || []).filter(b => b.status === 'unpaid' && new Date(b.dueDate).getTime() < Date.now()).length || null},
          {id:'compliance',     label:'Compliance',      icon:<ShieldCheck size={16}/>, badge: (complianceItems || []).filter(i => new Date(i.expiresOn).getTime() - Date.now() <= 30 * 864e5).length || null},
          {id:'equipment',      label:'Equipment',       icon:<Wrench size={16}/>, badge: (equipmentData.items || []).filter(e => !e.lastServicedOn || new Date(e.lastServicedOn).getTime() + e.serviceEveryDays * 864e5 <= Date.now() + 14 * 864e5).length || null},
          {id:'shiftlog',       label:'Shift Log',       icon:<FileClock size={16}/>, badge: null},
          {id:'menu',         label:'Menu Editor',     icon:<UtensilsCrossed size={16}/>, badge: menuItems.filter(i=>!i.isAvailable).length > 0 ? menuItems.filter(i=>!i.isAvailable).length : null},
        ]
      },
      {
        section: 'INTELLIGENCE',
        items: [
          {id:'insights',     label:'Insights',        icon:<BarChart3 size={16}/>,    badge: null},
          {id:'intelligence', label:'AI Intelligence', icon:<Sparkles size={16}/>,     badge: null},
          {id:'assist',       label:'Assist',          icon:<MessageSquare size={16}/>, badge: null},
          {id:'audit',        label:'Audit',           icon:<ShieldCheck size={16}/>,  badge: null},
        ]
      },
      {
        section: 'CATALOG',
        items: [
          {id:'inventory',    label:'Inventory',       icon:<Layers size={16}/>,       badge: (procurementData||[]).filter(p=>p.daysRemaining!==null&&p.daysRemaining<=2).length || null},
          {id:'extras',       label:'Extra Items',     icon:<ShoppingBag size={16}/>,  badge: null},
          {id:'recipes',      label:'Recipes',         icon:<ChefHat size={16}/>,      badge: null},
        ]
      },
      {
        section: 'PEOPLE & GROWTH',
        items: [
          {id:'management',   label:'Management',      icon:<UserRoundCog size={16}/>, badge: null},
          {id:'customers',    label:'Customers',       icon:<Users size={16}/>,        badge: null},
          {id:'marketing',    label:'Marketing',       icon:<Megaphone size={16}/>,    badge: announcements.filter(a=>a.isActive&&new Date(a.expiresAt)>new Date()).length || null},
        ]
      },
    ].map(({section,items})=>(
      <div key={section} style={{marginBottom:'6px'}}>
        {/* Section label */}
        <div style={{
          fontSize:'0.44rem',color:'#8a8a8a',fontWeight:'900',
          letterSpacing:'1.8px',padding:'10px 8px 6px',
          textTransform:'uppercase'
        }}>{section}</div>
        {/* Items */}
        <nav style={{display:'flex',flexDirection:'column',gap:'2px'}}>
          {items.map(tab=>{
            const isActive = activeTab === tab.id;
            return (
              <button type="button" key={tab.id}
                onClick={()=>{setActiveTab(tab.id);setSidebarOpen(false);announce(`${tab.label} tab`);}}
                className="p-nav-btn"
                aria-current={isActive ? 'page' : undefined}
                title={tab.label}
                style={{
                  display:'flex',alignItems:'center',gap:'10px',
                  padding:'10px 12px',borderRadius:'13px',cursor:'pointer',
                  background: isActive ? 'linear-gradient(135deg, rgba(211,191,162,0.24), rgba(211,191,162,0.08))' : 'transparent',
                  border: isActive ? '1px solid rgba(211,191,162,0.32)' : '1px solid transparent',
                  boxShadow: isActive ? '0 8px 20px -12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)' : 'none',
                  color: isActive ? '#d3bfa2' : '#969696',
                  transition:'all 0.15s',
                  position:'relative',
                  textAlign:'left',
                }}
                onMouseEnter={e=>{if(!isActive){e.currentTarget.style.background='rgba(255,255,255,0.03)';e.currentTarget.style.color='#b4b4b4';}}}
                onMouseLeave={e=>{if(!isActive){e.currentTarget.style.background='transparent';e.currentTarget.style.color='#969696';}}}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <div style={{
                    position:'absolute',left:0,top:'20%',bottom:'20%',
                    width:'2px',borderRadius:'2px',
                    background:'linear-gradient(180deg,transparent,#d3bfa2,transparent)'
                  }}/>
                )}
                <span style={{
                  flexShrink:0,
                  color: isActive ? '#d3bfa2' : '#969696',
                  transition:'color 0.15s'
                }}>{tab.icon}</span>
                <span className="p-nav-label" style={{
                  fontSize:'0.7rem',fontWeight: isActive ? '900' : '700',
                  flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'
                }}>{tab.label}</span>
                {/* Badge */}
                {tab.badge !== null && tab.badge > 0 && (
                  <span style={{
                    fontSize:'0.48rem',fontWeight:'900',minWidth:'18px',height:'18px',
                    borderRadius:'6px',display:'flex',alignItems:'center',justifyContent:'center',
                    padding:'0 4px',flexShrink:0,fontFamily:'monospace',
                    background: isActive ? 'rgba(211,191,162,0.15)' : 'rgba(255,255,255,0.05)',
                    color: isActive ? '#d3bfa2' : '#9b9b9b',
                    border: isActive ? '1px solid rgba(211,191,162,0.2)' : '1px solid rgba(255,255,255,0.06)'
                  }}>{tab.badge}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    ))}
  </div>
 
  {/* ── Fixed sidebar footer: install + operator card ── */}
  <div style={{padding:'0 16px 12px',flexShrink:0}}>
    <PwaInstallButton kind="operator" compact />
  </div>

  {/* ── Bottom operator card ── */}
  <div style={{
    padding:'16px',borderTop:'1px solid rgba(211,191,162,0.06)',
    flexShrink:0
  }} className="p-sidebar-bottom">
    <div style={{
      display:'flex',alignItems:'center',gap:'11px',
      padding:'12px 13px',borderRadius:'11px',marginBottom:'10px',
      background:'rgba(211,191,162,0.04)',
      border:'1px solid rgba(211,191,162,0.09)'
    }} className="p-op-card">
      <div style={{
        width:'32px',height:'32px',borderRadius:'9px',flexShrink:0,
        background:'linear-gradient(135deg,rgba(211,191,162,0.15),rgba(138,112,77,0.08))',
        border:'1px solid rgba(211,191,162,0.2)',
        display:'flex',alignItems:'center',justifyContent:'center'
      }}>
        <User size={14} color="#d3bfa2"/>
      </div>
      <div className="p-op-text" style={{flex:1,minWidth:0}}>
        <div style={{fontSize:'0.68rem',fontWeight:'900',color:'#d3bfa2',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>MANAGER</div>
        <div style={{fontSize:'0.52rem',color:'#969696',fontWeight:'700',marginTop:'1px'}}>Session active</div>
      </div>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'10px'}}>
      <button type="button" data-guide="launcher" onClick={() => openGuide({})} style={{width:'100%',padding:'10px 6px',display:'flex',alignItems:'center',justifyContent:'center',gap:'6px',background:'rgba(211,191,162,0.08)',border:'1px solid rgba(211,191,162,0.3)',color:'#d3bfa2',borderRadius:'11px',fontWeight:900,fontSize:'0.58rem',letterSpacing:'1px',cursor:'pointer',whiteSpace:'nowrap'}}><CircleHelp size={13}/> HELP &amp; TOUR</button>
      <SupportContact label="Contact" className="ox-contact" style={{marginBottom:0}} />
    </div>
    <button type="button" onClick={handleLogout} className="p-logout-btn" style={{
      width:'100%',padding:'10px',background:'transparent',
      border:'1px solid rgba(255,255,255,0.05)',color:'#8a8a8a',
      borderRadius:'9px',fontSize:'0.6rem',fontWeight:'900',cursor:'pointer',
      letterSpacing:'1px',transition:'all 0.15s'
    }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.15)';e.currentTarget.style.color='#b4b4b4';}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.05)';e.currentTarget.style.color='#8a8a8a';}}>
      SIGN OUT
    </button>
  </div>
</aside>


<main style={styles.mainContent}>
<header style={styles.topHeader} className="p-top-header">
 
  {/* Hamburger */}
  <button type="button" className="p-hamburger" onClick={()=>setSidebarOpen(true)} style={{
    display:'none',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',
    width:'36px',height:'36px',borderRadius:'9px',cursor:'pointer',
    alignItems:'center',justifyContent:'center',flexShrink:0
  }} aria-label="Open menu">
    <AlignJustify size={16} color="#d3bfa2"/>
  </button>
 
  {/* Page title block */}
  <div className="p-header-left" style={{display:'flex',alignItems:'center',gap:'14px',minWidth:0}}>
    <div>
      <h1 style={{...styles.pageTitle,fontSize:'0.95rem',margin:0,letterSpacing:'2px',lineHeight:1}} className="p-page-title">
        {activeTab==='pending'?'LIVE KITCHEN':
         activeTab==='billing'?'BILLING HUB':
         activeTab==='dayclose'?'DAILY CLOSE':
         activeTab==='payables'?'PAYABLES':
         activeTab==='compliance'?'COMPLIANCE':
         activeTab==='equipment'?'EQUIPMENT':
         activeTab==='shiftlog'?'SHIFT LOG':
         activeTab==='menu'?'MENU EDITOR':
         activeTab==='insights'?'INSIGHTS':
         activeTab==='intelligence'?'AI INTELLIGENCE':
         activeTab==='assist'?'OPERATOR ASSIST':
         activeTab==='audit'?'AUDIT LOG':
         activeTab==='management'?'MANAGEMENT':
         activeTab==='inventory'?'INVENTORY':
         activeTab==='extras'?'EXTRA ITEMS':
         activeTab==='recipes'?'RECIPES':
         activeTab==='customers'?'CUSTOMERS':
         activeTab==='marketing'?'MARKETING':
         activeTab==='delivery'?'HOME DELIVERY':
         activeTab==='opssuite'?'OPS SUITE':
         activeTab.replace('_',' ').toUpperCase()}
      </h1>
      <div style={{fontSize:'0.5rem',color:'#969696',fontWeight:'700',marginTop:'3px',letterSpacing:'0.5px',textAlign:'left'}}>
        {activeTab==='pending'?'Live orders · KDS · Table floor':
         activeTab==='billing'?'Settle bills · Invoices · Payment breakdown':
         activeTab==='menu'?'Dish catalog · Availability · Pricing':
         activeTab==='insights'?'Revenue · Analytics · Trends':
         activeTab==='intelligence'?'AI recommendations · Business intelligence':
         activeTab==='assist'?'Ask anything about your restaurant data':
         activeTab==='audit'?'Order history · Settlement log':
         activeTab==='management'?'Staff roster · Attendance · Payroll':
         activeTab==='dayclose'?'Reconcile the day  Payments  Cash drawer':
         activeTab==='compliance'?'Licences  Certificates  Renewals':
         activeTab==='shiftlog'?'Handover between shifts  Urgent items':
         activeTab==='equipment'?'Service schedule  Service history':
         activeTab==='payables'?'Vendor bills  Due dates  Payments':
         activeTab==='inventory'?'Stock levels · Procurement · Wastage':
         activeTab==='extras'?'Beverages · Snacks · Retail catalog':
         activeTab==='recipes'?'Recipe costing · Ingredient mapping':
         activeTab==='customers'?'CRM · Segments · Visit history':
         activeTab==='marketing'?'Announcements · Offers · Campaigns':
         activeTab==='delivery'?'Accept · Assign riders · Settle':
         activeTab==='opssuite'?'Roster · Purchasing · Food cost · GST · Bookings':
         ''}
      </div>
    </div>
  </div>
 
  {/* ── BILLING header controls ── */}
  {activeTab==='billing' && (
    <>
      <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}}
        style={styles.hudCountersRow} className="p-hud">
        {[
          {label:(()=>{const istNow=new Date(new Date().getTime()+330*60*1000);const isCurrentMonth=viewDate.getFullYear()===istNow.getUTCFullYear()&&viewDate.getMonth()===istNow.getUTCMonth();return isCurrentMonth?"TODAY'S BILLS":"MONTH BILLS";})(),val:hudLiveCounterBreakdown.total,color:'#d3bfa2'},
          {label:'DINE-IN',  val:hudLiveCounterBreakdown.direct},
          {label:'TAKEAWAY', val:hudLiveCounterBreakdown.takeaway},
          {label:'OTHER', val:(hudLiveCounterBreakdown.pickup||0)+(hudLiveCounterBreakdown.reservation||0)+(hudLiveCounterBreakdown.waitlist||0)},
          {label:'ONLINE',   val:hudLiveCounterBreakdown.online},
        ].map((s,i)=>(
          <div key={i} style={{...styles.hudStatBox,borderLeft:i>0?'1px solid rgba(211,191,162,0.16)':'none'}}>
            <small style={{...styles.hudStatLabel,color:i===0?'#bda88a':undefined}}>{s.label}</small>
            <div style={{...styles.hudStatValue,color:s.color||'#fff'}} className="mono">
              <RollText text={typeof s.val==='number'?(s.val<10?`0${s.val}`:String(s.val)):s.val} />
            </div>
          </div>
        ))}
      </motion.div>
      <button type="button" onClick={downloadAllTodaysInvoices} disabled={isDownloadingAllBills} style={{
        marginLeft:'10px',padding:'9px 16px',
        background:isDownloadingAllBills?'#0d0d0d':'linear-gradient(135deg,#d3bfa2,#bda88a)',
        border:'none',color:isDownloadingAllBills?'#a6a6a6':'#0c0c0c',
        borderRadius:'8px',fontSize:'0.6rem',fontWeight:'900',
        cursor:isDownloadingAllBills?'not-allowed':'pointer',
        display:'flex',alignItems:'center',gap:'6px',flexShrink:0
      }}>
        <FileText size={13}/>
        {isDownloadingAllBills?'GENERATING…':"DOWNLOAD INVOICES"}
      </button>
    </>
  )}
 
  {/* ── INSIGHTS header controls ── */}
  {activeTab==='insights' && (
    <div style={{display:'flex',alignItems:'center',gap:'10px',marginLeft:'auto'}} className="p-insights-header">
      <div style={{...styles.headerMonthSelector,borderRadius:'9px',padding:'5px 12px'}}>
        <button type="button" onClick={()=>changeMonth(-1)} style={styles.headerMonthNav}><ChevronLeft size={14}/></button>
        <div style={{...styles.headerMonthDisplay,gap:'6px'}}>
          <Calendar size={12} color="#8a704d"/>
          <span style={{fontWeight:'900',fontSize:'0.78rem',color:'#d3bfa2'}}>
            {viewDate.toLocaleString('default',{month:'short',year:'numeric'}).toUpperCase()}
          </span>
        </div>
        <button type="button" onClick={()=>changeMonth(1)} style={styles.headerMonthNav}><ChevronRight size={14}/></button>
      </div>
      {['daily','weekly','monthly','annual'].map(p=>(
        <button type="button" key={p} onClick={async()=>{ await refreshOrdersForExport(); exportToExcel(p); }} className="p-xls-btn"
          style={{padding:'7px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',borderRadius:'8px',fontSize:'0.58rem',fontWeight:'900',cursor:'pointer',transition:'all 0.15s'}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.2)';e.currentTarget.style.color='#d3bfa2';}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.16)';e.currentTarget.style.color='#a6a6a6';}}>
          {p.toUpperCase()} XLS
        </button>
      ))}
    </div>
  )}
 
  {/* ── INVENTORY header controls ── */}
  {activeTab==='inventory' && (
    <div style={{marginLeft:'auto',display:'flex',gap:'8px',alignItems:'center'}}>
      <button type="button" onClick={()=>exportToExcel('inventory')}
        style={{padding:'9px 16px',background:'transparent',border:'1px solid rgba(211,191,162,0.2)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.62rem',fontWeight:'900',cursor:'pointer',display:'flex',alignItems:'center',gap:'6px',transition:'all 0.15s'}}
        onMouseEnter={e=>{e.currentTarget.style.background='rgba(211,191,162,0.07)';}}
        onMouseLeave={e=>{e.currentTarget.style.background='transparent';}}>
        <FileText size={13}/> EXPORT XLS
      </button>
    </div>
  )}
 
  {/* ── MANAGEMENT header controls ── */}
  {activeTab==='management' && (
    <div style={{marginLeft:'auto',display:'flex',gap:'8px',alignItems:'center'}}>
      <div style={{...styles.headerMonthSelector,borderRadius:'9px',padding:'5px 12px'}}>
        <button type="button" onClick={()=>changeMonth(-1)} style={styles.headerMonthNav}><ChevronLeft size={14}/></button>
        <span style={{fontSize:'0.72rem',fontWeight:'900',color:'#d3bfa2',minWidth:'80px',textAlign:'center'}}>
          {viewDate.toLocaleString('default',{month:'short',year:'numeric'}).toUpperCase()}
        </span>
        <button type="button" onClick={()=>changeMonth(1)} style={styles.headerMonthNav}><ChevronRight size={14}/></button>
      </div>
    </div>
  )}
 
  {/* ── MENU header controls ── */}
  {activeTab==='menu' && (
    <div style={{display:'flex',alignItems:'center',gap:'10px',marginLeft:'auto'}} className="p-menu-header-actions">
      <div style={{display:'flex',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',borderRadius:'9px',padding:'3px',gap:'3px'}}>
        {[{val:'all',label:'ALL'},{val:'veg',label:'VEG'},{val:'nonveg',label:'NON-VEG'}].map(f=>(
          <button type="button" key={f.val} onClick={()=>setMenuVegFilter(f.val)} style={{
            padding:'6px 12px',border:'none',borderRadius:'6px',cursor:'pointer',
            fontSize:'0.6rem',fontWeight:'900',transition:'all 0.15s',
            background:menuVegFilter===f.val?'#d3bfa2':'transparent',
            color:menuVegFilter===f.val?'#0c0c0c':'#a6a6a6'
          }}>
            {f.val==='veg'&&<span style={{display:'inline-flex',alignItems:'center',gap:'5px'}}><span style={{width:'7px',height:'7px',borderRadius:'50%',background:menuVegFilter==='veg'?'#a8957a':'#555',display:'inline-block'}}/>VEG</span>}
            {f.val==='nonveg'&&<span style={{display:'inline-flex',alignItems:'center',gap:'5px'}}><span style={{width:0,height:0,borderLeft:'3px solid transparent',borderRight:'3px solid transparent',borderBottom:`6px solid ${menuVegFilter==='nonveg'?'#9a5a2a':'#555'}`,display:'inline-block'}}/>NON-VEG</span>}
            {f.val==='all'&&'ALL'}
          </button>
        ))}
      </div>
      <button type="button" onClick={async()=>{try{await axios.post(`${BASE_URL}/admin/recalculate-bestsellers/${tenantId}`);await fetchInitialData();showNotif('Bestsellers recalculated');}catch{showNotif('Failed','error');}}}
        style={{display:'flex',alignItems:'center',gap:'5px',padding:'7px 13px',borderRadius:'8px',cursor:'pointer',background:'rgba(211,191,162,0.06)',border:'1px solid rgba(211,191,162,0.15)',color:'#d3bfa2',fontSize:'0.58rem',fontWeight:'900',outline:'none',fontFamily:'inherit',transition:'all 0.15s'}}
        onMouseEnter={e=>{e.currentTarget.style.background='rgba(211,191,162,0.12)';}}
        onMouseLeave={e=>{e.currentTarget.style.background='rgba(211,191,162,0.06)';}}>
        <Tag size={11}/> REFRESH BESTSELLERS
      </button>
          </div>
  )}
 
  {/* Sponsored card: top right of every tab header except Billing */}
  {activeTab!=='billing' && <div className="p-header-ad"><AdStrip slot="operator_footer" tenantId={tenantId} variant="header" /></div>}
</header>
  
{ingredientAlerts.filter(a => !a.dismissed).length > 0 && (
    <div style={{
        display: 'flex', flexDirection: 'column', gap: '8px',
        marginBottom: '20px', position: 'relative', zIndex: 50
    }}>
        {ingredientAlerts.filter(a => !a.dismissed).map(alert => (
            <motion.div
                key={alert.id}
                initial={false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                style={{
                    background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',
                    border: '1px solid rgba(184,162,131,0.5)',
                    borderLeft: '4px solid #b8a283',
                    borderRadius: '12px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                    boxShadow: '0 4px 24px rgba(184,162,131,0.12)',
                }}
            >
                {/* Icon */}
                <div style={{
                    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                    background: 'rgba(184,162,131,0.15)', border: '1px solid rgba(184,162,131,0.35)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <AlertTriangle size={17} color="#b8a283"/>
                </div>
 
                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Headline */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: '900', color: '#fff', fontSize: '0.88rem' }}>
                            {alert.ingredientName} ran out
                        </span>
                        <span style={{
                            fontSize: '0.52rem', fontWeight: '900', padding: '2px 8px', borderRadius: '20px',
                            background: 'rgba(184,162,131,0.15)', color: '#b8a283',
                            border: '1px solid rgba(184,162,131,0.3)', letterSpacing: '0.8px'
                        }}>
                            {alert.dishCount} {alert.dishCount === 1 ? 'DISH' : 'DISHES'} {alert.autoHidden ? 'AUTO-HIDDEN' : 'AFFECTED'}
                        </span>
                    </div>
 
                    {/* Summary line */}
                    <div style={{ fontSize: '0.78rem', color: '#a89f90', marginBottom: '8px', lineHeight: 1.4 }}>
                        {alert.autoHidden ? (
                            <>
                                <span style={{ color: '#d3bfa2' }}>{alert.affectedDishes.join(', ')}</span>
                                {' '}— removed from customer menu automatically.
                            </>
                        ) : (
                            <>
                                Linked to{' '}
                                <span style={{ color: '#d3bfa2' }}>{alert.affectedDishes.join(', ')}</span>
                                {' '}— still visible on menu (auto-hide is off).
                            </>
                        )}
                    </div>
 
                    {/* Dish chips */}
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '8px' }}>
                        {alert.affectedDishes.map((dish, i) => (
                            <span key={i} style={{
                                fontSize: '0.62rem', fontWeight: '700',
                                padding: '3px 9px', borderRadius: '5px',
                                background: 'rgba(184,162,131,0.08)',
                                border: '1px solid rgba(184,162,131,0.2)',
                                color: '#8a704d'
                            }}>
                                {dish}
                            </span>
                        ))}
                    </div>
 
                    {/* Action hints */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {/* Restock shortcut */}
                        <button type="button"
                            onClick={() => {
                                // Jump to inventory tab and pre-fill the item name
                                setActiveTab('inventory');
                                setNewInventoryItem(p => ({ ...p, itemName: alert.ingredientName }));
                                // Pre-select the existing item for restock
                                const existing = inventory.find(i =>
                                    i.itemName.toLowerCase() === alert.ingredientName.toLowerCase()
                                );
                                if (existing) setSelectedExistingItem(existing);
                                setIngredientAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, dismissed: true } : a));
                            }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '5px',
                                padding: '5px 12px', borderRadius: '6px',
                                background: 'rgba(211,191,162,0.08)', border: '1px solid rgba(211,191,162,0.2)',
                                color: '#d3bfa2', cursor: 'pointer',
                                fontSize: '0.62rem', fontWeight: '900', letterSpacing: '0.5px'
                            }}
                        >
                            <Package size={10}/> RESTOCK NOW
                        </button>
 
                        {/* Re-enable dishes if not auto-hidden */}
                        {!alert.autoHidden && (
                            <span style={{ fontSize: '0.6rem', color: '#a6a6a6', fontStyle: 'italic' }}>
                                Dishes still showing — turn on auto-hide in Settings to hide them automatically
                            </span>
                        )}
 
                        {/* Time */}
                        <span style={{ fontSize: '0.58rem', color: '#969696', marginLeft: 'auto' }}>
                            {new Date(alert.alertAt).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                </div>
 
                {/* Dismiss */}
                <button type="button"
                    onClick={() => setIngredientAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, dismissed: true } : a))}
                    style={{
                        background: 'transparent', border: 'none', color: '#a6a6a6',
                        cursor: 'pointer', padding: '2px', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                    title="Dismiss alert"
                >
                    <X size={14}/>
                </button>
            </motion.div>
        ))}
    </div>
)}

        {/* ════════════════════════════════════════════════
            SCROLL AREA — all tab content lives here, 
            NOT inside any modal/AnimatePresence wrapper
            ════════════════════════════════════════════════ */}
        <section style={styles.scrollArea} className="custom-scroll"><PanelBoundary resetKey={activeTab}>
<RenewalReminder tenantId={tenantId} style={{ margin: '0 0 14px' }} />


{activeTab === 'pending' && (
  
// ═══════════════════════════════════════════════════════════════════════
// PENDING TAB — COMPLETE UI ENHANCEMENT
// Replace the entire block from:
//   <motion.div key="pending" ...>
// to the closing:
//   </motion.div>  (before {/* ── MENU ── */})
//
// ALL logic, state, handlers, API calls unchanged.
// Only JSX and style improvements.
// ═══════════════════════════════════════════════════════════════════════

<PendingTab {...{
          ORDER_STATUS_RING, activeTableTicket, avgWaitData, cancelReservation, changeTables,
          completeWaiterRequest, complianceItems, confirmJoinTables, draggingTable, equipmentData,
          fetchAnalytics, fetchCounterQueue, fetchInitialData, filteredOrders, floorEditMode, floorLayout,
          generateBill, getJoinedGroup, getTableOrderStatus, getTableOrders, hasServiceCall, isSettlingPickup,
          joinMode, localFloorLayout, markOrdersServed, orders, payables, pendingJoinSelection, pickupEntries,
          pickupFiringRef, pickupPaymentMethod, pickupPaymentModal, pickupSplit, queueSearch, queueTab,
          quickReserveDraft, quickReserveTable, releaseTableLock, reservationEntries, reservationViewDate,
          revenueColor, saveFloorLayout, setActiveTab, setActiveTableTicket, setAssignTableModal,
          setConfirmModal, setDraggingTable, setFloorEditMode, setIsSettlingPickup, setJoinMode,
          setLocalFloorLayout, setPendingJoinSelection, setPickupPaymentMethod, setPickupPaymentModal,
          setPickupSplit, setQueueSearch, setQueueTab, setQuickReserveDraft, setQuickReserveTable,
          setReservationEditModal, setReservationViewDate, showNotif, submitQuickReserve,
          tableOccupancyBreakdown, tableRevenueData, tablesBusy, tenantConfig, tenantId, toggleJoinSelection,
          turnTimeData, unjoinTable, waiterRequests, waitlistEntries
        }} />
)}
 

{/* ── MENU ── */}
{activeTab === 'opssuite' && <OpsSuite tenantId={tenantId} />}

{activeTab === 'dayclose' && <DaycloseTab {...{
          analytics, csvButton, dayCloseCounted, dayCloseDay, downloadCsv, istTodayStr, setDayCloseCounted,
          setDayCloseDay, showNotif, tenantId
        }} />}

{activeTab === 'payables' && <PayablesTab {...{
          csvButton, downloadCsv, expenseForm, expenseList, fetchExpenses, fetchPayables, istDate, payableForm,
          payables, payablesFilter, setConfirmModal, setExpenseForm, setPayableForm, setPayablesFilter,
          showNotif, tenantId, todayISTForm, vendors
        }} />}

{activeTab === 'compliance' && (() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)' };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '20px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left' };
  const label = { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' };
  const input = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', background: '#070707', border: '1px solid rgba(211,191,162,0.18)', borderRadius: '10px', color: '#ECDCB9', fontSize: '0.74rem', outline: 'none' };
  const _today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const days = (d) => Math.ceil((new Date(d).getTime() - Date.now()) / 864e5);
  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' }) : '-';
  const items = complianceItems || [];
  const expired = items.filter(i => days(i.expiresOn) < 0);
  const soon = items.filter(i => { const n = days(i.expiresOn); return n >= 0 && n <= 30; });
  const valid = items.length - expired.length - soon.length;
  const status = (i) => { const n = days(i.expiresOn); return n < 0 ? { t: `Expired ${Math.abs(n)}d ago`, hot: true } : n <= 30 ? { t: `Renew in ${n}d`, hot: true } : { t: `Valid · ${fmt(i.expiresOn)}`, hot: false }; };
  const [form, _setForm] = [complianceForm, setComplianceForm];
  const save = async () => {
    if (!form.name.trim()) return showNotif('Name the licence or certificate', 'error');
    if (!form.expiresOn) return showNotif('Enter the expiry date', 'error');
    try {
      await axios.post(`${BASE_URL}/admin/compliance/${tenantId}`, { ...form, tenantId });
      setComplianceForm({ name: '', authority: '', reference: '', issuedOn: '', expiresOn: '', notes: '' });
      showNotif('Saved'); fetchCompliance();
    } catch (err) { showNotif(err.response?.data?.error || 'Could not save', 'error'); }
  };
  return (
    <div key="compliance" style={{ display: 'flex', flexDirection: 'column', gap: '18px', width: '100%', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>{csvButton(() => { downloadCsv('compliance.csv', ['Licence / certificate','Authority','Reference','Issued','Expires','Notes'], (complianceItems || []).map(i => [i.name, i.authority, i.reference, istDate(i.issuedOn), istDate(i.expiresOn), i.notes])); })}</div>
      {items.length > 0 && (
        <OpVisualGrid mb={0}>
          <OpDonut title="Licence status" sub="Certificates by validity" size={140} centerValue={items.length} centerLabel="ON RECORD"
            rows={[{ label: 'Expired', value: expired.length }, { label: 'Renew in 30 days', value: soon.length }, { label: 'Valid', value: valid }]} />
          <OpBars title="Next to renew" sub="Days left, soonest first" nameWidth={116} valueFormat={(v) => `${v}d`}
            rows={[...items].sort((a, b) => days(a.expiresOn) - days(b.expiresOn)).slice(0, 5).map(i => ({ label: i.name, value: Math.max(1, days(i.expiresOn)) }))} />
        </OpVisualGrid>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.5fr)', gap: '14px', alignItems: 'start' }}>
        <div style={card}>
          <div style={label}>Add a licence or certificate</div>
          <div style={{ marginTop: '14px', display: 'grid', gap: '10px' }}>
            <input placeholder="e.g. FSSAI licence, Trade licence, Fire NOC" value={form.name} style={input} onChange={e => setComplianceForm(p => ({ ...p, name: e.target.value }))} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input placeholder="Issuing authority" value={form.authority} style={input} onChange={e => setComplianceForm(p => ({ ...p, authority: e.target.value }))} />
              <input placeholder="Licence / certificate no." value={form.reference} style={input} onChange={e => setComplianceForm(p => ({ ...p, reference: e.target.value }))} />
              <div><div style={{ ...label, marginBottom: '6px' }}>Issued</div><input type="date" value={form.issuedOn} style={{ ...input, colorScheme: 'dark' }} onChange={e => setComplianceForm(p => ({ ...p, issuedOn: e.target.value }))} /></div>
              <div><div style={{ ...label, marginBottom: '6px' }}>Expires</div><input type="date" value={form.expiresOn} style={{ ...input, colorScheme: 'dark' }} onChange={e => setComplianceForm(p => ({ ...p, expiresOn: e.target.value }))} /></div>
            </div>
            <input placeholder="Notes (optional)" value={form.notes} style={input} onChange={e => setComplianceForm(p => ({ ...p, notes: e.target.value }))} />
            <button type="button" onClick={save} style={{ padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#d3bfa2,#b8a283)', color: '#0c0c0c', fontSize: '0.68rem', fontWeight: '900', letterSpacing: '0.8px' }}>SAVE</button>
          </div>
        </div>
        <div style={card}>
          <div style={label}>Renewal calendar, soonest first</div>
          {items.length === 0 ? (
            <div style={{ marginTop: '28px', textAlign: 'center', padding: '24px 12px' }}>
              <div style={{ fontSize: '0.78rem', color: '#ECDCB9', fontWeight: '800' }}>Nothing on record yet</div>
              <div style={{ marginTop: '6px', fontSize: '0.64rem', color: '#8a8a8a' }}>Add your FSSAI licence, trade licence and certificates so renewals are never missed.</div>
            </div>
          ) : items.map(i => {
            const s = status(i);
            return (
              <div key={i._id} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr auto auto', gap: '10px', alignItems: 'center', padding: '11px 4px', marginTop: '6px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{i.name}</div>
                  <div style={{ marginTop: '2px', fontSize: '0.6rem', color: '#8a8a8a' }}>{[i.authority, i.reference && `No. ${i.reference}`, i.notes].filter(Boolean).join(' · ') || 'No details'}</div>
                </div>
                <span style={{ justifySelf: 'start', whiteSpace: 'nowrap', fontSize: '0.56rem', fontWeight: '900', letterSpacing: '0.6px', padding: '4px 9px', borderRadius: '999px', textTransform: 'uppercase',
                  color: s.hot ? '#0c0c0c' : '#B4B4B4', background: s.hot ? '#d3bfa2' : 'rgba(255,255,255,0.04)', border: `1px solid ${s.hot ? '#d3bfa2' : 'rgba(211,191,162,0.15)'}` }}>{s.t}</span>
                <button type="button" onClick={async () => {
                  const def = new Date(new Date(i.expiresOn).getTime() + 365 * 864e5).toISOString().slice(0, 10);
                  const next = window.prompt(`New expiry date for ${i.name} (YYYY-MM-DD)`, def);
                  if (!next) return;
                  if (!/^\d{4}-\d{2}-\d{2}$/.test(next.trim())) return showNotif('Use the format YYYY-MM-DD', 'error');
                  try { await axios.patch(`${BASE_URL}/admin/compliance/${tenantId}/${i._id}`, { expiresOn: next.trim() }); showNotif(`${i.name} renewed`); fetchCompliance(); }
                  catch (err) { showNotif(err.response?.data?.error || 'Could not renew', 'error'); }
                }} style={{ padding: '5px 9px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(211,191,162,0.25)', color: '#d3bfa2', whiteSpace: 'nowrap' }}>RENEW</button>
                <button type="button" onClick={() => setConfirmModal({ show: true, title: `Remove ${i.name}?`, subtitle: 'Remove this record from the renewal calendar.', onConfirm: async () => {
                  try { await axios.delete(`${BASE_URL}/admin/compliance/${tenantId}/${i._id}`); fetchCompliance(); showNotif('Removed'); }
                  catch (err) { showNotif(err.response?.data?.error || 'Could not remove', 'error'); }
                } })} style={{ padding: '5px 9px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: '#8a8a8a' }}>REMOVE</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
})()}

{activeTab === 'equipment' && (() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)' };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '20px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left' };
  const label = { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' };
  const input = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', background: '#070707', border: '1px solid rgba(211,191,162,0.18)', borderRadius: '10px', color: '#ECDCB9', fontSize: '0.74rem', outline: 'none' };
  const items = equipmentData.items || [];
  const logs = equipmentData.logs || [];
  const dayMs = 864e5;
  const dueIn = (e) => (e.lastServicedOn ? Math.ceil((new Date(e.lastServicedOn).getTime() + e.serviceEveryDays * dayMs - Date.now()) / dayMs) : null);
  const dIST = (d) => d ? new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' }) : 'Never';
  const overdue = items.filter(e => dueIn(e) === null || dueIn(e) < 0);
  const soon = items.filter(e => { const n = dueIn(e); return n !== null && n >= 0 && n <= 14; });
  const spent = logs.reduce((n, l) => n + (Number(l.cost) || 0), 0);
  const status = (e) => { const n = dueIn(e); if (n === null) return { t: 'Never serviced', hot: true }; if (n < 0) return { t: `Overdue ${Math.abs(n)}d`, hot: true }; if (n <= 14) return { t: `Due in ${n}d`, hot: true }; return { t: `Next ${dIST(new Date(new Date(e.lastServicedOn).getTime() + e.serviceEveryDays * dayMs))}`, hot: false }; };
  const addItem = async () => {
    if (!equipForm.name.trim()) return showNotif('Name the equipment', 'error');
    if (!(Number(equipForm.serviceEveryDays) >= 1)) return showNotif('Service interval must be at least 1 day', 'error');
    try {
      await axios.post(`${BASE_URL}/admin/equipment/${tenantId}`, { ...equipForm, tenantId });
      setEquipForm({ name: '', location: '', serviceEveryDays: '90', lastServicedOn: '' }); showNotif('Equipment added'); fetchEquipment();
    } catch (err) { showNotif(err.response?.data?.error || 'Could not add the equipment', 'error'); }
  };
  const logService = async (e) => {
    try {
      await axios.post(`${BASE_URL}/admin/equipment/${tenantId}/${e._id}/service`, { tenantId, by: 'Service visit', cost: 0, serviceDate: new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10) });
      showNotif(`${e.name} service logged`); fetchEquipment();
    } catch (err) { showNotif(err.response?.data?.error || 'Could not log the service', 'error'); }
  };
  return (
    <div key="equipment" style={{ display: 'flex', flexDirection: 'column', gap: '18px', width: '100%', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>{csvButton(() => { downloadCsv('equipment-services.csv', ['Equipment','Location','Service every (days)','Last serviced','Service date','Serviced by','Cost (₹)','Notes'], (equipmentData.logs || []).map(l => { const e = (equipmentData.items || []).find(x => String(x._id) === String(l.equipmentId)) || {}; return [e.name, e.location, e.serviceEveryDays, istDate(e.lastServicedOn), istDate(l.serviceDate), l.by, l.cost, l.notes]; })); })}</div>
      {items.length > 0 && (
        <OpVisualGrid mb={0}>
          <OpDonut title="Service status" sub={`Equipment by schedule \u00B7 \u20B9${spent.toLocaleString('en-IN')} spent over ${logs.length} ${logs.length === 1 ? 'visit' : 'visits'}`} size={140} centerValue={items.length} centerLabel="TRACKED"
            rows={[{ label: 'Overdue / never serviced', value: overdue.length }, { label: 'Due in 14 days', value: soon.length }, { label: 'On schedule', value: Math.max(0, items.length - overdue.length - soon.length) }]} />
          <OpBars title="Next service" sub="Days until due, soonest first" nameWidth={116} valueFormat={(v) => `${v}d`}
            rows={items.filter(e => dueIn(e) !== null).sort((a, b) => dueIn(a) - dueIn(b)).slice(0, 5).map(e => ({ label: e.name, value: Math.max(1, dueIn(e)) }))} />
        </OpVisualGrid>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.5fr)', gap: '14px', alignItems: 'start' }}>
        <div style={card}>
          <div style={label}>Add equipment</div>
          <div style={{ marginTop: '14px', display: 'grid', gap: '10px' }}>
            <input placeholder="e.g. Walk-in chiller, Tandoor, Hood exhaust" value={equipForm.name} style={input} onChange={e => setEquipForm(p => ({ ...p, name: e.target.value }))} />
            <input placeholder="Location" value={equipForm.location} style={input} onChange={e => setEquipForm(p => ({ ...p, location: e.target.value }))} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div><div style={{ ...label, marginBottom: '6px' }}>Service every (days)</div><input type="number" min="1" value={equipForm.serviceEveryDays} style={input} onChange={e => setEquipForm(p => ({ ...p, serviceEveryDays: e.target.value }))} /></div>
              <div><div style={{ ...label, marginBottom: '6px' }}>Last serviced</div><input type="date" value={equipForm.lastServicedOn} style={{ ...input, colorScheme: 'dark' }} onChange={e => setEquipForm(p => ({ ...p, lastServicedOn: e.target.value }))} /></div>
            </div>
            <button type="button" onClick={addItem} style={{ padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#d3bfa2,#b8a283)', color: '#0c0c0c', fontSize: '0.68rem', fontWeight: '900', letterSpacing: '0.8px' }}>ADD EQUIPMENT</button>
          </div>
        </div>
        <div style={card}>
          <div style={label}>Service schedule</div>
          {items.length === 0 ? (
            <div style={{ marginTop: '28px', textAlign: 'center', padding: '24px 12px' }}>
              <div style={{ fontSize: '0.78rem', color: '#ECDCB9', fontWeight: '800' }}>No equipment tracked yet</div>
              <div style={{ marginTop: '6px', fontSize: '0.64rem', color: '#8a8a8a' }}>Add fridges, ovens, fryers and extraction so each service date is remembered.</div>
            </div>
          ) : items.map(e => {
            const s = status(e);
            const allForItem = logs.filter(l => String(l.equipmentId) === String(e._id)); const history = allForItem.slice(0, 3); const spend = allForItem.reduce((n, l) => n + (Number(l.cost) || 0), 0);
            return (
              <div key={e._id} style={{ padding: '12px 4px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr auto auto', gap: '10px', alignItems: 'center' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.name}</div>
                    <div style={{ marginTop: '2px', fontSize: '0.6rem', color: '#8a8a8a' }}>{[e.location, `every ${e.serviceEveryDays} days`, `last ${dIST(e.lastServicedOn)}`].filter(Boolean).join(' · ')}</div>
                  </div>
                  <span style={{ justifySelf: 'start', whiteSpace: 'nowrap', fontSize: '0.56rem', fontWeight: '900', letterSpacing: '0.6px', padding: '4px 9px', borderRadius: '999px', textTransform: 'uppercase',
                    color: s.hot ? '#0c0c0c' : '#B4B4B4', background: s.hot ? '#d3bfa2' : 'rgba(255,255,255,0.04)', border: `1px solid ${s.hot ? '#d3bfa2' : 'rgba(211,191,162,0.15)'}` }}>{s.t}</span>
                  <button type="button" onClick={() => logService(e)} style={{ padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(211,191,162,0.25)', color: '#d3bfa2', whiteSpace: 'nowrap' }}>LOG SERVICE</button>
                  <button type="button" onClick={() => setConfirmModal({ show: true, title: `Remove ${e.name}?`, subtitle: 'Its service history is removed too.', onConfirm: async () => {
                    try { await axios.delete(`${BASE_URL}/admin/equipment/${tenantId}/${e._id}`); fetchEquipment(); showNotif('Removed'); }
                    catch (err) { showNotif(err.response?.data?.error || 'Could not remove', 'error'); }
                  } })} style={{ padding: '6px 9px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.54rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: '#8a8a8a' }}>REMOVE</button>
                </div>
                {history.length > 0 && (
                  <div style={{ marginTop: '8px', fontSize: '0.6rem', color: '#8a8a8a' }}>
                    Spend ₹{spend.toLocaleString('en-IN')} · {allForItem.length} {allForItem.length === 1 ? 'visit' : 'visits'} · Recent: {history.map(h => `${dIST(h.serviceDate)}${h.by ? ` (${h.by})` : ''}${h.cost ? ` ₹${h.cost}` : ''}`).join('  ·  ')}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
})()}

{activeTab === 'shiftlog' && (() => {
  const card = { background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.12)', borderRadius: '16px', padding: '20px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left' };
  const label = { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' };
  const input = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', background: '#070707', border: '1px solid rgba(211,191,162,0.18)', borderRadius: '10px', color: '#ECDCB9', fontSize: '0.74rem', outline: 'none' };
  const allNotes = shiftNotes || [];
  const notes = allNotes.filter(n => shiftView === 'all' ? true : shiftView === 'urgent' ? (n.priority === 'urgent' && n.status === 'open') : shiftView === 'resolved' ? n.status === 'resolved' : n.status === 'open');
  const open = allNotes.filter(n => n.status === 'open');
  const urgent = open.filter(n => n.priority === 'urgent');
  const when = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });
  const save = async () => {
    if (!shiftForm.note.trim()) return showNotif('Write the note first', 'error');
    try {
      await axios.post(`${BASE_URL}/admin/shift-notes/${tenantId}`, shiftForm);
      setShiftForm(p => ({ ...p, note: '', priority: 'normal' })); showNotif('Handover saved'); fetchShiftNotes();
    } catch (err) { showNotif(err.response?.data?.error || 'Could not save', 'error'); }
  };
  const setStatus = async (n, status) => {
    try { await axios.patch(`${BASE_URL}/admin/shift-notes/${tenantId}/${n._id}`, { status }); fetchShiftNotes(); }
    catch (err) { showNotif(err.response?.data?.error || 'Could not update', 'error'); }
  };
  return (
    <div key="shiftlog" style={{ display: 'flex', flexDirection: 'column', gap: '18px', width: '100%', textAlign: 'left' }}>
      {allNotes.length > 0 && (
        <OpVisualGrid mb={0}>
          <OpDonut title="Handover status" sub="Notes by state" size={140} centerValue={allNotes.length} centerLabel="NOTES"
            rows={[{ label: 'Open, urgent', value: urgent.length }, { label: 'Open, normal', value: open.length - urgent.length }, { label: 'Resolved', value: allNotes.filter(n => n.status === 'resolved').length }]} />
        </OpVisualGrid>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.5fr)', gap: '14px', alignItems: 'start' }}>
        <div style={card}>
          <div style={label}>Hand over to the next shift</div>
          <div style={{ marginTop: '14px', display: 'grid', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <select value={shiftForm.shift} style={input} onChange={e => setShiftForm(p => ({ ...p, shift: e.target.value }))}>{['Morning', 'Evening', 'Night'].map(s => <option key={s} value={s}>{s} shift</option>)}</select>
              <input placeholder="Your name" value={shiftForm.author} style={input} onChange={e => setShiftForm(p => ({ ...p, author: e.target.value }))} />
            </div>
            <textarea rows={4} placeholder="What the next shift must know: guests, equipment, stock running low, pending bills, promises made" value={shiftForm.note} style={{ ...input, resize: 'vertical' }} onChange={e => setShiftForm(p => ({ ...p, note: e.target.value }))} />
            <div style={{ display: 'flex', gap: '8px' }}>
              {['normal', 'urgent'].map(pr => (
                <button key={pr} type="button" onClick={() => setShiftForm(p => ({ ...p, priority: pr }))} style={{ flex: 1, padding: '9px', borderRadius: '9px', cursor: 'pointer', fontSize: '0.6rem', fontWeight: '900', letterSpacing: '0.6px', textTransform: 'uppercase',
                  background: shiftForm.priority === pr ? '#d3bfa2' : 'transparent', color: shiftForm.priority === pr ? '#0c0c0c' : '#969696', border: `1px solid ${shiftForm.priority === pr ? '#d3bfa2' : 'rgba(211,191,162,0.18)'}` }}>{pr}</button>
              ))}
            </div>
            <button type="button" onClick={save} style={{ padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#d3bfa2,#b8a283)', color: '#0c0c0c', fontSize: '0.68rem', fontWeight: '900', letterSpacing: '0.8px' }}>SAVE HANDOVER</button>
          </div>
        </div>
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}><div style={label}>Handovers</div><div style={{ display: 'flex', gap: '6px' }}>{[['open', 'Open'], ['urgent', 'Urgent'], ['resolved', 'Resolved'], ['all', 'All']].map(([k, t]) => (<button key={k} type="button" onClick={() => setShiftView(k)} style={{ padding: '6px 11px', borderRadius: '999px', cursor: 'pointer', fontSize: '0.58rem', fontWeight: '900', background: shiftView === k ? '#d3bfa2' : '#070707', color: shiftView === k ? '#0c0c0c' : '#969696', border: `1px solid ${shiftView === k ? '#d3bfa2' : 'rgba(211,191,162,0.15)'}` }}>{t}</button>))}</div></div>
          {notes.length === 0 ? (
            <div style={{ marginTop: '28px', textAlign: 'center', padding: '24px 12px' }}>
<div style={{ fontSize: '0.78rem', color: '#ECDCB9', fontWeight: '800' }}>{allNotes.length === 0 ? 'No handovers yet' : shiftView === 'urgent' ? 'No urgent handovers' : shiftView === 'resolved' ? 'No resolved handovers' : 'No open handovers'}</div>
<div style={{ marginTop: '6px', fontSize: '0.64rem', color: '#8a8a8a' }}>{allNotes.length === 0 ? 'Write one at the end of each shift so nothing is lost between teams.' : 'Everything in this view is cleared. Try another filter to see the rest.'}</div>
            </div>
          ) : notes.map(n => (
            <div key={n._id} style={{ padding: '12px 4px', borderBottom: '1px solid rgba(255,255,255,0.03)', opacity: n.status === 'resolved' ? 0.55 : 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {n.priority === 'urgent' && <span style={{ fontSize: '0.54rem', fontWeight: '900', letterSpacing: '0.6px', padding: '3px 8px', borderRadius: '999px', background: '#d3bfa2', color: '#0c0c0c' }}>URGENT</span>}
                  <span style={{ fontSize: '0.66rem', color: '#ECDCB9', fontWeight: '800' }}>{n.shift} shift{n.author ? ` · ${n.author}` : ''}</span>
                  <span style={{ fontSize: '0.6rem', color: '#8a8a8a' }}>{when(n.createdAt)}</span>
                </div>
                <button type="button" onClick={() => setStatus(n, n.status === 'open' ? 'resolved' : 'open')} style={{ padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(211,191,162,0.25)', color: '#d3bfa2', whiteSpace: 'nowrap' }}>{n.status === 'open' ? 'MARK DONE' : 'REOPEN'}</button>
              </div>
              <div style={{ marginTop: '6px', fontSize: '0.7rem', color: '#B4B4B4', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{n.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
})()}


{activeTab === 'menu' && (
  <MenuTab {...{
          categories, editDishData, editDishModal, hotDishes, ingredientAlerts, menuItems, menuVegFilter,
          pickupFiringRef, searchQuery, setEditDishData, setEditDishModal, setIngredientAlerts, setMenuItems,
          setPendingDeleteDish, setSearchQuery, setShowAddDishModal, setTenantConfig, showNotif, socket,
          tenantConfig, tenantId, updateMenu
        }} />
)}

{activeTab === 'customers' && <CustomersTab {...{
          csvButton, customerDir, customerLoading, customerProfile, customerSearch, customerSearchTimer,
          customerSegFilter, downloadCsv, fetchCustomerDir, fetchCustomerProfile, setCustomerProfile,
          setCustomerSearch, setCustomerSegFilter
        }} />}


{activeTab === 'marketing' && (
<MarketingTab {...{
          announcements, campaignSending, campaigns, csvButton, downloadCsv, fetchAnnouncements,
          fetchCampaigns, fetchOffers, fetchPushAnalytics, istDate, loadDiscovery, marketingSubTab, menuItems,
          mktReady, newAnnouncement, newCampaign, newOffer, offFeatures, offers, pickupFiringRef,
          pushAnalytics, pushDays, pushKind, pushLoading, setCampaignSending, setConfirmModal,
          setMarketingSubTab, setNewAnnouncement, setNewCampaign, setNewOffer, setPushDays, setPushKind,
          showNotif, tenantConfig, tenantId
        }} />
)}
 

          {/* ── BILLING ── */}
          
{activeTab==='billing' && (
            <BillingTab {...{
          acknowledgedTables, activePaymentType, addDiscountPreset, checkTenders, checkoutRequests,
          clearTenders, dailySettlementBreakdown, discount, discountReason, discountType, editingPresets,
          formatTableTimer, generateBill, generateOnlineBill, getTableMood, getTimerStyle, giftAmountIn,
          giftCodeIn, isSettling, newPresetDraft, occupiedTables, paymentModes, removeDiscountPreset,
          rewardCodeIn, selectedSingleMode, selectedTable, setAcknowledgedTables, setActivePaymentType,
          setDiscount, setDiscountReason, setDiscountType, setEditingPresets, setGiftAmountIn, setGiftCodeIn,
          setNewPresetDraft, setPaymentModes, setRewardCodeIn, setSelectedSingleMode, setTableBill,
          setTenderInfo, setTipAmount, settleBill, showNotif, tableBill, tableCount, tableElapsedMap,
          tenantConfig, tenantId, tenderCover, tenderInfo, tipAmount
        }} />
          )}

          {/* ── INTELLIGENCE ── */}
{activeTab === 'intelligence' && (
  <IntelligenceTab {...{
          RecommendationCard, SectionHeader, advancedStats, aggregatorAnalytics, aggregatorConfig, analytics,
          categoryRankings, currentMonthAnalytics, extraAnalytics, extraItems, hourlyAnalytics, inventory,
          menuItems, monthlySalaryRecords, prepTimeData, procurementData, profitabilityData,
          reservationNoShowData, staffEfficiency, stats, tableCount, tenantConfig, trendsData, viewDate,
          waitlistAnalytics, wastageAnalytics
        }} />
)}

         {/* ── INSIGHTS ── */}
{/* ── INSIGHTS TAB ── */}
{activeTab === 'insights' && (() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)', label: { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' } };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '18px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left', marginBottom: '16px' };
  const _money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const list = [...(profitabilityData || [])].filter(d => d.hasRecipe !== false);
  const byMargin = [...list].sort((a, b) => (Number(b.marginPct) || 0) - (Number(a.marginPct) || 0));
  const exportRows = () => downloadCsv('dish-profitability.csv', ['Dish', 'Sold', 'Margin %', 'Has recipe'], (profitabilityData || []).map(d => [d.name, d.totalQtySold || 0, d.marginPct ?? '', d.hasRecipe === false ? 'no' : 'yes']));
  if (!profitabilityData || profitabilityData.length === 0) return null;
  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div><div style={P.label}>Dish profitability, this month</div><div style={{ marginTop: '6px', fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800' }}>{list.length === 0 ? 'Map a recipe to a dish to see its margin' : `Best margin: ${byMargin[0]?.name} · lowest: ${byMargin[byMargin.length - 1]?.name}`}</div></div>
        {csvButton(exportRows, 'Export dish profitability')}
      </div>
    </div>
  );
})()}

{activeTab === 'insights' && (
<InsightsTab {...{
          SectionHeader, _cgstPct, _sgstPct, _totalGstPct, advancedStats, aggregatorAnalytics, aiBrain,
          analytics, categoryRankings, currentMonthAnalytics, dailyRows, extraAnalytics, fetchMonthlySalary,
          filteredStaff, hourlyAnalytics, insightsData, inventory, istTodayStr, monthlySalaryRecords,
          profitabilityData, renderMonthHeatmap, showNotif, staffEfficiency, stats, tenantId, trendsData,
          viewDate, waitlistAnalytics, wastageAnalytics
        }} />
)}

{/* ── PREMIUM AUDIT TRAIL TAB ── */}
{/* ───────────────── AUDIT TRAIL TAB ───────────────── */}
{activeTab === 'audit' && (() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)', label: { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' } };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '18px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left', marginBottom: '16px' };
  const _money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const logs = auditLogs || [];
  const _today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const istDay = (d) => new Date(new Date(d).getTime() + 330 * 60000).toISOString().slice(0, 10);
  const todays = logs.filter(l => istDay(l.createdAt) === istDay(Date.now())).length;
  const exportRows = () => downloadCsv('audit-log.csv', ['When (IST)', 'Action', 'Who', 'Category', 'Entity', 'Note', 'Before', 'After'], logs.map(l => [new Date(l.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), l.action || '', l.actorName || '', l.category || '', l.entity || '', l.note || '', l.before ? JSON.stringify(l.before) : '', l.after ? JSON.stringify(l.after) : '']));
  if (logs.length === 0) return null;
  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div><div style={P.label}>Today</div><div style={{ marginTop: '6px', fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800' }}>{todays} {todays === 1 ? 'change' : 'changes'} today</div></div>
        {csvButton(exportRows, 'Export the audit trail')}
      </div>
    </div>
  );
})()}

{activeTab === 'audit' && (
  <AuditTab {...{
          auditExpanded, auditLogs, fetchAuditLogs, setAuditExpanded
        }} />
)}

{/* ── PRATYEKSHA OPERATOR ASSISTANT ── */}
{activeTab === 'assist' && (() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)', label: { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' } };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '18px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left', marginBottom: '16px' };
  const _money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const msgs = assistMessages || [];
  const exportText = () => {
    const text = msgs.map(m => `[${new Date(m.ts || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] ${m.role === 'user' ? 'You' : 'Assistant'}: ${m.text}`).join('\n\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'assistant-transcript.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  if (msgs.length < 2) return null;
  return (
    <div style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <div><div style={P.label}>This conversation</div><div style={{ marginTop: '6px', fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800' }}>{Math.floor(msgs.length / 2)} {Math.floor(msgs.length / 2) === 1 ? 'question' : 'questions'} asked this session</div></div>
      <button type="button" onClick={exportText} style={{ padding: '8px 14px', borderRadius: '9px', cursor: 'pointer', background: 'transparent', border: '1px solid rgba(211,191,162,0.25)', color: '#d3bfa2', fontSize: '0.58rem', fontWeight: '900', letterSpacing: '0.7px' }}>SAVE TRANSCRIPT</button>
    </div>
  );
})()}

{activeTab === 'assist' && (
  <AssistTab {...{
          assistEndRef, assistFilterCat, assistInput, assistLoading, assistMessages, handleAssistQuery,
          setAssistFilterCat, setAssistInput, setAssistMessages
        }} />
)}

          {/* ── MANAGEMENT ── */}
{activeTab === 'management' && (() => {
  // month of the most recent attendance record (keeps this strip free of clock reads during render)
  const month = ((attendanceLogs || []).map(l => String(l.date || '')).sort().pop() || '').slice(0, 7);
  const roster = staff || [];
  if (roster.length === 0) return null;
  const roles = {}; roster.forEach(m => { const k = m.role || 'Staff'; roles[k] = (roles[k] || 0) + 1; });
  const hours = roster.map(m => {
    const logs = (attendanceLogs || []).filter(l => (l.staffId === m._id || String(l.staffId) === String(m._id)) && String(l.date || '').startsWith(month));
    return { label: m.name || 'Staff', value: Math.round(logs.reduce((n, l) => n + (Number(l.totalWorkingHours) || 0), 0) * 10) / 10 };
  }).sort((a, b) => b.value - a.value);
  return (
    <OpVisualGrid mb={0}>
      <OpDonut title="Team" sub="Staff by role" size={140} centerValue={roster.length} centerLabel="STAFF" rows={Object.entries(roles).map(([label, value]) => ({ label, value }))} />
      <OpBars title="Hours this month" sub="Logged working hours, most first" nameWidth={112} valueFormat={(v) => `${v}h`} rows={hours} />
    </OpVisualGrid>
  );
})()}

{activeTab === 'management' && (() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)', label: { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' } };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '18px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left', marginBottom: '16px' };
  const _money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const month = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 7);
  const byStaff = (staff || []).map(m => {
    const logs = (attendanceLogs || []).filter(l => (l.staffId === m._id || String(l.staffId) === String(m._id)) && String(l.date || '').startsWith(month));
    const days = new Set(logs.filter(l => l.clockIn).map(l => l.date)).size;
    const hours = logs.reduce((n, l) => n + (Number(l.totalWorkingHours) || 0), 0);
    const auto = logs.filter(l => l.autoClosed).length;
    return { m, days, hours: Math.round(hours * 10) / 10, auto };
  });
  const flagged = byStaff.reduce((n, r) => n + r.auto, 0);
  const exportRows = () => downloadCsv(`attendance-${month}.csv`, ['Staff', 'Role', 'Days worked', 'Hours', 'Auto-closed shifts', 'Base salary (₹)'], byStaff.map(r => [r.m.name, r.m.role, r.days, r.hours, r.auto, r.m.baseSalary]));
  if (!staff || staff.length === 0) return null;
  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <div style={P.label}>Attendance this month</div>
          <div style={{ marginTop: '6px', fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800' }}>{byStaff.reduce((n, r) => n + r.days, 0)} days worked across {staff.length} staff{flagged ? ` · ${flagged} shift${flagged === 1 ? '' : 's'} need a manager's correction` : ''}</div>
        </div>
        {csvButton(exportRows, 'Export attendance for payroll')}
      </div>
      <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: '1.6fr 0.8fr 1fr', gap: '10px', fontSize: '0.66rem', color: '#B4B4B4' }}>
        {['Staff', 'Days', 'To review'].map(h => <span key={h} style={P.label}>{h}</span>)}
        {byStaff.slice(0, 10).map(r => [
          <span key={r.m._id + 'n'} style={{ color: '#ECDCB9', fontWeight: '800' }}>{r.m.name}</span>,
          <span key={r.m._id + 'd'} style={{ fontFamily: 'monospace' }}>{r.days}</span>,
          <span key={r.m._id + 'a'} style={{ color: r.auto ? '#d3bfa2' : '#8a8a8a', fontWeight: r.auto ? '800' : '400' }}>{r.auto ? `${r.auto} auto-closed` : 'none'}</span>,
        ])}
      </div>
    </div>
  );
})()}

{activeTab==='management' && (
<ManagementTab {...{
          attendanceDate, attendanceLogs, changeMonth, fetchAttendanceForDate, fetchManagementData,
          filteredStaff, istTodayStr, ledgerSortConfig, liveFloorIntelligence, menuItems, monthlySalaryRecords,
          newStaff, pickupFiringRef, requestLedgerSort, rosterSearchQuery, setAttendanceDate, setConfirmModal,
          setNewStaff, setPayPassword, setPayPrompt, setRosterSearchQuery, showNotif, staff, tableCount,
          tenantId, viewDate
        }} />
)}
          {/* ════════════════════════════════════════════
              INVENTORY — standalone, NOT inside any modal
              ════════════════════════════════════════════ */}
{activeTab === 'inventory' && <InventoryTab {...{
          csvButton, deleteVendor, downloadCsv, editingVendorId, fetchManagementData, fetchPurchaseHistory,
          generatePurchaseOrderPDF, inventory, inventorySearchQuery, inventorySuggestions, isSubmittingRestock,
          linkIngredientVendor, newInventoryItem, newVendorDraft, procurementData, purchaseHistoryData,
          purchaseHistoryItem, purchaseHistoryLoading, purchaseRecommendations, saveVendor,
          selectedExistingItem, setConfirmModal, setEditingVendorId, setInventorySearchQuery,
          setInventorySuggestions, setIsSubmittingRestock, setNewInventoryItem, setNewVendorDraft,
          setPurchaseHistoryItem, setPurchaseOrderModal, setSelectedExistingItem, setShowSuggestions,
          setShowVendorPanel, showNotif, showSuggestions, showVendorPanel, tenantId, vendors
        }} />}

          {/* ════════════════════════════════════════════
              RECIPES — standalone, NOT inside any modal
              ════════════════════════════════════════════ */}

{activeTab === 'recipes' && (
  <RecipesTab {...{
          activeRecipeItemId, fetchAnalytics, fetchManagementData, inventory, menuItems, profitabilityData,
          recipeHalfFactor, recipeIngredientRows, recipeSearchQuery, recipes, setActiveRecipeItemId,
          setRecipeHalfFactor, setRecipeIngredientRows, setRecipeSearchQuery, setRecipes, showNotif, tenantId
        }} />
)}

{activeTab === 'delivery' && <DeliveryTab tenantId={tenantId} showNotif={showNotif} onCount={setDeliveryNew} />}

{/* ── RESERVATIONS TAB (FULL PAGE) ── */}
{activeTab === 'reservations' && (
  <ReservationsTab {...{
          fetchCounterQueue, reservationEntries, reservationViewDate, setAssignTableModal,
          setReservationEditModal, setReservationViewDate, showNotif, tenantId
        }} />
)}
          {/* ════════════════════════════════════════════
    EXTRA ITEMS — Cold drinks, Ice creams, etc.
    ════════════════════════════════════════════ */}

{activeTab==='extras' && (() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)', label: { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' } };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '18px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left', marginBottom: '16px' };
  const _money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const items = extraItems || [];
  const low = items.filter(i => (Number(i.currentStock) || 0) <= (Number(i.lowStockThreshold) || 0));
  const _value = items.reduce((n, i) => n + (Number(i.currentStock) || 0) * (Number(i.costPrice) || 0), 0);
  const exportRows = () => downloadCsv('extra-items.csv', ['Item', 'Category', 'Unit', 'In stock', 'Low at', 'Price (₹)', 'Cost (₹)', 'Available'], items.map(i => [i.name, i.category, i.unit, i.currentStock, i.lowStockThreshold, i.price, i.costPrice, i.isAvailable === false ? 'no' : 'yes']));
  if (items.length === 0) return null;
  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <div style={P.label}>Beverages and retail</div>
          <div style={{ marginTop: '6px', fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800' }}>{low.length ? `${low.length} at or below their low-stock mark: ${low.slice(0, 4).map(i => i.name).join(', ')}` : 'All items above their low-stock mark'}</div>
        </div>
        {csvButton(exportRows, 'Export extra items')}
      </div>
    </div>
  );
})()}

{activeTab==='extras' && (
<ExtrasTab {...{
          activeExtraCategory, extraItemEditData, extraItemEditModal, extraItemSearchQuery, extraItems,
          extraItemsLoading, extraRestockModal, extraRestockQty, fetchExtraItems, isSubmittingExtraRestock,
          newExtraItem, pickupFiringRef, setActiveExtraCategory, setConfirmModal, setExtraItemEditData,
          setExtraItemEditModal, setExtraItemSearchQuery, setExtraItems, setExtraRestockModal,
          setExtraRestockQty, setNewExtraItem, showNotif, submitExtraRestock, tenantId
        }} />
)}
 

        </PanelBoundary></section>{/* end scrollArea */}
      </main>

      {/* ════════════════════════════════════════════
          MODALS — rendered at root level, always correct position
          ════════════════════════════════════════════ */}

{/* ── RESERVATION EDIT MODAL ── */}
<AnimatePresence>
  {reservationEditModal && (
    <div style={styles.modalBackdrop} className="p-modal-backdrop">
      <motion.div
        initial={false} animate={{scale:1,opacity:1}}
        style={{...styles.confirmBox, width:'480px', textAlign:'left', padding:'36px 28px', maxHeight:'85vh', overflowY:'auto'}}
        className="p-modal-box custom-scroll">

        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'24px'}}>
          <div>
            <div style={{fontSize:'0.58rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'2px',marginBottom:'6px'}}>RESERVATION</div>
            <h3 style={{color:'#fff',margin:0,fontSize:'1rem',fontWeight:'900'}}>{reservationEditModal.customerName}</h3>
          </div>
          <button type="button" onClick={() => setReservationEditModal(null)}
            style={{background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#b4b4b4',padding:'8px',borderRadius:'8px',cursor:'pointer',display:'flex',alignItems:'center'}}>
            <X size={16} />
          </button>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
          {/* Status */}
          <div>
            <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>Status</label>
            <select
              defaultValue={reservationEditModal.status}
              onChange={e => setReservationEditModal(prev => ({...prev, status: e.target.value}))}
              style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.2)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',cursor:'pointer'}}>
              {['pending','confirmed','seated','cancelled','no-show'].map(s => (
                <option key={s} value={s}>{s.toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* Table preference */}
          <div>
            <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>Table Assignment</label>
            <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
              {Array.from({length:tableCount},(_,i)=>(i+1).toString()).map(t => {
                const isOcc = occupiedTables.includes(t);
                const isSel = reservationEditModal.tablePreference?.toString() === t;
                return (
                  <button key={t} type="button" onClick={() => !isOcc && setReservationEditModal(prev => ({...prev, tablePreference:t}))}
                    style={{
                      padding:'8px 14px',borderRadius:'8px',
                      border:'none',fontSize:'0.7rem',fontWeight:'800',cursor:isOcc?'not-allowed':'pointer',
                      background: isSel ? 'linear-gradient(135deg,#d3bfa2,#bda88a)' : isOcc ? '#0f0f0f' : '#121212',
                      color: isSel ? '#0c0c0c' : isOcc ? '#8a8a8a' : '#b4b4b4',
                      opacity: isOcc ? 0.4 : 1
                    }}>
                    T{t}{isOcc ? ' •' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special requests */}
          <div>
            <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>Special Requests</label>
            <input type="text"
              defaultValue={reservationEditModal.specialRequests || ''}
              onChange={e => setReservationEditModal(prev => ({...prev, specialRequests: e.target.value}))}
              style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}} />
          </div>

          <div style={{display:'flex',gap:'12px',paddingTop:'16px',borderTop:'1px solid rgba(211,191,162,0.12)'}}>
            <button type="button" onClick={() => setReservationEditModal(null)} style={styles.cancelBtn}>CANCEL</button>
            <button type="button" onClick={async () => {
              if (pickupFiringRef.current.has('res-edit')) return; // double-click saved twice
              pickupFiringRef.current.add('res-edit');
              try {
                await axios.patch(`${BASE_URL}/reservations/${reservationEditModal._id}`, {
                  tenantId,
                  status: reservationEditModal.status,
                  tablePreference: reservationEditModal.tablePreference,
                  specialRequests: reservationEditModal.specialRequests
                });
                fetchCounterQueue();
                showNotif(`Reservation updated for ${reservationEditModal.customerName}`);
                setReservationEditModal(null);
              } catch (err) { showNotif(err.response?.data?.error || 'Could not save the reservation', 'error'); }
              finally { pickupFiringRef.current.delete('res-edit'); }
            }} style={{...styles.confirmBtn, flex:2}}>SAVE CHANGES</button>
          </div>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>

      {/* EXTRA ITEM EDIT MODAL */}
<AnimatePresence>
  {extraItemEditModal && (
    <div style={styles.modalBackdrop}>
      <motion.div
        initial={false} animate={{ scale: 1, opacity: 1 }}
        style={{ ...styles.confirmBox, width: '520px', textAlign: 'left', maxHeight: '85vh', overflowY: 'auto', padding: '40px' }}
        className="custom-scroll"
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
          <div>
            <div style={{ fontSize: '0.58rem', color: '#a6a6a6', fontWeight: '900', letterSpacing: '2px', marginBottom: '6px' }}>EXTRA ITEMS CATALOG</div>
            <h3 style={{ color: '#fff', margin: 0, fontSize: '1.1rem', fontWeight: '900' }}>EDIT ITEM</h3>
            <div style={{ fontSize: '0.65rem', color: '#b4b4b4', marginTop: '4px' }}>{extraItemEditModal.name}</div>
          </div>
          <button type="button" onClick={() => setExtraItemEditModal(null)}
            style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#b4b4b4', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Name */}
          <div>
            <label style={{ fontSize: '0.55rem', color: '#d3bfa2', fontWeight: '900', letterSpacing: '0.8px', display: 'block', marginBottom: '7px', textTransform: 'uppercase' }}>Item Name *</label>
            <input type="text" value={extraItemEditData.name || ''}
              onChange={e => setExtraItemEditData(prev => ({...prev, name: e.target.value }))}
              style={{ width: '100%', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.2)', color: '#fff', borderRadius: '8px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
          </div>

          {/* Category + Unit */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '0.8px', display: 'block', marginBottom: '7px', textTransform: 'uppercase' }}>Category</label>
              <select value={extraItemEditData.category || 'Cold Drinks'}
                onChange={e => setExtraItemEditData(prev => ({...prev, category: e.target.value }))}
                style={{ width: '100%', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', fontSize: '0.82rem', outline: 'none', cursor: 'pointer' }}>
                {['Cold Drinks', 'Ice Cream', 'Packaged Snacks', 'Juices', 'Mineral Water', 'Tobacco', 'Dairy', 'Sweets', 'Other'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '0.8px', display: 'block', marginBottom: '7px', textTransform: 'uppercase' }}>Unit</label>
              <select value={extraItemEditData.unit || 'piece'}
                onChange={e => setExtraItemEditData(prev => ({...prev, unit: e.target.value }))}
                style={{ width: '100%', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', fontSize: '0.82rem', outline: 'none', cursor: 'pointer' }}>
                {['piece', 'bottle', 'can', 'pack', 'cup', 'cone', 'bar', 'pouch', 'litre', 'ml'].map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Price + Stock */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '0.8px', display: 'block', marginBottom: '7px', textTransform: 'uppercase' }}>Price (₹) *</label>
              <input type="number" value={extraItemEditData.price || ''}
                onChange={e => setExtraItemEditData(prev => ({...prev, price: e.target.value }))}
                style={{ width: '100%', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>

            
            {/* Add after Price field in edit modal */}
<div>
  <label style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '0.8px', display: 'block', marginBottom: '7px', textTransform: 'uppercase' }}>Cost Price (₹)</label>
  <input type="number" value={extraItemEditData.costPrice ?? ''}
    onChange={e => setExtraItemEditData(prev => ({...prev, costPrice: e.target.value }))}
    style={{ width: '100%', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
  {extraItemEditData.price && extraItemEditData.costPrice && (
    <div style={{ fontSize: '0.58rem', color: '#ecdcb9', marginTop: '4px' }}>
      Margin: {Math.round(((extraItemEditData.price - extraItemEditData.costPrice) / extraItemEditData.price) * 100)}%
    </div>
  )}
</div>

            <div>
              <label style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '0.8px', display: 'block', marginBottom: '7px', textTransform: 'uppercase' }}>Current Stock</label>
              <input type="number" value={extraItemEditData.currentStock ?? ''}
                onChange={e => setExtraItemEditData(prev => ({...prev, currentStock: e.target.value }))}
                style={{ width: '100%', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
          </div>

          {/* Description */}
          <div>
            <label style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '0.8px', display: 'block', marginBottom: '7px', textTransform: 'uppercase' }}>Description</label>
            <input type="text" value={extraItemEditData.description || ''}
              onChange={e => setExtraItemEditData(prev => ({...prev, description: e.target.value }))}
              style={{ width: '100%', padding: '11px 13px', background: '#070707', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', fontSize: '0.78rem', outline: 'none', boxSizing: 'border-box' }} />
          </div>

          {/* Availability toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#070707', border: '1px solid rgba(211,191,162,0.16)', borderRadius: '10px' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: '900', color: '#fff' }}>ITEM AVAILABILITY</div>
              <div style={{ fontSize: '0.6rem', color: '#a6a6a6', marginTop: '3px' }}>Toggle to show or hide from active catalog</div>
            </div>
            <button type="button" onClick={() => setExtraItemEditData(prev => ({...prev, isAvailable: !prev.isAvailable }))}
              style={{ width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer', background: extraItemEditData.isAvailable ? '#d3bfa2' : '#171717', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
              <div style={{ position: 'absolute', top: '4px', left: extraItemEditData.isAvailable ? '22px' : '4px', width: '16px', height: '16px', borderRadius: '50%', background: extraItemEditData.isAvailable ? '#070707' : '#444', transition: 'left 0.2s' }} />
            </button>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px', paddingTop: '20px', borderTop: '1px solid rgba(211,191,162,0.12)' }}>
            <button type="button" onClick={() => setExtraItemEditModal(null)} style={styles.cancelBtn}>CANCEL</button>
            <button type="button"
              onClick={async () => {
                if (!extraItemEditData.name?.trim()) return showNotif('Item name required', 'error');
                if (!extraItemEditData.price || Number(extraItemEditData.price) <= 0) return showNotif('Valid price required', 'error');
                try {
                  await axios.patch(`${BASE_URL}/extra-items/item/${extraItemEditModal._id}`, {
                    tenantId,
                    name: extraItemEditData.name.trim(),
                    category: extraItemEditData.category,
                    price: Number(extraItemEditData.price),
                    unit: extraItemEditData.unit,
                    currentStock: Number(extraItemEditData.currentStock) || 0,
                    description: extraItemEditData.description || '',
                    isAvailable: extraItemEditData.isAvailable
                  });
                  showNotif(`${extraItemEditData.name} updated`);
                  setExtraItemEditModal(null);
                  fetchExtraItems();
                } catch { showNotif('Update failed', 'error'); }
              }}
              style={{ ...styles.confirmBtn, flex: 2 }}>
              SAVE CHANGES
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>
      <AnimatePresence>
        {confirmModal.show && (
          <div style={{ ...styles.modalBackdrop, zIndex: 100000 }}>
            <motion.div initial={false} animate={{scale:1,opacity:1}} style={styles.confirmBox}>
              <h3 style={{color:'#fff',margin:'0 0 10px',fontSize:'1.1rem',fontWeight:'900'}}>{confirmModal.title}</h3>
              <p style={{color:'#c2c2c2',fontSize:'0.85rem',marginBottom:'25px',lineHeight:'1.5'}}>{confirmModal.subtitle}</p>
              <div style={{display:'flex',gap:'12px'}}>
                <button type="button" onClick={()=>setConfirmModal({show:false,title:'',subtitle:'',onConfirm:null})} style={styles.cancelBtn}>CANCEL</button>
                <button type="button" onClick={()=>{const run=confirmModal.onConfirm;setConfirmModal({show:false,title:'',subtitle:'',onConfirm:null});if(run){Promise.resolve().then(run).catch(err=>{console.error('Confirm action failed:',err);showNotif(err?.response?.data?.error||'That action failed — please try again','error');});}}} style={styles.confirmBtn}>CONFIRM</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRICE EDIT MODAL */}
      <AnimatePresence>
        {activePriceEditItem && (
          <div style={styles.modalBackdrop}>
            <motion.div initial={false} animate={{scale:1,opacity:1}}
              style={{...styles.confirmBox,width:'420px',textAlign:'left'}}>
              <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'20px'}}>
                <UtensilsCrossed size={20} color="#d3bfa2"/>
                <h3 style={{color:'#fff',margin:0,fontSize:'1.1rem',fontWeight:'900'}}>EDIT PRICING</h3>
              </div>
              <p style={{color:'#c2c2c2',fontSize:'0.8rem',marginTop:'-10px',marginBottom:'20px'}}>
                Modifying: <b>{activePriceEditItem.name}</b>
              </p>
              {!activePriceEditItem.priceHalf ? (
                <div style={{marginBottom:'20px'}}>
                  <label style={{...styles.statLabel,color:'#888',display:'block',marginBottom:'8px'}}>PRICE (₹)</label>
                  <input type="number" style={{...styles.input,marginBottom:0,background:'#070707',borderColor:'rgba(211,191,162,0.16)'}}
                    value={activePriceEditItem.price||''} onChange={e=>setActivePriceEditItem(prev => ({...prev, price:e.target.value}))}/>
                </div>
              ) : (
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'15px',marginBottom:'20px'}}>
                  {[['HALF (₹)','priceHalf'],['FULL (₹)','priceFull']].map(([l,k])=>(
                    <div key={k}>
                      <label style={{...styles.statLabel,color:'#888',display:'block',marginBottom:'8px'}}>{l}</label>
                      <input type="number" style={{...styles.input,marginBottom:0,background:'#070707',borderColor:'rgba(211,191,162,0.16)'}}
                        value={activePriceEditItem[k]||''} onChange={e=>setActivePriceEditItem(prev => ({...prev, [k]:e.target.value,price:k==='priceFull'?e.target.value:activePriceEditItem.price}))}/>
                    </div>
                  ))}
                </div>
              )}
              <div style={{display:'flex',gap:'12px',marginTop:'30px'}}>
                <button type="button" onClick={()=>setActivePriceEditItem(null)} style={styles.cancelBtn}>ABORT</button>
                <button type="button" onClick={()=>{
                  const payload=activePriceEditItem.priceHalf
                    ?{priceHalf:activePriceEditItem.priceHalf,priceFull:activePriceEditItem.priceFull,price:activePriceEditItem.priceFull}
                    :{price:activePriceEditItem.price};
                  updateMenu(activePriceEditItem._id,payload);
                  setActivePriceEditItem(null);
                }} style={styles.confirmBtn}>SAVE</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
        {/* ADD DISH MODAL */}
<AnimatePresence>
  {showAddDishModal && (
    <div style={styles.modalBackdrop}>
      <motion.div
        initial={false} animate={{scale:1,opacity:1}}
        style={{
          ...styles.confirmBox,
          width:'560px',textAlign:'left',
          maxHeight:'85vh',overflowY:'auto',
          padding:'40px'
        }}
        className="custom-scroll"
      >
        {/* HEADER */}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'28px'}}>
          <div>
            <div style={{fontSize:'0.58rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'2px',marginBottom:'6px'}}>MENU REGISTRY</div>
            <h3 style={{color:'#fff',margin:0,fontSize:'1.15rem',fontWeight:'900'}}>ADD NEW DISH</h3>
          </div>
          <button type="button" onClick={()=>{setShowAddDishModal(false);setNewDish({name:'',name_mr:'',categoryId:'',price:'',priceHalf:'',priceFull:'',isVeg:false,isChefSpecial:false,isAvailable:true,ingredients:{en:'',mr:''},spicylevel:'',tags:''});}}
            style={{background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#b4b4b4',padding:'8px',borderRadius:'8px',cursor:'pointer',display:'flex',alignItems:'center'}}>
            <X size={16}/>
          </button>
        </div>

        {/* FORM GRID */}
        <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>

          {/* NAME ROW */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
            <div>
              <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>DISH NAME (English) *</label>
              <input type="text" placeholder="e.g. Paneer Tikka"
                style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}
                value={newDish.name} onChange={e=>setNewDish(prev => ({...prev, name:e.target.value}))}/>
            </div>
            <div>
              <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>DISH NAME (Marathi)</label>
              <input type="text" placeholder="e.g. पनीर टिक्का"
                style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}
                value={newDish.name_mr} onChange={e=>setNewDish(prev => ({...prev, name_mr:e.target.value}))}/>
            </div>
          </div>

          {/* CATEGORY */}
          <div>
            <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>CATEGORY *</label>
            <select
              style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:newDish.categoryId?'#fff':'#a6a6a6',borderRadius:'8px',fontSize:'0.82rem',outline:'none',cursor:'pointer'}}
              value={newDish.categoryId} onChange={e=>setNewDish(prev => ({...prev, categoryId:e.target.value}))}>
              <option value="">-- Select category --</option>
              {categories.map(c=><option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
            </select>
          </div>

          {/* PRICING MODE TOGGLE */}
          <div>
            <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'10px',textTransform:'uppercase'}}>PRICING MODE</label>
            <div style={{display:'flex',gap:'8px',marginBottom:'14px'}}>
              {['single','half-full'].map(mode=>(
                <button key={mode} type="button"
                  onClick={()=>setNewDish(prev => ({...prev, _priceMode:mode,price:'',priceHalf:'',priceFull:''}))}
                  style={{
                    padding:'8px 18px',borderRadius:'8px',fontSize:'0.65rem',fontWeight:'900',cursor:'pointer',
                    background: (newDish._priceMode||'single')===mode ? 'rgba(211,191,162,0.1)' : 'transparent',
                    border: (newDish._priceMode||'single')===mode ? '1px solid rgba(211,191,162,0.3)' : '1px solid #8a8a8a',
                    color: (newDish._priceMode||'single')===mode ? '#d3bfa2' : '#a6a6a6',
                    transition:'all 0.15s'
                  }}>
                  {mode === 'single' ? 'SINGLE PRICE' : 'HALF / FULL'}
                </button>
              ))}
            </div>

            {(newDish._priceMode||'single') === 'single' ? (
              <div>
                <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>PRICE (₹) *</label>
                <input type="number" placeholder="e.g. 180"
                  style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}
                  value={newDish.price} onChange={e=>setNewDish(prev => ({...prev, price:e.target.value}))}/>
              </div>
            ) : (
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
                <div>
                  <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>HALF PRICE (₹) *</label>
                  <input type="number" placeholder="e.g. 120"
                    style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}
                    value={newDish.priceHalf} onChange={e=>setNewDish(prev => ({...prev, priceHalf:e.target.value}))}/>
                </div>
                <div>
                  <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>FULL PRICE (₹) *</label>
                  <input type="number" placeholder="e.g. 220"
                    style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}
                    value={newDish.priceFull} onChange={e=>setNewDish(prev => ({...prev, priceFull:e.target.value,price:e.target.value}))}/>
                </div>
              </div>
            )}
          </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>ALLERGENS <span style={{ color: '#969696', fontWeight: '600' }}>(guests can hide dishes with these)</span></div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                {ALLERGENS.map(a => { const on = (newDish.allergens || []).includes(a.id); return (
                  <button key={a.id} type="button" onClick={() => setNewDish(p => ({ ...p, allergens: (p.allergens || []).includes(a.id) ? p.allergens.filter(x => x !== a.id) : [...(p.allergens || []), a.id] }))} style={{ padding: '6px 11px', borderRadius: '99px', fontSize: '0.68rem', fontWeight: '800', cursor: 'pointer', border: on ? '1px solid #d3bfa2' : '1px solid rgba(211,191,162,0.2)', background: on ? '#d3bfa2' : 'transparent', color: on ? '#111' : '#b4b4b4' }}>{a.label}</button>
                ); })}
              </div>
            </div>
          {/* SPICE LEVEL */}
          <div>
            <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'10px',textTransform:'uppercase'}}>SPICE LEVEL</label>
            <div style={{display:'flex',gap:'8px'}}>
              {['','Low','Medium','High'].map(level=>(
                <button key={level} type="button"
                  onClick={()=>setNewDish(prev => ({...prev, spicylevel:level}))}
                  style={{
                    flex:1,padding:'8px 6px',borderRadius:'8px',fontSize:'0.62rem',fontWeight:'900',cursor:'pointer',
                    background: newDish.spicylevel===level ? 'rgba(211,191,162,0.08)' : 'transparent',
                    border: newDish.spicylevel===level ? '1px solid rgba(211,191,162,0.25)' : '1px solid rgba(211,191,162,0.16)',
                    color: newDish.spicylevel===level ? '#d3bfa2' : '#a6a6a6',
                    transition:'all 0.15s'
                  }}>
                  {level === '' ? 'NONE' : level.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

{/* ADD THIS — Serving Size */}
<div style={{ marginBottom: '12px' }}>
  <label style={{
    fontSize: '0.6rem', color: 'rgba(211,191,162,0.5)',
    fontWeight: '800', letterSpacing: '1.5px', textTransform: 'uppercase',
    display: 'block', marginBottom: '8px'
  }}>
    Serves (people per dish)
  </label>
  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
    {[1, 2, 3, 4].map(n => (
      <button
        key={n}
        type="button"
        onClick={() => setNewDish(prev => ({ ...prev, servingSize: n }))}
        style={{
          width: '48px', height: '48px', borderRadius: '12px',
          border: 'none', cursor: 'pointer', fontWeight: '900', fontSize: '0.9rem',
          background: (newDish.servingSize || 1) === n
            ? 'linear-gradient(135deg, #d3bfa2, #bda88a)'
            : 'rgba(211,191,162,0.05)',
          color: (newDish.servingSize || 1) === n ? '#0c0c0c' : 'rgba(255,255,255,0.3)',
          outline: (newDish.servingSize || 1) === n
            ? 'none'
            : '1px solid rgba(211,191,162,0.1)',
          transition: 'all 0.15s'
        }}
      >
        {n}
      </button>
    ))}
  </div>
  <div style={{
    fontSize: '0.56rem', color: 'rgba(211,191,162,0.25)',
    marginTop: '6px', fontWeight: '600'
  }}>
    How many people can comfortably share 1 portion
  </div>
</div>
          {/* INGREDIENTS */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
            <div>
              <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>INGREDIENTS (English, comma separated)</label>
              <input type="text" placeholder="e.g. Paneer, Tomato, Capsicum"
                style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}}
                value={newDish.ingredients.en} onChange={e=>setNewDish(prev => ({...prev, ingredients:{...(prev.ingredients || {}),en:e.target.value}}))}/>
            </div>
            <div>
              <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>INGREDIENTS (Marathi)</label>
              <input type="text" placeholder="e.g. पनीर, टोमॅटो, कॅप्सिकम"
                style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}}
                value={newDish.ingredients.mr} onChange={e=>setNewDish(prev => ({...prev, ingredients:{...(prev.ingredients || {}),mr:e.target.value}}))}/>
            </div>
          </div>

{/* TOGGLES ROW */}
<div style={{display:'flex',flexDirection:'column',gap:'12px'}}>

  {/* VEG / NON-VEG SELECTOR */}
  <div>
    <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'10px',textTransform:'uppercase'}}>DISH TYPE *</label>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px'}}>
      <button type="button"
        onClick={() => setNewDish(prev => ({...prev, isVeg: true}))}
        style={{
          padding: '14px', borderRadius: '10px', cursor: 'pointer',
          border: newDish.isVeg === true ? '1px solid rgba(168,149,122,0.5)' : '1px solid rgba(211,191,162,0.16)',
          background: newDish.isVeg === true ? 'rgba(168,149,122,0.08)' : 'transparent',
          display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.15s'
        }}
      >
        {/* Veg symbol */}
        <div style={{
          width: '22px', height: '22px', border: `2px solid #a8957a`,
          borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, background: newDish.isVeg === true ? 'rgba(168,149,122,0.15)' : 'transparent'
        }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#a8957a' }} />
        </div>
        <div style={{textAlign:'left'}}>
          <div style={{fontSize:'0.75rem',fontWeight:'900',color: newDish.isVeg === true ? '#fff' : '#b4b4b4'}}>VEGETARIAN</div>
          <div style={{fontSize:'0.58rem',color:'#a6a6a6',marginTop:'2px'}}>No meat or eggs</div>
        </div>
        {newDish.isVeg === true && (
          <div style={{marginLeft:'auto',width:'16px',height:'16px',borderRadius:'50%',background:'rgba(168,149,122,0.2)',border:'1px solid #a8957a',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <div style={{width:'6px',height:'6px',borderRadius:'50%',background:'#a8957a'}}/>
          </div>
        )}
      </button>

      <button type="button"
        onClick={() => setNewDish(prev => ({...prev, isVeg: false}))}
        style={{
          padding: '14px', borderRadius: '10px', cursor: 'pointer',
          border: newDish.isVeg === false ? '1px solid rgba(154,90,42,0.5)' : '1px solid rgba(211,191,162,0.16)',
          background: newDish.isVeg === false ? 'rgba(154,90,42,0.06)' : 'transparent',
          display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.15s'
        }}
      >
        {/* Non-veg symbol */}
        <div style={{
          width: '22px', height: '22px', border: `2px solid #9a5a2a`,
          borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, background: newDish.isVeg === false ? 'rgba(154,90,42,0.12)' : 'transparent'
        }}>
          <div style={{ width: '0', height: '0',
            borderLeft: '5px solid transparent', borderRight: '5px solid transparent',
            borderBottom: '9px solid #9a5a2a'
          }} />
        </div>
        <div style={{textAlign:'left'}}>
          <div style={{fontSize:'0.75rem',fontWeight:'900',color: newDish.isVeg === false ? '#fff' : '#b4b4b4'}}>NON-VEGETARIAN</div>
          <div style={{fontSize:'0.58rem',color:'#a6a6a6',marginTop:'2px'}}>Contains meat or eggs</div>
        </div>
        {newDish.isVeg === false && (
          <div style={{marginLeft:'auto',width:'16px',height:'16px',borderRadius:'50%',background:'rgba(154,90,42,0.15)',border:'1px solid #9a5a2a',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <div style={{width:'6px',height:'6px',borderRadius:'50%',background:'#9a5a2a'}}/>
          </div>
        )}
      </button>
    </div>
  </div>

  {/* CHEF'S SPECIAL TOGGLE */}
  <div style={{
    display:'flex',justifyContent:'space-between',alignItems:'center',
    padding:'14px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',borderRadius:'10px'
  }}>
    <div>
      <div style={{fontSize:'0.72rem',fontWeight:'900',color:'#fff'}}>CHEF'S SPECIAL</div>
      <div style={{fontSize:'0.58rem',color:'#a6a6a6',marginTop:'3px'}}>Highlighted with Sparkle badge on customer menu</div>
    </div>
    <button type="button" onClick={()=>setNewDish(prev => ({...prev, isChefSpecial:!prev.isChefSpecial}))}
      style={{
        width:'40px',height:'22px',borderRadius:'11px',border:'none',cursor:'pointer',
        background:newDish.isChefSpecial?'#d3bfa2':'#171717',
        position:'relative',transition:'background 0.2s',flexShrink:0
      }}>
      <div style={{
        position:'absolute',top:'3px',
        left:newDish.isChefSpecial?'20px':'3px',
        width:'16px',height:'16px',borderRadius:'50%',
        background:newDish.isChefSpecial?'#070707':'#444',
        transition:'left 0.2s'
      }}/>
    </button>
  </div>

</div>

          {/* TAGS */}
          <div>
            <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>TAGS (optional, comma separated)</label>
            <input type="text" placeholder="e.g. bestseller, must-try, new"
              style={{width:'100%',padding:'11px 13px',background:'#070707',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}}
              value={newDish.tags} onChange={e=>setNewDish(prev => ({...prev, tags:e.target.value}))}/>
          </div>

          {/* ACTIONS */}
          <div style={{display:'flex',gap:'12px',marginTop:'8px',paddingTop:'20px',borderTop:'1px solid rgba(211,191,162,0.12)',position:'sticky',bottom:0,background:'#0c0c0c',paddingBottom:'6px',zIndex:2}}>
            <button type="button"
              onClick={()=>{setShowAddDishModal(false);setNewDish({name:'',name_mr:'',categoryId:'',price:'',priceHalf:'',priceFull:'',isVeg:false,isChefSpecial:false,isAvailable:true,ingredients:{en:'',mr:''},spicylevel:'',tags:'',_priceMode:'single'});}}
              style={styles.cancelBtn}>
              CANCEL
            </button>
            <button type="button"
              onClick={async()=>{
                if(!newDish.name?.trim()) return showNotif("Dish name is required","error");
                if(!newDish.categoryId) return showNotif("Select a category","error");
                const priceMode = newDish._priceMode || 'single';
                if(priceMode==='single' && !newDish.price) return showNotif("Price is required","error");
                if(priceMode==='half-full' && (!newDish.priceHalf||!newDish.priceFull)) return showNotif("Both Half and Full prices required","error");
                // "-50" / "abc" are truthy: dishes could be created with a negative or NaN price.
                if(priceMode==='single' && !(Number(newDish.price)>0)) return showNotif("Price must be greater than 0","error");
                if(priceMode==='half-full' && (!(Number(newDish.priceHalf)>0)||!(Number(newDish.priceFull)>0))) return showNotif("Half and Full prices must be greater than 0","error");
                if(pickupFiringRef.current.has('add-dish')) return; // a double-click created the dish twice
                pickupFiringRef.current.add('add-dish');
                try {
                  const payload = {
                    tenantId,
                    name: newDish.name.trim(),
                    name_mr: newDish.name_mr?.trim() || '',
                    categoryId: newDish.categoryId,
                    price: priceMode==='single' ? Number(newDish.price) : Number(newDish.priceFull),
                    priceHalf: priceMode==='half-full' ? Number(newDish.priceHalf) : null,
                    priceFull: priceMode==='half-full' ? Number(newDish.priceFull) : null,
                    isVeg: newDish.isVeg,
                    isChefSpecial: newDish.isChefSpecial,
                    isAvailable: true,
                    spicylevel: newDish.spicylevel || '',
                    allergens: newDish.allergens || [],
                    ingredients: {
                      en: newDish.ingredients.en ? newDish.ingredients.en.split(',').map(s=>s.trim()).filter(Boolean) : [],
                      mr: newDish.ingredients.mr ? newDish.ingredients.mr.split(',').map(s=>s.trim()).filter(Boolean) : []
                    },
                    tags: newDish.tags ? newDish.tags.split(',').map(s=>s.trim()).filter(Boolean) : []
                  };
                  await axios.post(`${BASE_URL}/menu`, payload);
                  showNotif(`${newDish.name} added to menu`,"success");
                  setShowAddDishModal(false);
setNewDish({name:'',name_mr:'',categoryId:'',price:'',priceHalf:'',priceFull:'',isVeg:true,isChefSpecial:false,isAvailable:true,ingredients:{en:'',mr:''},spicylevel:'',tags:'',_priceMode:'single'});                  fetchInitialData();
                  fetchManagementData();
                } catch(err) {
                  console.error(err);
                  showNotif(err?.response?.data?.error || "Failed to add dish","error");
                } finally { pickupFiringRef.current.delete('add-dish'); }
              }}
              style={{...styles.confirmBtn,flex:2,letterSpacing:'1px'}}>
              REGISTER DISH
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>

{/* DELETE DISH MODAL */}
<AnimatePresence>
  {pendingDeleteDish && (
    <div style={styles.modalBackdrop}>
      <motion.div initial={false} animate={{scale:1,opacity:1}} style={styles.confirmBox}>
        <div style={{display:'flex',justifyContent:'center',marginBottom:'20px'}}>
          <div style={{width:'50px',height:'50px',borderRadius:'50%',background:'rgba(138,112,77,0.1)',border:'1px solid rgba(138,112,77,0.2)',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <UtensilsCrossed size={22} color="#8a704d"/>
          </div>
        </div>
        <h3 style={{color:'#fff',margin:'0 0 10px',fontSize:'1.05rem',fontWeight:'900'}}>REMOVE DISH</h3>
        <p style={{color:'#b4b4b4',fontSize:'0.82rem',marginBottom:'8px',lineHeight:'1.5'}}>
          Permanently delete <b style={{color:'#d3bfa2'}}>{pendingDeleteDish.name}</b> from the menu?
        </p>
        <p style={{color:'#969696',fontSize:'0.72rem',marginBottom:'28px',lineHeight:'1.5'}}>
          This will remove the dish from customer menus immediately. Settled order history is unaffected.
        </p>
        <div style={{display:'flex',gap:'12px'}}>
          <button type="button" onClick={()=>setPendingDeleteDish(null)} style={styles.cancelBtn}>ABORT</button>
          <button type="button"
            onClick={async()=>{
              try {
                await axios.delete(`${BASE_URL}/menu-item/${pendingDeleteDish._id}`, { data: { tenantId } });
                setMenuItems(prev=>prev.filter(m=>m._id!==pendingDeleteDish._id));
                socket.emit("menu_change_detected",{tenantId,itemId:pendingDeleteDish._id,updateData:{...pendingDeleteDish,isAvailable:false,_deleted:true}});
                showNotif(`${pendingDeleteDish.name} removed from menu`,"success");
              } catch {
                showNotif("Failed to remove dish","error");
              } finally {
                setPendingDeleteDish(null);
              }
            }}
            style={{...styles.confirmBtn,background:'#8a704d',color:'#0c0c0c'}}>
            REMOVE
          </button>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>
      {/* DELETE STAFF MODAL */}
      <AnimatePresence>
        {pendingDeleteStaff && (
          <div style={styles.modalBackdrop}>
            <motion.div initial={false} animate={{scale:1,opacity:1}} style={styles.confirmBox}>
              <div style={{display:'flex',justifyContent:'center',color:'#c9aa88',marginBottom:'15px'}}><AlertTriangle size={32}/></div>
              <h3 style={{color:'#fff',margin:'0 0 10px',fontSize:'1.1rem',fontWeight:'900'}}>PERMANENT WIPEOUT</h3>
              <p style={{color:'#c2c2c2',fontSize:'0.85rem',marginBottom:'25px',lineHeight:'1.5'}}>
                Delete <b style={{color:'#fff'}}>{pendingDeleteStaff.name.split(' (')[0]}</b> and all their records?
              </p>
              <div style={{display:'flex',gap:'12px'}}>
                <button type="button" onClick={()=>setPendingDeleteStaff(null)} style={styles.cancelBtn}>ABORT</button>
            <button type="button" onClick={async()=>{
  if (wipingStaffId) return; // guard
  setWipingStaffId(pendingDeleteStaff._id);
  try {
    await axios.delete(`${BASE_URL}/staff/remove/${pendingDeleteStaff._id}`, { data: { tenantId } });
    setStaff(p=>p.filter(m=>m._id!==pendingDeleteStaff._id));
    setAttendanceLogs(p=>p.filter(l=>l.staffId!==pendingDeleteStaff._id));
    showNotif(`${pendingDeleteStaff.name.split(' (')[0]} removed`,"info");
    fetchManagementData();
  } catch { showNotif("Delete failed","error"); }
  finally { setWipingStaffId(null); setPendingDeleteStaff(null); }
}} 
disabled={!!wipingStaffId}
style={{
  ...styles.confirmBtn,
  background: wipingStaffId ? '#555' : '#c9aa88',
  color:'#fff',
  cursor: wipingStaffId ? 'not-allowed' : 'pointer',
  opacity: wipingStaffId ? 0.6 : 1
}}>
  {wipingStaffId ? 'REMOVING...' : 'PURGE'}
</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


<AnimatePresence>
  {assignTableModal && (
    <div style={styles.modalBackdrop}>
      <motion.div
        initial={false}
        animate={{ scale: 1,    opacity: 1, y: 0  }}
        style={{ ...styles.confirmBox, width: '480px', textAlign: 'left', padding: '0', overflow: 'hidden' }}
      >
        {/* Modal header */}
        <div style={{ padding: '24px 28px', borderBottom: '1px solid rgba(211,191,162,0.12)', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(211,191,162,0.07)', border: '1px solid rgba(211,191,162,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <TableProperties size={18} color="#d3bfa2" />
            </div>
            <div>
              <h3 style={{ color: '#fff', margin: 0, fontSize: '1rem', fontWeight: '900', letterSpacing: '0.3px' }}>ASSIGN TABLE</h3>
              <div style={{ fontSize: '0.62rem', color: '#a6a6a6', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: '#d3bfa2', fontWeight: '800' }}>{assignTableModal.customerName}</span>
                <span>·</span>
                <Users size={10} color="#b4b4b4" />
                <span>{assignTableModal.partySize} pax</span>
                {assignTableModal.items?.length > 0 && (
                  <>
                    <span>·</span>
                    <UtensilsCrossed size={10} color="#b4b4b4" />
                    <span>{assignTableModal.items.length} items pre-ordered</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
 
        {/* Pre-order summary */}
        {assignTableModal.items?.length > 0 && (
          <div style={{ margin: '16px 28px 0', padding: '12px 14px', background: '#070707', border: '1px solid rgba(211,191,162,0.08)', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <ArrowRightCircle size={12} color="#8a704d" />
              <span style={{ fontSize: '0.56rem', color: '#8a704d', fontWeight: '900', letterSpacing: '1px', textTransform: 'uppercase' }}>Pre-order fires to KDS immediately on assign</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: '#c2c2c2', lineHeight: 1.7 }}>
              {assignTableModal.items.map(i => `${i.quantity}× ${i.name}`).join('  ·  ')}
            </div>
            <div style={{ textAlign: 'right', marginTop: '6px', fontSize: '0.7rem', fontWeight: '900', color: '#8a704d' }}>
              ₹{(Number(assignTableModal.totalAmount) || 0).toLocaleString()}
            </div>
          </div>
        )}
 
        {/* Instruction */}
        <div style={{ padding: '14px 28px 10px' }}>
          <p style={{ margin: 0, fontSize: '0.68rem', color: '#969696', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Hash size={11} color="#969696" />
            Select a free table below — occupied tables are disabled
          </p>
        </div>
 
        {/* Table grid */}
        <div style={{ padding: '8px 28px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
            {Array.from({ length: tableCount }, (_, idx) => idx + 1).map(n => {
              const id   = n.toString();
              const isOcc = occupiedTables.includes(id);
              return (
                <button type="button"
                  key={n}
                  disabled={isOcc}
onClick={async () => {
  try {
    if (assignTableModal._fromReservation) {
      // ── RESERVATION PATH ──
      const res = await axios.patch(`${BASE_URL}/reservations/${assignTableModal._id}`, {
        tenantId,
        status: 'seated',
        assignedTable: id
      });

      if (res.data?.success) {
        setAssignTableModal(null);
        fetchCounterQueue();
        fetchInitialData(); // refresh orders — KDS gets the pre-order if any

        // If server created an order from pre-order items, notify
        if (res.data?.order) {
          showNotif(
            `T${n} assigned to ${assignTableModal.customerName} — pre-order firing to KDS`,
            'success'
          );
        } else {
          showNotif(`T${n} assigned to ${assignTableModal.customerName}`, 'success');
        }
      } else {
        showNotif(res.data?.error || 'Assignment failed', 'error');
      }
    } else {
      // ── WAITLIST PATH (unchanged) ──
      const res = await axios.patch(`${BASE_URL}/waitlist/${assignTableModal._id}/assign`, {
        tableNumber: id,
        tenantId
      });
      if (res.data?.success) {
        setAssignTableModal(null);
        fetchCounterQueue();
        fetchInitialData();
        showNotif(
          res.data.order
            ? `T${n} assigned to ${assignTableModal.customerName} — order firing to KDS`
            : `T${n} assigned to ${assignTableModal.customerName}`,
          'success'
        );
      } else {
        showNotif(res.data?.error || 'Assignment failed', 'error');
      }
    }
  } catch (err) {
    // The server refuses a table another party holds. Ask the operator before overriding it, then retry once with force.
    if (err.response?.data?.code === 'TABLE_OCCUPIED') {
      setConfirmModal({
        show: true,
        title: `T${id} is still in use`,
        subtitle: `${err.response.data.error} Seat ${assignTableModal?.customerName || 'this party'} here anyway?`,
        onConfirm: async () => {
          try {
            const forced = assignTableModal._fromReservation
              ? await axios.patch(`${BASE_URL}/reservations/${assignTableModal._id}`, { tenantId, status: 'seated', assignedTable: id, force: true })
              : await axios.patch(`${BASE_URL}/waitlist/${assignTableModal._id}/assign`, { tableNumber: id, tenantId, force: true });
            if (forced.data?.success) {
              setAssignTableModal(null);
              fetchCounterQueue();
              fetchInitialData();
              showNotif(`T${id} assigned to ${assignTableModal.customerName}`, 'success');
            }
          } catch (e2) {
            showNotif(e2.response?.data?.error || 'Failed to assign table', 'error');
          }
        }
      });
      return;
    }
    console.error('Assign error:', err.response?.data || err.message);
    showNotif(
      err.response?.data?.error || err.message || 'Failed to assign table',
      'error'
    );
  }
}}
        style={{
                    padding: '16px 8px', borderRadius: '12px', cursor: isOcc ? 'not-allowed' : 'pointer',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
                    transition: 'all 0.15s',
                    background: isOcc ? '#0d0d0d' : 'rgba(211,191,162,0.05)',
                    border: isOcc ? '1px solid rgba(211,191,162,0.12)' : '1px solid rgba(211,191,162,0.18)',
                    opacity: isOcc ? 0.35 : 1,
                    color: isOcc ? '#8a8a8a' : '#d3bfa2',
                  }}
                  onMouseEnter={e => { if (!isOcc) { e.currentTarget.style.background = 'rgba(211,191,162,0.12)'; e.currentTarget.style.borderColor = 'rgba(211,191,162,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}}
                  onMouseLeave={e => { if (!isOcc) { e.currentTarget.style.background = 'rgba(211,191,162,0.05)'; e.currentTarget.style.borderColor = 'rgba(211,191,162,0.18)'; e.currentTarget.style.transform = 'none'; }}}
                >
                  <span style={{ fontSize: '1rem', fontWeight: '900', fontFamily: 'monospace', lineHeight: 1 }}>
                    {n}
                  </span>
                  <span style={{ fontSize: '0.46rem', fontWeight: '900', letterSpacing: '1px', color: isOcc ? '#969696' : '#b4b4b4', textTransform: 'uppercase' }}>
                    {isOcc ? 'OCCUPIED' : 'FREE'}
                  </span>
                  {!isOcc && (
                    <span style={{ marginTop: '2px' }}>
                      <CircleDot size={7} color="rgba(211,191,162,0.3)" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
 
        {/* Footer */}
        <div style={{ padding: '16px 28px', borderTop: '1px solid rgba(211,191,162,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CircleDot size={10} color="#a6a6a6" />
            <span style={{ fontSize: '0.58rem', color: '#969696', fontWeight: '700' }}>
              {Array.from({ length: tableCount }, (_, i) => (i + 1).toString()).filter(id => !occupiedTables.includes(id)).length} tables free
            </span>
          </div>
          <button type="button" onClick={() => setAssignTableModal(null)} style={{
            padding: '10px 22px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)',
            color: '#a6a6a6', borderRadius: '10px', fontSize: '0.64rem', fontWeight: '900', cursor: 'pointer'
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.24)'; e.currentTarget.style.color = '#c2c2c2'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#a6a6a6'; }}
          >
            CANCEL
          </button>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>

<AnimatePresence>
  {pinPrompt && (
    <div role="dialog" aria-modal="true" aria-label="Manager approval" style={{ position: 'fixed', inset: 0, zIndex: 100000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: 'min(92vw, 340px)', background: '#111', border: '1px solid rgba(211,191,162,0.35)', borderRadius: 16, padding: 20, color: '#fff' }}>
        <div style={{ fontWeight: 800, letterSpacing: 1, fontSize: '0.8rem', color: '#d3bfa2', marginBottom: 6 }}>MANAGER APPROVAL</div>
        <div style={{ fontSize: '0.8rem', opacity: 0.85, marginBottom: 12 }}>{pinPrompt.message}</div>
        <input type="password" inputMode="numeric" autoComplete="off" autoFocus maxLength={8} aria-label="Manager PIN" value={pinValue}
          onChange={e => setPinValue(e.target.value.replace(/\D/g, ''))}
          onKeyDown={e => { if (e.key === 'Enter' && pinValue.length >= 4) closePinPrompt(pinValue); if (e.key === 'Escape') closePinPrompt(null); }}
          style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: 10, border: '1px solid rgba(211,191,162,0.3)', background: '#090909', color: '#fff', fontSize: '1.2rem', letterSpacing: 6, textAlign: 'center' }} />
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <button type="button" onClick={() => closePinPrompt(null)} style={{ flex: 1, padding: '11px', borderRadius: 10, background: 'transparent', color: '#ccc', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer' }}>Cancel</button>
          <button type="button" disabled={pinValue.length < 4} onClick={() => closePinPrompt(pinValue)} style={{ flex: 1, padding: '11px', borderRadius: 10, background: '#d3bfa2', color: '#111', border: 'none', fontWeight: 800, cursor: pinValue.length < 4 ? 'not-allowed' : 'pointer', opacity: pinValue.length < 4 ? 0.5 : 1 }}>Approve</button>
        </div>
      </div>
    </div>
  )}

  {activeAggregatorPopup && (
    <motion.div
      initial={false} animate={{ opacity: 1 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(8,8,10,0.7)', zIndex: 9500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
    >
      <motion.div
        initial={false} animate={{ scale: 1, opacity: 1 }}
        style={{
          background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.25)',
          borderTop: `4px solid ${activeAggregatorPopup.platform === 'zomato' ? '#cb202d' : activeAggregatorPopup.source === 'delivery' ? '#d3bfa2' : '#fc8019'}`,
          borderRadius: '22px', padding: activeAggregatorPopup.source === 'delivery' ? '22px 22px 18px' : '32px', width: '100%', maxWidth: '460px',
          boxShadow: '0 0 60px rgba(211,191,162,0.08)'
        }}
      >
        {/* Platform badge + pulsing alert */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <motion.div
              animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}
              style={{
                width: '12px', height: '12px', borderRadius: '50%',
                background: activeAggregatorPopup.platform === 'zomato' ? '#cb202d' : '#fc8019'
              }}
            />
            <span style={{ fontSize: '0.65rem', fontWeight: '900', letterSpacing: '2px', color: '#888', textTransform: 'uppercase' }}>
              New Order
            </span>
          </div>
          <span style={{
            padding: '5px 14px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '900',
            background: activeAggregatorPopup.platform === 'zomato' ? 'rgba(203,32,45,0.15)' : 'rgba(252,128,25,0.15)',
            color: activeAggregatorPopup.platform === 'zomato' ? '#cb202d' : '#fc8019',
            border: `1px solid ${activeAggregatorPopup.platform === 'zomato' ? 'rgba(203,32,45,0.3)' : 'rgba(252,128,25,0.3)'}`
          }}>
            {activeAggregatorPopup.platform?.toUpperCase()}
          </span>
        </div>

        {/* Customer */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: '900', color: '#fff' }}>
            {activeAggregatorPopup.customerName || 'Online Customer'}
          </div>
          {activeAggregatorPopup.customerPhone && (
            <div style={{ fontSize: '0.7rem', color: '#b4b4b4', marginTop: '2px' }}>{activeAggregatorPopup.customerPhone}</div>
          )}
          {activeAggregatorPopup.source === 'delivery' && activeAggregatorPopup.deliveryInfo && (() => {
            const di = activeAggregatorPopup.deliveryInfo; const pay = { cod: 'Cash on delivery', upi_delivery: 'UPI on delivery', upi_now: 'UPI (pay now)' }[di.payment?.method] || '';
            return (
              <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 12, background: 'rgba(211,191,162,0.07)', border: '1px solid rgba(211,191,162,0.18)', fontSize: '0.74rem', lineHeight: 1.45, color: '#e8dfcf' }}>
                <div><b style={{ color: '#d3bfa2', fontSize: '0.6rem', letterSpacing: 1.2 }}>DELIVER TO</b></div>
                <div style={{ fontWeight: 700 }}>{di.address?.line}{di.address?.landmark ? ` · ${di.address.landmark}` : ''}</div>
                <div style={{ color: '#b4b4b4', marginTop: 4 }}>{[pay, di.distanceKm != null ? `${di.distanceKm} km` : '', di.etaMin ? `about ${di.etaMin >= 60 ? `${Math.floor(di.etaMin / 60)} h${di.etaMin % 60 ? ` ${di.etaMin % 60} min` : ''}` : `${di.etaMin} min`}` : ''].filter(Boolean).join(' · ')}</div>
                {di.notes ? <div style={{ color: '#e0a45a', marginTop: 4 }}>Note: {di.notes}</div> : null}
              </div>
            );
          })()}
        </div>

        {/* Items */}
        <div style={{ background: '#070707', border: '1px solid rgba(211,191,162,0.16)', borderRadius: '12px', padding: '14px 16px', marginBottom: '18px', maxHeight: '180px', overflowY: 'auto' }} className="custom-scroll">
          {(activeAggregatorPopup.items || []).map((it, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < activeAggregatorPopup.items.length - 1 ? '1px solid rgba(211,191,162,0.12)' : 'none' }}>
              <span style={{ fontSize: '0.78rem', color: '#ccc', fontWeight: '700' }}>{it.quantity}× {it.name}</span>
              <span style={{ fontSize: '0.78rem', color: '#888', fontWeight: '700' }}>₹{it.subtotal}</span>
            </div>
          ))}
        </div>

        {/* Total */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', padding: '0 4px' }}>
          <span style={{ fontSize: '0.7rem', color: '#b4b4b4', fontWeight: '800', letterSpacing: '0.5px' }}>ORDER TOTAL</span>
          <span style={{ fontSize: '1.3rem', fontWeight: '900', color: '#d3bfa2' }}>₹{activeAggregatorPopup.grandTotal?.toLocaleString()}</span>
        </div>

        {/* Why would this order be rejected? Recorded with the rejection. */}
        <div style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="agg-reject-reason" style={{ whiteSpace: 'nowrap', fontSize: '0.65rem', color: '#b4b4b4', fontWeight: 800, letterSpacing: '0.5px' }}>IF REJECTED, WHY?</label>
          <select id="agg-reject-reason" value={aggRejectReason} onChange={e => setAggRejectReason(e.target.value)}
            style={{ flex: 1, padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', color: 'inherit', border: '1px solid #3a2a1c', fontSize: '0.75rem' }}>
            {['Kitchen too busy', 'Item out of stock', 'Closing soon', 'Duplicate / test order', 'Price or menu mismatch', 'Other'].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button"
            onClick={() => handleAggregatorReject(activeAggregatorPopup)}
            style={{ flex: 1, padding: '14px', background: 'transparent', border: '1px solid #3a2a1c', color: '#9a5a2a', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.5px' }}
          >
            REJECT
          </button>
          <button type="button"
            onClick={() => handleAggregatorAccept(activeAggregatorPopup)}
            style={{ flex: 2, padding: '14px', background: 'linear-gradient(135deg,#d3bfa2,#bda88a)', border: 'none', color: '#0c0c0c', borderRadius: '12px', fontSize: '0.78rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.5px' }}
          >
            ACCEPT & SEND TO KITCHEN
          </button>
        </div>

        {/* Queue indicator if more are waiting */}
        {incomingAggregatorOrders.length > 1 && (
          <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.62rem', color: '#a6a6a6', fontWeight: '700' }}>
            +{incomingAggregatorOrders.length - 1} more order{incomingAggregatorOrders.length - 1 > 1 ? 's' : ''} waiting
          </div>
        )}
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>

      {/* SALARY EDIT MODAL */}
<AnimatePresence>
  {payPrompt && (
    <div style={styles.modalBackdrop}>
      <motion.div initial={false} animate={{scale:1,opacity:1}} style={{...styles.confirmBox, width:'400px', textAlign:'left'}}>
        <div style={{fontSize:'0.55rem',color:'#d9c8a6',fontWeight:'900',letterSpacing:'2px',marginBottom:'6px'}}>PAYROLL</div>
        <div style={{fontFamily:"'Playfair Display', serif",fontSize:'1.05rem',color:'#F0EDE8',marginBottom:'6px'}}>Pay {payPrompt.name}</div>
        <div style={{fontSize:'0.7rem',color:'#a6a6a6',marginBottom:'18px',lineHeight:1.5}}>
          {payPrompt.workDays} days worked in {payPrompt.monthLabel}. The amount is calculated by the server from the base salary and attendance.
          Estimate: <span style={{fontFamily:'monospace',color:'#d3bfa2'}}>{Number(payPrompt.estimate || 0).toLocaleString()}</span>
        </div>
        <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'1px',display:'block',marginBottom:'6px'}}>OPERATOR PASSWORD</label>
        <input type="password" autoFocus value={payPassword} onChange={e => setPayPassword(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && payPassword && !payBusy) document.getElementById('pay-confirm-btn')?.click(); }}
          style={{width:'100%',boxSizing:'border-box',padding:'11px 12px',background:'#0b0c0e',border:'1px solid rgba(217,200,166,0.24)',borderRadius:'10px',color:'#F0EDE8',fontSize:'0.85rem',outline:'none'}} />
        <div style={{display:'flex',gap:'10px',marginTop:'18px'}}>
          <button type="button" onClick={() => { setPayPrompt(null); setPayPassword(''); }}
            style={{flex:1,padding:'11px',borderRadius:'10px',background:'transparent',border:'1px solid rgba(217,200,166,0.2)',color:'#b4b4b4',cursor:'pointer',fontWeight:'900',fontSize:'0.7rem'}}>CANCEL</button>
          <button id="pay-confirm-btn" type="button" disabled={!payPassword || payBusy}
            onClick={async () => {
              if (!payPassword || payBusy) return;
              setPayBusy(true);
              try {
                await axios.post(`${BASE_URL}/staff/salary/mark-paid`, { tenantId, staffId: payPrompt.staffId, month: payPrompt.monthStr, authPassword: payPassword });
                showNotif(`${payPrompt.name} salary marked paid`, 'success');
                setPayPrompt(null); setPayPassword('');
                const prefix2 = viewDate.getFullYear() + '-' + String(viewDate.getMonth() + 1).padStart(2, '0');
                fetchMonthlySalary(prefix2);
              } catch (err) {
                // Wrong password keeps the dialog open so the operator can retry; other errors are shown and the dialog closes.
                showNotif(err.response?.data?.error || 'Could not mark salary paid', 'error');
                if (err.response?.status !== 403) { setPayPrompt(null); setPayPassword(''); }
              } finally { setPayBusy(false); }
            }}
            style={{flex:2,padding:'11px',borderRadius:'10px',border:'none',background:'linear-gradient(135deg,#d3bfa2,#d9c8a6)',color:'#0c0c0c',cursor: (!payPassword || payBusy) ? 'not-allowed' : 'pointer',opacity: (!payPassword || payBusy) ? 0.6 : 1,fontWeight:'900',fontSize:'0.7rem',letterSpacing:'0.5px'}}>
            {payBusy ? 'PAYING...' : 'CONFIRM PAYMENT'}
          </button>
        </div>
      </motion.div>
    </div>
  )}
  {salaryEditModal && (
    <div style={styles.modalBackdrop}>
      <motion.div
        initial={false} animate={{scale:1,opacity:1}}
        style={{...styles.confirmBox, width:'400px', textAlign:'left'}}
      >
        {/* HEADER */}
        <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'8px'}}>
          <div style={{
            width:'36px',height:'36px',borderRadius:'10px',
            background:'rgba(211,191,162,0.08)',border:'1px solid rgba(211,191,162,0.15)',
            display:'flex',alignItems:'center',justifyContent:'center',color:'#d3bfa2',fontSize:'1rem'
          }}>₹</div>
          <div>
            <h3 style={{color:'#fff',margin:0,fontSize:'1rem',fontWeight:'900'}}>EDIT BASE SALARY</h3>
            <div style={{fontSize:'0.62rem',color:'#b4b4b4',marginTop:'2px'}}>{salaryEditModal.name}</div>
          </div>
        </div>

        <p style={{fontSize:'0.7rem',color:'#a6a6a6',marginBottom:'20px',lineHeight:'1.6',borderLeft:'2px solid rgba(211,191,162,0.16)',paddingLeft:'10px'}}>
          Changing base salary requires authorization.<br/>

        </p>

        {/* NEW SALARY */}
        <div style={{marginBottom:'16px'}}>
          <label style={{fontSize:'0.55rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>
            NEW BASE SALARY (₹)
          </label>
          <input
            type="number"
            value={salaryEditValue}
            onChange={e => setSalaryEditValue(e.target.value)}
            placeholder="e.g. 28000"
            style={{
              width:'100%',padding:'12px 14px',background:'#070707',
              border:'1px solid rgba(211,191,162,0.2)',color:'#fff',
              borderRadius:'8px',fontSize:'0.9rem',fontWeight:'900',
              outline:'none',boxSizing:'border-box'
            }}
          />
          <div style={{fontSize:'0.6rem',color:'#969696',marginTop:'4px'}}>
            Current: ₹{Number(salaryEditModal.currentSalary).toLocaleString()}/mo
          </div>
        </div>

        {/* PASSWORD */}
        <div style={{marginBottom:'24px'}}>
          <label style={{fontSize:'0.55rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'0.8px',display:'block',marginBottom:'7px',textTransform:'uppercase'}}>
            AUTHORIZATION PASSWORD *
          </label>
          <input
            type="password"
            value={salaryEditPassword}
            onChange={e => setSalaryEditPassword(e.target.value)}

            style={{
              width:'100%',padding:'12px 14px',background:'#070707',
              border:'1px solid rgba(211,191,162,0.2)',color:'#fff',
              borderRadius:'8px',fontSize:'0.85rem',outline:'none',boxSizing:'border-box'
            }}
          />
        </div>

        <div style={{display:'flex',gap:'12px'}}>
          <button type="button"
            onClick={() => {setSalaryEditModal(null); setSalaryEditPassword('');}}
            style={styles.cancelBtn}
          >
            CANCEL
          </button>
          <button type="button"
            onClick={async () => {
              // The operator password is checked on the server; the browser no longer decides it.
              if (!salaryEditPassword) {
                showNotif('Enter your operator password to change a salary', 'error');
                return;
              }
              if (!salaryEditValue || Number(salaryEditValue) <= 0) {
                showNotif('Enter a valid salary amount', 'error');
                return;
              }
              try {
                // Update base salary on staff record
                await axios.patch(`${BASE_URL}/staff/salary-status/${salaryEditModal.staffId}`, {
                  tenantId,
                  baseSalary: Number(salaryEditValue),
                  authPassword: salaryEditPassword
                });
                // Also update the monthly salary record for current month
                const monthStr = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
                // A month that is already PAID keeps its paid amount: only the base salary (future months) changes.
                const monthRec = monthlySalaryRecords.find(r => r.staffId?.toString() === salaryEditModal.staffId?.toString() && r.monthStr === monthStr);
                const monthAlreadyPaid = !!(monthRec?.paidAt || monthRec?.status === 'Paid');
                if (!monthAlreadyPaid) {
                  await axios.patch(`${BASE_URL}/staff/salary/${tenantId}/${salaryEditModal.staffId}/${monthStr}`, {
                    baseSalary: Number(salaryEditValue),
                    authPassword: salaryEditPassword
                  });
                }
                showNotif(monthAlreadyPaid
                  ? `${salaryEditModal.name} base salary set to ₹${Number(salaryEditValue).toLocaleString()} — from next month. This month's paid amount is unchanged.`
                  : `${salaryEditModal.name} salary updated to ₹${Number(salaryEditValue).toLocaleString()}`);
                setSalaryEditModal(null);
                setSalaryEditPassword('');
                fetchManagementData();
                fetchMonthlySalary(monthStr);
              } catch (err) {
                showNotif(err?.response?.data?.error || 'Failed to update salary', 'error');
              }
            }}
            style={{...styles.confirmBtn, flex: 2}}
          >
            AUTHORIZE & SAVE
          </button>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>
<AnimatePresence>
  {purchaseOrderModal && (
    <>
      {/* Backdrop */}
      <motion.div
        initial={false} animate={{ opacity: 0.65 }}
        onClick={() => setPurchaseOrderModal(null)}
        style={{ position: 'fixed', inset: 0, background: '#070707', zIndex: 9200 }}
      />

      {/* Centering + scroll wrapper — kept transform-free so it doesn't fight
          framer-motion's own transform on the modal below (mixing a manual
          `transform: translate(-50%,-50%)` with animate={{scale,y}} makes
          framer-motion silently overwrite the centering offset, which is why
          this used to render off-screen toward the bottom). */}
      <div
        onClick={() => setPurchaseOrderModal(null)}
        style={{ position: 'fixed', inset: 0, zIndex: 9201, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', overflowY: 'auto' }}
      >
      {/* Modal */}
      <motion.div
        onClick={e => e.stopPropagation()}
        initial={false}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        style={{
          width: '520px', maxWidth: '95vw', maxHeight: 'calc(90vh - 48px)', overflowY: 'auto',
          background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(184,162,131,0.3)',
          borderRadius: '18px', margin: 'auto',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(184,162,131,0.1)'
        }}
      >
        {/* Modal header */}
        <div style={{
          padding: '22px 24px 18px',
          borderBottom: '1px solid rgba(211,191,162,0.12)',
          background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',
          borderRadius: '18px 18px 0 0',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <ShoppingCart size={16} color="#b8a283"/>
              <span style={{ fontSize: '0.58rem', color: '#b8a283', fontWeight: '900', letterSpacing: '2px' }}>
                PURCHASE ORDER GENERATOR
              </span>
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: '900', color: '#fff' }}>
              {purchaseOrderModal.item?.itemName}
            </div>
            <div style={{ fontSize: '0.65rem', color: '#b4b4b4', marginTop: '2px' }}>
              Current stock: {purchaseOrderModal.item?.currentStock} {purchaseOrderModal.item?.unit}
              {purchaseOrderModal.daysLeft !== null && purchaseOrderModal.daysLeft !== undefined && (
                <span style={{ color: '#b8a283', marginLeft: '8px' }}>
                  · {purchaseOrderModal.daysLeft}d remaining
                </span>
              )}
            </div>
          </div>
          <button type="button" onClick={() => setPurchaseOrderModal(null)} style={{
            background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)',
            color: '#b4b4b4', padding: '7px', borderRadius: '8px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <X size={15}/>
          </button>
        </div>

        <div style={{ padding: '20px 24px' }}>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginBottom: '20px' }}>
            {[
              { l: 'AVG DAILY USAGE', v: purchaseOrderModal.proc?.avgDailyUsage > 0 ? `${purchaseOrderModal.proc.avgDailyUsage} ${purchaseOrderModal.item?.unit}/day` : 'No data' },
              { l: 'LAST BUY PRICE', v: purchaseOrderModal.lastPrice > 0 ? `₹${purchaseOrderModal.lastPrice.toFixed(2)}/${purchaseOrderModal.item?.unit}` : 'Not recorded' },
              { l: 'ESTIMATED COST', v: (purchaseOrderModal.lastPrice > 0 && Number(purchaseOrderModal.customQty) > 0) ? `₹${(purchaseOrderModal.lastPrice * Number(purchaseOrderModal.customQty)).toFixed(0)}` : '—' },
            ].map(s => (
              <div key={s.l} style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', borderRadius: '10px', padding: '12px' }}>
                <div style={{ fontSize: '0.5rem', color: '#a6a6a6', fontWeight: '900', letterSpacing: '1px', marginBottom: '4px' }}>{s.l}</div>
                <div style={{ fontSize: '0.82rem', fontWeight: '900', color: '#d3bfa2' }}>{s.v}</div>
              </div>
            ))}
          </div>

          {/* Editable fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>

            {/* Quantity */}
            <div>
              <label style={{
                fontSize: '0.52rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px',
                textTransform: 'uppercase', display: 'block', marginBottom: '6px'
              }}>
                ORDER QUANTITY ({purchaseOrderModal.item?.unit})
                <span style={{ color: '#b8a283', marginLeft: '6px', fontWeight: '700' }}>
                  — Suggested based on 30-day usage
                </span>
              </label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="number"
                  value={purchaseOrderModal.customQty}
                  onChange={e => setPurchaseOrderModal(p => ({ ...p, customQty: e.target.value, copySuccess: false }))}
                  style={{
                    flex: 1, padding: '10px 14px',
                    background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(184,162,131,0.35)',
                    color: '#fff', borderRadius: '9px', fontSize: '0.9rem',
                    fontWeight: '900', outline: 'none', fontFamily: 'monospace'
                  }}
                />
                <span style={{ fontSize: '0.75rem', color: '#b4b4b4', fontWeight: '700' }}>{purchaseOrderModal.item?.unit}</span>
              </div>
              {/* Quick quantity buttons */}
              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                {(() => {
                  const base = purchaseOrderModal.suggestedQty || 100;
                  return [Math.round(base * 0.5), base, Math.round(base * 1.5), Math.round(base * 2)].map(qty => (
                    <button type="button"
                      key={qty}
                      onClick={() => setPurchaseOrderModal(p => ({ ...p, customQty: String(qty), copySuccess: false }))}
                      style={{
                        padding: '4px 10px', borderRadius: '5px', cursor: 'pointer',
                        background: purchaseOrderModal.customQty === String(qty) ? 'rgba(184,162,131,0.2)' : '#121212',
                        border: `1px solid ${purchaseOrderModal.customQty === String(qty) ? 'rgba(184,162,131,0.5)' : 'rgba(211,191,162,0.16)'}`,
                        color: purchaseOrderModal.customQty === String(qty) ? '#b8a283' : '#b4b4b4',
                        fontSize: '0.62rem', fontWeight: '800', fontFamily: 'monospace'
                      }}
                    >
                      {qty} {purchaseOrderModal.item?.unit}
                    </button>
                  ));
                })()}
              </div>
            </div>

            {/* Vendor */}
            <div>
              <label style={{
                fontSize: '0.52rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px',
                textTransform: 'uppercase', display: 'block', marginBottom: '6px'
              }}>
                VENDOR / SUPPLIER
                {purchaseOrderModal.lastVendor && (
                  <span style={{ color: '#8a704d', marginLeft: '6px', fontWeight: '700' }}>
                    — last used: {purchaseOrderModal.lastVendor}
                  </span>
                )}
              </label>
              <input
                type="text"
                value={purchaseOrderModal.customVendor}
                onChange={e => setPurchaseOrderModal(p => ({ ...p, customVendor: e.target.value, copySuccess: false }))}
                placeholder="e.g. Rajesh Traders, Mumbai Market, etc."
                style={{
                  width: '100%', padding: '10px 14px',
                  background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.24)',
                  color: '#fff', borderRadius: '9px', fontSize: '0.82rem',
                  outline: 'none', fontFamily: 'inherit'
                }}
              />
            </div>
          </div>

          {/* ── PURCHASE ORDER PREVIEW ── */}
          <div style={{
            background: '#070707', border: '1px solid rgba(184,162,131,0.2)',
            borderRadius: '12px', padding: '18px', marginBottom: '16px',
            fontFamily: 'monospace'
          }}>
            <div style={{ fontSize: '0.52rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '2px', marginBottom: '14px' }}>
              PURCHASE ORDER PREVIEW
            </div>

            {/* PO content — this is what gets copied */}
            <div id="po-preview-content" style={{ fontSize: '0.78rem', color: '#d3bfa2', lineHeight: 2 }}>
              {(() => {
                const item     = purchaseOrderModal.item;
                const qty      = Number(purchaseOrderModal.customQty) || 0;
                const vendor   = purchaseOrderModal.customVendor || '—';
                const price    = purchaseOrderModal.lastPrice || 0;
                const total    = price > 0 ? (price * qty).toFixed(0) : '—';
                const today    = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
                const deadline = (() => {
                  const d = new Date();
                  d.setDate(d.getDate() + Math.max(1, Math.min(purchaseOrderModal.daysLeft || 3, 3)));
                  return d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' });
                })();

                const lines = [
                  `PURCHASE ORDER`,
                  `Date: ${today}`,
                  `─────────────────────────────`,
                  `From: ${tenantConfig?.name || tenantId}`,
                  `To:   ${vendor}`,
                  `─────────────────────────────`,
                  `Item:     ${item?.itemName}`,
                  `Quantity: ${qty} ${item?.unit}`,
                  price > 0 ? `Rate:     ₹${price.toFixed(2)} / ${item?.unit}` : null,
                  price > 0 && qty > 0 ? `Total:    ₹${total}` : null,
                  `─────────────────────────────`,
                  `Current Stock: ${item?.currentStock} ${item?.unit}`,
                  purchaseOrderModal.proc?.avgDailyUsage > 0 ? `Daily Usage:   ${purchaseOrderModal.proc.avgDailyUsage} ${item?.unit}/day` : null,
                  purchaseOrderModal.daysLeft !== null && purchaseOrderModal.daysLeft !== undefined ? `Runs out in:   ~${purchaseOrderModal.daysLeft} day${purchaseOrderModal.daysLeft !== 1 ? 's' : ''}` : null,
                  `Needed by:     ${deadline}`,
                  `─────────────────────────────`,
                  `Generated via Pratyeksha POS`,
                ].filter(Boolean);

                return lines.map((line, i) => (
                  <div key={i} style={{
                    color: line.startsWith('PURCHASE ORDER') ? '#b8a283'
                      : line.startsWith('─') ? '#8a8a8a'
                      : line.startsWith('Item:') || line.startsWith('Quantity:') || line.startsWith('Total:') ? '#fff'
                      : '#a89f90'
                  }}>
                    {line}
                  </div>
                ));
              })()}
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            {/* COPY button */}
            <button type="button"
              onClick={() => {
                const item     = purchaseOrderModal.item;
                const qty      = Number(purchaseOrderModal.customQty) || 0;
                const vendor   = purchaseOrderModal.customVendor || '—';
                const price    = purchaseOrderModal.lastPrice || 0;
                const total    = price > 0 ? (price * qty).toFixed(0) : '—';
                const today    = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
                const deadline = (() => {
                  const d = new Date();
                  d.setDate(d.getDate() + Math.max(1, Math.min(purchaseOrderModal.daysLeft || 3, 3)));
                  return d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' });
                })();

                const text = [
                  `PURCHASE ORDER`,
                  `Date: ${today}`,
                  `─────────────────────────────`,
                  `From: ${tenantConfig?.name || tenantId}`,
                  `To:   ${vendor}`,
                  `─────────────────────────────`,
                  `Item:     ${item?.itemName}`,
                  `Quantity: ${qty} ${item?.unit}`,
                  price > 0 ? `Rate:     ₹${price.toFixed(2)} / ${item?.unit}` : null,
                  price > 0 && qty > 0 ? `Total:    ₹${total}` : null,
                  `─────────────────────────────`,
                  `Current Stock: ${item?.currentStock} ${item?.unit}`,
                  purchaseOrderModal.proc?.avgDailyUsage > 0 ? `Daily Usage:   ${purchaseOrderModal.proc.avgDailyUsage} ${item?.unit}/day` : null,
                  purchaseOrderModal.daysLeft !== null && purchaseOrderModal.daysLeft !== undefined ? `Runs out in:   ~${purchaseOrderModal.daysLeft} day${purchaseOrderModal.daysLeft !== 1 ? 's' : ''}` : null,
                  `Needed by:     ${deadline}`,
                  `─────────────────────────────`,
                  `Generated via Pratyeksha POS`,
                ].filter(Boolean).join('\n');

                (navigator.clipboard?.writeText ? navigator.clipboard.writeText(text) : Promise.reject(new Error('no clipboard API'))).then(() => {
                  setPurchaseOrderModal(p => p ? ({ ...p, copySuccess: true }) : null);
                  setTimeout(() => setPurchaseOrderModal(p => p ? { ...p, copySuccess: false } : null), 3000);
                }).catch(() => {
                  // Fallback for browsers without clipboard API
                  const el = document.createElement('textarea');
                  el.value = text;
                  document.body.appendChild(el);
                  el.select();
                  document.execCommand('copy');
                  document.body.removeChild(el);
                  setPurchaseOrderModal(p => p ? ({ ...p, copySuccess: true }) : null);
                  setTimeout(() => setPurchaseOrderModal(p => p ? { ...p, copySuccess: false } : null), 3000);
                });
              }}
              style={{
                flex: 2, padding: '13px', borderRadius: '10px', border: 'none',
                background: purchaseOrderModal.copySuccess
                  ? 'linear-gradient(135deg,#a8957a,#ecdcb9)'
                  : 'linear-gradient(135deg,#8a704d,#b8a283)',
                color: '#fff', fontWeight: '900', fontSize: '0.78rem',
                cursor: 'pointer', letterSpacing: '0.5px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                transition: 'all 0.2s'
              }}
            >
              {purchaseOrderModal.copySuccess
                ? <><CheckCircle2 size={15}/> COPIED TO CLIPBOARD!</>
                : <><Copy size={15}/> COPY PURCHASE ORDER</>
              }
            </button>

            {/* WhatsApp share button */}
            <button type="button"
              onClick={() => {
                const item     = purchaseOrderModal.item;
                const qty      = Number(purchaseOrderModal.customQty) || 0;
                const vendor   = purchaseOrderModal.customVendor || '';
                const price    = purchaseOrderModal.lastPrice || 0;
                const total    = price > 0 ? `₹${(price * qty).toFixed(0)}` : '';
                const today    = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });

                const waText = encodeURIComponent(
                  `*PURCHASE ORDER* — ${today}\n` +
                  `*From:* ${tenantConfig?.name || tenantId}\n` +
                  (vendor ? `*To:* ${vendor}\n` : '') +
                  `\n` +
                  `*Item:* ${item?.itemName}\n` +
                  `*Qty:* ${qty} ${item?.unit}\n` +
                  (price > 0 ? `*Rate:* ₹${price.toFixed(2)}/${item?.unit}\n` : '') +
                  (total ? `*Total:* ${total}\n` : '') +
                  `\n` +
                  `_Stock runs out in ~${purchaseOrderModal.daysLeft ?? '?'} days_\n` +
                  `_Please deliver before stock runs out_\n` +
                  `\n_Sent via Pratyeksha POS_`
                );

                window.open(`https://wa.me/?text=${waText}`, '_blank', 'noopener'); // waText is already encoded: encoding it again sent literal %0A / %20 to the supplier
              }}
              style={{
                flex: 1, padding: '13px', borderRadius: '10px',
                background: 'rgba(236,220,185,0.12)',
                border: '1px solid rgba(236,220,185,0.3)',
                color: '#ecdcb9', cursor: 'pointer',
                fontSize: '0.72rem', fontWeight: '900',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
              }}
              title="Share via WhatsApp"
            >
              <MessageSquare size={14}/> WHATSAPP
            </button>

            {/* Close */}
            <button type="button"
              onClick={() => setPurchaseOrderModal(null)}
              style={{
                padding: '13px 16px', borderRadius: '10px',
                background: 'transparent', border: '1px solid rgba(211,191,162,0.24)',
                color: '#b4b4b4', cursor: 'pointer', fontSize: '0.72rem', fontWeight: '800'
              }}
            >
              <X size={14}/>
            </button>
          </div>

          {/* Tip */}
          <div style={{ marginTop: '10px', fontSize: '0.6rem', color: '#969696', lineHeight: 1.5 }}>
            Copy and paste into WhatsApp, SMS, or email to your supplier. Edit quantity and vendor above before copying.
          </div>
        </div>
      </motion.div>
      </div>
    </>
  )}
</AnimatePresence>

<style>{`
 
/* ── BASE ── */
::selection{background:rgba(211,191,162,.35);color:#fff;}
.p-eyebrow{font-size:.5rem;font-weight:800;letter-spacing:.24em;color:#d3bfa2;text-transform:uppercase;margin-bottom:6px;opacity:.9;}
.p-page-title{font-family:'Playfair Display',Georgia,serif!important;font-weight:700!important;letter-spacing:.12em!important;color:#f7f3eb;}
.p-nav-btn:hover{transform:translateX(2px);}
.p-nav-btn{transition:transform .18s, background .18s, color .18s!important;}
main input:not([type=checkbox]):not([type=radio]):focus, main select:focus, main textarea:focus{border-color:rgba(211,191,162,.55)!important;box-shadow:0 0 0 3px rgba(211,191,162,.13)!important;outline:none;}
@keyframes pxAuroraDrift{0%{transform:translate3d(-4%,-3%,0) scale(1);}50%{transform:translate3d(5%,4%,0) scale(1.12);}100%{transform:translate3d(-4%,-3%,0) scale(1);}}
@keyframes pxSheen{0%{background-position:-140% 0;}100%{background-position:240% 0;}}
@keyframes pxGlowPulse{0%,100%{box-shadow:0 0 0 0 rgba(211,191,162,0);}50%{box-shadow:0 0 24px -4px rgba(211,191,162,.32);}}
.p-dash::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.55) 100%);}
.p-dash::before{content:"";position:absolute;inset:-12%;z-index:-1;pointer-events:none;background:radial-gradient(520px 360px at 22% 18%,rgba(211,191,162,.09),transparent 70%),radial-gradient(480px 340px at 80% 78%,rgba(185,159,120,.07),transparent 70%);animation:pxAuroraDrift 22s ease-in-out infinite;}
.p-dash button{transition:transform .18s cubic-bezier(.22,1,.36,1),filter .18s,box-shadow .18s,border-color .18s,background .18s;}
.p-dash button:not(:disabled):hover{transform:translateY(-1px);filter:brightness(1.08);}
.p-dash button:not(:disabled):active{transform:translateY(0) scale(.98);}
.p-dash button[style*="linear-gradient(135deg, rgb(211, 191, 162)"]:not(:disabled){background-size:220% 100%;background-image:linear-gradient(110deg,#b99f78 0%,#e6d6b8 38%,#f3ebdc 50%,#e6d6b8 62%,#b99f78 100%)!important;animation:pxSheen 6s linear infinite;}
.p-dash .p-nav-btn[style*="rgba(211, 191, 162, 0.24)"]{animation:pxGlowPulse 4.5s ease-in-out infinite;}
.p-dash ::selection{background:rgba(211,191,162,.35);}
.p-dash table tr{transition:background .15s;}
.p-dash table tbody tr:hover td{background:rgba(211,191,162,.045);}
@media (prefers-reduced-motion:reduce){.p-dash::before,.p-dash button,.p-dash .p-nav-btn{animation:none!important;}}
@keyframes pxOpRise{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
section[style*="overflow-y: auto"]>*{animation:pxOpRise .35s ease both;}
@media (prefers-reduced-motion:reduce){section[style*="overflow-y: auto"]>*{animation:none;}.p-nav-btn:hover{transform:none;}}
.p-sidebar-nav-fade{}
.p-sidebar{transition:margin .32s cubic-bezier(.4,0,.2,1),opacity .24s;}
@media (min-width:1025px){
  .p-sidebar{width:var(--px-sw-op,272px)!important;}
  .p-sidebar.p-side-hide{margin-left:calc(-12px - var(--px-sw-op,272px))!important;opacity:0;pointer-events:none;visibility:hidden;transition:margin .32s cubic-bezier(.4,0,.2,1),opacity .2s,visibility 0s linear .32s;}
}

@media (max-width:1024px){
  .p-sidebar{margin:0!important;border-radius:0 24px 24px 0!important;}
  .p-top-header .p-eyebrow{display:none;}
}
@keyframes moodPulse{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.4;transform:scale(1.03);}}
@keyframes pulseDot{0%{transform:scale(1);opacity:0.9;}70%{transform:scale(2.2);opacity:0;}100%{transform:scale(2.2);opacity:0;}}
@keyframes spin{0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}
@keyframes p-slide-in{from{transform:translateX(-100%);}to{transform:translateX(0);}}
 
.custom-scroll::-webkit-scrollbar{width:4px;height:4px;}
.custom-scroll::-webkit-scrollbar-thumb{background:#171717;border-radius:10px;}
.custom-scroll::-webkit-scrollbar-track{background:transparent;}
.sidebar-nav::-webkit-scrollbar{width:2px;}
.sidebar-nav::-webkit-scrollbar-thumb{background:#171717;border-radius:10px;}
.kds-scroll::-webkit-scrollbar{width:3px;}
.kds-scroll::-webkit-scrollbar-thumb{background:#171717;border-radius:10px;}
 
.spinner{border:3px solid rgba(211,191,162,0.12);border-top:3px solid #d3bfa2;border-radius:50%;width:32px;height:32px;animation:spin .8s linear infinite;}
tr:hover td{background:rgba(255,255,255,.01);}
.mono{font-family:'JetBrains Mono','Courier New',monospace;}
 
/* ── DESKTOP — unchanged ── */
 
/* ══════════════════════════════════════════════
   TABLET  640px – 1024px
══════════════════════════════════════════════ */
@media (min-width:640px) and (max-width:1024px){
 
  /* Show hamburger, hide nothing else */
  .p-hamburger{display:flex!important;}
 
  /* Sidebar → drawer */
  .p-sidebar{
    position:fixed!important;
    left:0!important;top:0!important;bottom:0!important;
    width:260px!important;min-width:260px!important;
    z-index:9000!important;
    transform:translateX(-100%)!important;
    transition:transform 0.28s cubic-bezier(.4,0,.2,1)!important;
    box-shadow:4px 0 32px rgba(0,0,0,0.7)!important;
  }
  .p-sidebar.p-sidebar-open{
    transform:translateX(0)!important;
  }
  .p-mob-backdrop{display:block!important;}
 
  /* Nav labels visible */
  .p-nav-label{display:inline!important;}
 
  /* Main gets full width */
  main{width:100%!important;margin-left:0!important;}
 
  /* Header */
  .p-top-header{
    padding:0 18px!important;
    min-height:62px!important;
    gap:10px!important;
    flex-wrap:wrap!important;
  }
  .p-page-title{font-size:0.9rem!important;}
 
  /* HUD → horizontal scroll */
  .p-hud{
    flex-wrap:nowrap!important;
    overflow-x:auto!important;
    scrollbar-width:none!important;
    -webkit-overflow-scrolling:touch!important;
    margin-right:0!important;
    max-width:calc(100vw - 140px)!important;
  }
  .p-hud::-webkit-scrollbar{display:none!important;}
  .p-hud > div{min-width:90px!important;padding:4px 12px!important;}
 
  /* Insights header wraps */
  .p-insights-header{flex-wrap:wrap!important;gap:6px!important;}
  .p-xls-btn{padding:5px 8px!important;font-size:0.55rem!important;}
 
  /* Extras KPI */
  .p-extras-kpi > div{padding:12px 14px!important;}
 
  /* Menu header actions */
  .p-menu-header-actions{flex-wrap:wrap!important;gap:8px!important;}
  .p-autohide-label{display:none!important;}
 
  /* Scroll area */
  section[style*="scrollArea"],
  .scrollArea{padding:24px 20px!important;}
 
  /* KDS row — stacked on tablet */
  .p-kds-row{
    grid-template-columns:1fr!important;
    gap:16px!important;
  }
  .p-service-divider{display:none!important;}
 
  /* Queue grid */
  .p-queue-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%, 280px), 1fr))!important;}
 
  /* 2-col grids */
  div[style*="gridTemplateColumns:'1fr 1fr'"],
  div[style*='gridTemplateColumns:"1fr 1fr"']{
    grid-template-columns:1fr!important;
  }
 
  /* 4-col → 2-col */
  div[style*="gridTemplateColumns:'repeat(4,1fr)'"],
  div[style*="repeat(4, 1fr)"]{
    grid-template-columns:1fr 1fr!important;gap:10px!important;
  }
 
  /* Table grid */
  div[style*="tableGrid"]{grid-template-columns:repeat(4,1fr)!important;}
 
  /* Billing receipt */
  div[style*="width:'450px'"][style*="background:'#fff'"]{
    width:100%!important;max-width:100%!important;margin:0!important;
  }
 
  /* Full width grids */
  div[style*="fullWidthGrid"]{
    grid-template-columns:repeat(auto-fill,minmax(220px,1fr))!important;
  }
 
  /* Heatmap squares */
  div[style*="heatSquare"]{height:52px!important;border-radius:8px!important;}
  div[style*="heatSquareEmpty"]{height:52px!important;}
 
  /* Staff form */
  div[style*="'repeat(auto-fit,minmax(200px,1fr))'"],
  div[style*="repeat(auto-fit, minmax(200px, 1fr))"]{
    grid-template-columns:1fr 1fr!important;
  }
 
  /* Modals */
  .p-modal-backdrop{align-items:flex-end!important;padding:0!important;}
  .p-modal-box{
    max-width:100%!important;width:100%!important;
    border-radius:20px 20px 0 0!important;
    max-height:90vh!important;
    padding:28px 20px!important;margin:0!important;
  }
}
 
/* ══════════════════════════════════════════════
   MOBILE  ≤ 639px
══════════════════════════════════════════════ */
@media (max-width:639px){
 
  /* ── SIDEBAR → drawer ── */
  .p-hamburger{display:flex!important;}
  .p-sidebar{
    position:fixed!important;
    left:0!important;top:0!important;bottom:0!important;
    width:78vw!important;max-width:300px!important;
    z-index:9000!important;
    transform:translateX(-100%)!important;
    transition:transform 0.28s cubic-bezier(.4,0,.2,1)!important;
    box-shadow:4px 0 32px rgba(0,0,0,0.8)!important;
  }
  .p-sidebar.p-sidebar-open{transform:translateX(0)!important;}
  .p-mob-backdrop{display:block!important;}
  .p-nav-label{display:inline!important;}
  .p-op-text{display:block!important;}
  .p-logout-btn{display:block!important;}
  .p-op-card{display:flex!important;}
 
  /* ── MAIN ── */
  main{width:100vw!important;margin-left:0!important;overflow:hidden!important;}
 
  /* Header */
  .p-top-header{
    padding:0 12px!important;
    min-height:54px!important;height:54px!important;
    gap:8px!important;
    flex-wrap:nowrap!important;
    overflow-x:auto!important;
  }
  .p-top-header::-webkit-scrollbar{display:none!important;}
  .p-page-title{font-size:0.78rem!important;white-space:nowrap!important;}
 
  /* HUD → scrollable strip */
  .p-hud{
    flex-wrap:nowrap!important;
    overflow-x:auto!important;
    scrollbar-width:none!important;
    -webkit-overflow-scrolling:touch!important;
    max-width:calc(100vw - 80px)!important;
    margin-right:0!important;
    border-radius:8px!important;
  }
  .p-hud::-webkit-scrollbar{display:none!important;}
  .p-hud > div{min-width:80px!important;padding:4px 10px!important;}
 
  /* Insights header */
  .p-insights-header{
    flex-wrap:wrap!important;gap:5px!important;
    max-width:calc(100vw - 130px)!important;
  }
  .p-xls-btn{display:none!important;}
 
  /* Extras KPI compact */
  .p-extras-kpi{gap:6px!important;}
  .p-extras-kpi > div{padding:10px 10px!important;}
  .p-extras-kpi > div > div:first-child{font-size:1rem!important;}
  .p-extras-kpi > div > div:last-child{font-size:0.48rem!important;}
 
  /* Menu header actions */
  .p-menu-header-actions{flex-wrap:wrap!important;gap:6px!important;}
  .p-autohide-label{display:none!important;}
  .p-autohide-toggle{padding:6px 10px!important;}
 
  /* Zone buttons */
  div[style*="zoneControl"] button{
    padding:6px 10px!important;font-size:0.6rem!important;
  }
 
  /* ── SCROLL AREA ── */
  section[style*="scrollArea"]{
    padding:12px 10px 80px!important;
    height:calc(100vh - 54px)!important;
    overflow-y:auto!important;overflow-x:hidden!important;
    -webkit-overflow-scrolling:touch!important;
  }
 
  /* ── KDS pending ── */
  .p-kds-row{
    grid-template-columns:1fr!important;gap:12px!important;
  }
  .p-service-divider{display:none!important;}
  .p-queue-grid{grid-template-columns:1fr!important;}
 
  /* Queue tab bar */
  div[style*="queueTab"]{
    overflow-x:auto!important;scrollbar-width:none!important;
  }
  div[style*="queueTab"] button{
    font-size:0.5rem!important;padding:8px 8px!important;white-space:nowrap!important;
  }
 
  /* ── BILLING ── */
  div[style*="flex:1"][style*="specialModeRow"],
  div[style*="specialModeRow"]{flex-direction:column!important;gap:10px!important;}
  div[style*="specialModeRow"] button{flex:none!important;width:100%!important;}
 
  div[style*="tableGrid"]{grid-template-columns:repeat(4,1fr)!important;gap:8px!important;}
  div[style*="tableBtn"]{padding:20px 4px!important;border-radius:10px!important;}
 
  /* Receipt → full overlay */
  div[style*="width:'450px'"][style*="background:'#fff'"]{
    position:fixed!important;
    inset:54px 0 0 0!important;
    width:100vw!important;max-width:100vw!important;
    border-radius:0!important;
    z-index:7000!important;
    margin:0!important;
    padding:20px 14px 80px!important;
    overflow-y:auto!important;
  }
 
  /* ── INSIGHTS ── */
  div[style*="statsRow"]{
    flex-direction:row!important;flex-wrap:wrap!important;gap:10px!important;
  }
  div[style*="glassStat"]{
    flex:1 1 calc(50% - 10px)!important;padding:16px!important;min-width:0!important;
  }
  div[style*="statVal"]{font-size:1.3rem!important;}
 
  div[style*="heatmapCard"]{padding:14px!important;border-radius:16px!important;}
  div[style*="heatSquare"]{height:34px!important;border-radius:6px!important;}
  div[style*="heatSquareEmpty"]{height:34px!important;}
  div[style*="calendarGrid"]{gap:5px!important;}
  div[style*="dayHeader"]{font-size:0.48rem!important;}
 
  /* BI cards 2-col → 1-col */
  div[style*="display:'grid'"][style*="1fr 1fr"],
  div[style*='gridTemplateColumns:"1fr 1fr"']{
    grid-template-columns:1fr!important;
  }
 
  /* 4-col → 2-col */
  div[style*="repeat(4,1fr)"],
  div[style*="'repeat(4,1fr)'"]{
    grid-template-columns:1fr 1fr!important;gap:8px!important;
  }
  /* 3-col → 2-col */
  div[style*="repeat(3,1fr)"],
  div[style*="'repeat(3,1fr)'"]{
    grid-template-columns:1fr 1fr!important;gap:8px!important;
  }
  /* 6-col → 2-col */
  div[style*="repeat(6,1fr)"],
  div[style*="'repeat(6,1fr)'"]{
    grid-template-columns:1fr 1fr!important;gap:8px!important;
  }
 
  /* ── MENU ── */
  div[style*="fullWidthGrid"]{
    grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:10px!important;
  }
  div[style*="premiumCard"]{padding:16px!important;border-radius:16px!important;}
 
  /* ── MANAGEMENT ── */
  div[style*="repeat(auto-fit,minmax(200px,1fr))"]{
    grid-template-columns:1fr 1fr!important;
  }
  div[style*="repeat(auto-fill,minmax(min(100%, 280px), 1fr))"]{
    grid-template-columns:1fr!important;
  }
  div[style*="overflowX:'auto'"],
  div[style*='overflowX:"auto"']{
    overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;
  }
  table{min-width:560px!important;}
 
  /* Attendance grid */
  div[style*="repeat(auto-fill,minmax(min(100%, 280px), 1fr))"]{
    grid-template-columns:1fr!important;
  }
 
  /* ── INVENTORY ── */
  div[style*="'2fr 1fr 1fr 1fr 1fr auto'"],
  div[style*="'2fr 1fr 1fr 1fr auto'"]{
    grid-template-columns:1fr 1fr!important;
  }
 
  /* ── EXTRAS ── */
  div[style*="repeat(auto-fill,minmax(min(100%, 260px), 1fr))"]{
    grid-template-columns:1fr!important;
  }
 
  /* Marketing 2-col */
  div[style*="botCard"]{width:100%!important;max-width:100%!important;padding:24px 16px!important;}
 
  /* Reservation KPI */
  div[style*="gridTemplateColumns:'repeat(4,1fr)'"][style*="reservation"]{
    grid-template-columns:1fr 1fr!important;gap:8px!important;
  }
 
  /* ── MODALS → bottom sheet ── */
  .p-modal-backdrop,
  div[style*="modalBackdrop"]{
    align-items:flex-end!important;padding:0!important;
  }
  .p-modal-box,
  div[style*="confirmBox"]{
    max-width:100%!important;width:100%!important;
    border-radius:20px 20px 0 0!important;
    max-height:90vh!important;overflow-y:auto!important;
    padding:22px 16px!important;margin:0!important;
  }
  div[style*="confirmBox"][style*="width:'480px'"],
  div[style*="confirmBox"][style*="width:'520px'"],
  div[style*="confirmBox"][style*="width:'400px'"],
  div[style*="confirmBox"][style*="width:'420px'"]{
    width:100%!important;
  }
 
  /* Assign table grid */
  div[style*="gridTemplateColumns:'repeat(5, 1fr)'"]{
    grid-template-columns:repeat(4,1fr)!important;gap:8px!important;
  }
 
  /* Purchase history drawer → bottom sheet */
  div[style*="position:'fixed'"][style*="right:'0'"][style*="width:'420px'"]{
    width:100vw!important;right:0!important;
    border-radius:20px 20px 0 0!important;
    top:auto!important;bottom:0!important;height:90vh!important;
  }
 
  /* Toast */
  div[style*="toast"]{
    bottom:16px!important;right:10px!important;left:10px!important;
    font-size:0.75rem!important;padding:12px 14px!important;
  }
 
  /* Add dish modal veg grid */
  div[style*="gridTemplateColumns:'1fr 1fr'"][style*="isVeg"]{
    grid-template-columns:1fr!important;
  }
 
  /* Staff add form */
  div[style*="'repeat(auto-fit,minmax(200px,1fr))'"]{
    grid-template-columns:1fr 1fr!important;
  }
 
  /* Category rankings */
  div[style*="repeat(auto-fit, minmax(min(100%, 300px), 1fr))"]{
    grid-template-columns:1fr!important;
  }
 
  /* Menu engineering 2×2 → 1-col */
  div[style*="matrix"]{grid-template-columns:1fr!important;}
 
  /* Dead menu items */
  div[style*="repeat(auto-fit,minmax(180px,1fr))"]{
    grid-template-columns:1fr 1fr!important;
  }
 
  /* Stats summary row compact */
  div[style*="glassStat"] h2{font-size:1.3rem!important;}
 
  /* Procurement */
  div[style*="repeat(auto-fill,minmax(200px,1fr))"]{
    grid-template-columns:1fr 1fr!important;
  }
 
  /* Extras add form */
  div[style*="'2fr 1fr 1fr 1fr 1fr 1fr auto'"]{
    grid-template-columns:1fr 1fr!important;
  }
}
 
/* ── Premium pass: robust phone layout. React serialises inline grids with a space after commas, so these match what is really in the DOM. ── */
@media (max-width:639px){
  main div[style*="grid-template-columns: repeat(6,"]:not([style*="gap: 50px"] *),
  main div[style*="grid-template-columns: repeat(5,"]:not([style*="gap: 50px"] *),
  main div[style*="grid-template-columns: repeat(4,"]:not([style*="gap: 50px"] *),
  main div[style*="grid-template-columns: repeat(3,"]:not([style*="gap: 50px"] *){grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr))!important;gap:8px!important;}
  main svg,main img,main canvas{max-width:100%;}
}
/* ── Premium pass: wide table-style rows scroll sideways instead of being squashed or clipped on phones (templates generated from the source) ── */
@media (max-width:760px){
  /* live service strip: label on its own line, tiles two per row */
  main div[style*="grid-template-columns: 84px repeat(4, minmax(0, 1fr))"]{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
  main div[style*="grid-template-columns: 84px repeat(4, minmax(0, 1fr))"] > div:first-child{grid-column:1/-1;}
  main div[style*="grid-template-columns: 1.3fr 0.6fr 1fr 1fr 1fr 1fr 1fr"]{min-width:620px;}
  main :has(> div[style*="grid-template-columns: 1.3fr 0.6fr 1fr 1fr 1fr 1fr 1fr"]){overflow-x:auto;-webkit-overflow-scrolling:touch;}
  main div[style*="grid-template-columns: 1.4fr 0.9fr 0.9fr 1fr 1.1fr"]{min-width:620px;}
  main :has(> div[style*="grid-template-columns: 1.4fr 0.9fr 0.9fr 1fr 1.1fr"]){overflow-x:auto;-webkit-overflow-scrolling:touch;}
  main div[style*="grid-template-columns: 1.8fr 0.7fr 0.6fr 1fr 1fr"]{min-width:620px;}
  main :has(> div[style*="grid-template-columns: 1.8fr 0.7fr 0.6fr 1fr 1fr"]){overflow-x:auto;-webkit-overflow-scrolling:touch;}
  main div[style*="grid-template-columns: 1.6fr 1fr 0.8fr 0.8fr 0.9fr"]{min-width:620px;}
  main :has(> div[style*="grid-template-columns: 1.6fr 1fr 0.8fr 0.8fr 0.9fr"]){overflow-x:auto;-webkit-overflow-scrolling:touch;}
  main div[style*="grid-template-columns: 1.6fr 0.6fr 0.8fr 0.8fr 0.8fr 1fr 0.8fr"]{min-width:620px;}
  main :has(> div[style*="grid-template-columns: 1.6fr 0.6fr 0.8fr 0.8fr 0.8fr 1fr 0.8fr"]){overflow-x:auto;-webkit-overflow-scrolling:touch;}
  main div[style*="grid-template-columns: 1.3fr 1fr 1fr 0.9fr 0.7fr auto"]{min-width:620px;}
  main :has(> div[style*="grid-template-columns: 1.3fr 1fr 1fr 0.9fr 0.7fr auto"]){overflow-x:auto;-webkit-overflow-scrolling:touch;}
}
/* Marketing: compose panel + list stack on narrower screens (was a fixed 390px column) */
@media (max-width:980px){
  .op-split{grid-template-columns:minmax(0,1fr)!important;}
  .op-split > div{position:static!important;top:auto!important;}
}
/* ── Premium pass: motion + focus ── */
@media (prefers-reduced-motion:no-preference){
  section.custom-scroll > *:not([style*="gap: 50px"]) { animation: opRise .42s cubic-bezier(.22,1,.36,1) both; }
}
@keyframes opRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
main button:focus-visible, main [role="button"]:focus-visible, main a:focus-visible, main input:focus-visible, main select:focus-visible, main textarea:focus-visible { outline: 2px solid #d3bfa2; outline-offset: 2px; }
main button, main [role="button"] { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
/* ══════════════════════════════════════════════
   EXTRA SMALL  ≤ 380px
══════════════════════════════════════════════ */
@media (max-width:380px){
  section[style*="scrollArea"]{padding:8px 8px 80px!important;}
  div[style*="tableGrid"]{grid-template-columns:repeat(3,1fr)!important;}
  .p-page-title{font-size:0.68rem!important;}
  div[style*="glassStat"]{flex:1 1 100%!important;padding:12px!important;}
  div[style*="repeat(4,1fr)"],div[style*="'repeat(4,1fr)'"]{grid-template-columns:1fr 1fr!important;}
  div[style*="repeat(3,1fr)"],div[style*="'repeat(3,1fr)'"]{grid-template-columns:1fr!important;}
}
`}</style>
    </div>
  );
};


// Expired subscriptions lock the Operator app behind a renewal page (also catches a session that was already open).
const OperatorPortal = () => {
  let tid = '';
  try { tid = localStorage.getItem('pratyeksha_token') ? (localStorage.getItem('active_tenant') || '') : ''; } catch { /* storage unavailable */ }
  return (
    <MotionConfig reducedMotion="user">
      {/* bk-scope-op carries the Bklit chart tokens (brass palette); display:contents keeps layout untouched */}
      <div className="bk-scope-op" style={{ display: 'contents' }}>
        <UiSoundHost />
        <SubscriptionGate tenantId={tid} onSignOut={() => { try { localStorage.clear(); } catch { /* ignore */ } window.location.reload(); }}>
          <OperatorPortalInner />
        </SubscriptionGate>
      </div>
    </MotionConfig>
  );
};

export default OperatorPortal;