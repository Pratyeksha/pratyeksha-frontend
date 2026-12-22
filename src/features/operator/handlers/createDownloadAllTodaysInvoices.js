// Operator portal handler "downloadAllTodaysInvoices", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { BASE_URL } from '../operatorShared.jsx';
import { buildBillHtml, BILL_WIDTH, esc as escInv } from '../../../shared/lib/billTemplate.js';

export function createDownloadAllTodaysInvoices({
  setIsDownloadingAllBills, showNotif, tenantId
}) {
  const downloadAllTodaysInvoices = async () => {
  setIsDownloadingAllBills(true);
  try {
    const res = await axios.get(`${BASE_URL}/admin/bills/${tenantId}/today`);
    const bills = res.data?.bills || [];


    if (bills.length === 0) {
      showNotif('No settled invoices found for today', 'info');
      setIsDownloadingAllBills(false);
      return;
    }

    // ── Builds ONE invoice's HTML — the same compact layout the Billing screen and the menu-app PDF use ──
    const buildInvoiceHTML = (bill) => {
      const paymentMode = bill.paymentDetails?.method === 'split' ? 'SPLIT PAYMENT' : (bill.paymentDetails?.method || '—').toUpperCase();
      const sourceTag = bill.isAggregator
        ? `<span style="background:${bill.aggregatorPlatform === 'zomato' ? '#cb202d' : '#fc8019'};color:#fff;padding:1px 6px;border-radius:3px;font-size:8px;font-weight:900;margin-left:6px;letter-spacing:.5px;">${escInv((bill.aggregatorPlatform || '').toUpperCase())}</span>`
        : '';
      const settledDate = bill.settledAt ? new Date(bill.settledAt) : new Date();
      const bad = isNaN(settledDate.getTime());
      const dateStr = bad ? '—' : settledDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
      const timeStr = bad ? '—' : settledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
      const exactTotal = Number(bill.grandTotal || 0);
      const grandTotal = Math.round(exactTotal);
      const roundOff = Math.round((grandTotal - exactTotal) * 100) / 100;
      const m2 = (n) => `₹${Number(n || 0).toFixed(2)}`;
      const rows = [{ label: 'Subtotal (excl. tax)', value: m2(bill.subtotal) }];
      if (Number(bill.serviceCharge) > 0) rows.push({ label: `Service charge @ ${Number(bill.serviceChargePct) || 0}%`, value: m2(bill.serviceCharge) });
      else if (bill.serviceChargeWaived) rows.push({ label: 'Service charge', value: 'waived', muted: true });
      rows.push({ label: `CGST @ ${bill.cgstPct ?? '—'}%`, value: m2(bill.cgst) });
      rows.push({ label: `SGST @ ${bill.sgstPct ?? '—'}%`, value: m2(bill.sgst) });
      if (bill.discountValue > 0) rows.push({ label: `Discount${bill.discountReason ? ` · ${bill.discountReason}` : ''}`, value: bill.discountType === 'percent' ? `${bill.discountValue}%` : m2(bill.discountValue), minus: true });
      if (Number(bill.paymentDetails?.giftCard) > 0) rows.push({ label: 'Paid by gift card', value: m2(bill.paymentDetails.giftCard), muted: true });
      if (Number(bill.paymentDetails?.loyalty) > 0) rows.push({ label: 'Paid by loyalty reward', value: m2(bill.paymentDetails.loyalty), muted: true });
      if (Number(bill.creditedTotal) > 0) rows.push({ label: 'Credit notes issued', value: m2(bill.creditedTotal), minus: true });
      if (roundOff !== 0) rows.push({ label: 'Round off', value: `${roundOff > 0 ? '+' : '-'}₹${Math.abs(roundOff).toFixed(2)}`, muted: true });
      return buildBillHtml({
        businessName: bill.businessName || '', address: bill.address || 'Address not configured', gstin: bill.gstin, fssai: bill.fssaiNumber, sourceTag,
        billNo: bill.billNo ?? '—', tableLabel: bill.isAggregator ? 'CUSTOMER' : 'TABLE',
        tableValue: bill.isAggregator ? (bill.customerName || 'Online') : (bill.tableNumber || '—'),
        date: dateStr, time: timeStr,
        items: (bill.items || []).map((it) => ({
          qty: it.quantity, name: it.name, portion: it.portion,
          rate: it.pricePerUnit ? Number(it.pricePerUnit).toFixed(0) : (it.quantity > 0 ? (it.subtotal / it.quantity).toFixed(0) : '—'),
          amount: it.subtotal,
        })),
        rows, grand: String(grandTotal), words: bill.totalInWords || '', mode: paymentMode, logoSrc: '/pratyeksha-logo.png',
      });
    };

    // ── Dynamically import both libs we need: html2canvas (for the actual capture) + jsPDF (for page assembly) ──
    const html2canvas = (await import('html2canvas')).default;
    const { jsPDF } = await import('jspdf');

    const pdf = new jsPDF({ unit: 'px', format: 'a4', orientation: 'portrait' });
    const pdfPageWidth = pdf.internal.pageSize.getWidth();
    const pdfPageHeight = pdf.internal.pageSize.getHeight();

    // ── Single off-screen render host — reused per bill so memory stays low ──
    const renderHost = document.createElement('div');
    renderHost.style.cssText = `
      position: fixed;
      top: 0;
      left: -9999px;
      width: ${BILL_WIDTH}px;
      background: #ffffff;
    `;
    document.body.appendChild(renderHost);
    let renderedCount = 0;
    try {
    for (let i = 0; i < bills.length; i++) {
      renderHost.innerHTML = buildInvoiceHTML(bills[i]);

      // Force reflow + wait for paint before capturing
      renderHost.getBoundingClientRect();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      const targetEl = renderHost.firstElementChild;

      if (targetEl.scrollHeight < 50) {
        console.error(`[downloadAllTodaysInvoices] bill ${i + 1} failed to render — skipping`);
        continue;
      }

      const canvas = await html2canvas(targetEl, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: true,
        width: targetEl.scrollWidth,
        height: targetEl.scrollHeight,
        windowWidth: targetEl.scrollWidth,
        windowHeight: targetEl.scrollHeight
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);

      // Scale the captured image to fit the PDF page width, preserving aspect ratio
      const imgWidth = Math.min(pdfPageWidth - 40, BILL_WIDTH * 1.25);
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const imgX = (pdfPageWidth - imgWidth) / 2;

      if (renderedCount > 0) pdf.addPage(); // was `i > 0`: a skipped first bill left a blank first page / mis-paged PDF
      pdf.addImage(imgData, 'JPEG', imgX, 24, imgWidth, imgHeight);
      renderedCount += 1;
    }
    } finally {
      if (renderHost.parentNode) renderHost.parentNode.removeChild(renderHost); // was only removed on the success path
    }
    if (renderedCount === 0) { showNotif('No invoices could be rendered', 'error'); return; }

    const todayStr = new Date(new Date().getTime() + 330 * 60 * 1000).toISOString().split('T')[0];
    pdf.save(`Pratyeksha_All_Invoices_${todayStr}.pdf`);

    showNotif(`${renderedCount} invoice${renderedCount !== 1 ? 's' : ''} downloaded${renderedCount < bills.length ? ` (${bills.length - renderedCount} skipped)` : ''}`, renderedCount < bills.length ? 'info' : 'success');
  } catch (err) {
    console.error('Download all invoices error:', err);
    showNotif('Failed to generate invoice PDF', 'error');
  } finally {
    setIsDownloadingAllBills(false);
  }
};
  return downloadAllTodaysInvoices;
}
