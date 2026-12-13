// Operator portal handler "generatePurchaseOrderPDF", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import { escHtml } from '../operatorShared.jsx';

export function createGeneratePurchaseOrderPDF({
  procurementData, showNotif, tenantConfig
}) {
  const generatePurchaseOrderPDF = async (vendor) => {
  const itemsForVendor = (procurementData || []).filter(p =>
    (p.vendorId === vendor._id || p.vendorId?.toString?.() === vendor._id?.toString?.())
    && p.suggestedReorderQty > 0
  );
  if (itemsForVendor.length === 0) {
    showNotif(`Nothing due for reorder from ${vendor.name} right now`, 'info');
    return;
  }

  const today = new Date();
  const poNumber = `PO-${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}${String(today.getDate()).padStart(2,'0')}-${vendor.name.replace(/[^a-zA-Z0-9]/g,'').slice(0,4).toUpperCase()}`;
  const rows = itemsForVendor.map((it, i) => `
    <tr>
      <td style="padding:10px 8px;border-bottom:1px solid #eee;font-size:12px;">${i+1}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #eee;font-size:12px;font-weight:700;">${escHtml(it.itemName)}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #eee;font-size:12px;text-align:right;">${it.suggestedReorderQty}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #eee;font-size:12px;">${escHtml(it.unit)}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #eee;font-size:12px;text-align:right;">${it.currentStock}</td>
    </tr>
  `).join('');

  const poHTML = `
    <div id="po-frame" style="width:794px;padding:48px;background:#fff;font-family:Arial,sans-serif;color:#111;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #111;padding-bottom:16px;margin-bottom:24px;">
        <div>
          <div style="font-size:22px;font-weight:900;letter-spacing:1px;">${escHtml(tenantConfig?.name || 'PURCHASE ORDER')}</div>
          <div style="font-size:11px;color:#666;margin-top:4px;">${escHtml(tenantConfig?.address || '')}</div>
          ${tenantConfig?.gstin ? `<div style="font-size:11px;color:#666;">GSTIN: ${escHtml(tenantConfig.gstin)}</div>` : ''}
        </div>
        <div style="text-align:right;">
          <div style="font-size:16px;font-weight:900;color:#a8957a;">PURCHASE ORDER</div>
          <div style="font-size:12px;color:#666;margin-top:4px;">${poNumber}</div>
          <div style="font-size:12px;color:#666;">${today.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day:'numeric', month:'short', year:'numeric' })}</div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;margin-bottom:24px;">
        <div style="flex:1;">
          <div style="font-size:10px;color:#999;font-weight:800;letter-spacing:0.5px;margin-bottom:6px;">VENDOR</div>
          <div style="font-size:14px;font-weight:900;">${escHtml(vendor.name)}</div>
          ${vendor.contactPerson ? `<div style="font-size:12px;color:#444;margin-top:2px;">Attn: ${escHtml(vendor.contactPerson)}</div>` : ''}
          ${vendor.phone ? `<div style="font-size:12px;color:#444;">${escHtml(vendor.phone)}</div>` : ''}
          ${vendor.email ? `<div style="font-size:12px;color:#444;">${escHtml(vendor.email)}</div>` : ''}
          ${vendor.address ? `<div style="font-size:12px;color:#444;margin-top:2px;">${escHtml(vendor.address)}</div>` : ''}
        </div>
        <div style="flex:1;text-align:right;">
          <div style="font-size:10px;color:#999;font-weight:800;letter-spacing:0.5px;margin-bottom:6px;">TERMS</div>
          <div style="font-size:12px;color:#444;">Payment: ${escHtml(vendor.paymentTerms || 'COD')}</div>
          <div style="font-size:12px;color:#444;">Expected lead time: ${vendor.leadTimeDays || 1} day${(vendor.leadTimeDays||1)>1?'s':''}</div>
        </div>
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
        <thead>
          <tr style="background:#111;color:#fff;">
            <th style="padding:10px 8px;text-align:left;font-size:11px;">#</th>
            <th style="padding:10px 8px;text-align:left;font-size:11px;">ITEM</th>
            <th style="padding:10px 8px;text-align:right;font-size:11px;">QTY TO ORDER</th>
            <th style="padding:10px 8px;text-align:left;font-size:11px;">UNIT</th>
            <th style="padding:10px 8px;text-align:right;font-size:11px;">CURRENT STOCK</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div style="margin-top:40px;padding-top:16px;border-top:1px solid #ddd;font-size:10px;color:#999;">
        Generated from live stock levels and 30-day average usage on ${today.toLocaleString('en-IN')}. Quantities are suggestions — please review before ordering.
      </div>
    </div>
  `;

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;top:-9999px;left:-9999px;';
  container.innerHTML = poHTML;
  document.body.appendChild(container);

  // Same pattern as the salary slip: a failed import / render left the hidden purchase-order node in <body> and told the operator nothing.
  try {
    const html2pdf = await import('html2pdf.js');
    const el = container.querySelector('#po-frame');
    await html2pdf.default().set({
      margin: 0,
      filename: `${poNumber}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { scale: 2.5, backgroundColor: '#ffffff', useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(el).save();
    showNotif(`Purchase order generated for ${vendor.name}`);
  } catch (err) {
    console.error('Purchase order PDF error:', err);
    showNotif('Could not generate the purchase order PDF — please try again', 'error');
  } finally {
    if (container.parentNode) container.parentNode.removeChild(container);
  }
};
  return generatePurchaseOrderPDF;
}
