// Operator screen "recipes". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import { askConfirm } from '../../../shared/ui/askConfirm.jsx';
import axios from 'axios';
import { motion } from 'motion/react';
import { ChefHat, CookingPot, AlertTriangle, X, Package, PackageCheck, Boxes, Search } from 'lucide-react';
import { BASE_URL, OpGauge, OpVisualGrid, rowNeed } from '../operatorShared.jsx';

export default function RecipesTab({
  activeRecipeItemId, fetchAnalytics, fetchManagementData, inventory, menuItems, profitabilityData,
  recipeHalfFactor, recipeIngredientRows, recipeSearchQuery, recipes, setActiveRecipeItemId,
  setRecipeHalfFactor, setRecipeIngredientRows, setRecipeSearchQuery, setRecipes, showNotif, tenantId
}) {
  return (
    <motion.div key="recipes" initial={false} animate={{ opacity: 1, y: 0 }}
    style={{ display: 'flex', flexDirection: 'column', gap: '22px', paddingBottom: '100px', width: '100%', maxWidth: '1100px', margin: '0 auto' }}>

    {/* ══════════ HEADER ══════════ */}
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'rgba(211,191,162,0.1)', border: '1px solid rgba(211,191,162,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChefHat size={17} color="#d3bfa2" strokeWidth={1.5} />
        </div>
        <div>
          <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.35)', marginTop: '3px', fontWeight: '500' }}>
            Link ingredients · Auto stock deduction · Live costing
          </div>
        </div>
      </div>

    </div>

    {/* ══════════ RECIPE COVERAGE (Bklit) ══════════ */}
    {menuItems.length > 0 && (() => {
      const mapped = recipes.filter(r => r.ingredients?.length > 0).length;
      const total = menuItems.length;
      return (
        <OpVisualGrid mb={0} min={300}>
          <OpGauge title="Recipe coverage" sub="Dishes with ingredients linked" value={(mapped / total) * 100} centerValue={Math.round((mapped / total) * 100)} label="COSTED" hint={`${mapped} of ${total} dishes can be costed and stock-tracked`} />
        </OpVisualGrid>
      );
    })()}

    {/* ══════════ RECIPE BUILDER ══════════ */}
    <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(211,191,162,0.18)', borderRadius: '18px', overflow: 'hidden' }}>

      {/* Builder title bar */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '9px', background: 'rgba(211,191,162,0.04)' }}>
        <CookingPot size={14} color="#d3bfa2" strokeWidth={1.5} />
        <span style={{ fontSize: '0.62rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '2px' }}>
          {activeRecipeItemId
            ? `EDITING — ${menuItems.find(m => m._id === activeRecipeItemId)?.name || ''}`
            : 'RECIPE BUILDER'}
        </span>
        {activeRecipeItemId && (
          <button type="button"
            onClick={() => { setActiveRecipeItemId(''); setRecipeIngredientRows([{ inventoryId: '', quantityUsed: '' }]); }}
            style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)', borderRadius: '7px', padding: '4px 10px', fontSize: '0.55rem', fontWeight: '700', cursor: 'pointer', letterSpacing: '0.5px' }}>
            CLEAR
          </button>
        )}
      </div>

      <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '28px' }}>

        {/* ── LEFT: Dish selector + costing panel ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '0.5rem', fontWeight: '900', color: 'rgba(255,255,255,0.3)', letterSpacing: '2px', display: 'block', marginBottom: '8px' }}>SELECT DISH</label>
            <select
              value={activeRecipeItemId}
              onChange={e => {
                setActiveRecipeItemId(e.target.value);
                if (e.target.value) {
                  const ex = recipes.find(r => r.menuItemId?.toString() === e.target.value);
                  setRecipeHalfFactor(String(ex?.halfFactor ?? 0.5));
                  setRecipeIngredientRows(ex?.ingredients?.length
                    ? ex.ingredients.map(i => ({
                        inventoryId: i.inventoryId?._id ? i.inventoryId._id.toString() : (i.inventoryId?.toString() || ''),
                        quantityUsed: i.quantityUsed, yieldPct: i.yieldPct ?? 100
                      }))
                    : [{ inventoryId: '', quantityUsed: '' }]);
                }
              }}
              style={{ width: '100%', padding: '11px 14px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.75rem', outline: 'none', cursor: 'pointer' }}>
              <option value="">— Select a dish —</option>
              {menuItems.map(m => (
                <option key={m._id} value={m._id}>
                  {m.name}{recipes.some(r => r.menuItemId?.toString() === m._id && r.ingredients?.length > 0) ? ' (has recipe)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Costing summary — appears when dish selected */}
          {activeRecipeItemId && (() => {
            const dish = menuItems.find(m => m._id === activeRecipeItemId);
            if (!dish) return null;
            const totalCost = recipeIngredientRows.reduce((sum, row) => {
              if (!row.inventoryId || !row.quantityUsed) return sum;
              const inv = inventory.find(i => i._id === row.inventoryId);
              if (!inv) return sum;
              return sum + ((inv.weightedAvgCost || inv.costPrice || 0) * rowNeed(row));
            }, 0);
            const price     = dish.price || dish.priceFull || dish.priceHalf || 0; // half/full dishes have no plain price
            const profit    = price - totalCost;
            const marginPct = price > 0 ? Math.round((profit / price) * 100) : 0;
            const fcPct     = price > 0 ? Math.round((totalCost / price) * 100) : 0;
            const profRow   = profitabilityData.find(p => p._id?.toString() === dish._id);
            const marginColor = marginPct >= 55 ? '#d3bfa2' : marginPct >= 35 ? '#d9c8a6' : '#c9aa88';

            return (
              <div style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', overflow: 'hidden' }}>

                {/* Dish name bar */}
                <div style={{ padding: '13px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(211,191,162,0.04)' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: '900', color: '#ffffff', marginBottom: '6px' }}>{dish.name}</div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.58rem', padding: '3px 9px', borderRadius: '5px', background: 'rgba(211,191,162,0.12)', color: '#d3bfa2', border: '1px solid rgba(211,191,162,0.25)', fontFamily: 'monospace', fontWeight: '800' }}>
                      ₹{price} MENU PRICE
                    </span>
                    {dish.priceHalf > 0 && (
                      <span style={{ fontSize: '0.58rem', padding: '3px 9px', borderRadius: '5px', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'monospace' }}>
                        HALF ₹{dish.priceHalf}
                      </span>
                    )}
                    <span style={{ fontSize: '0.58rem', padding: '3px 9px', borderRadius: '5px', background: dish.isAvailable !== false ? 'rgba(211,191,162,0.06)' : 'rgba(255,255,255,0.03)', color: dish.isAvailable !== false ? 'rgba(211,191,162,0.6)' : 'rgba(255,255,255,0.25)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      {dish.isAvailable !== false ? 'VISIBLE' : 'HIDDEN'}
                    </span>
                  </div>
                </div>

                {/* Live cost rows */}
                <div style={{ padding: '14px 16px' }}>
                  <div style={{ fontSize: '0.48rem', fontWeight: '900', color: 'rgba(211,191,162,0.4)', letterSpacing: '2.5px', marginBottom: '12px' }}>LIVE COSTING</div>

                  {[
                    { label: 'Ingredient Cost / Serving', value: `₹${totalCost.toFixed(2)}`, color: totalCost > 0 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.25)' },
                    { label: 'Menu Price',                 value: `₹${price}`,               color: '#d3bfa2' },
                    { label: 'Profit per Serving',         value: `₹${profit.toFixed(2)}`,   color: profit > 0 ? '#d3bfa2' : '#c9aa88' },
                    { label: 'Food Cost %',                value: `${fcPct}%`,                color: fcPct > 40 ? '#d9c8a6' : 'rgba(255,255,255,0.6)' },
                    { label: 'Gross Margin %',             value: `${marginPct}%`,            color: marginColor },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.45)', fontWeight: '600' }}>{label}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '900', fontFamily: 'monospace', color }}>{value}</span>
                    </div>
                  ))}

                  {/* Margin bar */}
                  {price > 0 && (
                    <div style={{ marginTop: '13px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '0.48rem', color: 'rgba(255,255,255,0.2)', fontWeight: '700' }}>MARGIN HEALTH</span>
                        <span style={{ fontSize: '0.52rem', fontWeight: '900', color: marginColor, fontFamily: 'monospace' }}>{marginPct}%</span>
                      </div>
                      <div style={{ height: '5px', background: 'rgba(255,255,255,0.07)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${Math.min(Math.max(marginPct, 0), 100)}%`, background: marginColor, borderRadius: '3px', transition: 'width 0.45s ease' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.44rem', color: '#c9aa88', fontWeight: '700' }}>LOW &lt;35%</span>
                        <span style={{ fontSize: '0.44rem', color: '#d9c8a6', fontWeight: '700' }}>FAIR 35–55%</span>
                        <span style={{ fontSize: '0.44rem', color: '#d3bfa2', fontWeight: '700' }}>GOOD &gt;55%</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Historical data */}
                {profRow?.totalQtySold > 0 && (
                  <div style={{ margin: '0 14px 14px', padding: '10px 12px', background: 'rgba(211,191,162,0.05)', border: '1px solid rgba(211,191,162,0.12)', borderRadius: '9px' }}>
                    <div style={{ fontSize: '0.46rem', color: 'rgba(211,191,162,0.4)', fontWeight: '900', letterSpacing: '2px', marginBottom: '8px' }}>HISTORICAL PERFORMANCE</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                      {[
                        { label: 'Units Sold',   value: profRow.totalQtySold },
                        { label: 'Revenue',      value: `₹${(profRow.totalRevenue || 0).toLocaleString()}` },
                        { label: 'Gross Profit', value: `₹${Math.round(profRow.grossProfit || 0).toLocaleString()}` },
                      ].map(({ label, value }) => (
                        <div key={label} style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '0.78rem', fontWeight: '900', color: '#d3bfa2', fontFamily: 'monospace' }}>{value}</div>
                          <div style={{ fontSize: '0.44rem', color: 'rgba(255,255,255,0.3)', marginTop: '2px', fontWeight: '600' }}>{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Zero stock warning */}
                {recipeIngredientRows.some(row => { const inv = inventory.find(i => i._id === row.inventoryId); return inv && inv.currentStock <= 0; }) && (
                  <div style={{ margin: '0 14px 14px', display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '9px 11px', background: 'rgba(217,200,166,0.07)', border: '1px solid rgba(217,200,166,0.2)', borderRadius: '8px' }}>
                    <AlertTriangle size={12} color="#d9c8a6" strokeWidth={2} style={{ flexShrink: 0, marginTop: '1px' }} />
                    <span style={{ fontSize: '0.6rem', color: 'rgba(217,200,166,0.8)', lineHeight: 1.55, fontWeight: '500' }}>
                      Some ingredients are at zero stock. Recipe saves normally — dish only hides during settlement if Auto-Hide is enabled.
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* ── RIGHT: Ingredient rows ── */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '0.5rem', fontWeight: '900', color: 'rgba(255,255,255,0.3)', letterSpacing: '2px', display: 'block', marginBottom: '10px' }}>INGREDIENTS PER SERVING</label>

          {/* Column headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 0.8fr 88px 36px', gap: '8px', marginBottom: '8px', padding: '0 2px' }}>
            {['INGREDIENT', 'QTY', 'LINE COST', ''].map(h => (
              <span key={h} style={{ fontSize: '0.46rem', fontWeight: '900', color: 'rgba(255,255,255,0.2)', letterSpacing: '1.5px' }}>{h}</span>
            ))}
          </div>

          {/* Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            {recipeIngredientRows.map((row, idx) => {
              const inv        = inventory.find(i => i._id === row.inventoryId);
              const unitCost   = inv ? (inv.weightedAvgCost || inv.costPrice || 0) : 0;
              const lineCost   = unitCost * rowNeed(row);
              const isZero     = inv && inv.currentStock <= 0;
              const isLow      = inv && inv.currentStock > 0 && inv.currentStock <= inv.minThreshold;

              return (
                <div key={idx}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 0.8fr 88px 36px', gap: '8px', alignItems: 'center' }}>

                    {/* Ingredient select */}
                    <div>
                      <select
                        value={row.inventoryId}
                        onChange={e => { const v = e.target.value; setRecipeIngredientRows(rows => rows.map((r, i) => i === idx ? { ...r, inventoryId: v } : r)); }}
                        style={{ width: '100%', padding: '9px 11px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: `1px solid ${isZero ? 'rgba(217,200,166,0.35)' : isLow ? 'rgba(211,191,162,0.2)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '9px', color: isZero ? '#d9c8a6' : '#fff', fontSize: '0.72rem', outline: 'none', cursor: 'pointer' }}>
                        <option value="">— Select —</option>
                        {inventory.map(i => (
                          <option key={i._id} value={i._id}>
                            {i.itemName} ({i.unit}){i.currentStock <= 0 ? ' · OUT' : i.currentStock <= i.minThreshold ? ' · LOW' : ''}
                          </option>
                        ))}
                      </select>
                      {inv && (
                        <div style={{ marginTop: '3px', paddingLeft: '3px', fontSize: '0.48rem', color: isZero ? '#d9c8a6' : 'rgba(255,255,255,0.28)', fontWeight: '600' }}>
                          Stock: <span style={{ fontFamily: 'monospace' }}>{inv.currentStock} {inv.unit}</span>
                          &nbsp;·&nbsp;WAC: <span style={{ fontFamily: 'monospace' }}>₹{(inv.weightedAvgCost || inv.costPrice || 0).toFixed(2)}/{inv.unit}</span>
                        </div>
                      )}
                    </div>

                    {/* Qty */}
                    <div style={{ position: 'relative' }}>
                      <input
                        type="number" placeholder="Qty" min="0" step="0.01"
                        value={row.quantityUsed}
                        onChange={e => { const v = e.target.value; setRecipeIngredientRows(rows => rows.map((r, i) => i === idx ? { ...r, quantityUsed: v } : r)); }}
                        style={{ padding: inv ? '9px 40px 9px 10px' : '9px 10px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', color: '#fff', fontSize: '0.75rem', outline: 'none', width: '100%', fontFamily: 'monospace', boxSizing: 'border-box' }} />
                      {inv && (
                        <span style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.6rem', fontWeight: '800', color: 'rgba(211,191,162,0.5)', pointerEvents: 'none' }}>
                          {inv.unit}
                        </span>
                      )}
                      <input type="number" min="10" max="300" step="1" placeholder="Yield %" title="Yield %: how much of the quantity used actually reaches the plate after trimming or cooking loss (100 = no loss)"
                        value={row.yieldPct ?? 100}
                        onChange={e => { const v = e.target.value; setRecipeIngredientRows(rows => rows.map((r, k2) => k2 === idx ? { ...r, yieldPct: v } : r)); }}
                        style={{ marginTop: '4px', width: '100%', boxSizing: 'border-box', padding: '4px 8px', background: '#090909', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', borderRadius: '6px', fontSize: '0.6rem', outline: 'none' }} />
                    </div>

                    {/* Line cost */}
                    <div style={{ height: '37px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: lineCost > 0 ? 'rgba(211,191,162,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${lineCost > 0 ? 'rgba(211,191,162,0.2)' : 'rgba(255,255,255,0.06)'}`, borderRadius: '9px' }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: '900', color: lineCost > 0 ? '#d3bfa2' : 'rgba(255,255,255,0.15)', fontFamily: 'monospace' }}>
                        {lineCost > 0 ? `₹${lineCost.toFixed(2)}` : '—'}
                      </span>
                    </div>

                    {/* Remove */}
                    <button type="button"
                      onClick={() => setRecipeIngredientRows(p => p.filter((_, i) => i !== idx))}
                      style={{ width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', transition: 'all 0.15s', flexShrink: 0 }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,170,136,0.4)'; e.currentTarget.style.color = '#c9aa88'; e.currentTarget.style.background = 'rgba(201,170,136,0.07)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}>
                      <X size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Half-plate share: the ingredient quantities above are for ONE FULL portion */}
          {(() => {
            const dish = menuItems.find(m => m._id === activeRecipeItemId);
            if (!dish || !(Number(dish.priceHalf) > 0)) return null;
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0', fontSize: '12px', opacity: 0.85 }}>
                <span>Half plate uses</span>
                <input type="number" min="0.05" max="1" step="0.05" value={recipeHalfFactor}
                  onChange={e => setRecipeHalfFactor(e.target.value)}
                  style={{ width: '72px', padding: '6px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.04)', color: 'inherit' }} />
                <span>× the recipe (0.5 = half the quantities)</span>
              </div>
            );
          })()}

          {/* Total cost strip */}
          {recipeIngredientRows.some(r => r.inventoryId && r.quantityUsed) && (() => {
            const dish = menuItems.find(m => m._id === activeRecipeItemId);
            const total = recipeIngredientRows.reduce((sum, row) => {
              const inv = inventory.find(i => i._id === row.inventoryId);
              return sum + ((inv ? (inv.weightedAvgCost || inv.costPrice || 0) : 0) * rowNeed(row));
            }, 0);
            const price = dish?.price || dish?.priceFull || dish?.priceHalf || 0;
            const margin = price > 0 ? Math.round(((price - total) / price) * 100) : null;
            return (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', padding: '11px 15px', background: 'rgba(211,191,162,0.07)', border: '1px solid rgba(211,191,162,0.2)', borderRadius: '10px' }}>
                <span style={{ fontSize: '0.6rem', fontWeight: '800', color: 'rgba(211,191,162,0.7)', letterSpacing: '0.5px' }}>TOTAL INGREDIENT COST</span>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: '900', color: '#d3bfa2', fontFamily: 'monospace' }}>₹{total.toFixed(2)}</span>
                  {price > 0 && margin !== null && (
                    <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.35)', fontFamily: 'monospace' }}>
                      {margin}% margin on ₹{price}
                    </span>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
            <button type="button"
              onClick={() => setRecipeIngredientRows(p => [...p, { inventoryId: '', quantityUsed: '' }])}
              style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.55)', fontSize: '0.6rem', fontWeight: '800', cursor: 'pointer', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.3)'; e.currentTarget.style.color = '#d3bfa2'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; }}>
              <Package size={13} strokeWidth={2} />
              ADD INGREDIENT
            </button>
            <button type="button"
              disabled={!activeRecipeItemId}
              onClick={async () => {
                if (!activeRecipeItemId) return showNotif('Select a menu item first', 'error');
                const valid = recipeIngredientRows.filter(r => r.inventoryId && r.quantityUsed);
                if (!valid.length) return showNotif('Add at least one ingredient', 'error');
                // "-5" / "abc" / "0" are truthy strings: a bad quantity made every sale of this dish ADD stock back or deduct NaN.
                if (valid.some(r => !(Number(r.quantityUsed) > 0))) return showNotif('Each ingredient quantity must be a number greater than 0', 'error');
                // The same ingredient picked on two rows is one ingredient: add the quantities instead of sending two entries.
                const mergedIngredients = [...valid.reduce((m, r) => { const k = String(r.inventoryId); const cur = m.get(k); m.set(k, { quantityUsed: (cur?.quantityUsed || 0) + Number(r.quantityUsed), yieldPct: cur?.yieldPct ?? (Number(r.yieldPct) > 0 ? Number(r.yieldPct) : 100) }); return m; }, new Map())]
                  .map(([inventoryId, v]) => ({ inventoryId, quantityUsed: v.quantityUsed, yieldPct: v.yieldPct }));
                try {
                  await axios.post(`${BASE_URL}/recipes/save`, { tenantId, menuItemId: activeRecipeItemId, ingredients: mergedIngredients, halfFactor: recipeHalfFactor === '' ? undefined : Number(recipeHalfFactor) });
                  const recipesRes = await axios.get(`${BASE_URL}/recipes/${tenantId}`);
                  setRecipes(recipesRes.data || []);
                  showNotif('Recipe saved');
                  setActiveRecipeItemId('');
                  setRecipeIngredientRows([{ inventoryId: '', quantityUsed: '' }]);
                  fetchAnalytics();
                  fetchManagementData();
                } catch (err) { showNotif(err.response?.data?.error || 'Failed to save recipe', 'error'); }
              }}
              style={{ flex: 2, padding: '11px', borderRadius: '10px', border: 'none', background: activeRecipeItemId ? 'linear-gradient(135deg, #d3bfa2, #bda88a)' : 'rgba(255,255,255,0.04)', color: activeRecipeItemId ? '#0c0c0c' : 'rgba(255,255,255,0.2)', fontSize: '0.62rem', fontWeight: '900', letterSpacing: '1px', cursor: activeRecipeItemId ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', transition: 'all 0.2s' }}>
              <PackageCheck size={14} strokeWidth={2} />
              SAVE RECIPE
            </button>
          </div>
        </div>
      </div>
    </div>

    {/* ══════════ RECIPE CARDS LIST ══════════ */}
    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', overflow: 'hidden' }}>

      {/* List header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(211,191,162,0.03)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Boxes size={14} color="#d3bfa2" strokeWidth={1.5} />
          <span style={{ fontSize: '0.62rem', fontWeight: '900', color: '#d3bfa2', letterSpacing: '2px' }}>
            DISH RECIPES
          </span>
          <span style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.3)', fontWeight: '600' }}>
            · {recipes.filter(r => r.ingredients?.length > 0).length} / {menuItems.length} mapped
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 12px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px' }}>
          <Search size={12} color="rgba(255,255,255,0.3)" strokeWidth={1.8} />
          <input type="text" placeholder="Search dish..." value={recipeSearchQuery || ''}
            onChange={e => setRecipeSearchQuery(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', fontSize: '0.72rem', width: '130px' }} />
        </div>
      </div>

      {/* Cards grid */}
      <div style={{ padding: '18px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '12px', textAlign: 'left' }}>
        {menuItems
          .filter(m => m.name.toLowerCase().includes((recipeSearchQuery || '').toLowerCase()))
          .map(dish => {
            const recipeForDish = recipes.find(r => r.menuItemId?.toString() === dish._id.toString());
            const hasRecipe     = recipeForDish?.ingredients?.length > 0;
            const isActive      = activeRecipeItemId === dish._id;
            const profRow       = profitabilityData.find(p => p._id?.toString() === dish._id.toString());

            const recipeCost = hasRecipe
              ? recipeForDish.ingredients.reduce((sum, ing) => {
                  const inv = ing.inventoryId;
                  if (!inv) return sum;
                  return sum + ((inv.weightedAvgCost || inv.costPrice || 0) * rowNeed(ing));
                }, 0)
              : null;

            const dishPrice = dish.price || dish.priceFull || dish.priceHalf || 0; // half/full dishes have no plain `price`
            const margin = recipeCost !== null && dishPrice > 0
              ? Math.round(((dishPrice - recipeCost) / dishPrice) * 100)
              : null;

            const marginColor = margin === null ? null : margin >= 55 ? '#d3bfa2' : margin >= 35 ? '#d9c8a6' : '#c9aa88';
            const hasOutIngredient = hasRecipe && recipeForDish.ingredients.some(ing => ing.inventoryId?.currentStock <= 0);

            return (
              <div
                key={dish._id}
                onClick={() => {
                  setActiveRecipeItemId(dish._id);
                  const ex = recipes.find(r => r.menuItemId?.toString() === dish._id.toString());
                  setRecipeIngredientRows(ex?.ingredients?.length
                    ? ex.ingredients.map(i => ({ inventoryId: i.inventoryId?._id ? i.inventoryId._id.toString() : (i.inventoryId?.toString() || ''), quantityUsed: i.quantityUsed, yieldPct: i.yieldPct ?? 100 }))
                    : [{ inventoryId: '', quantityUsed: '' }]);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{
                  background: isActive ? 'rgba(211,191,162,0.07)' : hasRecipe ? 'rgba(255,255,255,0.03)' : '#070707',
                  border: `1px solid ${isActive ? 'rgba(211,191,162,0.4)' : hasRecipe ? 'rgba(211,191,162,0.15)' : 'rgba(255,255,255,0.07)'}`,
                  borderRadius: '13px', padding: '15px', cursor: 'pointer',
                  transition: 'all 0.2s', position: 'relative'
                }}
              >
                {/* Top badges */}
                <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '5px', alignItems: 'center' }}>
                  {isActive && (
                    <span style={{ fontSize: '0.46rem', fontWeight: '900', padding: '2px 7px', borderRadius: '4px', background: 'rgba(211,191,162,0.15)', color: '#d3bfa2', border: '1px solid rgba(211,191,162,0.3)', letterSpacing: '0.5px' }}>EDITING</span>
                  )}
                  {hasOutIngredient && (
                    <AlertTriangle size={11} color="#d9c8a6" strokeWidth={2} />
                  )}
                  <span style={{ fontSize: '0.46rem', fontWeight: '900', padding: '2px 7px', borderRadius: '4px', background: hasRecipe ? 'rgba(211,191,162,0.08)' : 'rgba(255,255,255,0.03)', color: hasRecipe ? '#d3bfa2' : 'rgba(255,255,255,0.25)', border: `1px solid ${hasRecipe ? 'rgba(211,191,162,0.18)' : 'rgba(255,255,255,0.07)'}`, letterSpacing: '0.5px' }}>
                    {hasRecipe ? `${recipeForDish.ingredients.length} ING` : 'NOT MAPPED'}
                  </span>
                </div>

                {/* Dish name */}
                <div style={{ fontSize: '0.85rem', fontWeight: '900', color: '#ffffff', marginBottom: '8px', paddingRight: '90px', lineHeight: 1.3 }}>
                  {dish.name}
                </div>

                {/* Price · cost · margin row */}
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.58rem', padding: '3px 8px', borderRadius: '5px', background: 'rgba(211,191,162,0.08)', color: '#d3bfa2', border: '1px solid rgba(211,191,162,0.18)', fontFamily: 'monospace', fontWeight: '800' }}>
                    {dish.price ? `₹${dish.price}` : (dish.priceHalf || dish.priceFull) ? `₹${dish.priceHalf || '—'} / ₹${dish.priceFull || '—'}` : '₹0'}
                  </span>
                  {recipeCost !== null && (
                    <span style={{ fontSize: '0.58rem', padding: '3px 8px', borderRadius: '5px', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'monospace', fontWeight: '700' }}>
                      Cost ₹{recipeCost.toFixed(2)}
                    </span>
                  )}
                  {margin !== null && (
                    <span style={{ fontSize: '0.58rem', padding: '3px 8px', borderRadius: '5px', fontWeight: '900', fontFamily: 'monospace', background: `${marginColor}18`, color: marginColor, border: `1px solid ${marginColor}40` }}>
                      {margin}% margin
                    </span>
                  )}
                </div>

                {/* Ingredient chips */}
                {hasRecipe && recipeForDish.ingredients.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '9px' }}>
                    {recipeForDish.ingredients.slice(0, 4).map((ing, i) => {
                      const invItem = ing.inventoryId;
                      const isOut   = invItem?.currentStock <= 0;
                      return (
                        <span key={i} style={{ fontSize: '0.52rem', padding: '3px 7px', borderRadius: '4px', background: isOut ? 'rgba(217,200,166,0.08)' : 'rgba(255,255,255,0.05)', border: `1px solid ${isOut ? 'rgba(217,200,166,0.25)' : 'rgba(255,255,255,0.1)'}`, color: isOut ? '#d9c8a6' : 'rgba(255,255,255,0.45)', fontWeight: '600' }}>
                          {invItem?.itemName || 'Unknown'} · {ing.quantityUsed}{invItem?.unit || ''}
                          {isOut ? ' OUT' : ''}
                        </span>
                      );
                    })}
                    {recipeForDish.ingredients.length > 4 && (
                      <span style={{ fontSize: '0.52rem', color: 'rgba(255,255,255,0.25)', padding: '3px 5px', fontWeight: '600' }}>+{recipeForDish.ingredients.length - 4} more</span>
                    )}
                  </div>
                )}

                {/* Sales line */}
                {profRow?.totalQtySold > 0 && (
                  <div style={{ fontSize: '0.52rem', color: 'rgba(255,255,255,0.35)', marginBottom: '8px', fontWeight: '600' }}>
                    {profRow.totalQtySold} sold · ₹{Math.round(profRow.grossProfit || 0).toLocaleString()} gross profit
                  </div>
                )}

                {/* Remove */}
                {hasRecipe && (
                  <button type="button"
                    onClick={async e => {
                      e.stopPropagation();
                      if (!(await askConfirm({ title: `Remove recipe for “${dish.name}”?`, body: 'Stock tracking for this dish will stop: selling it will no longer deduct ingredients, and it will not hide itself when an ingredient runs out.', confirmLabel: 'Remove recipe', cancelLabel: 'Keep recipe' }))) return;
                      try {
                        await axios.delete(`${BASE_URL}/recipes/${tenantId}/${dish._id}`);
                        const recipesRes = await axios.get(`${BASE_URL}/recipes/${tenantId}`);
                        setRecipes(recipesRes.data || []);
                        if (activeRecipeItemId === dish._id) { setActiveRecipeItemId(''); setRecipeIngredientRows([{ inventoryId: '', quantityUsed: '' }]); }
                        showNotif('Recipe removed. Stock tracking is off for this dish until you add a new recipe.');
                      } catch { showNotif('Failed to remove', 'error'); }
                    }}
                    style={{ width: '100%', padding: '7px', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.3)', fontSize: '0.56rem', fontWeight: '800', cursor: 'pointer', letterSpacing: '0.5px', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,170,136,0.35)'; e.currentTarget.style.color = '#c9aa88'; e.currentTarget.style.background = 'rgba(201,170,136,0.06)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.background = 'transparent'; }}>
                    REMOVE RECIPE
                  </button>
                )}

                {/* Edit hint */}
                <div style={{ fontSize: '0.5rem', color: isActive ? 'rgba(211,191,162,0.4)' : 'rgba(255,255,255,0.18)', fontStyle: 'italic', marginTop: '7px', fontWeight: '500' }}>
                  {isActive ? 'Currently editing above' : hasRecipe ? 'Click to edit' : 'Click to add recipe'}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  </motion.div>
  );
}
