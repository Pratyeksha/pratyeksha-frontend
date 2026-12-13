// Operator screen "payables". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import axios from 'axios';
import { BASE_URL, OpBars, OpDonut, OpGauge, OpVisualGrid } from '../operatorShared.jsx';

export default function PayablesTab({
  csvButton, downloadCsv, expenseForm, expenseList, fetchExpenses, fetchPayables, istDate, payableForm,
  payables, payablesFilter, setConfirmModal, setExpenseForm, setPayableForm, setPayablesFilter,
  showNotif, tenantId, todayISTForm, vendors
}) {
  return (
    (() => {
  const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const panel = { background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.12)', borderRadius: '16px', padding: '20px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left' };
  const label = { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' };
  const input = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', background: '#070707', border: '1px solid rgba(211,191,162,0.18)', borderRadius: '10px', color: '#ECDCB9', fontSize: '0.74rem', outline: 'none' };
  const bills = payables?.bills || [];
  const sum = payables?.summary || { outstanding: 0, unpaidCount: 0, overdue: 0, overdueCount: 0, dueSoon: 0, dueSoonCount: 0 };
  const now = Date.now();
  const status = (b) => {
    if (b.status === 'paid') return { text: `Paid ${b.paidAt ? new Date(b.paidAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' }) : ''}`, hot: false, rank: 3 };
    const days = Math.ceil((new Date(b.dueDate).getTime() - now) / 864e5);
    if (days < 0) return { text: `Overdue ${Math.abs(days)}d`, hot: true, rank: 0 };
    if (days <= 7) return { text: days === 0 ? 'Due today' : `Due in ${days}d`, hot: true, rank: 1 };
    return { text: `Due ${new Date(b.dueDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' })}`, hot: false, rank: 2 };
  };
  const shown = bills.filter(b => payablesFilter === 'all' ? true
    : payablesFilter === 'paid' ? b.status === 'paid'
    : payablesFilter === 'overdue' ? b.status === 'unpaid' && new Date(b.dueDate).getTime() < now
    : b.status === 'unpaid');
  const submit = async () => {
    const f = payableForm;
    if (!f.vendorName.trim()) return showNotif('Enter the vendor name', 'error');
    if (!(Number(f.amount) > 0)) return showNotif('Amount must be more than 0', 'error');
    if (!f.billDate || !f.dueDate) return showNotif('Bill date and due date are required', 'error');
    if (f.dueDate < f.billDate) return showNotif('Due date cannot be before the bill date', 'error');
    try {
      await axios.post(`${BASE_URL}/admin/payables/${tenantId}`, { ...f, tenantId });
      setPayableForm({ vendorName: '', invoiceNo: '', amount: '', billDate: todayIST(), dueDate: '', notes: '' });
      showNotif('Bill recorded');
      fetchPayables();
    } catch (err) { showNotif(err.response?.data?.error || 'Could not record the bill', 'error'); }
  };
  const toggle = async (b) => {
    try {
      await axios.patch(`${BASE_URL}/admin/payables/${tenantId}/${b._id}`, { status: b.status === 'paid' ? 'unpaid' : 'paid' });
      fetchPayables();
    } catch (err) { showNotif(err.response?.data?.error || 'Could not update the bill', 'error'); }
  };
  return (
    <div key="payables" style={{ display: 'flex', flexDirection: 'column', gap: '18px', width: '100%', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>{csvButton(() => { downloadCsv('payables.csv', ['Vendor','Invoice','Amount','Bill date','Due date','Status','Paid on','Notes'], (payables?.bills || []).map(b => [b.vendorName, b.invoiceNo, b.amount, istDate(b.billDate), istDate(b.dueDate), b.status, b.paidAt ? istDate(b.paidAt) : '', b.notes])); })}</div>
      {bills.length > 0 && (() => {
        const unpaid = bills.filter(b => b.status === 'unpaid');
        const paidN = bills.filter(b => b.status === 'paid').length;
        const later = Math.max(0, (Number(sum.outstanding) || 0) - (Number(sum.overdue) || 0) - (Number(sum.dueSoon) || 0));
        const byVendor = Object.values(unpaid.reduce((m, b) => { const k = String(b.vendorName || 'Vendor').trim(); (m[k] = m[k] || { label: k, value: 0 }).value += Number(b.amount) || 0; return m; }, {})).sort((a, b) => b.value - a.value);
        return (
          <OpVisualGrid mb={0}>
            <OpDonut title="What you owe" sub="Outstanding by urgency" size={140} valueFormat={money}
              centerValue={`\u20B9${Math.round((Number(sum.outstanding) || 0) / 1000).toLocaleString('en-IN')}k`} centerLabel="OUTSTANDING"
              rows={[{ label: `Overdue (${sum.overdueCount})`, value: sum.overdue }, { label: `Due in 7 days (${sum.dueSoonCount})`, value: sum.dueSoon }, { label: `Later (${Math.max(0, sum.unpaidCount - sum.overdueCount - sum.dueSoonCount)})`, value: later }]} />
            <OpBars title="Top vendors owed" sub="Unpaid bills by vendor" rows={byVendor} valueFormat={money} nameWidth={112} />
            <OpGauge title="Settled" sub="Bills paid vs. all on record" value={(paidN / bills.length) * 100} centerValue={Math.round((paidN / bills.length) * 100)} label="PAID" hint={`${paidN} of ${bills.length} bills paid`} />
          </OpVisualGrid>
        );
      })()}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.5fr)', gap: '14px', alignItems: 'start' }}>
        {/* Record a bill */}
        <div style={panel}>
          <div style={label}>Record a vendor bill</div>
          <div style={{ marginTop: '14px', display: 'grid', gap: '10px' }}>
            <div>
              <div style={{ ...label, marginBottom: '6px' }}>Vendor</div>
              <input list="payable-vendors" placeholder="Vendor name" value={payableForm.vendorName} style={input}
                onChange={e => setPayableForm(p => ({ ...p, vendorName: e.target.value }))} />
              <datalist id="payable-vendors">{vendors.map(v => <option key={v._id} value={v.name} />)}</datalist>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <div style={{ ...label, marginBottom: '6px' }}>Invoice no.</div>
                <input placeholder="Optional" value={payableForm.invoiceNo} style={input} onChange={e => setPayableForm(p => ({ ...p, invoiceNo: e.target.value }))} />
              </div>
              <div>
                <div style={{ ...label, marginBottom: '6px' }}>Amount (₹)</div>
                <input type="number" min="0" step="0.01" placeholder="0.00" value={payableForm.amount} style={{ ...input, fontFamily: 'monospace' }} onChange={e => setPayableForm(p => ({ ...p, amount: e.target.value }))} />
              </div>
              <div>
                <div style={{ ...label, marginBottom: '6px' }}>Bill date</div>
                <input type="date" value={payableForm.billDate} style={{ ...input, colorScheme: 'dark' }} onChange={e => setPayableForm(p => ({ ...p, billDate: e.target.value }))} />
              </div>
              <div>
                <div style={{ ...label, marginBottom: '6px' }}>Due date</div>
                <input type="date" value={payableForm.dueDate} style={{ ...input, colorScheme: 'dark' }} onChange={e => setPayableForm(p => ({ ...p, dueDate: e.target.value }))} />
              </div>
            </div>
            <div>
              <div style={{ ...label, marginBottom: '6px' }}>Notes</div>
              <input placeholder="Optional" value={payableForm.notes} style={input} onChange={e => setPayableForm(p => ({ ...p, notes: e.target.value }))} />
            </div>
            <button type="button" onClick={submit}
              style={{ marginTop: '4px', padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#d3bfa2,#b8a283)', color: '#0c0c0c', fontSize: '0.68rem', fontWeight: '900', letterSpacing: '0.8px' }}>
              RECORD BILL
            </button>
          </div>
        </div>

        {/* Bills */}
        <div style={panel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={label}>Bills</div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[['all', 'All'], ['unpaid', 'Unpaid'], ['overdue', 'Overdue'], ['paid', 'Paid']].map(([k, t]) => (
                <button key={k} type="button" onClick={() => setPayablesFilter(k)}
                  style={{ padding: '6px 11px', borderRadius: '999px', cursor: 'pointer', fontSize: '0.6rem', fontWeight: '900', letterSpacing: '0.6px',
                    background: payablesFilter === k ? '#d3bfa2' : '#070707', color: payablesFilter === k ? '#0c0c0c' : '#969696',
                    border: `1px solid ${payablesFilter === k ? '#d3bfa2' : 'rgba(211,191,162,0.15)'}` }}>{t}</button>
              ))}
            </div>
          </div>
          {shown.length === 0 ? (
            <div style={{ marginTop: '28px', textAlign: 'center', padding: '28px 12px' }}>
              <div style={{ fontSize: '0.78rem', color: '#ECDCB9', fontWeight: '800' }}>{bills.length === 0 ? 'No vendor bills recorded yet' : 'No bills match this filter'}</div>
              <div style={{ marginTop: '6px', fontSize: '0.64rem', color: '#8a8a8a' }}>{bills.length === 0 ? 'Record a bill from a supplier on the left. Its due date will show here.' : 'Try another filter.'}</div>
            </div>
          ) : (
            <div style={{ marginTop: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.9fr 0.9fr 1fr 1.1fr', gap: '10px', padding: '8px 10px', borderBottom: '1px solid rgba(211,191,162,0.12)' }}>
                {['Vendor', 'Amount', 'Due', 'Status', ''].map((h, i) => <span key={i} style={label}>{h}</span>)}
              </div>
              {shown.map(b => {
                const st = status(b);
                return (
                  <div key={b._id} style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.9fr 0.9fr 1fr 1.1fr', gap: '10px', alignItems: 'center', padding: '11px 10px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.vendorName}</div>
                      <div style={{ marginTop: '2px', fontSize: '0.6rem', color: '#8a8a8a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{[b.invoiceNo && `#${b.invoiceNo}`, b.notes].filter(Boolean).join(' · ') || 'No reference'}</div>
                    </div>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.74rem', color: '#d3bfa2', fontWeight: '800' }}>{money(b.amount)}</span>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.66rem', color: '#B4B4B4' }}>{new Date(b.dueDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' })}</span>
                    <span style={{ justifySelf: 'start', whiteSpace: 'nowrap', fontSize: '0.56rem', fontWeight: '900', letterSpacing: '0.6px', padding: '4px 9px', borderRadius: '999px', textTransform: 'uppercase',
                      color: st.hot ? '#0c0c0c' : '#B4B4B4', background: st.hot ? '#d3bfa2' : 'rgba(255,255,255,0.04)', border: `1px solid ${st.hot ? '#d3bfa2' : 'rgba(211,191,162,0.15)'}` }}>{st.text}</span>
                    <div style={{ display: 'flex', gap: '6px', justifySelf: 'end' }}>
                      <button type="button" onClick={() => toggle(b)}
                        style={{ padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(211,191,162,0.25)', color: '#d3bfa2', whiteSpace: 'nowrap' }}>
                        {b.status === 'paid' ? 'UNDO' : 'MARK PAID'}
                      </button>
                      <button type="button" onClick={() => setConfirmModal({ show: true, title: `Remove the ${money(b.amount)} bill from ${b.vendorName}?`, subtitle: 'This deletes the record. It cannot be undone.', onConfirm: async () => {
                        try { await axios.delete(`${BASE_URL}/admin/payables/${tenantId}/${b._id}`); fetchPayables(); showNotif('Bill removed'); }
                        catch (err) { showNotif(err.response?.data?.error || 'Could not remove the bill', 'error'); }
                      } })}
                        style={{ padding: '6px 9px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: '#8a8a8a' }}>
                        REMOVE
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {(() => {
        const unpaid = bills.filter(b => b.status === 'unpaid');
        const byVendor = {};
        unpaid.forEach(b => { const v = byVendor[b.vendorName] || { name: b.vendorName, total: 0, count: 0, due: Infinity }; v.total += b.amount; v.count += 1; v.due = Math.min(v.due, new Date(b.dueDate).getTime()); byVendor[b.vendorName] = v; });
        const list = Object.values(byVendor).sort((x, y) => y.total - x.total);
        if (list.length === 0) return null;
        return (
          <div style={panel}>
            <div style={label}>Owed by vendor</div>
            <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px' }}>
              {list.map(v => { const late = v.due < now; return (
                <div key={v.name} style={{ padding: '12px 14px', borderRadius: '12px', background: '#070707', border: `1px solid ${late ? 'rgba(211,191,162,0.4)' : 'rgba(211,191,162,0.12)'}` }}>
                  <div style={{ fontSize: '0.7rem', color: '#ECDCB9', fontWeight: '800' }}>{v.name}</div>
                  <div style={{ marginTop: '6px', fontFamily: 'monospace', fontSize: '1rem', color: '#d3bfa2', fontWeight: '900' }}>{money(v.total)}</div>
                  <div style={{ marginTop: '4px', fontSize: '0.58rem', color: late ? '#d3bfa2' : '#8a8a8a', fontWeight: late ? '800' : '400' }}>{v.count} {v.count === 1 ? 'bill' : 'bills'} · {late ? 'overdue' : `next due ${new Date(v.due).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' })}`}</div>
                </div>); })}
            </div>
          </div>
        );
      })()}
      {/* Running costs: rent, utilities and other spending that no other tab records */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.5fr)', gap: '14px', alignItems: 'start' }}>
        <div style={panel}>
          <div style={label}>Record a running cost</div>
          <div style={{ marginTop: '14px', display: 'grid', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <select value={expenseForm.category} style={input} onChange={e => setExpenseForm(p => ({ ...p, category: e.target.value }))}>
                {[['rent', 'Rent'], ['utilities', 'Utilities'], ['marketing', 'Marketing'], ['repairs', 'Repairs'], ['licences', 'Licences & permits'], ['other', 'Other']].map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input type="number" min="0" step="0.01" placeholder="Amount (₹)" value={expenseForm.amount} style={{ ...input, fontFamily: 'monospace' }} onChange={e => setExpenseForm(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <input placeholder="Description, e.g. May electricity bill" value={expenseForm.description} style={input} onChange={e => setExpenseForm(p => ({ ...p, description: e.target.value }))} />
            <input type="date" value={expenseForm.spentOn} style={{ ...input, colorScheme: 'dark' }} onChange={e => setExpenseForm(p => ({ ...p, spentOn: e.target.value }))} />
            <button type="button" onClick={async () => {
              const f = expenseForm;
              if (!f.description.trim()) return showNotif('Describe the cost', 'error');
              if (!(Number(f.amount) > 0)) return showNotif('Amount must be more than 0', 'error');
              if (!f.spentOn) return showNotif('Choose the date', 'error');
              try {
                await axios.post(`${BASE_URL}/admin/expenses/${tenantId}`, { ...f, tenantId });
                setExpenseForm({ category: 'utilities', description: '', amount: '', spentOn: todayISTForm() });
                showNotif('Running cost recorded'); fetchExpenses();
              } catch (err) { showNotif(err.response?.data?.error || 'Could not record the cost', 'error'); }
            }} style={{ padding: '12px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#d3bfa2,#b8a283)', color: '#0c0c0c', fontSize: '0.68rem', fontWeight: '900', letterSpacing: '0.8px' }}>RECORD COST</button>
          </div>
        </div>
        <div style={panel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={label}>Running costs this month</span>
            <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#d3bfa2', fontWeight: '900' }}>₹{Number(expenseList.total || 0).toLocaleString('en-IN')}</span>
          </div>
          {(expenseList.items || []).length === 0 ? (
            <div style={{ marginTop: '28px', textAlign: 'center', padding: '24px 12px' }}>
              <div style={{ fontSize: '0.78rem', color: '#ECDCB9', fontWeight: '800' }}>No running costs this month</div>
              <div style={{ marginTop: '6px', fontSize: '0.64rem', color: '#8a8a8a' }}>Rent, utilities and repairs go here.</div>
            </div>
          ) : (expenseList.items || []).map(e => (
            <div key={e._id} style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.9fr 0.9fr auto', gap: '10px', alignItems: 'center', padding: '10px 2px', marginTop: '6px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
              <span style={{ fontSize: '0.72rem', color: '#ECDCB9', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.description}</span>
              <span style={{ fontSize: '0.62rem', color: '#B4B4B4' }}>{new Date(e.spentOn).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' })}</span>
              <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#d3bfa2', fontWeight: '800' }}>₹{Number(e.amount).toLocaleString('en-IN')}</span>
              <button type="button" onClick={() => setConfirmModal({ show: true, title: `Remove "${e.description}"?`, subtitle: 'This removes the cost from this month.', onConfirm: async () => {
                try { await axios.delete(`${BASE_URL}/admin/expenses/${tenantId}/${e._id}`); fetchExpenses(); showNotif('Removed'); }
                catch (err) { showNotif(err.response?.data?.error || 'Could not remove', 'error'); }
              } })} style={{ padding: '5px 9px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: '900', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: '#8a8a8a' }}>REMOVE</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
})()
  );
}
