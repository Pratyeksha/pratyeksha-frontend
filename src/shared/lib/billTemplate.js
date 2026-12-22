// One compact bill layout, shared by the operator portal (Billing screen look + "download all invoices" PDF) and the menu app's
// tax-invoice PDF, so a customer's copy looks exactly like the restaurant's. Pure string builder with inline styles only
// (html2canvas / html2pdf capture it as is, and a blob: page may not run inline scripts).
//
//   buildBillHtml({ businessName, address, phone, gstin, fssai, sourceTag, billNo, totalBillCount, tableLabel, tableValue,
//                   customer, date, time, items:[{ qty, name, portion, rate, amount, extra }],
//                   rows:[{ label, value, muted, minus }], grand, words, mode, note, logoSrc })
//
// `grand` is the already formatted grand total text (no ₹); `rows` are the lines between the items and the grand total.

export const BILL_WIDTH = 360; // px — a till-roll sized receipt; the PDF centres it on A4

export const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
export const money = (n) => `₹${(Number(n) || 0).toFixed(2)}`;

const F = 'Arial,Helvetica,sans-serif';

export function buildBillHtml(d, { rootId = '', width = BILL_WIDTH } = {}) {
  const items = (d.items || []).map((it) => `
    <div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dotted #ddd;font-size:11px;line-height:1.3;">
      <span style="min-width:0;">
        <b style="font-weight:700;">${esc(it.qty)} × ${esc(it.name)}</b>${it.portion && it.portion !== 'Single' ? `<span style="color:#888;"> (${esc(it.portion)})</span>` : ''}${it.extra ? ' *' : ''}
        <span style="color:#999;font-size:9px;"> @ ₹${esc(it.rate)}</span>
      </span>
      <b style="white-space:nowrap;font-weight:700;">${money(it.amount)}</b>
    </div>`).join('');

  const rows = (d.rows || []).map((r) => `
    <div style="display:flex;justify-content:space-between;gap:10px;padding:1.5px 0;font-size:10.5px;color:${r.muted ? '#888' : '#333'};">
      <span>${esc(r.label)}</span><span style="white-space:nowrap;">${r.minus ? '- ' : ''}${esc(r.value)}</span>
    </div>`).join('');

  const meta = [
    d.billNo != null && d.billNo !== '' ? `<div><div style="font-size:8px;font-weight:800;color:#888;letter-spacing:.8px;">BILL NO.</div><div style="font-size:13px;font-weight:900;">#${esc(d.billNo)}</div></div>` : '',
    d.tableValue ? `<div style="text-align:center;"><div style="font-size:8px;font-weight:800;color:#888;letter-spacing:.8px;">${esc(d.tableLabel || 'TABLE')}</div><div style="font-size:13px;font-weight:900;">${esc(d.tableValue)}</div></div>` : '',
    `<div style="text-align:right;"><div style="font-size:10.5px;font-weight:800;">${esc(d.date)}</div><div style="font-size:9.5px;color:#666;">${esc(d.time)}</div></div>`,
  ].join('');

  return `<div ${rootId ? `id="${rootId}"` : ''} style="width:${width}px;box-sizing:border-box;background:#fff;color:#000;font-family:${F};padding:18px 20px 14px;">
  <div style="text-align:center;margin-bottom:8px;">
    <div style="font-size:8px;font-weight:800;letter-spacing:2.5px;color:#888;">TAX INVOICE${d.sourceTag || ''}</div>
    <div style="font-size:16px;font-weight:900;text-transform:uppercase;margin:2px 0 3px;line-height:1.15;">${esc(d.businessName || 'Restaurant')}</div>
    ${d.address ? `<div style="font-size:9px;color:#555;line-height:1.4;">${esc(d.address)}${d.phone ? ` · Tel ${esc(d.phone)}` : ''}</div>` : ''}
    <div style="font-size:9px;font-weight:800;margin-top:2px;">GSTIN: ${esc(d.gstin || '—')}${d.fssai ? ` <span style="color:#666;font-weight:700;"> · FSSAI: ${esc(d.fssai)}</span>` : ''}</div>
  </div>
  <div style="border-top:1.5px solid #000;border-bottom:1.5px solid #000;padding:5px 0;display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">${meta}</div>
  ${d.customer ? `<div style="font-size:9.5px;color:#444;margin-bottom:4px;">${esc(d.customer)}</div>` : ''}
  ${items}
  ${d.hasExtra ? '<div style="font-size:8.5px;color:#999;font-style:italic;margin-top:3px;">* Extra items ordered at counter</div>' : ''}
  <div style="margin-top:6px;">${rows}</div>
  <div style="margin-top:6px;padding:7px 10px;border:1.5px solid #111;border-radius:6px;background:#f7f5f2;display:flex;justify-content:space-between;align-items:baseline;">
    <span style="font-size:10px;font-weight:900;letter-spacing:1.2px;">GRAND TOTAL</span>
    <span style="font-size:19px;font-weight:900;">₹${esc(d.grand)}</span>
  </div>
  ${d.words ? `<div style="font-size:8.5px;font-style:italic;color:#888;text-align:right;margin-top:3px;">${esc(d.words)}</div>` : ''}
  ${d.mode ? `<div style="font-size:8px;font-weight:800;color:#888;text-align:right;margin-top:2px;letter-spacing:.5px;">MODE: ${esc(d.mode)}</div>` : ''}
  ${d.note ? `<div style="font-size:8px;color:#aaa;text-align:center;margin-top:6px;">${esc(d.note)}</div>` : ''}
  <div style="text-align:center;margin-top:8px;padding-top:6px;border-top:1px solid #ddd;">
    <div style="font-size:9px;color:#666;font-style:italic;margin-bottom:5px;">Thank you! Please visit again.</div>
    ${d.logoSrc ? `<img src="${esc(d.logoSrc)}" alt="Pratyeksha" style="width:84px;height:auto;background:#f7f3eb;border-radius:4px;padding:2px 5px;"/>` : ''}
  </div>
</div>`;
}

// Standalone page for the menu app's PDF window (loads html2pdf itself; startInvoicePdf triggers it from the opener).
export function buildBillPage(d, title) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${esc(title)}</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
<style>*{margin:0;padding:0;box-sizing:border-box}body{background:#fff;font-family:${F}}</style></head>
<body>${buildBillHtml(d, { rootId: 'invoice-root' })}</body></html>`;
}
