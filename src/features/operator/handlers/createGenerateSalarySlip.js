// Operator portal handler "generateSalarySlip", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import { escHtml } from '../operatorShared.jsx';

export function createGenerateSalarySlip({
  attendanceLogs, monthlySalaryRecords, showNotif, tenantConfig, tenantId, viewDate
}) {
  const generateSalarySlip = (member) => {
  const monthPrefix = viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
  const monthName = viewDate.toLocaleString('default',{month:'long',year:'numeric'});
  // Use monthly salary record if available (captures salary as it was that month)
const monthRec = monthlySalaryRecords.find(r =>
  r.staffId?.toString() === member._id?.toString() && r.monthStr === monthPrefix
);
const salaryForSlip = monthRec?.baseSalary || Number(member.baseSalary);
  const daysPresent = attendanceLogs.filter(l =>
    (l.staffId===member._id || l.staffId?.toString()===member._id?.toString()) &&
    l.date?.startsWith(monthPrefix)
  ).length;
  // ── Pay days, not calendar days: every staff member gets a weekly day off, and this
  // codebase already treats 26 as the standard expected-working-days baseline elsewhere
  // (attendance %). Using calendar days (30/31) here was silently deducting a day's pay
  // for every legitimate weekly off, every single month, for every employee. ──
  const workingDays = 26;
const dailyRate = Math.round(salaryForSlip / workingDays);

  const absences = Math.max(0, workingDays - daysPresent);
const deductions = absences * dailyRate;
const netPay = salaryForSlip - deductions;
  const pureName = member.name.includes(' (') ? member.name.split(' (')[0] : member.name;

  const slipHTML = `
    <div id="salary-slip-frame" style="width:210mm;min-height:148mm;background:#fff;padding:20mm;font-family:Arial,sans-serif;color:#000;box-sizing:border-box;">
      <div style="border-bottom:2px solid #000;padding-bottom:12px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-start;">
        <div>
          <div style="font-size:1.2rem;font-weight:900;text-transform:uppercase;">${escHtml(tenantConfig?.name || tenantId)}</div>
          <div style="font-size:0.7rem;color:#555;margin-top:4px;">${escHtml(tenantConfig?.address?.street||'')}, ${escHtml(tenantConfig?.address?.city||'')}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.65rem;font-weight:800;color:#555;letter-spacing:1px;">SALARY SLIP</div>
          <div style="font-size:0.85rem;font-weight:900;margin-top:4px;">${monthName.toUpperCase()}</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;padding:12px;background:#f9f9f9;border-radius:6px;">
        ${[
          ['Employee Name', pureName],
          ['Role', member.role],
          ['Contact', member.contact],
          ['Joining Date', member.joiningDate ? new Date(member.joiningDate).toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }) : '—'],
          ['Shift Type', member.shiftType],
          ['Employee ID', member._id.toString().slice(-6).toUpperCase()]
        ].map(([k,v]) => `
          <div>
            <div style="font-size:0.58rem;color:#888;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">${escHtml(k)}</div>
            <div style="font-size:0.82rem;font-weight:800;margin-top:2px;">${escHtml(v)}</div>
          </div>
        `).join('')}
      </div>

      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <thead>
          <tr style="background:#000;color:#fff;font-size:0.65rem;text-transform:uppercase;letter-spacing:0.5px;">
            <th style="padding:8px 12px;text-align:left;">Description</th>
            <th style="padding:8px 12px;text-align:right;">Days</th>
            <th style="padding:8px 12px;text-align:right;">Rate (₹/day)</th>
            <th style="padding:8px 12px;text-align:right;">Amount (₹)</th>
          </tr>
        </thead>
        <tbody style="font-size:0.78rem;">
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 12px;">Basic Salary</td>
            <td style="padding:10px 12px;text-align:right;">${workingDays}</td>
            <td style="padding:10px 12px;text-align:right;">₹${dailyRate.toLocaleString()}</td>
            <td style="padding:10px 12px;text-align:right;">₹${salaryForSlip.toLocaleString()}</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 12px;">Days Present</td>
            <td style="padding:10px 12px;text-align:right;">${daysPresent}</td>
            <td style="padding:10px 12px;text-align:right;">—</td>
            <td style="padding:10px 12px;text-align:right;color:#555;">—</td>
          </tr>
          ${deductions > 0 ? `
          <tr style="border-bottom:1px solid #eee;color:#a33;">
            <td style="padding:10px 12px;">Absent Deduction (${absences} day${absences>1?'s':''})</td>
            <td style="padding:10px 12px;text-align:right;">${absences}</td>
            <td style="padding:10px 12px;text-align:right;">₹${dailyRate.toLocaleString()}</td>
            <td style="padding:10px 12px;text-align:right;">- ₹${deductions.toLocaleString()}</td>
          </tr>` : ''}
        </tbody>
        <tfoot>
          <tr style="background:#000;color:#fff;font-weight:900;font-size:0.85rem;">
            <td colspan="3" style="padding:12px;">NET PAYABLE</td>
            <td style="padding:12px;text-align:right;">₹${netPay.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:24px;padding-top:16px;border-top:1px dashed #ccc;">
        <div>
          <div style="font-size:0.6rem;color:#888;margin-bottom:24px;">Employee Signature</div>
          <div style="border-top:1px solid #000;padding-top:4px;font-size:0.6rem;color:#888;">${escHtml(pureName)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.6rem;color:#888;margin-bottom:24px;">Authorized Signatory</div>
          <div style="border-top:1px solid #000;padding-top:4px;font-size:0.6rem;color:#888;">${escHtml(tenantConfig?.name || '')}</div>
        </div>
      </div>

      <div style="text-align:center;margin-top:16px;font-size:0.55rem;color:#aaa;border-top:1px solid #eee;padding-top:8px;">
        <img src="/pratyeksha-logo.png" alt="Pratyeksha" style="width:115px;height:auto;background:#f7f3eb;border-radius:5px;padding:3px 5px;vertical-align:middle"/> · ${new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}
      </div>
    </div>
  `;

  // Mount hidden, export, unmount
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;top:-9999px;left:-9999px;';
  container.innerHTML = slipHTML;
  document.body.appendChild(container);

  import('html2pdf.js').then(html2pdf => {
    const el = container.querySelector('#salary-slip-frame');
    html2pdf.default().set({
      margin: 0,
      filename: `SalarySlip_${pureName.replace(/\s/g,'_')}_${monthName.replace(/\s/g,'_')}.pdf`,
      image: { type:'jpeg', quality:1.0 },
      html2canvas: { scale:3, backgroundColor:'#ffffff', useCORS:true },
      jsPDF: { unit:'mm', format:'a5', orientation:'landscape' }
    }).from(el).save().then(() => {
      document.body.removeChild(container);
      showNotif(`Salary slip generated for ${pureName}`);
    });
  }).catch((err) => {
    // A failed html2pdf import/render used to leave the hidden slip in <body> forever and tell the operator nothing.
    console.error('Salary slip error:', err);
    if (container.parentNode) container.parentNode.removeChild(container);
    showNotif('Could not generate the salary slip — please try again', 'error');
  });
};
  return generateSalarySlip;
}
