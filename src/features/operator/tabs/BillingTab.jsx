// Operator screen "billing". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import { motion } from 'motion/react';
import { ShoppingBag, Truck, SquarePen, X, Tag, Banknote, Smartphone, CreditCard } from 'lucide-react';
import { BellRing, billBreakdown, billFinalAmount, numberToWords, styles } from '../operatorShared.jsx';

export default function BillingTab({
  acknowledgedTables, activePaymentType, addDiscountPreset, checkTenders, checkoutRequests,
  clearTenders, dailySettlementBreakdown, discount, discountReason, discountType, editingPresets,
  formatTableTimer, generateBill, generateOnlineBill, getTableMood, getTimerStyle, giftAmountIn,
  giftCodeIn, isSettling, newPresetDraft, occupiedTables, paymentModes, removeDiscountPreset,
  rewardCodeIn, selectedSingleMode, selectedTable, setAcknowledgedTables, setActivePaymentType,
  setDiscount, setDiscountReason, setDiscountType, setEditingPresets, setGiftAmountIn, setGiftCodeIn,
  setNewPresetDraft, setPaymentModes, setRewardCodeIn, setSelectedSingleMode, setTableBill,
  setTenderInfo, setTipAmount, settleBill, showNotif, tableBill, tableCount, tableElapsedMap,
  tenantConfig, tenantId, tenderCover, tenderInfo, tipAmount
}) {
  return (
    <motion.div key="billing" initial={false} animate={{opacity:1}} style={{display:'flex',gap:'50px'}}>
              <div style={{flex:1}}>
                <div style={styles.specialModeRow}>
                  <button type="button" onClick={()=>generateBill('Takeaway')} style={selectedTable==='Takeaway'?styles.activeSpecBtn:styles.specBtn}><ShoppingBag size={16}/> DIRECT TAKEAWAY</button>
                  <button type="button" onClick={generateOnlineBill} style={selectedTable==='Online'?styles.activeSpecBtn:styles.specBtn}><Truck size={16}/> ONLINE ORDERING</button>
                </div>
{/* ── DINING FLOOR OCCUPANCY GRID ── */}
<h3 style={styles.gridLabel}>DINING FLOOR OCCUPANCY</h3>
<div style={styles.tableGrid}>
  {Array.from({ length: tableCount }, (_, i) => i + 1).map(n => {
    const id = n.toString();
    const isOcc     = occupiedTables.includes(id);
    const hasChk    = checkoutRequests.includes(id);
    const isSel     = selectedTable === id;
    const mood      = isOcc ? getTableMood(id) : null;
    const isAcked   = acknowledgedTables[id] && (Date.now() - acknowledgedTables[id]) < 5 * 60 * 1000;
    const showAlert = mood?.level === 'critical' && !isAcked;

    // ── Timer values for this table ──────────────────────────
    const elapsedMins  = tableElapsedMap[id];           // undefined if table is free
    const timerVisible = isOcc && !isSel && elapsedMins !== undefined;
    const timerStyle   = timerVisible ? getTimerStyle(elapsedMins) : {};

    return (
      <div key={n} style={{ position: 'relative' }}>

        {/* PULSING RING for hot/critical */}
        {mood?.pulse && !isSel && !isAcked && (
          <div style={{
            position: 'absolute', inset: '-3px', borderRadius: '18px',
            border: `2px solid ${mood.level === 'critical'
              ? 'rgba(154,90,42,0.6)'
              : 'rgba(184,162,131,0.5)'}`,
            animation: 'moodPulse 1.5s ease-in-out infinite',
            pointerEvents: 'none', zIndex: 1
          }} />
        )}

        <button type="button"
          onClick={() => generateBill(id)}
          style={{
            ...styles.tableBtn,
            transition: 'all 0.2s ease',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',                   // tighter gap — timer sits below num
            background: isSel
              ? '#d3bfa2'
              : hasChk
              ? 'rgba(211,191,162,0.15)'
              : mood
              ? mood.color
              : '#0f0f0f',
            color: isSel
              ? '#070707'
              : hasChk
              ? '#d3bfa2'
              : isOcc
              ? 'rgba(211,191,162,0.7)'
              : '#969696',
            border: isSel
              ? '1px solid #d3bfa2'
              : hasChk
              ? '1px dashed #d3bfa2'
              : isOcc
              ? '1px solid rgba(211,191,162,0.25)'
              : '1px solid #121212',
          }}
        >
          {/* Bill-request bell */}
          {hasChk && (
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <BellRing size={14} color="#d3bfa2" />
            </motion.div>
          )}

          {/* Table number */}
          <span style={{ fontSize: '1rem', fontWeight: '900', lineHeight: 1 }}>
            T{n}
          </span>
          <span style={{ marginTop: 3, fontSize: '0.44rem', fontWeight: 900, letterSpacing: '0.9px', textTransform: 'uppercase', lineHeight: 1, opacity: 0.85 }}>
            {hasChk ? 'Bill requested' : isOcc ? 'Occupied' : 'Free'}
          </span>

          {/* ── PER-TABLE ELAPSED TIMER ── */}
          {timerVisible && (
            <span style={{
              fontSize: '0.52rem',
              letterSpacing: '0.3px',
              lineHeight: 1,
              fontFamily: 'monospace',
              ...timerStyle,
            }}>
              {formatTableTimer(elapsedMins)}
            </span>
          )}

          {/* Mood label (WARM / HOT / CRITICAL) — only when not selected */}
          {mood && !isSel && (
            <span style={{
              fontSize: '0.46rem',
              fontWeight: '900',
              letterSpacing: '0.5px',
              lineHeight: 1,
              color: mood.level === 'critical'
                ? '#c9aa88'
                : mood.level === 'hot'
                ? '#b8a283'
                : mood.level === 'warm'
                ? '#8a704d'
                : '#b4b4b4',
            }}>
              {mood.level === 'critical'
                ? 'CRITICAL'
                : mood.level === 'hot'
                ? 'HOT'
                : mood.level === 'warm'
                ? 'WARM'
                : 'ACTIVE'}
            </span>
          )}
        </button>

        {/* ACK button for critical tables */}
        {showAlert && (
          <button type="button"
            onClick={e => {
              e.stopPropagation();
              setAcknowledgedTables(p => ({ ...p, [id]: Date.now() }));
              showNotif(`T${n} alert snoozed 5 min`, 'info');
            }}
            style={{
              position: 'absolute',
              bottom: '-10px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(154,90,42,0.8)',
              border: 'none',
              color: '#fff',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '0.5rem',
              fontWeight: '900',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              zIndex: 2,
            }}
          >
            ACK
          </button>
        )}
      </div>
    );
  })}
</div>
                <div style={{...styles.biCard,marginTop:'25px',borderTop:'2px solid #d3bfa2',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',padding:'20px'}}>
  <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:'12px',textAlign:'center'}}>
    {[
      ['CASH',     dailySettlementBreakdown.cash],
      ['UPI',      dailySettlementBreakdown.upi],
      ['CARD',     dailySettlementBreakdown.card],
    ].map(([label,val])=>(
      <div key={label} style={{borderRight:'1px solid rgba(211,191,162,0.16)',paddingRight:'12px'}}>
        <small style={{...styles.statLabel,color:'#b4b4b4',fontSize:'0.52rem',letterSpacing:'0.5px',whiteSpace:'nowrap'}}>
          DAILY {label}
        </small>
        <div style={{fontSize:'1rem',fontWeight:'900',color:'#fff',marginTop:'4px'}}>
          ₹{Number(val).toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(Number(val))?0:2,maximumFractionDigits:2})}
        </div>
      </div>
    ))}

    {/* GST SPLIT */}
{/* Replace the existing CGST/SGST block in the floor settlement strip */}
{(() => {
  const cgstRate = (tenantConfig?.config?.cgstPercentage ?? 2.5) / 100;
  const sgstRate = (tenantConfig?.config?.sgstPercentage ?? 2.5) / 100;
  const totalTax = cgstRate + sgstRate;
  const gross    = dailySettlementBreakdown.gross;
  const subtotal = gross / (1 + totalTax);
  const cgst     = Math.round(subtotal * cgstRate);
  const sgst     = Math.round(subtotal * sgstRate);
  return (
    <>
      <div style={{ borderRight:'1px solid rgba(211,191,162,0.16)', paddingRight:'12px' }}>
        <small style={{...styles.statLabel, color:'#8a704d', fontSize:'0.52rem', letterSpacing:'0.5px'}}>
          CGST {(cgstRate * 100).toFixed(1)}%
        </small>
        <div style={{ fontSize:'1rem', fontWeight:'900', color:'#8a704d', marginTop:'4px' }}>
          ₹{cgst.toLocaleString()}
        </div>
      </div>
      <div style={{ borderRight:'1px solid rgba(211,191,162,0.16)', paddingRight:'12px' }}>
        <small style={{...styles.statLabel, color:'#8a704d', fontSize:'0.52rem', letterSpacing:'0.5px'}}>
          SGST {(sgstRate * 100).toFixed(1)}%
        </small>
        <div style={{ fontSize:'1rem', fontWeight:'900', color:'#8a704d', marginTop:'4px' }}>
          ₹{sgst.toLocaleString()}
        </div>
      </div>
      <div style={{ borderLeft:'2px solid #d3bfa2', paddingLeft:'12px' }}>
        <small style={{...styles.statLabel, color:'#d3bfa2', fontWeight:'900', fontSize:'0.52rem', whiteSpace:'nowrap'}}>
          GROSS SETTLED
        </small>
        <div style={{ fontSize:'1.2rem', fontWeight:'900', color:'#d3bfa2', marginTop:'2px' }}>
          ₹{gross.toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(gross)?0:2,maximumFractionDigits:2})}
        </div>
        <div style={{ fontSize:'0.52rem', color:'#b4b4b4', marginTop:'2px', whiteSpace:'nowrap' }}>
          NET ₹{Math.round(subtotal).toLocaleString()} + GST ₹{(cgst + sgst).toLocaleString()}
        </div>
      </div>
    </>
  );
})()}
  </div>
