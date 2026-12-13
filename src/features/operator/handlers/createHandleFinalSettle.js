// Operator portal handler "handleFinalSettle", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { billFinalAmount, BASE_URL } from '../operatorShared.jsx';

export function createHandleFinalSettle({
  activePaymentType, clearTenders, discount, discountReason, discountType, fetchAnalytics,
  fetchInitialData, fetchManagementData, fetchTableRevenueData, fetchTurnTimeData, floorLayout,
  generateBill, getJoinedGroup, giftAmountIn, giftCodeIn, isSettling, paymentModes, rewardCodeIn,
  selectedSingleMode, selectedTable, selectedTableRef, setActivePaymentType, setConfirmModal,
  setDiscount, setDiscountReason, setIsSettling, setOrders, setPaymentModes, setSelectedTable,
  setTableBill, setTipAmount, settlingRef, showNotif, tableBill, tenantId, tenderInfo, tipAmount
}) {
  const handleFinalSettle = async () => {
    // 🔒 PREVENT DOUBLE-FIRE: Guard against multiple clicks
    if (isSettling || settlingRef.current) return;
    settlingRef.current = true;
    setIsSettling(true);
    
const cgstPct         = parseFloat(tableBill.cgstPct) / 100;  // e.g. 2.5% → 0.025
const sgstPct         = parseFloat(tableBill.sgstPct) / 100;
const preDiscountTotal = billFinalAmount(tableBill, 'flat', 0);
// Same fix as settleBill(): a flat ₹ discount comes off the final bill directly, not
// off the pre-tax subtotal with tax then recomputed on the reduced amount — those two
// approaches give different final numbers, and only the first matches what "₹50 off"
// actually means to an operator typing it in.
const finalAmt = billFinalAmount(tableBill, discountType, discount);
const discountedSub   = Math.round((finalAmt / (1 + cgstPct + sgstPct)) * 100) / 100;
const discountedCgst  = Math.round(discountedSub * cgstPct * 100) / 100;
const discountedSgst  = Math.round(discountedSub * sgstPct * 100) / 100;

const paymentMethodDetails = activePaymentType === 'split'
        ? { type: 'split', breakdown: { cash: Number(paymentModes.cash || 0), upi: Number(paymentModes.upi || 0), card: Number(paymentModes.card || 0) } }
        : { type: 'full', method: selectedSingleMode };
    
    // Close modal immediately to prevent re-trigger
    setConfirmModal({ show: false, title: '', subtitle: '', onConfirm: null });
    
    try {
const joinedTables = getJoinedGroup(selectedTable, floorLayout).filter(t => String(t) !== String(selectedTable));
const settleBody = {
    discount,
    discountType,
    discountReason,
    finalAmount:    finalAmt,
    paymentMethods: paymentMethodDetails,
    customerPhone:  "",
    subtotal:       discountedSub,      // ← discounted subtotal
    cgst:           discountedCgst,     // ← CGST on discounted amount
    sgst:           discountedSgst,     // ← SGST on discounted amount
    joinedTables,                       // ← bill any joined tables together as one party
    tipAmount:      Number(tipAmount) > 0 ? Number(tipAmount) : undefined, // tip is recorded, never added to the invoice or GST
    waiveServiceCharge: tableBill.scWaived === true ? true : undefined, // needs the manager PIN when the restaurant has approvals on (the PIN prompt above handles it)
    giftCard:       tenderInfo && !tenderInfo.error && giftCodeIn.trim() ? { code: giftCodeIn.trim(), ...(Number(giftAmountIn) > 0 ? { amount: Number(giftAmountIn) } : {}) } : undefined,
    rewardCode:     tenderInfo && !tenderInfo.error && rewardCodeIn.trim() ? rewardCodeIn.trim() : undefined,
};
// A discount above the restaurant's limit needs the manager PIN: the server answers 403 APPROVAL_REQUIRED and the shared request handler above asks
// for the PIN and sends this same settlement again with it.
const res = await axios.patch(`${BASE_URL}/admin/settle/${tenantId}/${selectedTable}`, settleBody);
        
        // ── Deduct extra items from stock on settlement ──


        if (res.data?.duplicate) {
            showNotif(`Already settled — Invoice #${res.data.billNo}`, "info");
            setTableBill(null);
            setSelectedTable(null);
            await fetchInitialData();
            await fetchAnalytics();
            return;
        }
        
        if (res.data?.billNo) {
            const settledTable = selectedTable; // the table this settlement was for (the cashier may open another during the 1.5 s below)
            if (selectedTableRef.current === settledTable) setTableBill(p => ({ ...p, billNo: res.data.billNo }));
            showNotif(`Invoice #${res.data.billNo} Generated`, "success");
            
            // Immediately remove from local state so table goes dark NOW
            // Joined tables were billed in the same settlement: drop their orders too (they lingered as live tables until the refetch).
            setOrders(prev => prev.filter(o =>
                !(String(o.tableNumber) === String(selectedTable) || joinedTables.map(String).includes(String(o.tableNumber)))
            ));
            
            // Delay cleanup to show success briefly
            setTimeout(async () => {
                // This used to close and reset whatever table was open 1.5 s later - including the NEXT table the cashier had
                // already started billing (their bill, discount and payment split vanished mid-entry).
                if (selectedTableRef.current === settledTable) {
                    setTableBill(null);
                    setSelectedTable(null);
                    setPaymentModes({ cash: 0, upi: 0, card: 0 });
                    setActivePaymentType('full');
                    setDiscount(0);
                    setDiscountReason('');
                    setTipAmount('');
                    clearTenders();
                }
                await fetchInitialData();
                await fetchAnalytics();
                fetchManagementData();
                fetchTurnTimeData();
                fetchTableRevenueData();
            }, 1500);
        }
    } catch (err) {
        // Show the server's real reason instead of a generic message that hides what went wrong.
        showNotif(err.response?.data?.error || "Failed to save to database", "error");
        // 409 = bill changed on the server; reload it so the operator sees the real total.
        if (err.response?.status === 409 && selectedTable && selectedTable !== 'Online') generateBill(selectedTable);
    } finally {
        settlingRef.current = false;
        setIsSettling(false);
    }
};
  return handleFinalSettle;
}
