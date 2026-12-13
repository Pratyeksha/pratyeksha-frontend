// Operator portal handler "refreshAssistRealtimeData", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { BASE_URL, asArr } from '../operatorShared.jsx';

export function createRefreshAssistRealtimeData({
  extraAnalytics, extraItems, menuItems, orders, procurementData, profitabilityData, setAnalytics,
  setAttendanceLogs, setExtraAnalytics, setExtraItems, setMenuItems, setOrders, setProcurementData,
  setProfitabilityData, setStaff, setWaiterRequests, staff, tenantId, viewDate, waiterRequests
}) {
  const refreshAssistRealtimeData = async () => {
  const istNow = new Date(new Date().getTime() + 330 * 60000);
  const today = istNow.toISOString().split('T')[0];
  const monthStr = today.slice(0, 7);

  const results = await Promise.allSettled([
    axios.get(`${BASE_URL}/admin/orders/${tenantId}/operator`),
    axios.get(`${BASE_URL}/menu/${tenantId}`),
    axios.get(`${BASE_URL}/admin/waiter-requests/${tenantId}`),
    axios.get(`${BASE_URL}/admin/analytics/${tenantId}?month=${monthStr}`),
    axios.get(`${BASE_URL}/admin/analytics/profitability/${tenantId}?month=${monthStr}`),
    axios.get(`${BASE_URL}/admin/analytics/procurement/${tenantId}`),
    axios.get(`${BASE_URL}/staff/${tenantId}`),
    axios.get(`${BASE_URL}/extra-items/${tenantId}`),
    axios.get(`${BASE_URL}/extra-items/analytics/${tenantId}`),
    axios.get(`${BASE_URL}/staff/attendance/log/${tenantId}/${today}`),
    // Raw inventory is the source of truth for current stock. Procurement
    // predictions can legitimately have no usage history and therefore null
    // daysRemaining, so Assist must also read the actual inventory records.
    axios.get(`${BASE_URL}/inventory/${tenantId}`),
  ]);

  const val = (i, fallback) =>
    results[i]?.status === 'fulfilled' ? results[i].value.data : fallback;

  const liveOrders = asArr(val(0, orders || []));
  const liveMenu = asArr(val(1, menuItems || []));
  const liveWaiterRequests = asArr(val(2, waiterRequests || []));
  const analyticsPayload = val(3, {}) || {};
  const liveAnalytics = asArr(analyticsPayload.salesData);
  const liveProfitability = asArr(val(4, profitabilityData || []));
  const liveProcurement = asArr(val(5, procurementData || []));
  const liveStaff = asArr(val(6, staff || []));
  const liveExtraItems = asArr(val(7, extraItems || []));
  const liveExtraAnalytics = val(8, extraAnalytics || null);
  const liveAttendance = asArr(val(9, []));
  const liveInventory = asArr(val(10, []));

  // "Revenue over the last 7 days" only had the CURRENT month's rows, so in the first 6 days of a month it silently left out the
  // days that fall in the previous month. Fetch the previous month too (for that one answer only - not stored in state).
  let livePrevMonthAnalytics = [];
  if (Number(today.slice(8, 10)) < 7) {
    const [yy, mm] = today.slice(0, 7).split('-').map(Number);
    const prevMonthStr = new Date(Date.UTC(yy, mm - 2, 1)).toISOString().slice(0, 7);
    try {
      const pr = await axios.get(`${BASE_URL}/admin/analytics/${tenantId}?month=${prevMonthStr}`);
      livePrevMonthAnalytics = asArr(pr.data?.salesData);
    } catch { /* answer with what we have */ }
  }

  setOrders(liveOrders);
  setMenuItems(liveMenu);
  setWaiterRequests(liveWaiterRequests);
  // Snapshot is for the CURRENT month; don't clobber a different month the user is viewing
  if (viewDate.getFullYear() === istNow.getUTCFullYear() && viewDate.getMonth() === istNow.getUTCMonth()) {
    setAnalytics(liveAnalytics);
    setProfitabilityData(liveProfitability);
  }
  setProcurementData(liveProcurement);
  setStaff(liveStaff);
  setExtraItems(liveExtraItems);
  setExtraAnalytics(liveExtraAnalytics);
  setAttendanceLogs(prev => {
    const other = prev.filter(l => l.date !== today);
    return [...other, ...(liveAttendance || [])];
  });

  return {
    analytics: liveAnalytics,
    orders: liveOrders,
    inventory: liveInventory,
    procurementData: liveProcurement,
    profitabilityData: liveProfitability,
    staff: liveStaff,
    attendanceLogs: liveAttendance,
    waiterRequests: liveWaiterRequests,
    menuItems: liveMenu,
    extraItems: liveExtraItems,
    extraAnalytics: liveExtraAnalytics,
    prevMonthAnalytics: livePrevMonthAnalytics,
  };
};
  return refreshAssistRealtimeData;
}