</div>
              </div>
{tableBill && (
  <motion.div initial={false} animate={{x:0,opacity:1}} style={styles.receipt}>

    {/* ── HEADER ── */}
    <div style={{textAlign:'center', marginBottom:'16px'}}>
      <h4 style={{margin:0, fontSize:'0.65rem', letterSpacing:'2px', fontWeight:'800', color:'#888'}}>TAX INVOICE</h4>
      <h1 style={{margin:'5px 0', fontSize:'1.6rem', fontWeight:'900', textTransform:'uppercase',color:'#555'}}>
        {tenantConfig?.name || tenantId.split('_').join(' ')}
      </h1>
      <p style={{fontSize:'0.65rem', color:'#555', margin:'0 0 3px', fontWeight:'600'}}>
        {tableBill.address || 'Address not configured'}
      </p>
      <p style={{fontSize:'0.68rem', fontWeight:'800', margin:'2px 0'}}>
        GSTIN: {tenantConfig?.gstin || '—'}
      </p>
      {tableBill.fssaiNumber && (
        <p style={{fontSize:'0.65rem', fontWeight:'700', margin:'2px 0', color:'#666'}}>
          FSSAI: {tableBill.fssaiNumber}
        </p>
      )}
    </div>

    {/* ── BILL META ── */}
    <div style={{borderTop:'2px solid #000', borderBottom:'2px solid #000', padding:'8px 0', display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'12px'}}>
      <div>
        <div style={{fontSize:'0.55rem', fontWeight:'900', color:'#888', letterSpacing:'1px'}}>BILL NO. (TODAY)</div>
        <div style={{fontSize:'1.1rem', fontWeight:'900'}}>#{tableBill.billNo}</div>
        <div style={{fontSize:'0.55rem', color:'#aaa', marginTop:'2px'}}>Total #{tableBill.totalBillCount}</div>
      </div>
      <div>
        <div style={{fontSize:'0.55rem', fontWeight:'900', color:'#888', letterSpacing:'1px'}}>TABLE</div>
        <div style={{fontSize:'1.1rem', fontWeight:'900'}}>{selectedTable}</div>
      </div>
      <div style={{textAlign:'right'}}>
        <div style={{fontSize:'0.75rem', fontWeight:'800'}}>{tableBill.date}</div>
        <div style={{fontSize:'0.7rem', color:'#666'}}>{tableBill.time}</div>
      </div>
    </div>

    {/* ── ITEMS ── */}
    <div style={{padding:'6px 0'}}>
      <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.58rem', fontWeight:'900', color:'#888', marginBottom:'8px', letterSpacing:'0.5px'}}>
        <span>ITEM DESCRIPTION</span><span>TOTAL</span>
      </div>
      {tableBill.items.map((it, i) => (
        <div key={i} style={{display:'flex', justifyContent:'space-between', marginBottom:'9px', fontSize:'0.82rem'}}>
          <span style={{fontWeight:'700'}}>
            {it.quantity}x {it.name}
            {it.portion && it.portion !== 'Single' && (
              <span style={{fontSize:'0.68rem', color:'#999'}}> ({it.portion})</span>
            )}
            <br/>
            <small style={{color:'#999', fontSize:'0.65rem'}}>
              @ ₹{it.pricePerUnit
                ? Number(it.pricePerUnit).toFixed(0)
                : it.quantity > 0 ? (it.subtotal / it.quantity).toFixed(0) : '—'}
            </small>
          </span>
          <b>₹{Number(it.subtotal).toFixed(2)}</b>
        </div>
      ))}
    </div>

    {/* ── TAX BREAKDOWN ── */}
    <div style={{borderTop:'1px solid #eee', paddingTop:'12px', fontSize:'0.8rem'}}>
      {(() => {
        // Rows follow the same maths as the settle route; with a service charge, GST is on food + service charge, and the cashier can waive it.
        const bb = billBreakdown(tableBill, 'flat', 0);
        const cgstRow = Math.round(bb.taxable * (parseFloat(tableBill.cgstPct) || 0)) / 100;
        const sgstRow = Math.round((bb.gst - cgstRow) * 100) / 100;
        const hasSC = Number(tableBill.serviceChargePct) > 0;
        return (<>
          <div style={styles.receiptRow}>
            <span>Subtotal (excl. tax)</span>
            <span>₹{Number(tableBill.subtotal).toFixed(2)}</span>
          </div>
          {hasSC && (
            <div style={styles.receiptRow}>
              <span>
                Service charge @ {tableBill.serviceChargePct}%{tableBill.scWaived ? ' (waived)' : ''}{' '}
                <button type="button" id="waive-service-charge" onClick={() => setTableBill(p => ({ ...p, scWaived: !p.scWaived }))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.58rem', fontWeight: 800, color: '#999', textDecoration: 'underline', padding: 0 }}>
                  {tableBill.scWaived ? 'Add back' : 'Waive'}
                </button>
              </span>
              <span style={tableBill.scWaived ? { textDecoration: 'line-through', color: '#aaa' } : undefined}>₹{Number(tableBill.serviceCharge || 0).toFixed(2)}</span>
            </div>
          )}
          <div style={styles.receiptRow}>
            <span>CGST @ {tableBill.cgstPct}%</span>
            <span>₹{cgstRow.toFixed(2)}</span>
          </div>
          <div style={styles.receiptRow}>
            <span>SGST @ {tableBill.sgstPct}%</span>
            <span>₹{sgstRow.toFixed(2)}</span>
          </div>
        </>);
      })()}
      <p style={{fontSize:'0.58rem', fontStyle:'italic', marginTop:'8px', fontWeight:'700', color:'#888'}}>
        {numberToWords((() => {
          const cgstPct = parseFloat(tableBill.cgstPct) / 100;
          const sgstPct = parseFloat(tableBill.sgstPct) / 100;
          const preDiscountTotal = billFinalAmount(tableBill, 'flat', 0);
          // Flat ₹ discount comes off the final bill directly — see settleBill() for why.
          return billFinalAmount(tableBill, discountType, discount);
        })())}
      </p>
    </div>

{/* ── DISCOUNT ── */}
<div style={{borderTop:'1px dashed #ddd', marginTop:'12px', paddingTop:'12px'}}>
  {/* Quick presets — one-tap saved discount reasons, configured in Settings */}
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
    <span style={{ fontSize: '0.52rem', fontWeight: '900', color: '#aaa', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Quick Presets</span>
    <button type="button" onClick={() => setEditingPresets(p => !p)}
      style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.52rem', fontWeight: '800', color: '#999' }}>
      <SquarePen size={9} /> {editingPresets ? 'Done' : 'Edit'}
    </button>
  </div>
  {(tenantConfig?.config?.discountPresets?.length > 0) && (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
      {tenantConfig.config.discountPresets.map((preset, i) => {
        const active = discountReason === preset.label && discountType === preset.type && discount === preset.value;
        return editingPresets ? (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 8px 6px 10px', borderRadius: '8px', fontSize: '0.6rem', fontWeight: '800', border: '1px solid #eee', background: '#fafafa', color: '#555' }}>
            {preset.label} · {preset.type === 'percent' ? `${preset.value}%` : `₹${preset.value}`}
            <X size={11} style={{ cursor: 'pointer', color: '#b33' }} onClick={() => removeDiscountPreset(i)} />
          </div>
        ) : (
          <button key={i} type="button"
            onClick={() => {
              if (active) { setDiscount(0); setDiscountReason(''); return; }
              setDiscountType(preset.type);
              setDiscount(preset.value);
              setDiscountReason(preset.label);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '8px', fontSize: '0.6rem', fontWeight: '800', cursor: 'pointer', border: `1px solid ${active ? '#222' : '#ddd'}`, background: active ? '#222' : '#fafafa', color: active ? '#fff' : '#555', transition: 'all 0.15s' }}>
            <Tag size={10} />
            {preset.label} · {preset.type === 'percent' ? `${preset.value}%` : `₹${preset.value}`}
          </button>
        );
      })}
    </div>
  )}
  {editingPresets && (
    <div style={{ display: 'flex', gap: '5px', marginBottom: '12px' }}>
      <input value={newPresetDraft.label} onChange={e => setNewPresetDraft(p => ({ ...p, label: e.target.value }))}
        placeholder="Reason (e.g. Staff Meal)" style={{ ...styles.discountInput, flex: 1, minWidth: 0 }} />
      <select value={newPresetDraft.type} onChange={e => setNewPresetDraft(p => ({ ...p, type: e.target.value }))}
        style={{ ...styles.discountInput, width: '52px' }}>
        <option value="percent">%</option>
        <option value="flat">₹</option>
      </select>
      <input type="number" value={newPresetDraft.value} onChange={e => setNewPresetDraft(p => ({ ...p, value: e.target.value }))}
        placeholder="0" style={{ ...styles.discountInput, width: '55px' }} />
      <button type="button" onClick={addDiscountPreset}
        style={{ padding: '0 12px', borderRadius: '6px', border: 'none', background: '#222', color: '#fff', fontSize: '0.6rem', fontWeight: '900', cursor: 'pointer' }}>ADD</button>
    </div>
  )}
  <div style={styles.receiptRow}>
    <span style={{fontWeight:'900'}}>DISCOUNT</span>
    <div style={{display:'flex', alignItems:'center', gap:'6px'}}>
      {/* Toggle percent / flat */}
      <div style={{display:'flex', background:'#f0f0f0', borderRadius:'6px', padding:'2px', gap:'2px'}}>
        {['percent','flat'].map(t => (
          <button type="button" key={t} onClick={() => { setDiscountType(t); setDiscountReason(''); }} style={{
            padding:'3px 8px', borderRadius:'4px', fontSize:'0.6rem',
            fontWeight:'900', border:'none', cursor:'pointer',
            background: discountType === t ? '#222' : 'transparent',
            color: discountType === t ? '#fff' : '#888'
          }}>{t === 'percent' ? '%' : '₹'}</button>
        ))}
      </div>
      <input type="number" value={discount}
        onChange={e => {
          const v = parseFloat(e.target.value);
          setDiscount(isNaN(v) ? 0 : Math.max(0, discountType === 'percent' ? Math.min(100, v) : v));
          setDiscountReason('');
        }}
        placeholder={discountType === 'percent' ? '0-100' : '0'}
        style={{...styles.discountInput, width:'70px'}}/>
    </div>
  </div>
  {discount > 0 && (
    <div style={{...styles.receiptRow, color:'#888', fontSize:'0.75rem'}}>
      <span>{discountReason ? `Discount · ${discountReason}` : 'Discount deducted'}</span>
      <span>- ₹{
        // Same maths as the settlement: a % discount applies to the tax-inclusive total, so show exactly what it removes.
        (Math.round((billFinalAmount(tableBill, 'flat', 0) - billFinalAmount(tableBill, discountType, discount)) * 100) / 100).toFixed(2)
      }</span>
    </div>
  )}
</div>

    {/* Optional tip received with this bill. It is recorded for the owner and the till; it is not part of the invoice total or GST. */}
    <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:'10px', margin:'4px 0 0', fontSize:'0.78rem', color:'#666'}}>
      <label htmlFor="settle-tip">Tip received (optional)</label>
      <input id="settle-tip" type="number" min="0" step="1" placeholder="₹0" value={tipAmount} onChange={e => setTipAmount(e.target.value)} style={{...styles.discountInput, width:'90px'}} />
    </div>

    {/* Gift card / loyalty reward: they pay part (or all) of the bill; the invoice and GST stay the same. */}
    <div style={{margin:'10px 0 0', fontSize:'0.78rem', color:'#666'}}>
      <div style={{display:'flex', gap:'6px', alignItems:'center', flexWrap:'wrap'}}>
        <input id="settle-gift-code" placeholder="Gift card code" value={giftCodeIn} onChange={e => { setGiftCodeIn(e.target.value.toUpperCase()); setTenderInfo(null); }} style={{...styles.discountInput, width:'130px'}} />
        <input id="settle-gift-amount" type="number" min="0" placeholder="₹ (all)" value={giftAmountIn} onChange={e => { setGiftAmountIn(e.target.value); setTenderInfo(null); }} style={{...styles.discountInput, width:'70px'}} />
        <input id="settle-reward-code" placeholder="Reward code" value={rewardCodeIn} onChange={e => { setRewardCodeIn(e.target.value.toUpperCase()); setTenderInfo(null); }} style={{...styles.discountInput, width:'120px'}} />
        <button type="button" onClick={checkTenders} style={{ padding:'6px 12px', borderRadius:'6px', border:'none', background:'#222', color:'#fff', fontSize:'0.6rem', fontWeight:'900', cursor:'pointer' }}>APPLY</button>
        {(giftCodeIn || rewardCodeIn) && <button type="button" onClick={clearTenders} style={{ background:'none', border:'none', color:'#999', fontSize:'0.6rem', fontWeight:'800', cursor:'pointer', textDecoration:'underline' }}>Clear</button>}
      </div>
      {tenderInfo?.error && <div style={{color:'#b33', fontSize:'0.7rem', marginTop:'4px'}}>{tenderInfo.error}</div>}
      {tenderInfo && !tenderInfo.error && (
        <div style={{color:'#2e7d32', fontSize:'0.7rem', marginTop:'4px'}}>
          {tenderInfo.giftApply > 0 && <>Gift card pays ₹{tenderInfo.giftApply.toFixed(2)} (balance ₹{Number(tenderInfo.giftBalance).toFixed(2)}). </>}
          {tenderInfo.rewardApply > 0 && <>Reward pays ₹{tenderInfo.rewardApply.toFixed(2)}.</>}
        </div>
      )}
    </div>

    {/* ── PAYMENT MODE ── */}
    <div style={{margin:'16px 0'}}>
      <div style={{display:'flex', gap:'5px', marginBottom:'16px', background:'#f5f5f5', padding:'4px', borderRadius:'10px'}}>
        <button type="button" onClick={() => setActivePaymentType('full')}
          style={activePaymentType === 'full' ? styles.activeMiniTab : styles.miniTab}>SINGLE MODE</button>
        <button type="button" onClick={() => setActivePaymentType('split')}
          style={activePaymentType === 'split' ? styles.activeMiniTab : styles.miniTab}>SPLIT BILL</button>
      </div>
      {activePaymentType === 'split' ? (
        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
          {[['CASH', <Banknote size={14}/>, 'cash'], ['UPI', <Smartphone size={14}/>, 'upi'], ['CARD', <CreditCard size={14}/>, 'card']].map(([lbl, ico, key]) => (
            <div key={key} style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
              <div style={{display:'flex', alignItems:'center', gap:'8px', fontSize:'0.75rem', fontWeight:'900', color:'#555'}}>
                {ico} {lbl}
              </div>
              <input type="number" placeholder="₹0" style={styles.billInput}
                value={paymentModes[key]}
                onChange={e => setPaymentModes(prev => ({...prev, [key]: e.target.value}))}/>
            </div>
          ))}
        </div>
      ) : (
        <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'10px'}}>
          {['cash','upi','card'].map(m => (
            <button type="button" key={m} onClick={() => setSelectedSingleMode(m)}
              style={selectedSingleMode === m ? styles.activeModeBtn : styles.modeBtn}>
              {m === 'cash' && <Banknote size={16}/>}
              {m === 'upi'  && <Smartphone size={16}/>}
              {m === 'card' && <CreditCard size={16}/>}
              {m.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    </div>

    {/* ── GRAND TOTAL ── */}
    <div style={{
      marginTop:'16px', padding:'18px 20px', borderRadius:'10px',
      background:'#f7f5f2',
      border:'1.5px solid #111',
    }}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'baseline'}}>
        <span style={{fontSize:'0.68rem', fontWeight:'900', color:'#333', letterSpacing:'1.5px'}}>GRAND TOTAL</span>
        <span style={{fontSize:'1.65rem', fontWeight:'900', color:'#000', letterSpacing:'-0.5px', fontFamily:'monospace'}}>₹{(() => {
          // Must match the real settlement math in handleFinalSettle: a flat ₹ discount
          // comes straight off the final (post-tax) bill — that's what an operator means
          // by "₹50 off" — not off the pre-tax subtotal with tax then recomputed on the
          // reduced amount, which silently produces a different, smaller number.
          const cgstPct = parseFloat(tableBill.cgstPct) / 100;
          const sgstPct = parseFloat(tableBill.sgstPct) / 100;
          const preDiscountTotal = billFinalAmount(tableBill, 'flat', 0);
          const total = billFinalAmount(tableBill, discountType, discount);
          const rounded = Math.round(total * 100) / 100; return rounded.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2, maximumFractionDigits: 2 });
        })()}</span>
      </div>
      {(() => { const t = billFinalAmount(tableBill, discountType, discount); const cv = tenderCover(t); return cv > 0 ? (
        <div style={{display:'flex', justifyContent:'space-between', marginTop:'8px', fontSize:'0.78rem', fontWeight:'800', color:'#2e7d32'}}>
          <span>Gift card / reward − ₹{cv.toFixed(2)}</span>
          <span>TO COLLECT ₹{(Math.round((t - cv) * 100) / 100).toFixed(2)}</span>
        </div>) : null; })()}
      <div style={{fontSize:'0.56rem', fontWeight:'800', color:'#888', textAlign:'right', marginTop:'6px', letterSpacing:'0.5px'}}>
        MODE: {activePaymentType === 'split' ? 'SPLIT PAYMENT' : selectedSingleMode.toUpperCase()}
      </div>
    </div>

    {/* ── SETTLE BUTTON ── */}
    <button type="button" onClick={settleBill}
      style={{...styles.settleBtn, marginTop:'18px', opacity: isSettling ? 0.5 : 1, cursor: isSettling ? 'not-allowed' : 'pointer'}}
      disabled={isSettling}>
      {isSettling ? 'PROCESSING...' : 'FINALIZE SETTLEMENT'}
    </button>

    <div style={{textAlign:'center', marginTop:'18px', fontSize:'0.58rem', fontWeight:'900', color:'#ccc', letterSpacing:'1px'}}>
      <img src="/pratyeksha-logo.png" alt="Pratyeksha" style={{width:'115px',height:'auto',background:'#f7f3eb',borderRadius:'5px',padding:'3px 5px'}} />
    </div>

  </motion.div>
)}
            </motion.div>
  );
}
