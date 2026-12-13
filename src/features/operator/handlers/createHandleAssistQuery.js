// Operator portal handler "handleAssistQuery", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { BASE_URL } from '../operatorShared.jsx';

export function createHandleAssistQuery({
  assistEndRef, assistInput, refreshAssistRealtimeData, setAssistInput, setAssistLoading,
  setAssistMessages, tenantId
}) {
  const handleAssistQuery = async (question) => {
  const q = (question || assistInput).trim();
  if (!q) return;

  setAssistMessages(prev => [...prev, { role: 'user', text: q, ts: new Date() }]);
  setAssistInput('');
  setAssistLoading(true);

  try {
    // Always get a fresh server snapshot before answering. Use the returned
    // values directly instead of waiting for React's next render.
    const live = await refreshAssistRealtimeData();
    const {
      analytics: liveAnalytics,
      orders: liveOrders,
      inventory: liveInventory,
      procurementData: liveProcurement,
      profitabilityData: liveProfitability,
      staff: liveStaff,
      attendanceLogs: liveAttendance,
      waiterRequests: liveWaiterRequests,
      menuItems: liveMenuItems,
      extraItems: liveExtraItems,
      extraAnalytics: liveExtraAnalytics,
      prevMonthAnalytics: livePrevMonthAnalytics,
    } = live;

    // Shadow the state snapshots used by the existing intent handlers.
    const analytics = liveAnalytics;
    const orders = liveOrders;
    const inventory = Array.isArray(liveInventory) ? liveInventory : [];
    const procurementData = liveProcurement;
    const profitabilityData = liveProfitability;
    const staff = liveStaff;
    const attendanceLogs = liveAttendance;
    const waiterRequests = liveWaiterRequests;
    const menuItems = liveMenuItems;
    const extraItems = liveExtraItems;
    const extraAnalytics = liveExtraAnalytics;
    const occupiedTables = [...new Set(
      orders
        .filter(o => ['pending','ready','served'].includes(o.status))
        .map(o => o.tableNumber?.toString())
        .filter(Boolean)
    )];
    const dailySettlementBreakdown = (() => {
      const todayKey = new Date(new Date().getTime() + 330 * 60000).toISOString().split('T')[0];
      const rows = analytics.filter(d => d._id === todayKey);
      const cash = rows.reduce((s, r) => s + Number(r.cash || 0), 0);
      const upi = rows.reduce((s, r) => s + Number(r.upi || 0), 0);
      const card = rows.reduce((s, r) => s + Number(r.card || 0), 0);
      return { cash, upi, card, gross: cash + upi + card };
    })();

    const nowIST    = new Date(new Date().getTime() + 330 * 60000);
    const todayKey  = nowIST.toISOString().split('T')[0];
    const monthStr  = todayKey.slice(0, 7);

    // ── Pre-compute all context values ──
    const todayData    = analytics.filter(d => d._id === todayKey);
    const todayRev     = todayData.reduce((a, b) => a + (b.revenue || 0), 0);
    const todayCount   = todayData.reduce((a, b) => a + (b.count   || 0), 0);

    const monthData    = analytics.filter(d => d._id?.startsWith(monthStr));
    const monthRev     = monthData.reduce((a, b) => a + (b.revenue || 0), 0);
    const monthOrders  = monthData.reduce((a, b) => a + (b.count   || 0), 0);
    const avgOrder     = monthOrders > 0 ? Math.round(monthRev / monthOrders) : 0;

    // Week revenue (last 7 days)
    const weekRev = [...(livePrevMonthAnalytics || []), ...analytics]
      .filter(d => {
        if (!d._id) return false;
        const diff = (new Date(todayKey) - new Date(d._id)) / 86400000;
        return diff >= 0 && diff < 7;
      })
      .reduce((a, b) => a + (b.revenue || 0), 0);

const pendingOrders = orders.filter(o =>
  (o.status === 'pending' || o.status === 'incoming') &&
  (o.items || []).some(i => !i.isExtraItem && !i.extraItemId)
);
    const readyOrders   = orders.filter(o => o.status === 'ready');
    const servedOrders  = orders.filter(o => o.status === 'served');

    // Current inventory is authoritative for stock status. Procurement prediction
    // is used for runway/reorder estimates, not for deciding whether stock is zero.
    const stockRows = inventory.length > 0
      ? inventory.map(i => ({
          ...i,
          currentStock: Number(i.currentStock) || 0,
          minThreshold: Number(i.minThreshold) || 0
        }))
      : (procurementData || []).map(p => ({
          ...p,
          currentStock: Number(p.currentStock) || 0,
          minThreshold: Number(p.minThreshold) || 0
        }));
    const procurementById = new Map((procurementData || []).map(p => [String(p._id), p]));
    const stockWithForecast = stockRows.map(i => ({
      ...i,
      ...(procurementById.get(String(i._id)) || {})
    }));
    const outOfStockItems = stockWithForecast.filter(i => Number(i.currentStock) <= 0);
    const criticalStock = stockWithForecast.filter(i =>
      Number(i.currentStock) <= 0 ||
      (i.daysRemaining != null && Number(i.daysRemaining) <= 1)
    );
    const lowStockItems = stockWithForecast.filter(i =>
      Number(i.currentStock) <= 0 ||
      Number(i.currentStock) <= Number(i.minThreshold || 0) ||
      (i.daysRemaining != null && Number(i.daysRemaining) <= 3)
    );

    // Only dishes with a real recipe mapped have a genuine, non-fabricated margin —
    // a dish with no recipe defaults to 0 ingredient cost, i.e. a fake 100% margin,
    // and would otherwise win "highest margin" and skew the average every time.
    const costedProfitData = (profitabilityData || []).filter(d => d.hasRecipe);
    const sortedByQty     = [...(profitabilityData || [])].sort((a, b) => (b.totalQtySold || 0) - (a.totalQtySold || 0));
    const sortedByMargin  = [...costedProfitData].sort((a, b) => (b.marginPct    || 0) - (a.marginPct    || 0));
    const sortedByRev     = [...(profitabilityData || [])].sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0));
    const topDish         = sortedByQty[0];
    const bestMarginDish  = sortedByMargin[0];
    const topRevDish      = sortedByRev[0];
    const avgMarginAll    = costedProfitData.length
      ? (costedProfitData.reduce((a, b) => a + (b.marginPct || 0), 0) / costedProfitData.length).toFixed(1)
      : null;

    const hiddenDishes    = menuItems.filter(m => m.isAvailable === false);
    const totalDishes     = menuItems.length;

    const pendingRequests = (waiterRequests || []).filter(w => w.status === 'pending');
    const occ             = occupiedTables?.length || 0;

    const extraLow        = (extraItems || []).filter(e => e.currentStock <= (e.lowStockThreshold || 5));
    const extraOos        = (extraItems || []).filter(e => e.currentStock <= 0);

    const payToday        = dailySettlementBreakdown;

    const qL = q.toLowerCase();
    let answer = '';

    // ── 25 intent handlers ──

    // 1. Today's revenue
    if ((qL.includes('revenue') || qL.includes('earning') || qL.includes('sale')) && qL.includes('today')) {
      answer = todayRev > 0
        ? `Today's revenue is ₹${todayRev.toLocaleString()} from ${todayCount} settled order${todayCount !== 1 ? 's' : ''}.\nPayment split — Cash: ₹${payToday.cash.toLocaleString()}, UPI: ₹${payToday.upi.toLocaleString()}, Card: ₹${payToday.card.toLocaleString()}.`
        : 'No settled orders recorded for today yet.';

    // 2. Monthly revenue
    } else if ((qL.includes('revenue') || qL.includes('earning')) && (qL.includes('month') || qL.includes('monthly'))) {
      answer = `This month (${monthStr}): ₹${monthRev.toLocaleString()} across ${monthOrders} orders.\nAverage order value: ₹${avgOrder.toLocaleString()}.`;

    // 3. Weekly revenue
    } else if ((qL.includes('revenue') || qL.includes('earning')) && (qL.includes('week') || qL.includes('weekly'))) {
      answer = `Revenue over the last 7 days: ₹${weekRev.toLocaleString()}.`;

    // 4. Pending / live orders
    } else if ((qL.includes('pending') && !qL.includes('request')) || (qL.includes('live') && qL.includes('order')) || qL.includes('kitchen now')) { // "pending service requests" used to land here
      const tableList = [...new Set(pendingOrders.map(o => `Table ${o.tableNumber}`))].slice(0, 5).join(', ');
      answer = `Right now: ${pendingOrders.length} pending, ${readyOrders.length} ready to serve, ${servedOrders.length} served.\n${tableList ? `Active tables: ${tableList}${pendingOrders.length > 5 ? ' and more.' : '.'}` : ''}`;

    // 5. Occupied tables
    } else if (qL.includes('table') || qL.includes('occupied') || qL.includes('how many table')) {
      answer = `${occ} table${occ !== 1 ? 's' : ''} currently occupied out of your floor map total.`;

    // 6. Low stock
    } else if (qL.includes('low stock') || qL.includes('running out') || qL.includes('stock alert')) {
      if (lowStockItems.length === 0) {
        answer = 'All inventory items have sufficient stock for the next 3+ days.';
      } else {
        const list = lowStockItems.slice(0, 5).map(i => {
          const days = i.daysRemaining != null ? ` — ${i.daysRemaining}d left` : '';
          const label = Number(i.currentStock) <= 0 ? 'OUT OF STOCK' : 'LOW STOCK';
          return `${i.itemName} — ${label}${days}`;
        }).join('\n');
        answer = `${lowStockItems.length} item${lowStockItems.length > 1 ? 's' : ''} running low:\n${list}`;
      }

    // 7. Out of stock / critical
    } else if (qL.includes('critical stock')) {
      if (criticalStock.length === 0) {
        answer = 'No critical stock items right now.';
      } else {
        const list = criticalStock.slice(0, 10).map(i => {
          const days = i.daysRemaining != null ? ` — ${i.daysRemaining}d left` : '';
          return `${i.itemName} — ${Number(i.currentStock) <= 0 ? 'OUT OF STOCK' : 'critical'}${days}`;
        }).join('\n');
        answer = `${criticalStock.length} critical stock item${criticalStock.length !== 1 ? 's' : ''}:\n${list}`;
      }
    } else if (qL.includes('out of stock') || qL.includes('zero stock')) {
      if (outOfStockItems.length === 0) {
        answer = 'No ingredients are out of stock.';
      } else {
        answer = `${outOfStockItems.length} item${outOfStockItems.length > 1 ? 's' : ''} out of stock: ${outOfStockItems.map(i => i.itemName).join(', ')}.`;
      }

    // 8. Best selling dish
    } else if (qL.includes('best sell') || qL.includes('top dish') || qL.includes('most order') || qL.includes('popular')) {
      if (!topDish) {
        answer = 'No sales data yet. Map recipes to see profitability and sales rankings.';
      } else {
        answer = `Best-selling: "${topDish.name}" with ${topDish.totalQtySold} units sold.\nTop by revenue: "${topRevDish?.name}" generating ₹${(topRevDish?.totalRevenue || 0).toLocaleString()}.`;
      }

    // 9. Profit margin
    } else if (qL.includes('margin') || qL.includes('profit') || qL.includes('most profit')) {
      if (!bestMarginDish) {
        answer = 'Recipe data not mapped yet. Add ingredient recipes to see dish profitability.';
      } else {
        answer = `Highest-margin dish: "${bestMarginDish.name}" at ${bestMarginDish.marginPct}% margin.\nOverall average food margin: ${avgMarginAll}%.`;
      }

    // 10. Average order value
    } else if (qL.includes('average') || qL.includes('avg order') || qL.includes('order value')) {
      answer = monthOrders > 0
        ? `Average order value this month: ₹${avgOrder}.\nBased on ${monthOrders} orders totalling ₹${monthRev.toLocaleString()}.`
        : 'No order data this month yet.';

    // 11. Staff count
    } else if (
      qL.includes('staff count') ||
      qL.includes('how many staff members') ||
      qL.includes('how many staff do we have')
    ) {
      const activeStaff = (staff || []).filter(s => s.isActive !== false);
      answer = `You have ${activeStaff.length} active staff member${activeStaff.length !== 1 ? 's' : ''}.`;

    // 12. Staff attendance
    } else if ((qL.includes('staff') || qL.includes('attendance')) && !qL.includes('salary')) {
      const presentToday = (staff || []).filter(s => {
        const log = (attendanceLogs || []).find(l =>
          String(l.staffId) === String(s._id) && l.date === todayKey
        );
        return log?.status === 'Present';
      });
      answer = `Staff today: ${presentToday.length} present out of ${staff?.length || 0} total.\n${
        presentToday.length > 0 ? `Present: ${presentToday.slice(0, 5).map(s => s.name).join(', ')}${presentToday.length > 5 ? ' and more.' : '.'}` : 'No staff marked present yet.'
      }`;

    // 12. Salary query
    } else if (qL.includes('salary') || qL.includes('payroll') || /\bpay(s|ing)?\b/.test(qL)) { // plain includes('pay') also matched "payment" and hid the payment-split answer
      const thisMonthSalary = (staff || []).reduce((a, s) => a + (Number(s.baseSalary) || 0), 0);
      answer = `Total monthly payroll across ${staff?.length || 0} staff members: ₹${thisMonthSalary.toLocaleString()}.`;

    // 13. Service / waiter requests
    } else if (qL.includes('waiter') || qL.includes('service request') || qL.includes('request') || /\bcalls?\b/.test(qL)) {
      answer = pendingRequests.length > 0
        ? `${pendingRequests.length} pending service request${pendingRequests.length > 1 ? 's' : ''}: ${pendingRequests.slice(0, 3).map(w => `Table ${w.tableNumber} — ${w.serviceRequest?.slice(0, 30)}`).join('; ')}.`
        : 'No pending service requests right now.';

    // 14. Invoice / bills today
    } else if (qL.includes('invoice') || qL.includes('bill') || qL.includes('settled today')) {
      answer = todayCount > 0
        ? `${todayCount} bill${todayCount !== 1 ? 's' : ''} settled today totalling ₹${todayRev.toLocaleString()}.\nCash: ₹${payToday.cash.toLocaleString()} · UPI: ₹${payToday.upi.toLocaleString()} · Card: ₹${payToday.card.toLocaleString()}.`
        : 'No bills settled today yet.';

    // 15. Payment split
    } else if (qL.includes('payment') || qL.includes('cash') || qL.includes('upi') || qL.includes('card')) {
      answer = `Today's payment split:\nCash: ₹${payToday.cash.toLocaleString()}\nUPI: ₹${payToday.upi.toLocaleString()}\nCard: ₹${payToday.card.toLocaleString()}\nTotal: ₹${payToday.gross.toLocaleString()}.`;

    // 16. Hidden menu items
    } else if ((qL.includes('hidden') || qL.includes('unavailable') || qL.includes('disabled')) && qL.includes('dish') || qL.includes('hidden menu')) {
      answer = hiddenDishes.length > 0
        ? `${hiddenDishes.length} of ${totalDishes} dishes currently hidden: ${hiddenDishes.slice(0, 5).map(d => d.name).join(', ')}${hiddenDishes.length > 5 ? ' and more.' : '.'}`
        : `All ${totalDishes} menu items are currently visible and active.`;

    // 17. Wastage
    } else if (qL.includes('wastage') || qL.includes('waste') || qL.includes('spoil')) {
      try {
        const wData = await axios.get(`${BASE_URL}/wastage/${tenantId}?date=${todayKey}&limit=500`).catch(() => ({ data: [] })); // without ?date this returned the latest 50 entries of ALL time but the answer said "today"
        const wArr   = Array.isArray(wData.data) ? wData.data : [];
        const wCost  = wArr.reduce((a, w) => a + Number(w.totalCost || 0), 0);
        answer = wArr.length > 0
          ? `${wArr.length} wastage entries today with a total cost of ₹${wCost.toLocaleString()}.`
          : 'No wastage recorded today.';
      } catch {
        answer = 'Unable to fetch wastage data right now.';
      }

    // 18. Extra items / beverages stock
    } else if (qL.includes('extra item') || qL.includes('beverage') || qL.includes('cold drink') || qL.includes('bottle')) {
      answer = `Extra items: ${extraItems?.length || 0} total.\n${
        extraOos.length > 0 ? `Out of stock: ${extraOos.map(e => e.name).join(', ')}.\n` : ''
      }${
        extraLow.length > 0 ? `Low stock: ${extraLow.filter(e => e.currentStock > 0).map(e => `${e.name} (${e.currentStock} left)`).join(', ')}.` : 'All extra items sufficiently stocked.'
      }`;

    // 19. Slow / dead dishes
    } else if (qL.includes('slow') || qL.includes('dead dish') || qL.includes('not selling') || qL.includes('remove dish')) {
      const slowDishes = sortedByQty.slice(-4).filter(d => (d.totalQtySold || 0) < 5);
      answer = slowDishes.length > 0
        ? `Slow-moving dishes (low sales): ${slowDishes.map(d => `${d.name} — ${d.totalQtySold || 0} sold`).join(', ')}.`
        : 'All dishes have reasonable sales volume.';

    // 20. Procurement / what to buy
    } else if (qL.includes('procure') || qL.includes('purchase') || qL.includes('buy') || qL.includes('restock')) {
      if (lowStockItems.length === 0) {
        answer = 'No procurement needed in the next 3 days based on current stock and usage.';
      } else {
        const list = lowStockItems.slice(0, 5).map(i => `${i.itemName} — buy ~${Math.ceil((i.avgDailyUsage || 1) * 14)} ${i.unit}`).join('\n');
        answer = `Recommended purchases (14-day supply):\n${list}`;
      }

    // 21. Peak hour / busy time
    } else if (qL.includes('peak') || qL.includes('busy') || qL.includes('rush') || qL.includes('when is')) {
      const hourMap = {};
      orders.forEach(o => {
        if (!o.createdAt) return;
        const h = new Date(new Date(o.createdAt).getTime() + 330 * 60000).getUTCHours();
        hourMap[h] = (hourMap[h] || 0) + 1;
      });
      const peak = Object.entries(hourMap).sort((a, b) => b[1] - a[1])[0];
      // `orders` is only the OPEN (pending/ready/served) list, not the day's settled orders, so this was claimed as "today's busiest hour".
      answer = peak
        ? `Among the orders currently open, the busiest hour is ${Number(peak[0]) % 12 || 12}:00 ${Number(peak[0]) < 12 ? 'AM' : 'PM'} (${peak[1]} order${peak[1] > 1 ? 's' : ''}). For a full-day view, open the Analytics hourly chart.`
        : 'No open orders to estimate a busy hour from right now.';

    // 22. Inventory total value
    } else if (qL.includes('inventory value') || qL.includes('stock value') || qL.includes('total stock worth')) {
      // procurement forecast rows can be empty (no usage history yet) -> the old answer said Rs 0; use the real stock rows
      const invTotal = stockWithForecast.reduce((a, p) => a + (Math.max(0, Number(p.currentStock) || 0) * (Number(p.weightedAvgCost) || Number(p.costPrice) || 0)), 0);
      answer = `Estimated current inventory value: ₹${Math.round(invTotal).toLocaleString()} based on weighted average cost.`;

    // 23. Menu count / items
    } else if (qL.includes('how many dish') || qL.includes('menu item') || qL.includes('total dish') || qL.includes('menu count')) {
      const vegCount    = menuItems.filter(m => m.isVeg !== false && m.isAvailable !== false).length;
      const nonVegCount = menuItems.filter(m => m.isVeg === false && m.isAvailable !== false).length;
      answer = `Menu has ${totalDishes} items total.\nActive: ${menuItems.filter(m => m.isAvailable !== false).length} · Hidden: ${hiddenDishes.length}.\nVeg: ${vegCount} · Non-veg: ${nonVegCount}.`;

    // 24. Top revenue dish
    } else if (
      qL.includes('top revenue dish') ||
      qL.includes('most revenue dish') ||
      qL.includes('dish generates most revenue') ||
      qL.includes('highest revenue dish')
    ) {
      answer = topRevDish
        ? `${topRevDish.name} generates the most revenue at ₹${Math.round(topRevDish.totalRevenue || 0).toLocaleString()} from ${topRevDish.totalQtySold || 0} sold.`
        : 'No dish-level revenue data is available for this period.';

    // 25. Kitchen status
    } else if (qL.includes('kitchen status') || qL.includes('live kitchen')) {
      answer = `Live kitchen: ${pendingOrders.length} pending · ${readyOrders.length} ready · ${servedOrders.length} served.`;

    // 26. Extra items revenue
    } else if (qL.includes('extra revenue') || qL.includes('beverage revenue') || qL.includes('extra item revenue')) {
      const extraRev = extraAnalytics?.totalRevenue || 0;
      answer = extraRev > 0
        ? `Extra items (beverages/snacks) have generated ₹${extraRev.toLocaleString()} in revenue with ${extraAnalytics?.totalSold || 0} units sold this period.`
        : 'No extra item revenue data available for this period.';

    // 25. How is the restaurant doing / summary
    } else if (qL.includes('summary') || qL.includes('how is') || qL.includes('overview') || qL.includes('status')) {
      answer = [
        `Restaurant at a glance:`,
        `Revenue today: ₹${todayRev.toLocaleString()} · Month: ₹${monthRev.toLocaleString()}`,
        `Orders: ${pendingOrders.length} pending · ${occ} tables occupied`,
        `Stock alerts: ${lowStockItems.length} items low`,
        `Service requests: ${pendingRequests.length} pending`,
        `Menu: ${totalDishes - hiddenDishes.length} active dishes`,
      ].join('\n');

    } else {
      answer = [
        'I can help with:',
        'Revenue — today / weekly / monthly / payment split',
        'Orders — pending, ready, served, live tables',
        'Inventory — low stock, out of stock, total value, procurement',
        'Menu — best sellers, margins, slow items, hidden dishes',
        'Staff — attendance, payroll',
        'Extras — beverages stock, revenue',
        'Wastage — today\'s entries and cost',
        'Try: "today\'s revenue", "low stock items", "best selling dish", "staff attendance today"'
      ].join('\n');
    }

    setAssistMessages(prev => [...prev, { role: 'assistant', text: answer, ts: new Date() }]);
  } catch {
    setAssistMessages(prev => [...prev, { role: 'assistant', text: 'Unable to fetch data right now. Please try again in a moment.', ts: new Date() }]);
  } finally {
    setAssistLoading(false);
    setTimeout(() => assistEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 120);
  }
};
  return handleAssistQuery;
}
