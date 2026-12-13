// Operator portal handler "generateOnlineBill", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { BASE_URL } from '../operatorShared.jsx';

export function createGenerateOnlineBill({
  setDiscount, setDiscountReason, setPaymentModes, setSelectedTable, setTableBill, setTenantConfig,
  showNotif, tenantConfig, tenantId
}) {
  const generateOnlineBill = async () => {
  setSelectedTable('Online');
  setDiscount(0); setDiscountReason('');
  setPaymentModes({ cash: 0, upi: 0, card: 0 });
  try {
    const [res, countRes, tenantRes] = await Promise.all([
      axios.get(`${BASE_URL}/admin/bills/${tenantId}/today`),
      axios.get(`${BASE_URL}/admin/daily-bill-count/${tenantId}`).catch(() => ({ data: { nextBillNo: 1 } })),
      axios.get(`${BASE_URL}/tenant/${tenantId}`).catch(() => ({ data: null }))
    ]);

    if (tenantRes.data) setTenantConfig(tenantRes.data);
    const freshTenant = tenantRes.data || tenantConfig;

    // Only today's Swiggy/Zomato settled invoices
    const onlineBills = (res.data?.bills || []).filter(b => b.isAggregator);
    if (onlineBills.length === 0) { setTableBill(null); return; }

    // Aggregate line items across all online orders for the on-screen summary view
    const aggregated = [];
    onlineBills.forEach(b => {
      (b.items || []).forEach(item => {
        const portionKey = item.portion || 'Single';
        const ex = aggregated.find(i => i.name === item.name && (i.portion || 'Single') === portionKey);
        if (ex) {
          ex.quantity += Number(item.quantity || 1);
          ex.subtotal += Number(item.subtotal || 0);
        } else {
          aggregated.push({ ...item, quantity: Number(item.quantity || 1), subtotal: Number(item.subtotal || 0) });
        }
      });
    });

    const cgstPct = (freshTenant?.config?.cgstPercentage ?? 2.5) / 100;
    const sgstPct = (freshTenant?.config?.sgstPercentage ?? 2.5) / 100;
    const subtotal = onlineBills.reduce((a, b) => a + (Number(b.subtotal) || 0), 0);
    const cgst = onlineBills.reduce((a, b) => a + (Number(b.cgst) || 0), 0);
    const sgst = onlineBills.reduce((a, b) => a + (Number(b.sgst) || 0), 0);
    const grandTotal = onlineBills.reduce((a, b) => a + (Number(b.grandTotal) || 0), 0);

    setTableBill({
      items: aggregated,
      subtotal,
      cgst,
      sgst,
      cgstPct: (cgstPct * 100).toFixed(1),
      sgstPct: (sgstPct * 100).toFixed(1),
      total: grandTotal,
      billNo: countRes.data.nextBillNo,
      totalBillCount: (freshTenant?.totalBillCount || 0) + 1,
      fssaiNumber: freshTenant?.fssaiNumber || '',
      address: freshTenant?.address
        ? [freshTenant.address.street, freshTenant.address.city, [freshTenant.address.state, freshTenant.address.pincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ') /* partial address used to print 'undefined' */
        : '',
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).toUpperCase(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }),
      isOnlineSummary: true,
      orderCount: onlineBills.length
    });
  } catch (err) {
    console.error('Online Bill Error:', err);
    showNotif(err?.response?.data?.error || 'Could not load online orders. Please try again.', 'error');
    setSelectedTable(null);
  }
};
  return generateOnlineBill;
}
