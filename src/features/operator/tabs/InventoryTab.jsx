// Operator screen "inventory". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import axios from 'axios';
import { SkelRows } from '../OperatorSkeleton.jsx';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, TrendingDown, X, CalendarClock, Search, Layers, ShoppingCart, ChevronUp, ChevronDown, FileText, SquarePen, Truck } from 'lucide-react';
import { BASE_URL, OpDonut, OpVisualGrid } from '../operatorShared.jsx';

export default function InventoryTab({
  csvButton, deleteVendor, downloadCsv, editingVendorId, fetchManagementData, fetchPurchaseHistory,
  generatePurchaseOrderPDF, inventory, inventorySearchQuery, inventorySuggestions, isSubmittingRestock,
  linkIngredientVendor, newInventoryItem, newVendorDraft, procurementData, purchaseHistoryData,
  purchaseHistoryItem, purchaseHistoryLoading, purchaseRecommendations, saveVendor,
  selectedExistingItem, setConfirmModal, setEditingVendorId, setInventorySearchQuery,
  setInventorySuggestions, setIsSubmittingRestock, setNewInventoryItem, setNewVendorDraft,
  setPurchaseHistoryItem, setPurchaseOrderModal, setSelectedExistingItem, setShowSuggestions,
  setShowVendorPanel, showNotif, showSuggestions, showVendorPanel, tenantId, vendors
}) {
  return (
    (() => {
  /* ── Premium palette: obsidian, brass, ivory. Alerts use brass weight, never red / green / orange. ── */
  const P = {
    gold: '#b8a283', brass: '#d3bfa2', ivory: '#ECDCB9', muted: '#969696', faint: '#8A8A8A',
    line: 'rgba(211,191,162,0.14)', lineSoft: 'rgba(255,255,255,0.05)',
    panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',
    well: '#070707',
    mono: "ui-monospace, Consolas, monospace",
    serif: "inherit",
  };
  const fieldStyle = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', background: P.well, border: `1px solid ${P.line}`,
    borderRadius: '10px', color: P.ivory, fontSize: '13px', outline: 'none', fontFamily: 'inherit' };
  const labelStyle = { display: 'block', marginBottom: '7px', fontSize: '9.5px', letterSpacing: '1.4px', textTransform: 'uppercase', color: P.muted, fontWeight: 800 };
  const eyebrow = { fontSize: '10px', letterSpacing: '2.4px', textTransform: 'uppercase', color: P.gold, fontWeight: 800 };
  const panelStyle = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '18px', padding: '22px', boxShadow: '0 18px 40px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.03)' };
  const ghostBtn = { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 12px', borderRadius: '9px', background: 'transparent',
    border: `1px solid ${P.line}`, color: P.brass, cursor: 'pointer', fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.8px' };
  const pill = (strong) => ({ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 9px', borderRadius: '999px', fontSize: '9.5px', fontWeight: 800,
    letterSpacing: '0.7px', textTransform: 'uppercase', background: strong ? 'rgba(211,191,162,0.18)' : 'rgba(255,255,255,0.04)',
    border: `1px solid ${strong ? 'rgba(211,191,162,0.5)' : P.line}`, color: strong ? P.brass : P.muted });

  const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const wacOf = (i) => Number(i.weightedAvgCost || i.costPrice || 0);
  const isLow = (i) => Number(i.currentStock || 0) <= Number(i.minThreshold || 0);
  const daysToExpiry = (i) => (i.batchExpiry ? Math.ceil((new Date(i.batchExpiry) - new Date()) / 86400000) : null);
  const roundStep = (unit) => (['kg', 'l'].includes(unit) ? 1 : (unit === 'gm' || unit === 'ml') ? 100 : 10);
  const suggestQty = (avgDaily, currentStock, minThreshold, unit) => {
    const needed = Math.max(0, Math.ceil((Number(avgDaily || 0) * 30) - Number(currentStock || 0)));
    const step = roundStep(unit);
    return needed > 0 ? Math.ceil(needed / step) * step : Math.ceil((Number(minThreshold || 0) * 2) / step) * step;
  };
  const openPurchaseOrder = (payload) => setPurchaseOrderModal({ ...payload, copySuccess: false });

  const q = inventorySearchQuery.trim().toLowerCase();
  const visible = inventory.filter(i => (i.itemName || '').toLowerCase().includes(q));
  const totalItems = inventory.length;
  const lowCount = inventory.filter(isLow).length;
  const depletedCount = inventory.filter(i => Number(i.currentStock || 0) < 0).length;
  const expiringCount = inventory.filter(i => { const d = daysToExpiry(i); return d !== null && d <= 5; }).length;
  const stockValue = inventory.reduce((a, i) => a + Math.max(0, Math.round(Number(i.currentStock || 0) * wacOf(i))), 0);
  const cols = 'minmax(0,1.7fr) 56px minmax(0,1fr) minmax(0,1fr) minmax(0,1.15fr) minmax(0,0.95fr) minmax(0,1.35fr) 92px';

  return (
    <motion.div key="inventory" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '22px', width: '100%', maxWidth: '1240px', margin: '0 auto', paddingBottom: '100px', textAlign: 'left' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <div style={eyebrow}>Stock control</div>
          <div style={{ marginTop: '4px', fontSize: '12px', color: P.muted }}>Live stock, weighted average cost and purchasing</div>
        </div>
        <button type="button" onClick={() => fetchManagementData()} style={ghostBtn}><RefreshCw size={12} /> REFRESH</button>
      </div>

      {/* ── STOCK HEALTH (Bklit) ── */}
      {totalItems > 0 && (
        <OpVisualGrid mb={0}>
          <OpDonut title="Stock status" sub={`${money(stockValue)} in stock${expiringCount > 0 ? ` \u00B7 ${expiringCount} expiring in 5 days` : ''}`} size={140} centerValue={totalItems} centerLabel="ITEMS"
            rows={[{ label: 'Healthy', value: Math.max(0, totalItems - lowCount) }, { label: 'Low', value: Math.max(0, lowCount - depletedCount) }, { label: 'Depleted', value: depletedCount }]} />
        </OpVisualGrid>
      )}

      {/* ── SMART PURCHASE ASSISTANT ── */}
      {purchaseRecommendations.length > 0 && (
        <div style={{ ...panelStyle, padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <div style={eyebrow}>Smart purchase assistant</div>
              <div style={{ marginTop: '4px', fontSize: '11.5px', color: P.muted }}>Based on daily usage, targeting a two-week supply</div>
            </div>
            <span style={pill(true)}><TrendingDown size={11} /> {purchaseRecommendations.length} to order</span>
          </div>
          <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '4px' }} className="custom-scroll">
            {purchaseRecommendations.map(item => {
              const urgent = item.urgency === 'critical';
              return (
                <div key={item._id} style={{ flex: '0 0 270px', padding: '15px', borderRadius: '14px', background: P.well,
                  border: `1px solid ${urgent ? 'rgba(211,191,162,0.5)' : P.lineSoft}`, boxShadow: urgent ? '0 10px 24px rgba(211,191,162,0.08)' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: P.ivory, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.itemName}</div>
                    <span style={pill(urgent)}>{item.daysRemaining === 0 ? 'Out today' : `${item.daysRemaining}d left`}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '6px' }}>
                    {[
                      { l: 'In stock', v: `${item.currentStock || 0} ${item.unit}`, strong: false },
                      { l: 'Daily use', v: `${Number(item.avgDailyUsage || 0).toFixed(1)} ${item.unit}`, strong: false },
                      { l: 'Buy now', v: `${item.recommendedQty} ${item.unit}`, strong: true },
                    ].map(m => (
                      <div key={m.l} style={{ padding: '8px 6px', borderRadius: '9px', textAlign: 'center', background: m.strong ? 'rgba(211,191,162,0.1)' : 'rgba(255,255,255,0.02)', border: `1px solid ${m.strong ? 'rgba(211,191,162,0.3)' : 'transparent'}` }}>
                        <div style={{ fontFamily: P.mono, fontSize: '11.5px', fontWeight: 800, color: m.strong ? P.brass : P.ivory }}>{m.v}</div>
                        <div style={{ marginTop: '3px', fontSize: '9px', letterSpacing: '0.8px', textTransform: 'uppercase', color: P.muted }}>{m.l}</div>
                      </div>
                    ))}
                  </div>
                  {item.estimatedCost > 0 && (
                    <div style={{ marginTop: '10px', fontSize: '11px', color: P.muted }}>Estimated cost <span style={{ fontFamily: P.mono, color: P.brass }}>{money(item.estimatedCost)}</span></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

{(() => {
  const P = { panel: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', line: 'rgba(211,191,162,0.12)', label: { fontSize: '0.56rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#969696', fontWeight: '800' } };
  const card = { background: P.panel, border: `1px solid ${P.line}`, borderRadius: '16px', padding: '18px 22px', boxShadow: '0 16px 34px rgba(0,0,0,0.32)', textAlign: 'left', marginBottom: '16px' };
  const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const rows = (inventory || []).filter(i => (Number(i.currentStock) || 0) <= (Number(i.minThreshold) || 0)).map(i => {
    const w = Number(i.weightedAvgCost || i.costPrice) || 0;
    const proc = (procurementData || []).find(p => String(p._id) === String(i._id));
    const avg = Number(proc?.avgDailyUsage) || 0;
    const need = Math.max(0, Math.ceil(avg * 14 - (Number(i.currentStock) || 0)));
    const qty = need || Math.ceil((Number(i.minThreshold) || 0) * 2);
    return { i, qty, cost: Math.round(qty * w * 100) / 100, days: proc?.daysRemaining ?? null };
  }).sort((a, b) => (a.days ?? 9999) - (b.days ?? 9999));
  const total = rows.reduce((n, r) => n + r.cost, 0);
  const exportRows = () => downloadCsv('reorder-list.csv', ['Ingredient', 'Unit', 'In stock', 'Minimum', 'Order qty', 'Est. cost (₹)', 'Days left'], rows.map(r => [r.i.itemName, r.i.unit, r.i.currentStock, r.i.minThreshold, r.qty, r.cost, r.days ?? '']));
  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <div style={P.label}>Reorder now</div>
          <div style={{ marginTop: '6px', fontSize: '0.74rem', color: '#ECDCB9', fontWeight: '800' }}>{rows.length === 0 ? 'Everything is above its minimum' : `${rows.length} ${rows.length === 1 ? 'ingredient' : 'ingredients'} at or below minimum · about ${money(total)} to restock`}</div>
        </div>
        {rows.length > 0 && csvButton(exportRows, 'Export the reorder list')}
      </div>
      {rows.length > 0 && (
        <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: '1.6fr 0.6fr 0.8fr 0.8fr 0.8fr 1fr 0.8fr', gap: '10px', fontSize: '0.66rem', color: '#B4B4B4' }}>
          {['Ingredient', 'Unit', 'In stock', 'Minimum', 'Order qty', 'Est. cost', 'Days left'].map(h => <span key={h} style={P.label}>{h}</span>)}
          {rows.slice(0, 8).map(r => [
            <span key={r.i._id + 'n'} style={{ color: '#ECDCB9', fontWeight: '800' }}>{r.i.itemName}</span>,
            <span key={r.i._id + 'u'}>{r.i.unit}</span>,
            <span key={r.i._id + 's'} style={{ fontFamily: 'monospace' }}>{Number(r.i.currentStock) || 0}</span>,
            <span key={r.i._id + 'm'} style={{ fontFamily: 'monospace' }}>{Number(r.i.minThreshold) || 0}</span>,
            <span key={r.i._id + 'q'} style={{ fontFamily: 'monospace', color: '#d3bfa2' }}>{r.qty}</span>,
            <span key={r.i._id + 'c'} style={{ fontFamily: 'monospace' }}>{money(r.cost)}</span>,
            <span key={r.i._id + 'd'}>{r.days == null ? '-' : r.days <= 3 ? `${r.days}d · urgent` : `${r.days}d`}</span>,
          ])}
        </div>
      )}
    </div>
  );
})()}

      {/* ── WORKSPACE: restock (left) + ledger (right) ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>

        {/* RESTOCK / ADD PANEL */}
        <div style={{ ...panelStyle, padding: '24px 26px' }}>
          <div style={eyebrow}>{selectedExistingItem ? 'Restock' : 'New ingredient'}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginTop: '6px', marginBottom: '16px' }}>
            <div style={{ fontFamily: P.serif, fontSize: '19px', color: P.ivory, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {selectedExistingItem ? selectedExistingItem.itemName : 'Add or restock'}
            </div>
            {selectedExistingItem && (
              <button type="button" onClick={() => {
                setSelectedExistingItem(null);
                setNewInventoryItem({ itemName: '', unit: 'gm', currentStock: '', minThreshold: '', costPrice: '', purchasePrice: '', vendor: '', expiryDate: '' });
              }} style={{ ...ghostBtn, flexShrink: 0, padding: '5px 9px' }}><X size={10} /> CLEAR</button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(min(100%, 260px), 1fr)', gap: '26px', alignItems: 'start' }}>
          <div style={{ minWidth: 0 }}>
          {/* NAME with autocomplete */}
          <div style={{ position: 'relative', marginBottom: '12px' }}>
            <label style={labelStyle}>Ingredient {selectedExistingItem && <span style={{ color: P.brass }}>· matched</span>}</label>
            <input type="text" placeholder="e.g. Tomato" style={{ ...fieldStyle, borderColor: selectedExistingItem ? 'rgba(211,191,162,0.45)' : P.line }}
              value={newInventoryItem.itemName}
              onChange={e => {
                const val = e.target.value;
                setNewInventoryItem(p => ({ ...p, itemName: val }));
                setSelectedExistingItem(prev => prev ? null : prev);
                if (val.trim().length >= 1) {
                  const matches = inventory.filter(i => i.itemName.toLowerCase().includes(val.toLowerCase()));
                  setInventorySuggestions(matches);
                  setShowSuggestions(matches.length > 0);
                } else {
                  setShowSuggestions(false);
                  setInventorySuggestions([]);
                }
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 250)}
              onFocus={() => { if (newInventoryItem.itemName.trim().length >= 1 && inventorySuggestions.length > 0) setShowSuggestions(true); }}
            />
            {showSuggestions && inventorySuggestions.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50, marginTop: '6px', borderRadius: '12px', overflow: 'hidden',
                background: '#090909', border: `1px solid ${P.line}`, boxShadow: '0 20px 40px rgba(0,0,0,0.55)' }}>
                <div style={{ padding: '8px 12px', fontSize: '9px', letterSpacing: '1.2px', textTransform: 'uppercase', color: P.muted, fontWeight: 800, borderBottom: `1px solid ${P.lineSoft}` }}>Existing · click to restock</div>
                {inventorySuggestions.map(item => {
                  const wac = wacOf(item);
                  const lastPrice = Number(item.lastPurchasePrice || wac);
                  const drift = wac > 0 ? ((lastPrice - wac) / wac) * 100 : 0;
                  return (
                    <div key={item._id} onMouseDown={() => {
                      setSelectedExistingItem(item);
                      setNewInventoryItem({ itemName: item.itemName, unit: item.unit, currentStock: '', minThreshold: item.minThreshold, costPrice: item.costPrice, purchasePrice: '', vendor: '', expiryDate: '' });
                      setShowSuggestions(false);
                      setInventorySuggestions([]);
                    }} style={{ padding: '10px 12px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', borderBottom: `1px solid ${P.lineSoft}` }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(211,191,162,0.07)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: P.ivory }}>{item.itemName}</div>
                        <div style={{ marginTop: '2px', fontFamily: P.mono, fontSize: '10.5px', color: P.muted }}>
                          {item.currentStock} {item.unit} · WAC {wac.toFixed(2)}{Math.abs(drift) > 0.5 && <span style={{ color: P.brass }}> · {Math.abs(drift).toFixed(0)}% drift</span>}
                        </div>
                      </div>
                      {isLow(item) && <span style={pill(true)}>Low</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
            <div>
              <label style={labelStyle}>{selectedExistingItem ? 'Qty to add' : 'Opening stock'}</label>
              <input type="number" placeholder={selectedExistingItem ? `+ to ${selectedExistingItem.currentStock}` : '500'} style={fieldStyle}
                value={newInventoryItem.currentStock} onChange={e => setNewInventoryItem(p => ({ ...p, currentStock: e.target.value }))} />
            </div>
            <div>
              <label style={{ ...labelStyle, color: selectedExistingItem ? P.brass : P.muted }}>{selectedExistingItem ? 'Buy price / unit *' : 'Cost / unit'}</label>
              <input type="number" step="0.01"
                placeholder={selectedExistingItem ? `last ${Number(selectedExistingItem.lastPurchasePrice || selectedExistingItem.costPrice || 0).toFixed(2)}` : '2.50'}
                style={fieldStyle}
                value={selectedExistingItem ? newInventoryItem.purchasePrice : newInventoryItem.costPrice}
                onChange={e => {
                  if (selectedExistingItem) setNewInventoryItem(p => ({ ...p, purchasePrice: e.target.value }));
                  else setNewInventoryItem(p => ({ ...p, costPrice: e.target.value }));
                }} />
            </div>
          </div>

          {selectedExistingItem ? (
            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Vendor (optional)</label>
              <input type="text" placeholder="e.g. Rajesh Traders" list="vendor-name-list" style={fieldStyle}
                value={newInventoryItem.vendor || ''} onChange={e => setNewInventoryItem(p => ({ ...p, vendor: e.target.value }))} />
              <datalist id="vendor-name-list">{vendors.map(v => <option key={v._id} value={v.name} />)}</datalist>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              <div>
                <label style={labelStyle}>Min threshold</label>
                <input type="number" placeholder="100" style={fieldStyle} value={newInventoryItem.minThreshold}
                  onChange={e => setNewInventoryItem(p => ({ ...p, minThreshold: e.target.value }))} />
              </div>
              <div>
                <label style={labelStyle}>Unit</label>
                <select style={fieldStyle} value={newInventoryItem.unit} onChange={e => setNewInventoryItem(p => ({ ...p, unit: e.target.value }))}>
                  {['gm', 'kg', 'ml', 'l', 'pcs'].map(u => <option key={u} value={u}>{u.toUpperCase()}</option>)}
                </select>
              </div>
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}><CalendarClock size={10} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />Batch expiry (optional)</label>
            <input type="date" min={new Date(Date.now() + 330 * 60000).toISOString().split('T')[0]} style={{ ...fieldStyle, colorScheme: 'dark' }}
              value={newInventoryItem.expiryDate || ''} onChange={e => setNewInventoryItem(p => ({ ...p, expiryDate: e.target.value }))} />
          </div>

          </div>
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {selectedExistingItem && (
            <div style={{ marginBottom: '16px', padding: '14px', borderRadius: '12px', background: P.well, border: `1px solid ${P.line}` }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[
                  { l: 'Current stock', v: `${selectedExistingItem.currentStock} ${selectedExistingItem.unit}`, strong: true },
                  { l: 'WAC now', v: `${wacOf(selectedExistingItem).toFixed(2)} / ${selectedExistingItem.unit}`, strong: false },
                  { l: 'Last buy price', v: `${Number(selectedExistingItem.lastPurchasePrice || selectedExistingItem.costPrice || 0).toFixed(2)} / ${selectedExistingItem.unit}`, strong: false },
                  { l: 'Stock value', v: money(Math.max(0, Math.round((Number(selectedExistingItem.currentStock) || 0) * wacOf(selectedExistingItem)))), strong: false },
                ].map(m => (
                  <div key={m.l}>
                    <div style={{ fontFamily: P.mono, fontSize: '12.5px', fontWeight: 800, color: m.strong ? P.brass : P.ivory }}>{m.v}</div>
                    <div style={{ marginTop: '3px', fontSize: '9px', letterSpacing: '1px', textTransform: 'uppercase', color: P.muted }}>{m.l}</div>
                  </div>
                ))}
              </div>
              {newInventoryItem.currentStock && newInventoryItem.purchasePrice && (() => {
                const addQty = Number(newInventoryItem.currentStock);
                const buyPrice = Number(newInventoryItem.purchasePrice);
                if (!(addQty > 0) || !(buyPrice >= 0)) return null;
                const oldStock = Math.max(0, Number(selectedExistingItem.currentStock) || 0);
                const oldWAC = wacOf(selectedExistingItem);
                const newStock = oldStock + addQty;
                const newWAC = newStock > 0 ? ((oldStock * oldWAC) + (addQty * buyPrice)) / newStock : buyPrice;
                const changePct = oldWAC > 0 ? ((buyPrice - oldWAC) / oldWAC) * 100 : 0;
                return (
                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: `1px solid ${P.lineSoft}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '9px', letterSpacing: '1px', textTransform: 'uppercase', color: P.muted }}>New WAC preview</div>
                      <div style={{ marginTop: '3px', fontFamily: P.mono, fontSize: '14px', fontWeight: 800, color: P.brass }}>{newWAC.toFixed(2)} / {selectedExistingItem.unit}</div>
                      <div style={{ marginTop: '2px', fontSize: '10.5px', color: P.muted }}>New stock {newStock} {selectedExistingItem.unit}</div>
                    </div>
                    {Math.abs(changePct) > 0.5 && <span style={pill(Math.abs(changePct) > 25)}>{Math.abs(changePct).toFixed(1)}% vs WAC</span>}
                  </div>
                );
              })()}
            </div>
          )}

            <button type="button" disabled={isSubmittingRestock}
            onClick={async () => {
              if (isSubmittingRestock) return;
              if (!newInventoryItem.itemName?.trim() || !newInventoryItem.currentStock) return showNotif('Name and quantity are required', 'error');
              if (!(Number(newInventoryItem.currentStock) > 0)) return showNotif('Quantity must be a number greater than 0', 'error');
              if (newInventoryItem.purchasePrice !== '' && newInventoryItem.purchasePrice != null && !(Number(newInventoryItem.purchasePrice) >= 0)) return showNotif("Purchase price can't be negative", 'error');
              if (newInventoryItem.costPrice !== '' && newInventoryItem.costPrice != null && !(Number(newInventoryItem.costPrice) >= 0)) return showNotif("Cost price can't be negative", 'error');
              if (selectedExistingItem && !newInventoryItem.purchasePrice) return showNotif('Enter the buy price for this restock, it is needed to update WAC', 'error');
              if (newInventoryItem.minThreshold !== '' && newInventoryItem.minThreshold != null && !(Number(newInventoryItem.minThreshold) >= 0)) return showNotif("Minimum threshold can't be negative", 'error');
              setIsSubmittingRestock(true);
              try {
                const payload = {
                  itemName: newInventoryItem.itemName,
                  unit: selectedExistingItem ? selectedExistingItem.unit : (newInventoryItem.unit || 'gm'),
                  currentStock: Number(newInventoryItem.currentStock),
                  vendor: newInventoryItem.vendor || '',
                  expiryDate: newInventoryItem.expiryDate || null,
                  ...(selectedExistingItem
                    ? { costPrice: Number(newInventoryItem.purchasePrice) }
                    : { minThreshold: Number(newInventoryItem.minThreshold) || 0, costPrice: Number(newInventoryItem.costPrice) || 0 })
                };
                const res = await axios.post(`${BASE_URL}/inventory/${tenantId}`, payload);
                if (res.data.merged) {
                  const note = String(res.data.note || '');
                  // The server's note already starts with "WAC updated:" on most restocks; never print that phrase twice.
                  const wacText = note.startsWith('WAC') ? note : (note ? `WAC updated: ${note}` : '');
                  showNotif(res.data.wacUpdated && wacText ? `Restocked. ${wacText}` : `${res.data.item.itemName} restocked at existing WAC`);
                  if (res.data.priceChangePct > 25) showNotif(`Price spike: +${res.data.priceChangePct}% vs WAC. Check the supplier.`, 'error');
                  else if (res.data.priceChangePct > 10) showNotif(`Price up ${res.data.priceChangePct}% vs WAC`, 'info');
                } else {
                  showNotif(`${res.data.item.itemName} added to inventory`);
                }
                setNewInventoryItem({ itemName: '', unit: 'gm', currentStock: '', minThreshold: '', costPrice: '', purchasePrice: '', vendor: '', expiryDate: '' });
                setSelectedExistingItem(null);
                setInventorySuggestions([]);
                setShowSuggestions(false);
                fetchManagementData();
              } catch (err) { showNotif(err?.response?.data?.error || 'Failed to add ingredient', 'error'); }
              finally { setIsSubmittingRestock(false); }
            }}
            style={{ width: '100%', padding: '12px', borderRadius: '11px', border: 'none', cursor: isSubmittingRestock ? 'wait' : 'pointer', opacity: isSubmittingRestock ? 0.7 : 1,
              background: `linear-gradient(135deg, ${P.brass}, ${P.gold})`, color: '#0c0c0c', fontSize: '11.5px', fontWeight: 900, letterSpacing: '1px',
              boxShadow: '0 10px 24px rgba(211,191,162,0.18)' }}>
            {isSubmittingRestock ? 'Saving…' : selectedExistingItem ? 'Record restock' : 'Add ingredient'}
          </button>
          <div style={{ marginTop: '2px', fontSize: '11px', lineHeight: 1.5, color: P.muted }}>
            {selectedExistingItem
              ? 'Enter the price you paid this time. WAC recalculates the weighted average across all batches.'
              : 'Type an ingredient name to see existing matches and restock with WAC.'}
          </div>
          </div>
          </div>
        </div>

        {/* LEDGER */}
        <div style={{ ...panelStyle, padding: '20px 22px', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div>
              <div style={eyebrow}>Stock ledger</div>
              <div style={{ marginTop: '4px', fontFamily: P.serif, fontSize: '19px', color: P.ivory }}>
                {visible.length} of {totalItems} ingredient{totalItems === 1 ? '' : 's'}
              </div>
            </div>
            <div style={{ position: 'relative', width: '240px', maxWidth: '100%' }}>
              <Search size={13} color={P.muted} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" placeholder="Search ingredient" value={inventorySearchQuery}
                onChange={e => setInventorySearchQuery(e.target.value)}
                style={{ ...fieldStyle, padding: '9px 30px 9px 34px' }} />
              {inventorySearchQuery && (
                <button type="button" aria-label="Clear search" onClick={() => setInventorySearchQuery('')}
                  style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: P.muted, cursor: 'pointer', padding: '4px' }}>
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {inventory.length === 0 ? (
            <div style={{ padding: '56px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(211,191,162,0.08)', border: `1px solid ${P.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Layers size={24} color={P.gold} />
              </div>
              <div style={{ fontFamily: P.serif, fontSize: '18px', color: P.ivory }}>No ingredients yet</div>
              <div style={{ fontSize: '12px', color: P.muted, maxWidth: '340px' }}>Add your first ingredient with the form on the left. Stock, cost and alerts appear here.</div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }} className="custom-scroll">
              <div style={{ minWidth: '940px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: cols, gap: '12px', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: `1px solid ${P.lineSoft}` }}>
                  {['Ingredient', 'Unit', 'Stock', 'Min', 'WAC / unit', 'Value', 'Status', ''].map((h, idx) => (
                    <div key={idx} style={{ fontSize: '9px', letterSpacing: '1.3px', textTransform: 'uppercase', color: P.muted, fontWeight: 800 }}>{h}</div>
                  ))}
                </div>

                {visible.length === 0 ? (
                  <div style={{ padding: '36px', textAlign: 'center', color: P.muted, fontSize: '12.5px' }}>
                    No ingredient matches "{inventorySearchQuery}". Clear the search to see everything.
                  </div>
                ) : visible.map(item => {
                  const low = isLow(item);
                  const depleted = Number(item.currentStock || 0) < 0;
                  const wac = wacOf(item);
                  const value = Math.max(0, Math.round(Number(item.currentStock || 0) * wac));
                  const d = daysToExpiry(item);
                  const drift = wac > 0 && item.lastPurchasePrice ? ((item.lastPurchasePrice - wac) / wac) * 100 : 0;
                  return (
                    <div key={item._id} style={{ display: 'grid', gridTemplateColumns: cols, gap: '12px', alignItems: 'center', padding: '14px', borderBottom: `1px solid ${P.lineSoft}`, transition: 'background .15s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(211,191,162,0.04)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                      {/* Name, vendor, expiry */}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: P.ivory, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.itemName}</div>
                        <select value={item.vendorId || ''} onChange={e => linkIngredientVendor(item._id, e.target.value)}
                          style={{ marginTop: '4px', maxWidth: '100%', background: 'transparent', border: 'none', color: item.vendorId ? P.brass : P.faint, fontSize: '10.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}>
                          <option value="">+ link vendor</option>
                          {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
                        </select>
                        {d !== null && d <= 5 && (
                          <div title={new Date(item.batchExpiry).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} style={{ marginTop: '3px' }}>
                            <span style={pill(d <= 2)}><CalendarClock size={9} /> {d < 0 ? 'Expired · use first' : d === 0 ? 'Expires today' : `${d}d left · FEFO`}</span>
                          </div>
                        )}
                      </div>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, color: P.muted, textTransform: 'uppercase' }}>{item.unit}</div>
                      {/* Stock: inline edit, saves on blur */}
                      <div>
                        <input type="number" key={`${item._id}-stock-${item.currentStock}`} defaultValue={Math.max(0, item.currentStock)}
                          title="Edit current stock. Saves when you leave the field."
                          style={{ ...fieldStyle, width: '96px', padding: '7px 9px', fontFamily: P.mono, fontWeight: 700, borderColor: depleted ? 'rgba(211,191,162,0.5)' : P.line }}
                          onBlur={async e => {
                            const raw = String(e.target.value).trim();
                            const val = Number(raw);
                            if (raw === '' || !Number.isFinite(val)) { e.target.value = Math.max(0, item.currentStock); return; }
                            if (val < 0) { e.target.value = Math.max(0, item.currentStock); showNotif('Stock cannot be negative', 'error'); return; }
                            if (val === Math.max(0, item.currentStock)) return;
                            try {
                              await axios.patch(`${BASE_URL}/inventory/item/${item._id}`, { currentStock: val, tenantId });
                              fetchManagementData();
                              showNotif(`${item.itemName} stock set to ${val} ${item.unit}`);
                            } catch (err) { e.target.value = Math.max(0, item.currentStock); showNotif(err.response?.data?.error || 'Could not update stock', 'error'); }
                          }} />
                        {depleted && <div style={{ marginTop: '3px', fontSize: '9.5px', color: P.gold, fontWeight: 700 }}>Depleted</div>}
                      </div>
                      {/* Min threshold: inline edit, saves on blur, does not touch stock */}
                      <div>
                        <input type="number" key={`${item._id}-thresh-${item.minThreshold}`} defaultValue={item.minThreshold}
                          title="Minimum threshold. Saves when you leave the field."
                          style={{ ...fieldStyle, width: '76px', padding: '7px 9px', fontFamily: P.mono, color: P.muted }}
                          onFocus={e => { e.target.style.borderColor = 'rgba(211,191,162,0.45)'; e.target.style.color = P.ivory; }}
                          onBlur={async e => {
                            e.target.style.borderColor = P.line;
                            e.target.style.color = P.muted;
                            const rawT = String(e.target.value).trim();
                            const val = Number(rawT);
                            if (rawT === '' || !Number.isFinite(val)) { e.target.value = item.minThreshold; return; }
                            if (val < 0) { e.target.value = item.minThreshold; showNotif('Threshold cannot be negative', 'error'); return; }
                            if (val === item.minThreshold) return;
                            try {
                              await axios.patch(`${BASE_URL}/inventory/item/${item._id}/config`, { minThreshold: val, tenantId });
                              fetchManagementData();
                              showNotif(`${item.itemName} threshold set to ${val} ${item.unit}`);
                            } catch (err) { e.target.value = item.minThreshold; showNotif(err.response?.data?.error || 'Could not update threshold', 'error'); }
                          }} />
                      </div>
                      {/* WAC: inline edit, plus last buy price drift */}
                      <div>
                        <input type="number" step="0.01" key={`${item._id}-wac-${wac}`} defaultValue={wac.toFixed(2)}
                          title="Weighted average cost. Updates on every restock. Edit to correct it manually."
                          style={{ ...fieldStyle, width: '96px', padding: '7px 9px', fontFamily: P.mono, color: P.ivory }}
                          onFocus={e => { e.target.style.borderColor = 'rgba(211,191,162,0.45)'; }}
                          onBlur={async e => {
                            e.target.style.borderColor = P.line;
                            const rawW = String(e.target.value).trim();
                            const val = Number(rawW);
                            const current = wac;
                            if (rawW === '' || !Number.isFinite(val)) { e.target.value = current.toFixed(2); return; }
                            if (val < 0) { e.target.value = current.toFixed(2); showNotif('Cost cannot be negative', 'error'); return; }
                            if (Math.abs(val - current) < 0.001) return;
                            try {
                              await axios.patch(`${BASE_URL}/inventory/item/${item._id}/config`, { costPrice: val, tenantId });
                              fetchManagementData();
                              showNotif(`${item.itemName} WAC set to ${val} / ${item.unit}`);
                            } catch (err) {
                              e.target.value = current.toFixed(2);
                              const serverMsg = err.response?.data?.error;
                              showNotif(err.response?.status >= 500 ? 'Could not save the unit cost right now. Your value was not saved; try again shortly.' : (serverMsg || 'Could not update cost'), 'error');
                            }
                          }} />
                        {item.lastPurchasePrice && Math.abs(drift) > 0.5 && (
                          <div style={{ marginTop: '3px', fontSize: '9.5px', color: Math.abs(drift) > 25 ? P.brass : P.muted, fontFamily: P.mono }}>
                            last {Number(item.lastPurchasePrice).toFixed(2)} · {drift > 0 ? '+' : '-'}{Math.abs(drift).toFixed(0)}%
                          </div>
                        )}
                      </div>
                      <div style={{ fontFamily: P.mono, fontSize: '13px', fontWeight: 800, color: value > 0 ? P.brass : P.faint }}>{money(value)}</div>
                      {/* Status + purchase order */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                        <span style={pill(low)}>{low ? 'Low stock' : 'In stock'}</span>
                        {low && (
                          <button type="button" title="Generate purchase order for this ingredient"
                            onClick={() => {
                              const proc = procurementData.find(p => p._id?.toString() === item._id?.toString());
                              const avgDaily = proc?.avgDailyUsage || 0;
                              const suggestedQty = suggestQty(avgDaily, item.currentStock, item.minThreshold, item.unit);
                              const lastVendor = item.purchaseHistory?.[0]?.vendor || '';
                              openPurchaseOrder({ item, proc, suggestedQty, lastVendor, lastPrice: item.lastPurchasePrice || item.costPrice || 0,
                                daysLeft: proc?.daysRemaining, customQty: String(suggestedQty), customVendor: lastVendor });
                            }}
                            style={{ ...ghostBtn, padding: '4px 9px', fontSize: '9.5px', color: P.gold, borderColor: 'rgba(211,191,162,0.4)' }}>
                            <ShoppingCart size={10} /> Order
                          </button>
                        )}
                      </div>
                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button type="button" title="View purchase history"
                          onClick={async () => { setPurchaseHistoryItem(item); await fetchPurchaseHistory(item._id); }}
                          style={{ ...ghostBtn, padding: '6px 9px', fontSize: '9.5px' }}>History</button>
                        <button type="button" aria-label={`Remove ${item.itemName}`}
                          onClick={() => setConfirmModal({
                            show: true,
                            title: `Remove ${item.itemName}?`,
                            subtitle: 'This permanently deletes the ingredient and its linked recipe references.',
                            onConfirm: async () => {
                              try {
                                await axios.delete(`${BASE_URL}/inventory/item/${item._id}`, { data: { tenantId } });
                                fetchManagementData();
                                showNotif(`${item.itemName} removed`);
                              } catch (err) {
                                showNotif(err?.response?.data?.error || `Could not remove ${item.itemName}`, 'error');
                              }
                            }
                          })}
                          style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'transparent', border: `1px solid ${P.lineSoft}`, color: P.faint, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          onMouseEnter={e => { e.currentTarget.style.color = P.brass; e.currentTarget.style.borderColor = P.line; }}
                          onMouseLeave={e => { e.currentTarget.style.color = P.faint; e.currentTarget.style.borderColor = P.lineSoft; }}>
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {visible.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: cols, gap: '12px', alignItems: 'center', padding: '14px', marginTop: '4px', borderRadius: '10px', background: 'rgba(211,191,162,0.06)', border: `1px solid ${P.line}` }}>
                    <div style={{ gridColumn: 'span 5', fontSize: '10px', letterSpacing: '1.4px', textTransform: 'uppercase', color: P.muted, fontWeight: 800 }}>Total stock value (WAC)</div>
                    <div style={{ fontFamily: P.mono, fontWeight: 800, color: P.brass, fontSize: '14px' }}>{money(stockValue)}</div>
                    <div style={{ gridColumn: 'span 2' }} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── VENDORS ── */}
      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: showVendorPanel ? '18px' : 0, flexWrap: 'wrap' }}>
          <div>
            <div style={eyebrow}>Suppliers</div>
            <div style={{ marginTop: '4px', fontFamily: P.serif, fontSize: '19px', color: P.ivory }}>Vendors <span style={{ fontFamily: P.mono, fontSize: '13px', color: P.muted }}>({vendors.length})</span></div>
          </div>
          <button type="button" onClick={() => setShowVendorPanel(p => !p)} style={ghostBtn}>
            {showVendorPanel ? <ChevronUp size={12} /> : <ChevronDown size={12} />} {showVendorPanel ? 'Hide' : 'Manage'}
          </button>
        </div>
        {showVendorPanel && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr 0.9fr 0.7fr auto', gap: '8px', marginBottom: '16px' }}>
              <input placeholder="Vendor name *" value={newVendorDraft.name} onChange={e => setNewVendorDraft(p => ({ ...p, name: e.target.value }))} style={fieldStyle} />
              <input placeholder="Contact person" value={newVendorDraft.contactPerson} onChange={e => setNewVendorDraft(p => ({ ...p, contactPerson: e.target.value }))} style={fieldStyle} />
              <input placeholder="Phone" value={newVendorDraft.phone} onChange={e => setNewVendorDraft(p => ({ ...p, phone: e.target.value }))} style={fieldStyle} />
              <select value={newVendorDraft.paymentTerms} onChange={e => setNewVendorDraft(p => ({ ...p, paymentTerms: e.target.value }))} style={fieldStyle}>
                {['COD', 'Net 7', 'Net 15', 'Net 30'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <input type="number" placeholder="Lead days" value={newVendorDraft.leadTimeDays} onChange={e => setNewVendorDraft(p => ({ ...p, leadTimeDays: e.target.value }))} style={fieldStyle} />
              <button type="button" onClick={saveVendor}
                style={{ padding: '0 18px', borderRadius: '10px', border: 'none', background: `linear-gradient(135deg, ${P.brass}, ${P.gold})`, color: '#0c0c0c', fontSize: '11px', fontWeight: 900, cursor: 'pointer', letterSpacing: '0.6px' }}>
                {editingVendorId ? 'UPDATE' : 'ADD'}
              </button>
            </div>
            {vendors.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '26px', color: P.muted, fontSize: '12px' }}>No vendors yet. Add one above to start linking ingredients.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '10px' }}>
                {vendors.map(v => {
                  const linkedCount = inventory.filter(i => i.vendorId === v._id).length;
                  const dueCount = (procurementData || []).filter(p => p.vendorId === v._id && p.suggestedReorderQty > 0).length;
                  return (
                    <div key={v._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', borderRadius: '13px', background: P.well, border: `1px solid ${P.lineSoft}` }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: P.ivory, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.name}</div>
                        <div style={{ marginTop: '3px', fontSize: '11px', color: P.muted }}>
                          {v.contactPerson ? `${v.contactPerson} · ` : ''}{v.phone || 'No phone'} · {v.paymentTerms} · {v.leadTimeDays}d lead · {linkedCount} ingredient{linkedCount === 1 ? '' : 's'}
                        </div>
                      </div>
                      <button type="button" onClick={() => generatePurchaseOrderPDF(v)} disabled={dueCount === 0}
                        title={dueCount === 0 ? 'Nothing due for reorder' : `${dueCount} item(s) due for reorder`}
                        style={{ ...ghostBtn, padding: '7px 10px', fontSize: '10px', opacity: dueCount === 0 ? 0.4 : 1, cursor: dueCount === 0 ? 'not-allowed' : 'pointer', color: dueCount > 0 ? P.gold : P.muted }}>
                        <FileText size={11} /> PO{dueCount > 0 ? ` (${dueCount})` : ''}
                      </button>
                      <button type="button" aria-label="Edit vendor"
                        onClick={() => { setNewVendorDraft({ name: v.name, contactPerson: v.contactPerson, phone: v.phone, email: v.email, paymentTerms: v.paymentTerms, leadTimeDays: v.leadTimeDays }); setEditingVendorId(v._id); }}
                        style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'transparent', border: `1px solid ${P.line}`, color: P.brass, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <SquarePen size={12} />
                      </button>
                      <button type="button" aria-label="Remove vendor"
                        onClick={() => setConfirmModal({ show: true, title: 'Remove vendor?', subtitle: `${v.name} will be unlinked from its ingredients.`, onConfirm: () => deleteVendor(v._id) })}
                        style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'transparent', border: `1px solid ${P.lineSoft}`, color: P.faint, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <X size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── PROCUREMENT PREDICTOR ── */}
      {procurementData.length > 0 && (
        <div style={panelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '18px', flexWrap: 'wrap' }}>
            <div>
              <div style={eyebrow}>Procurement predictor</div>
              <div style={{ marginTop: '4px', fontSize: '11.5px', color: P.muted }}>Forecast from recent usage. Orders are suggested before stock runs out.</div>
            </div>
            <span style={pill(true)}>{procurementData.filter(i => i.isLow || (i.daysRemaining !== null && i.daysRemaining <= 7)).length} need reorder</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: '12px' }}>
            {procurementData.slice(0, 12).map(item => {
              const urgent = item.daysRemaining !== null && item.daysRemaining <= 3;
              const soon = item.daysRemaining !== null && item.daysRemaining <= 7;
              const needsOrder = urgent || soon || item.isLow;
              const fullItem = inventory.find(i => i._id?.toString() === item._id?.toString()) || {};
              const lastVendor = fullItem.purchaseHistory?.[0]?.vendor || '';
              const lastPrice = fullItem.lastPurchasePrice || fullItem.costPrice || 0;
              const suggestedQty = suggestQty(item.avgDailyUsage, item.currentStock, item.minThreshold, item.unit);
              const fillPct = Math.min(100, item.minThreshold > 0 ? Math.round((Number(item.currentStock || 0) / (item.minThreshold * 3)) * 100) : 50);
              return (
                <div key={item._id} style={{ position: 'relative', padding: '15px', borderRadius: '14px', background: P.well,
                  border: `1px solid ${urgent ? 'rgba(211,191,162,0.5)' : needsOrder ? 'rgba(211,191,162,0.2)' : P.lineSoft}` }}>
                  {needsOrder && <div style={{ position: 'absolute', top: 0, left: '14px', right: '14px', height: '2px', borderRadius: '2px', background: urgent ? P.gold : 'rgba(211,191,162,0.35)' }} />}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: P.ivory, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.itemName}</div>
                    {item.daysRemaining !== null
                      ? <span style={pill(urgent)}>{item.daysRemaining}d left</span>
                      : <span style={{ fontSize: '10px', color: P.faint }}>No usage data</span>}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: P.muted, marginBottom: '6px' }}>
                    <span>{item.currentStock} {item.unit} left</span>
                    <span>min {item.minThreshold} {item.unit}</span>
                  </div>
                  <div style={{ height: '4px', borderRadius: '3px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden', marginBottom: '10px' }}>
                    <div style={{ height: '100%', width: `${Math.max(0, fillPct)}%`, borderRadius: '3px', background: urgent ? `linear-gradient(90deg, ${P.gold}, ${P.brass})` : 'rgba(211,191,162,0.35)' }} />
                  </div>
                  {item.avgDailyUsage > 0 && (
                    <div style={{ fontSize: '10.5px', color: P.muted, marginBottom: '6px' }}>
                      Uses {item.avgDailyUsage} {item.unit}/day{suggestedQty > 0 && <span style={{ color: P.brass }}> · reorder ~{suggestedQty} {item.unit}</span>}
                    </div>
                  )}
                  {lastVendor && (
                    <div style={{ fontSize: '10.5px', color: P.muted, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Truck size={10} /> {lastVendor}{lastPrice > 0 && <span style={{ fontFamily: P.mono }}> · {Number(lastPrice).toFixed(2)}/{item.unit}</span>}
                    </div>
                  )}
                  {needsOrder && (
                    <button type="button"
                      onClick={() => openPurchaseOrder({ item: { ...item, ...fullItem }, proc: item, suggestedQty, lastVendor, lastPrice, daysLeft: item.daysRemaining, customQty: String(suggestedQty), customVendor: lastVendor })}
                      style={{ width: '100%', padding: '9px', borderRadius: '9px', cursor: 'pointer', background: urgent ? 'rgba(211,191,162,0.18)' : 'rgba(211,191,162,0.08)',
                        border: `1px solid ${urgent ? 'rgba(211,191,162,0.5)' : 'rgba(211,191,162,0.25)'}`, color: P.brass, fontSize: '10px', fontWeight: 800, letterSpacing: '0.7px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <ShoppingCart size={11} /> GENERATE PURCHASE ORDER
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── PURCHASE HISTORY PANEL ── */}
      <AnimatePresence>
        {purchaseHistoryItem && (
          <>
            <motion.div key="hist-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setPurchaseHistoryItem(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)', zIndex: 1000 }} />
            <motion.aside key="hist-panel" initial={{ x: 460 }} animate={{ x: 0 }} exit={{ x: 460 }} transition={{ type: 'tween', duration: 0.26 }}
              style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: '440px', maxWidth: '100vw', zIndex: 1001, display: 'flex', flexDirection: 'column',
                background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderLeft: `1px solid ${P.line}`, boxShadow: '-30px 0 60px rgba(0,0,0,0.5)' }}>
              <div style={{ padding: '26px 26px 20px', borderBottom: `1px solid ${P.line}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={eyebrow}>Purchase ledger</div>
                    <div style={{ marginTop: '6px', fontFamily: P.serif, fontSize: '21px', color: P.ivory, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{purchaseHistoryItem.itemName}</div>
                    <div style={{ marginTop: '3px', fontSize: '11.5px', color: P.muted }}>Unit: {purchaseHistoryItem.unit}</div>
                  </div>
                  <button type="button" aria-label="Close" onClick={() => setPurchaseHistoryItem(null)}
                    style={{ width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0, background: 'transparent', border: `1px solid ${P.line}`, color: P.muted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <X size={15} />
                  </button>
                </div>
                {purchaseHistoryData && !purchaseHistoryLoading && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px', marginTop: '18px' }}>
                    {[
                      { l: 'Current WAC', v: (purchaseHistoryData.weightedAvgCost || 0).toFixed(2) },
                      { l: 'Last buy', v: (purchaseHistoryData.lastPurchasePrice || 0).toFixed(2) },
                      { l: 'Stock value', v: Math.max(0, Math.round((purchaseHistoryData.currentStock || 0) * (purchaseHistoryData.weightedAvgCost || 0))).toLocaleString('en-IN') },
                    ].map(s => (
                      <div key={s.l} style={{ padding: '11px', borderRadius: '11px', background: P.well, border: `1px solid ${P.lineSoft}` }}>
                        <div style={{ fontFamily: P.mono, fontSize: '14px', fontWeight: 800, color: P.brass }}>{s.v}</div>
                        <div style={{ marginTop: '3px', fontSize: '9px', letterSpacing: '1px', textTransform: 'uppercase', color: P.muted }}>{s.l}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '18px 26px 40px' }} className="custom-scroll">
                {purchaseHistoryLoading ? (
                  <SkelRows count={5} label="Loading purchase history" />
                ) : !purchaseHistoryData?.purchaseHistory?.length ? (
                  <div style={{ textAlign: 'center', padding: '44px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                    <div style={{ fontFamily: P.serif, fontSize: '17px', color: P.ivory }}>No purchases recorded yet</div>
                    <div style={{ fontSize: '12px', color: P.muted, maxWidth: '300px' }}>History is recorded from the next restock of this ingredient.</div>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: '9.5px', letterSpacing: '1.4px', textTransform: 'uppercase', color: P.muted, fontWeight: 800, marginBottom: '14px' }}>
                      {purchaseHistoryData.purchaseHistory.length} purchase{purchaseHistoryData.purchaseHistory.length > 1 ? 's' : ''} recorded
                    </div>
                    {purchaseHistoryData.purchaseHistory.map((entry, idx) => {
                      const driftPct = entry.wacBefore > 0 ? ((entry.unitPrice - entry.wacBefore) / entry.wacBefore) * 100 : 0;
                      const isFirst = idx === purchaseHistoryData.purchaseHistory.length - 1;
                      const pd = new Date(entry.purchaseDate);
                      return (
                        <div key={idx} style={{ padding: '15px', marginBottom: '10px', borderRadius: '14px', background: P.well, border: `1px solid ${P.lineSoft}` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                            <div>
                              <div style={{ fontSize: '12.5px', fontWeight: 700, color: P.ivory }}>{Number.isNaN(pd.getTime()) ? '-' : pd.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' })}</div>
                              {entry.vendor && <div style={{ marginTop: '2px', fontSize: '11px', color: P.muted }}>{entry.vendor}</div>}
                              {entry.batchId && <div style={{ marginTop: '1px', fontSize: '10px', color: P.faint }}>Batch {entry.batchId}</div>}
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontFamily: P.mono, fontSize: '13px', fontWeight: 800, color: P.brass }}>{Number(entry.unitPrice || 0).toFixed(2)} / {purchaseHistoryItem.unit}</div>
                              <div style={{ marginTop: '2px', fontFamily: P.mono, fontSize: '10.5px', color: P.muted }}>{entry.qty} {purchaseHistoryItem.unit} = {Number(entry.totalCost || 0).toFixed(0)}</div>
                            </div>
                          </div>
                          {!isFirst && entry.wacBefore > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '9px', background: 'rgba(255,255,255,0.02)', marginBottom: '8px' }}>
                              <span style={{ fontSize: '10px', color: P.muted }}>WAC</span>
                              <span style={{ fontFamily: P.mono, fontSize: '11.5px', color: P.ivory }}>{Number(entry.wacBefore).toFixed(2)}</span>
                              <span style={{ color: P.faint }}>→</span>
                              <span style={{ fontFamily: P.mono, fontSize: '12px', fontWeight: 800, color: P.brass }}>{Number(entry.wacAfter || 0).toFixed(2)}</span>
                              {Math.abs(driftPct) > 0.5 && <span style={{ marginLeft: 'auto', ...pill(Math.abs(driftPct) > 25) }}>{Math.abs(driftPct).toFixed(1)}%</span>}
                            </div>
                          )}
                          <div style={{ fontSize: '10.5px', color: P.muted }}>Stock before {entry.stockBefore} → {(entry.stockBefore || 0) + (entry.qty || 0)} {purchaseHistoryItem.unit}</div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
})()
  );
}
