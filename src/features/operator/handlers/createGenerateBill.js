// Operator portal handler "generateBill", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { BASE_URL } from '../operatorShared.jsx';

export function createGenerateBill({
  billLoadSeq, floorLayout, getJoinedGroup, orders, setDiscount, setDiscountReason, setPaymentModes,
  setSelectedTable, setTableBill, setTenantConfig, showNotif, tenantConfig, tenantId
}) {
  const generateBill = async (id) => {
  const mySeq = ++billLoadSeq.current; // tapping Table A then Table B: A's slower reply used to overwrite B's bill
  setSelectedTable(id);
  setDiscount(0); setDiscountReason('');
  setPaymentModes({ cash: 0, upi: 0, card: 0 });
  try {
    const joinedForBill = getJoinedGroup(id, floorLayout).filter(t => String(t) !== String(id));
    const joinedQuery = joinedForBill.length > 0 ? `?joined=${encodeURIComponent(joinedForBill.join(','))}` : '';
    const [res, countRes, tenantRes] = await Promise.all([
      axios.get(`${BASE_URL}/admin/bill/${tenantId}/${id}${joinedQuery}`),
      axios.get(`${BASE_URL}/admin/daily-bill-count/${tenantId}`).catch(() => ({ data: { nextBillNo: 1 } })),
      axios.get(`${BASE_URL}/tenant/${tenantId}`).catch(() => ({ data: null }))
    ]);

    if (mySeq !== billLoadSeq.current) return; // a newer table was opened while this bill was loading
    // Always refresh tenantConfig so cgst/sgst/address are fresh
    if (tenantRes.data) setTenantConfig(tenantRes.data);
    const freshTenant = tenantRes.data || tenantConfig;

const rawItems = res.data.flatMap(o => o.items);
if (!rawItems.length) {
  // Check if there are pending (not-yet-ready) orders for this table
  const pendingForTable = orders.filter(o =>
    o.tableNumber?.toString() === id?.toString() &&
    o.status === 'pending'
  );
  if (pendingForTable.length > 0) {
    showNotif('Orders are in kitchen — wait for KDS to mark ready before billing', 'error');
  } else {
    showNotif('No active orders found for this table', 'error');
  }
  setTableBill(null);
  return;
}
 

    const aggregated = rawItems.reduce((acc, item) => {
      const portionKey = item.portion || 'Single';
      const ex = acc.find(i => i.name === item.name && (i.portion || 'Single') === portionKey);
      if (ex) {
        ex.quantity += Number(item.quantity || 1);
        ex.subtotal += Number(item.subtotal || 0);
      } else {
acc.push({
  ...item,
  quantity: Number(item.quantity || 1),
  subtotal: Number(item.subtotal || 0),
});
      }
      return acc;
    }, []);

aggregated.forEach(item => {
  // Prefer stored pricePerUnit from order item (exact selling price)
  // Fall back to derived value only if not available
  if (!item.pricePerUnit || item.pricePerUnit === 0) {
    item.pricePerUnit = item.quantity > 0
      ? Math.round((item.subtotal / item.quantity) * 100) / 100
      : 0;
  }
});

    // Use tenant-stored cgst/sgst percentages
    const cgstPct  = (freshTenant?.config?.cgstPercentage ?? 2.5) / 100;
    const sgstPct  = (freshTenant?.config?.sgstPercentage ?? 2.5) / 100;
    const totalTaxPct = cgstPct + sgstPct;

    const subtotal   = aggregated.reduce((a, i) => a + i.subtotal, 0);
    // Service charge from the restaurant's setting: taxed with the food (GST is charged on food + service charge).
    const scPctCfg   = Number(freshTenant?.config?.serviceChargePercent) > 0 && Number(freshTenant?.config?.serviceChargePercent) <= 25 ? Number(freshTenant.config.serviceChargePercent) : 0;
    const serviceCharge = Math.round(subtotal * (scPctCfg / 100) * 100) / 100;
    const cgst       = Math.round((subtotal + serviceCharge) * cgstPct * 100) / 100;
    const sgst       = Math.round((subtotal + serviceCharge) * sgstPct * 100) / 100;
const grandTotal = Math.round((subtotal + serviceCharge + cgst + sgst) * 100) / 100;

    setTableBill({
      items:         aggregated,
      subtotal,
      serviceChargePct: scPctCfg,
      serviceCharge,
      scWaived:      false,
      cgst,
      sgst,
      cgstPct:       (cgstPct * 100).toFixed(1),
      sgstPct:       (sgstPct * 100).toFixed(1),
      total:         grandTotal,
      billNo:        countRes.data.nextBillNo,
      totalBillCount: (freshTenant?.totalBillCount || 0) + 1,
      fssaiNumber:   freshTenant?.fssaiNumber || '',
      address:       freshTenant?.address
                       ? [freshTenant.address.street, freshTenant.address.city, [freshTenant.address.state, freshTenant.address.pincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ') /* partial address used to print 'undefined' */
                       : '',
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).toUpperCase(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
    });
  } catch (err) {
    console.error('Bill Error:', err);
    // The bill modal just vanished with no message when the bill request failed; tell the operator why.
    if (mySeq !== billLoadSeq.current) return;
    showNotif(err?.response?.data?.error || 'Could not load the bill. Please try again.', 'error');
    setSelectedTable(null);
  }
};
  return generateBill;
}
