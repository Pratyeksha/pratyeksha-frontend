import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, User, Phone, Wallet, Clock, StickyNote, Download } from 'lucide-react';
import { buildBillHtml, buildBillPage } from '../../../shared/lib/billTemplate.js';
import { startInvoicePdf } from '../invoicePdf.js';
import { fmtMin } from '../../../shared/lib/ist.js';

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const two = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`);
const three = (n) => (n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${two(n % 100)}` : ''}` : two(n));
export function inWords(n) {
  n = Math.round(Number(n) || 0); if (n <= 0) return 'Zero Rupees Only';
  const parts = []; const cr = Math.floor(n / 1e7); const lk = Math.floor((n % 1e7) / 1e5); const th = Math.floor((n % 1e5) / 1e3); const rest = n % 1e3;
  if (cr) parts.push(`${three(cr)} Crore`); if (lk) parts.push(`${two(lk)} Lakh`); if (th) parts.push(`${two(th)} Thousand`); if (rest) parts.push(three(rest));
  return `Rupees ${parts.join(' ')} Only`;
}
const PAY = { cod: 'Cash on delivery', upi_delivery: 'UPI on delivery', upi_now: 'UPI (pay now)' };
const IN = (d, o) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...o });

export function billData(o) {
  const b = o.bill || {}; const m = o.money || {};
  const cg = Number(b.cgstPct ?? 2.5); const sg = Number(b.sgstPct ?? 2.5);
  const tax = Number(m.tax) || 0; const cgst = cg + sg ? Math.round((tax * cg / (cg + sg)) * 100) / 100 : 0; const sgst = Math.round((tax - cgst) * 100) / 100;
  const f2 = (n) => `₹${(Number(n) || 0).toFixed(2)}`;
  const rows = [{ label: 'Items total', value: f2(m.itemsTotal) }];
  rows.push({ label: 'Delivery fee', value: Number(m.deliveryFee) > 0 ? f2(m.deliveryFee) : 'FREE' });
  if (Number(m.packaging) > 0) rows.push({ label: 'Packaging', value: f2(m.packaging) });
  rows.push({ label: 'Subtotal (excl. tax)', value: f2((Number(m.itemsTotal) || 0) + (Number(m.deliveryFee) || 0) + (Number(m.packaging) || 0)) });
  rows.push({ label: `CGST @ ${cg}%`, value: f2(cgst) }, { label: `SGST @ ${sg}%`, value: f2(sgst) });
  const grand = Number(m.grandTotal) || 0;
  return {
    businessName: b.restaurant?.name || o.restaurant, address: b.restaurant?.address, phone: b.restaurant?.phone || o.restaurantPhone,
    gstin: b.restaurant?.gstin && b.restaurant.gstin !== 'GSTIN PENDING' ? b.restaurant.gstin : 'GSTIN PENDING', fssai: b.restaurant?.fssai,
    sourceTag: ' · HOME DELIVERY', billNo: String(o.code).replace(/^D/, ''), tableLabel: 'ORDER', tableValue: o.code,
    customer: [b.customer?.name, b.customer?.phone].filter(Boolean).join(' · '),
    date: IN(b.placedAt || o.createdAt, { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase(),
    time: IN(b.placedAt || o.createdAt, { hour: '2-digit', minute: '2-digit', hour12: true }),
    items: (o.items || []).map((i) => ({ qty: i.quantity, name: i.name, portion: i.portion, rate: i.rate ?? Math.round((i.subtotal / i.quantity) * 100) / 100, amount: i.subtotal })),
    rows, grand: Number.isInteger(grand) ? String(grand) : grand.toFixed(2), words: inWords(grand),
    mode: `${(PAY[o.payment?.method] || '').toUpperCase()}${o.payment?.status === 'paid' ? ' · PAID' : ''}`,
    note: `SAC 996331 · GST ${(cg + sg).toFixed(1)}% (CGST ${cg}% + SGST ${sg}%)`, logoSrc: `${window.location.origin}/pratyeksha-logo.png`,
  };
}

// Delivery details + the same till-roll bill the menu app and operator portal use.
export default function DeliveryReceipt({ o }) {
  const d = useMemo(() => billData(o), [o]);
  const html = useMemo(() => buildBillHtml(d), [d]);
  const box = useRef(null); const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const fit = () => { const w = box.current?.clientWidth || 360; setZoom(Math.min(1, w / 360)); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, []);
  const download = () => {
    const page = buildBillPage(d, `Tax Invoice — ${o.code}`);
    const url = URL.createObjectURL(new Blob([page], { type: 'text/html' })); const win = window.open(url, '_blank');
    if (win) startInvoicePdf(win, `TaxInvoice_${String(o.code).replace(/[^A-Za-z0-9_-]/g, '')}.pdf`);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  const b = o.bill || {};
  return (
    <>
      <section className="dl-sec dl-details"><h3>Delivery details</h3>
        <div className="dl-kv"><User size={15} /><span><small>Deliver to</small><b>{b.customer?.name || 'Guest'}</b></span></div>
        {b.customer?.phone && <div className="dl-kv"><Phone size={15} /><span><small>Phone</small><b>{b.customer.phone}</b></span></div>}
        <div className="dl-kv"><MapPin size={15} /><span><small>Address</small><b>{o.address?.line}</b>{o.address?.landmark ? <em>Landmark: {o.address.landmark}</em> : null}</span></div>
        <div className="dl-kv"><Wallet size={15} /><span><small>Payment</small><b>{PAY[o.payment?.method] || '—'}{o.payment?.status === 'paid' ? ' · paid' : ''}</b></span></div>
        {o.etaMin != null && !['delivered', 'failed', 'cancelled', 'rejected'].includes(o.status) && <div className="dl-kv"><Clock size={15} /><span><small>Estimated time</small><b>About {fmtMin(o.etaMin)}</b></span></div>}
        {b.notes ? <div className="dl-kv"><StickyNote size={15} /><span><small>Your note</small><b>{b.notes}</b></span></div> : null}
      </section>
      <section className="dl-sec"><h3>Bill</h3>
        <div ref={box} className="dl-paper"><div style={{ zoom }} dangerouslySetInnerHTML={{ __html: html }} /></div>
        <button type="button" className="dl-ghost dl-dl" onClick={download}><Download size={15} /> Download invoice (PDF)</button>
      </section>
    </>
  );
}
