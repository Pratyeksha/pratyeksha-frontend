// Operator portal handler "downloadAllTodaysInvoices", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { BASE_URL } from '../operatorShared.jsx';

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

    // ── Builds ONE invoice's inner HTML (no page-break styling — each is captured separately) ──
    const escInv = (v) => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const buildInvoiceHTML = (bill) => {
      const itemRows = (bill.items || []).map(it => {
        const unitPrice = it.pricePerUnit
          ? Number(it.pricePerUnit).toFixed(0)
          : (it.quantity > 0 ? (it.subtotal / it.quantity).toFixed(0) : '—');
        return `
          <div style="display:flex;justify-content:space-between;margin-bottom:9px;font-size:14px;">
            <span style="font-weight:700;">
              ${it.quantity}x ${escInv(it.name)}${it.portion && it.portion !== 'Single' ? ` <span style="font-size:11px;color:#999;">(${escInv(it.portion)})</span>` : ''}
              <br/><span style="color:#999;font-size:11px;">@ ₹${unitPrice}</span>
            </span>
            <b>₹${Number(it.subtotal || 0).toFixed(2)}</b>
          </div>
        `;
      }).join('');

      const paymentMode = bill.paymentDetails?.method === 'split'
        ? 'SPLIT PAYMENT'
        : (bill.paymentDetails?.method || '—').toUpperCase();

      const sourceTag = bill.isAggregator
        ? `<span style="background:${bill.aggregatorPlatform === 'zomato' ? '#cb202d' : '#fc8019'};color:#fff;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:900;letter-spacing:0.5px;margin-left:8px;">${(bill.aggregatorPlatform || '').toUpperCase()}</span>`
        : '';

      const settledDate = bill.settledAt ? new Date(bill.settledAt) : new Date();
      const dateStr = isNaN(settledDate.getTime())
        ? '—'
        : settledDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).toUpperCase();
      const timeStr = isNaN(settledDate.getTime())
        ? '—'
        : settledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });

      const exactTotal = Number(bill.grandTotal || 0);
      const grandTotal = Math.round(exactTotal);
      const roundOff = Math.round((grandTotal - exactTotal) * 100) / 100;
      const tableOrCustomerLabel = bill.isAggregator ? 'CUSTOMER' : 'TABLE';
      const tableOrCustomerValue = escInv(bill.isAggregator ? (bill.customerName || 'Online') : (bill.tableNumber || '—'));

      return `
        <div style="width:794px;background:#ffffff;padding:68px;font-family:Arial,sans-serif;color:#000000;box-sizing:border-box;">

          <div style="text-align:center;margin-bottom:16px;">
            <h4 style="margin:0;font-size:10px;letter-spacing:2px;font-weight:800;color:#888;">TAX INVOICE${sourceTag}</h4>
            <h1 style="margin:5px 0;color:#555;font-size:26px;font-weight:900;text-transform:uppercase;">${escInv(bill.businessName || '')}</h1>
            <p style="font-size:10px;color:#555;margin:0 0 3px;font-weight:600;">${escInv(bill.address || 'Address not configured')}</p>
            <p style="font-size:11px;font-weight:800;margin:2px 0;">GSTIN: ${escInv(bill.gstin || '—')}</p>
            ${bill.fssaiNumber ? `<p style="font-size:10px;font-weight:700;margin:2px 0;color:#666;">FSSAI: ${escInv(bill.fssaiNumber)}</p>` : ''}
          </div>

          <div style="border-top:2px solid #000;border-bottom:2px solid #000;padding:8px 0;display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
            <div>
              <div style="font-size:9px;font-weight:900;color:#888;letter-spacing:1px;">BILL NO. (TODAY)</div>
              <div style="font-size:18px;font-weight:900;">#${escInv(bill.billNo ?? '—')}</div>
              <div style="font-size:9px;color:#aaa;margin-top:2px;">Total #${bill.totalBillCount ?? '—'}</div>
            </div>
            <div>
              <div style="font-size:9px;font-weight:900;color:#888;letter-spacing:1px;">${tableOrCustomerLabel}</div>
              <div style="font-size:18px;font-weight:900;">${tableOrCustomerValue}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12px;font-weight:800;">${dateStr}</div>
              <div style="font-size:11px;color:#666;">${timeStr}</div>
            </div>
          </div>

          <div style="padding:6px 0;">
            <div style="display:flex;justify-content:space-between;font-size:9px;font-weight:900;color:#888;margin-bottom:8px;letter-spacing:0.5px;">
              <span>ITEM DESCRIPTION</span><span>TOTAL</span>
            </div>
            ${itemRows}
          </div>

          <div style="border-top:1px solid #eee;padding-top:12px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;padding:4px 0;">
              <span>Subtotal (excl. tax)</span><span>₹${Number(bill.subtotal || 0).toFixed(2)}</span>
            </div>
            ${Number(bill.serviceCharge) > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Service charge @ ${Number(bill.serviceChargePct) || 0}%</span><span>₹${Number(bill.serviceCharge).toFixed(2)}</span></div>` : (bill.serviceChargeWaived ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#888;"><span>Service charge</span><span>waived</span></div>` : '')}
            <div style="display:flex;justify-content:space-between;padding:4px 0;">
              <span>CGST @ ${bill.cgstPct ?? '—'}%</span><span>₹${Number(bill.cgst || 0).toFixed(2)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:4px 0;">
              <span>SGST @ ${bill.sgstPct ?? '—'}%</span><span>₹${Number(bill.sgst || 0).toFixed(2)}</span>
            </div>
            ${bill.discountValue > 0 ? `
            <div style="display:flex;justify-content:space-between;padding:4px 0;color:#8a704d;">
              <span>Discount${bill.discountReason ? ` · ${escInv(bill.discountReason)}` : ''}</span>
              <span>- ${bill.discountType === 'percent' ? `${bill.discountValue}%` : `₹${Number(bill.discountValue).toFixed(2)}`}</span>
            </div>` : ''}
            ${Number(bill.paymentDetails?.giftCard) > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#555;"><span>Paid by gift card</span><span>₹${Number(bill.paymentDetails.giftCard).toFixed(2)}</span></div>` : ''}
            ${Number(bill.paymentDetails?.loyalty) > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#555;"><span>Paid by loyalty reward</span><span>₹${Number(bill.paymentDetails.loyalty).toFixed(2)}</span></div>` : ''}
            ${Number(bill.creditedTotal) > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#8a704d;"><span>Credit notes issued</span><span>- ₹${Number(bill.creditedTotal).toFixed(2)}</span></div>` : ''}
            ${roundOff !== 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#888;"><span>Round off</span><span>${roundOff > 0 ? '+' : '-'}₹${Math.abs(roundOff).toFixed(2)}</span></div>` : ''}
            <p style="font-size:9px;font-style:italic;margin-top:8px;font-weight:700;color:#888;">${escInv(bill.totalInWords || '')}</p>
          </div>

          <div style="border-top:2px solid #000;padding-top:14px;margin-top:14px;">
            <div style="display:flex;justify-content:space-between;font-size:22px;font-weight:900;">
              <span>GRAND TOTAL</span>
              <span>₹${grandTotal}</span>
            </div>
            <div style="font-size:9px;font-weight:800;color:#888;text-align:right;margin-top:4px;">
              MODE: ${escInv(paymentMode)}
            </div>
          </div>

          <div style="text-align:center;margin-top:24px;font-size:9px;font-weight:900;color:#ccc;letter-spacing:1px;">
            <img src="/pratyeksha-logo.png" alt="Pratyeksha" style="width:115px;height:auto;background:#f7f3eb;border-radius:5px;padding:3px 5px;" />
          </div>
        </div>
      `;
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
      width: 794px;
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
      const imgWidth = pdfPageWidth;
      const imgHeight = (canvas.height * pdfPageWidth) / canvas.width;

      if (renderedCount > 0) pdf.addPage(); // was `i > 0`: a skipped first bill left a blank first page / mis-paged PDF
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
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
