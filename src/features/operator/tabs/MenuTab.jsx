// Operator screen "menu". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import axios from 'axios';
import { BkColumns } from '../../owner/ownerCharts.jsx';
import { ALLERGENS } from '../../../shared/lib/allergens.js';
import { motion, AnimatePresence } from 'motion/react';
import { announce } from '../../../shared/lib/a11y.js';
import { AlertTriangle, X, Layers, Search, UtensilsCrossed, CheckCircle2, PackageX, ShieldAlert, Wrench, Flame, Sparkles, SquarePen } from 'lucide-react';
import MenuImport from '../MenuImport.jsx';
import { BASE_URL, OpBars, OpDonut, OpGauge, OpVisualGrid, opPanel, opSub, opTitle, styles } from '../operatorShared.jsx';

export default function MenuTab({
  categories, editDishData, editDishModal, hotDishes, ingredientAlerts, menuItems, menuVegFilter,
  pickupFiringRef, searchQuery, setEditDishData, setEditDishModal, setIngredientAlerts, setMenuItems,
  setPendingDeleteDish, setSearchQuery, setShowAddDishModal, setTenantConfig, showNotif, socket,
  tenantConfig, tenantId, updateMenu
}) {
  return (
    <motion.div key="menu" initial={false} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

    {/* ── INGREDIENT OUT-OF-STOCK ALERTS (real-time banner) ── */}
    <AnimatePresence>
      {ingredientAlerts.filter(a => !a.dismissed).map(alert => (
        <motion.div key={alert.id}
          initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
          style={{
            background: 'rgba(184,162,131,0.08)',
            border: '1px solid rgba(184,162,131,0.3)',
            borderLeft: '3px solid #b8a283',
            borderRadius: '12px', padding: '14px 18px',
            display: 'flex', alignItems: 'flex-start', gap: '14px'
          }}
        >
          <AlertTriangle size={16} color="#b8a283" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#d3bfa2', marginBottom: '4px' }}>
              {alert.ingredientName} is out of stock
            </div>
            <div style={{ fontSize: '0.68rem', color: '#8a704d', lineHeight: 1.5 }}>
              {alert.autoHidden
                ? `${alert.dishCount} dish${alert.dishCount > 1 ? 'es' : ''} auto-hidden from menu: ${alert.affectedDishes.join(', ')}`
                : `${alert.dishCount} dish${alert.dishCount > 1 ? 'es' : ''} may be affected: ${alert.affectedDishes.join(', ')} — hide manually if needed`
              }
            </div>
          </div>
          <button type="button"
            onClick={() => setIngredientAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, dismissed: true } : a))}
            style={{ background: 'transparent', border: 'none', color: '#b4b4b4', cursor: 'pointer', padding: '2px', flexShrink: 0 }}
          >
            <X size={14} />
          </button>
        </motion.div>
      ))}
    </AnimatePresence>

    {/* ── EDIT DISH MODAL ── */}
    <AnimatePresence>
      {editDishModal && (
        <motion.div
          initial={false} animate={{ opacity: 1 }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(8,8,10,0.7)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={e => { if (e.target === e.currentTarget) setEditDishModal(null); }}
        >
          <motion.div
            initial={false} animate={{ scale: 1, opacity: 1 }}
            style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border: '1px solid rgba(211,191,162,0.15)', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '580px', maxHeight: '88vh', overflowY: 'auto' }}
            className="custom-scroll"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '900', color: '#d3bfa2' }}>EDIT DISH</h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.65rem', color: '#a6a6a6', fontWeight: '600' }}>{editDishModal.name}</p>
              </div>
              <button type="button" onClick={() => setEditDishModal(null)} style={{ background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#b4b4b4', width: '32px', height: '32px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={14} />
              </button>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>DISH NAMES</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[{ key: 'name', label: 'English Name' }, { key: 'name_mr', label: 'Marathi Name' }].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: '0.58rem', color: '#a6a6a6', marginBottom: '5px', fontWeight: '700' }}>{f.label}</div>
                    <input value={editDishData[f.key] ?? ''} onChange={e => setEditDishData(p => ({ ...p, [f.key]: e.target.value }))}
                      style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', padding: '9px 12px', fontSize: '0.78rem', outline: 'none', boxSizing: 'border-box' }} />
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>PRICING</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                {[{ key: 'price', label: 'Base Price (₹)' }, { key: 'priceHalf', label: 'Half Price (₹)' }, { key: 'priceFull', label: 'Full Price (₹)' }].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: '0.58rem', color: '#a6a6a6', marginBottom: '5px', fontWeight: '700' }}>{f.label}</div>
                    <input type="number" value={editDishData[f.key] ?? ''} onChange={e => setEditDishData(p => ({ ...p, [f.key]: e.target.value }))}
                      style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#d3bfa2', borderRadius: '8px', padding: '9px 12px', fontSize: '0.78rem', outline: 'none', boxSizing: 'border-box', fontWeight: '900' }} />
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>COURSE (KITCHEN TIMING)</div>
              <select value={editDishData.course ?? 1} onChange={e => setEditDishData(p => ({ ...p, course: Number(e.target.value) }))}
                style={{ width: '100%', background: '#0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', padding: '10px 12px', fontSize: '0.78rem', outline: 'none' }}>
                <option value={1}>Course 1 · cooked straight away (default)</option>
                <option value={2}>Course 2 · held until the cook fires it</option>
                <option value={3}>Course 3 · held until the cook fires it</option>
                <option value={4}>Course 4 · held until the cook fires it</option>
              </select>
              <div style={{ fontSize: '0.58rem', color: '#a6a6a6', marginTop: '6px', lineHeight: 1.5 }}>Dishes of course 2 or later wait greyed out on the kitchen ticket until the cook presses "Fire course".</div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>CLASSIFICATION</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '0.58rem', color: '#a6a6a6', marginBottom: '5px', fontWeight: '700' }}>Category</div>
                  <select value={editDishData.categoryId ?? ''} onChange={e => setEditDishData(p => ({ ...p, categoryId: e.target.value }))}
                    style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', padding: '9px 12px', fontSize: '0.75rem', outline: 'none', boxSizing: 'border-box' }}>
                    <option value="">— Select —</option>
                    {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: '0.58rem', color: '#a6a6a6', marginBottom: '5px', fontWeight: '700' }}>Spice Level</div>
                  <select value={editDishData.spicylevel ?? ''} onChange={e => setEditDishData(p => ({ ...p, spicylevel: e.target.value }))}
                    style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', padding: '9px 12px', fontSize: '0.75rem', outline: 'none', boxSizing: 'border-box' }}>
                    <option value="">None</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: '0.58rem', color: '#a6a6a6', marginBottom: '5px', fontWeight: '700' }}>Serving Size (pax)</div>
                  <input type="number" min="1" value={editDishData.servingSize ?? 1} onChange={e => setEditDishData(p => ({ ...p, servingSize: e.target.value }))}
                    style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', padding: '9px 12px', fontSize: '0.78rem', outline: 'none', boxSizing: 'border-box' }} />
                </div>
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>FLAGS</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                {[{ key: 'isVeg', label: 'Vegetarian', onColor: '#a8957a' }, { key: 'isAvailable', label: 'Available', onColor: '#d3bfa2' }, { key: 'isChefSpecial', label: "Chef's Special", onColor: '#d9c8a6' }].map(f => {
                  const isOn = !!editDishData[f.key];
                  return (
                    <div key={f.key} role="switch" tabIndex={0} aria-checked={isOn} aria-label={f.label} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setEditDishData(p => ({ ...p, [f.key]: !p[f.key] })); } }} onClick={() => setEditDishData(p => ({ ...p, [f.key]: !p[f.key] }))}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: isOn ? `${f.onColor}12` : '#101010', border: `1px solid ${isOn ? `${f.onColor}40` : 'rgba(211,191,162,0.16)'}`, borderRadius: '10px', cursor: 'pointer', transition: 'all 0.15s' }}>
                      <span style={{ fontSize: '0.65rem', fontWeight: '800', color: isOn ? f.onColor : '#a6a6a6' }}>{f.label}</span>
                      <div style={{ width: '32px', height: '17px', borderRadius: '9px', position: 'relative', background: isOn ? f.onColor : '#171717', transition: 'background 0.2s', flexShrink: 0 }}>
                        <div style={{ position: 'absolute', top: '3px', left: isOn ? '17px' : '3px', width: '11px', height: '11px', borderRadius: '50%', background: isOn ? '#070707' : '#555', transition: 'left 0.2s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>TAGS <span style={{ color: '#969696', fontWeight: '600' }}>(comma separated)</span></div>
              <input value={Array.isArray(editDishData.tags) ? editDishData.tags.join(', ') : (editDishData.tags ?? '')}
                onChange={e => setEditDishData(p => ({ ...p, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) }))}
                placeholder="e.g. popular, must-try, spicy"
                style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#fff', borderRadius: '8px', padding: '9px 12px', fontSize: '0.75rem', outline: 'none', boxSizing: 'border-box' }} />
              {Array.isArray(editDishData.tags) && editDishData.tags.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                  {editDishData.tags.map((tag, ti) => (
                    <span key={ti} style={{ fontSize: '0.6rem', padding: '3px 10px', background: 'rgba(211,191,162,0.07)', border: '1px solid rgba(211,191,162,0.15)', borderRadius: '6px', color: '#8a704d', fontWeight: '700' }}>{tag}</span>
                  ))}
                </div>
              )}
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>INGREDIENTS DESCRIPTION</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[{ key: 'ingredients_en', label: 'English', field: 'en' }, { key: 'ingredients_mr', label: 'Marathi', field: 'mr' }].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: '0.58rem', color: '#a6a6a6', marginBottom: '5px', fontWeight: '700' }}>{f.label}</div>
                    <textarea rows={2}
                      value={Array.isArray(editDishData.ingredients?.[f.field]) ? editDishData.ingredients[f.field].join(', ') : (editDishData.ingredients?.[f.field] ?? '')}
                      onChange={e => setEditDishData(p => ({ ...p, ingredients: { ...(p.ingredients || {}), [f.field]: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } }))}
                      placeholder="e.g. Paneer, Tomato, Spices"
                      style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#888', borderRadius: '8px', padding: '9px 12px', fontSize: '0.72rem', outline: 'none', resize: 'none', boxSizing: 'border-box', lineHeight: 1.5 }} />
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>ALLERGENS <span style={{ color: '#969696', fontWeight: '600' }}>(guests can hide dishes with these)</span></div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                {ALLERGENS.map(a => { const on = (editDishData.allergens || []).includes(a.id); return (
                  <button key={a.id} type="button" onClick={() => setEditDishData(p => ({ ...p, allergens: (p.allergens || []).includes(a.id) ? p.allergens.filter(x => x !== a.id) : [...(p.allergens || []), a.id] }))} style={{ padding: '6px 11px', borderRadius: '99px', fontSize: '0.68rem', fontWeight: '800', cursor: 'pointer', border: on ? '1px solid #d3bfa2' : '1px solid rgba(211,191,162,0.2)', background: on ? '#d3bfa2' : 'transparent', color: on ? '#111' : '#b4b4b4' }}>{a.label}</button>
                ); })}
              </div>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>DISH PHOTO <span style={{ color: '#969696', fontWeight: '600' }}>(https link, shown on the guest menu)</span></div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input type="url" inputMode="url" value={editDishData.imageUrl ?? ''} onChange={e => setEditDishData(p => ({ ...p, imageUrl: e.target.value }))} placeholder="https://…/dish.jpg"
                  style={{ flex: 1, minWidth: 0, background: '#0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#c2c2c2', borderRadius: '8px', padding: '9px 12px', fontSize: '0.72rem', boxSizing: 'border-box' }} />
                {/^https:\/\//i.test(editDishData.imageUrl || '') && <img loading="lazy" decoding="async" src={editDishData.imageUrl} alt="" width={44} height={44} style={{ borderRadius: 8, objectFit: 'cover', flex: '0 0 auto' }} onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />}
              </div>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '0.55rem', color: '#b4b4b4', fontWeight: '900', letterSpacing: '1.5px', marginBottom: '10px' }}>CHEF MESSAGE <span style={{ color: '#969696', fontWeight: '600' }}>(shown on menu card)</span></div>
              <textarea rows={2} value={editDishData.chefMessage ?? ''} onChange={e => setEditDishData(p => ({ ...p, chefMessage: e.target.value }))}
                placeholder="This is my personal favorite! You'll love the flavors."
                style={{ width: '100%', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', color: '#c2c2c2', borderRadius: '8px', padding: '9px 12px', fontSize: '0.72rem', outline: 'none', resize: 'none', boxSizing: 'border-box', lineHeight: 1.6 }} />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={async () => {
                if (pickupFiringRef.current.has('edit-dish')) return;
                if (editDishData.price !== undefined && editDishData.price !== '' && !(Number(editDishData.price) > 0)) { showNotif('Price must be greater than 0', 'error'); return; }
                if (!String(editDishData.name ?? editDishModal.name ?? '').trim()) { showNotif('Dish name cannot be empty', 'error'); return; }
                for (const k of ['priceHalf', 'priceFull']) { const v = editDishData[k]; if (v !== undefined && v !== '' && v !== null && !(Number(v) > 0)) { showNotif(`${k === 'priceHalf' ? 'Half' : 'Full'} portion price must be greater than 0`, 'error'); return; } }
                pickupFiringRef.current.add('edit-dish');
                try {
                  const payload = { ...editDishData };
                  if (payload.priceHalf === '') delete payload.priceHalf;
                  if (payload.priceFull === '') delete payload.priceFull;
                  // Clear auto-hide flag if operator is manually restoring
                  if (payload.isAvailable) payload._autoHiddenByIngredient = null;
                  const res = await axios.patch(`${BASE_URL}/menu-item/${editDishModal._id}`, { ...payload, tenantId });
                  socket.emit('menu_change_detected', { tenantId, itemId: editDishModal._id, updateData: res.data });
                  setMenuItems(prev => prev.map(i => i._id === editDishModal._id ? res.data : i));
                  showNotif(`${editDishData.name || editDishModal.name} — updated`);
                  setEditDishModal(null);
                } catch (err) { showNotif(err?.response?.data?.error || 'Update failed', 'error'); }
                finally { pickupFiringRef.current.delete('edit-dish'); }
              }} style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg,#d3bfa2,#bda88a)', border: 'none', color: '#0c0c0c', borderRadius: '10px', fontSize: '0.72rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.5px' }}>
                SAVE CHANGES
              </button>
              <button type="button" onClick={() => setEditDishModal(null)} style={{ padding: '12px 20px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#b4b4b4', borderRadius: '10px', fontSize: '0.72rem', fontWeight: '900', cursor: 'pointer' }}>
                CANCEL
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>

    {/* ── MENU TOOLBAR ── */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0 20px', borderBottom: '1px solid rgba(211,191,162,0.12)', gap: '12px', flexWrap: 'wrap' }}>
      <div>
        <p style={{ margin: '4px 0 0', fontSize: '0.7rem', color: '#b4b4b4' }}>
          {menuItems.length} dishes · {menuItems.filter(i => i.isAvailable).length} available · {menuItems.filter(i => !i.isAvailable).length} hidden
        </p>
      </div>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>

        {/* AUTO-HIDE TOGGLE */}
        {tenantConfig && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 14px', background: '#070707', border: `1px solid ${tenantConfig.config?.autoHideDishesOnLowStock ? 'rgba(211,191,162,0.3)' : 'rgba(211,191,162,0.16)'}`, borderRadius: '10px', transition: 'all 0.2s' }}>
            <Layers size={13} color={tenantConfig.config?.autoHideDishesOnLowStock ? '#d3bfa2' : '#a6a6a6'} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: '900', letterSpacing: '0.5px', color: tenantConfig.config?.autoHideDishesOnLowStock ? '#d3bfa2' : '#a6a6a6' }}>AUTO-HIDE ON STOCK OUT</span>
              <span style={{ fontSize: '0.52rem', color: '#969696', fontWeight: '600' }}>{tenantConfig.config?.autoHideDishesOnLowStock ? 'Hides when ingredients hit zero' : 'Stays visible regardless of stock'}</span>
            </div>
            <button type="button" onClick={async () => {
              try {
                const nv = !tenantConfig.config?.autoHideDishesOnLowStock;
                await axios.patch(`${BASE_URL}/tenant/config/${tenantId}`, { key: 'autoHideDishesOnLowStock', value: nv });
                setTenantConfig(p => ({ ...p, config: { ...p.config, autoHideDishesOnLowStock: nv } }));
                showNotif(`Auto-hide ${nv ? 'enabled' : 'disabled'}`);
              } catch (err) { showNotif(err.response?.data?.error || 'Could not change auto-hide', 'error'); }
            }} style={{ width: '42px', height: '22px', borderRadius: '11px', border: 'none', cursor: 'pointer', position: 'relative', flexShrink: 0, transition: 'background 0.25s', background: tenantConfig.config?.autoHideDishesOnLowStock ? '#d3bfa2' : '#171717' }}>
              <div style={{ position: 'absolute', top: '4px', left: tenantConfig.config?.autoHideDishesOnLowStock ? '22px' : '4px', width: '14px', height: '14px', borderRadius: '50%', background: tenantConfig.config?.autoHideDishesOnLowStock ? '#0d0d0d' : '#444', transition: 'left 0.25s' }} />
            </button>
          </div>
        )}

        {/* SEARCH */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#070707', border: '1px solid rgba(211,191,162,0.12)', borderRadius: '8px', padding: '8px 14px' }}>
          <Search size={13} color="#a6a6a6" />
          <input type="text" placeholder="Search dishes..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', fontSize: '0.75rem', width: '160px' }} />
          {searchQuery && <button type="button" onClick={() => setSearchQuery('')} style={{ background: 'transparent', border: 'none', color: '#a6a6a6', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={12} /></button>}
        </div>

        <MenuImport tenantId={tenantId} showNotif={showNotif} onDone={() => { axios.get(`${BASE_URL}/menu/${tenantId}`).then(r => setMenuItems(Array.isArray(r.data) ? r.data : [])).catch(() => {}); }} />
        {/* ADD DISH */}
        <button type="button" onClick={() => setShowAddDishModal(true)} style={{ padding: '10px 20px', background: 'linear-gradient(135deg,#d3bfa2,#bda88a)', border: 'none', color: '#0c0c0c', borderRadius: '10px', fontSize: '0.72rem', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '0.5px', flexShrink: 0 }}>
          <UtensilsCrossed size={14} /> + ADD DISH
        </button>
      </div>
    </div>

    {/* ── MENU AT A GLANCE (Bklit) ── */}
    {menuItems.length > 0 && (() => {
      const avail = menuItems.filter(m => m.isAvailable !== false);
      const veg = avail.filter(m => m.isVeg !== false).length;
      const catName = (id) => categories.find(c => c.categoryId === id)?.name || 'Other';
      const byCat = Object.values(menuItems.reduce((a, m) => { const k = catName(m.categoryId); (a[k] = a[k] || { label: k, value: 0 }).value += 1; return a; }, {})).sort((a, b) => b.value - a.value);
      const p = (m) => Number(m.price) || 0;
      const bands = [['\u2264100', (m) => p(m) <= 100], ['101-200', (m) => p(m) > 100 && p(m) <= 200], ['201-300', (m) => p(m) > 200 && p(m) <= 300], ['301-500', (m) => p(m) > 300 && p(m) <= 500], ['500+', (m) => p(m) > 500]].map(([label, f]) => ({ label, value: menuItems.filter(f).length }));
      return (
        <OpVisualGrid mb={0}>
          <OpGauge title="On the menu now" sub="Dishes guests can order" value={(avail.length / menuItems.length) * 100} centerValue={Math.round((avail.length / menuItems.length) * 100)} label="AVAILABLE" hint={`${avail.length} of ${menuItems.length} dishes available`} />
          <OpDonut title="Veg & non-veg" sub="Available dishes" size={140} centerValue={avail.length} centerLabel="DISHES" rows={[{ label: 'Vegetarian', value: veg }, { label: 'Non-vegetarian', value: avail.length - veg }]} />
          <OpBars title="Dishes by category" sub="How the menu is spread" rows={byCat} />
          <div style={opPanel}>
            <div style={opTitle}>Price spread</div>
            <div style={opSub}>Dishes per price band (\u20B9)</div>
            <BkColumns height={150} label="Dishes" rows={bands} valueFormat={(v) => `${v} ${v === 1 ? 'dish' : 'dishes'}`} />
          </div>
        </OpVisualGrid>
      );
    })()}

    {/* ── CATEGORY SECTIONS with per-category hide/show ── */}
    {(() => {
      // Group dishes by category, then render one collapsible section per category
      const filtered = menuItems.filter(i => {
        if (!i.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        if (menuVegFilter === 'veg') return i.isVeg === true;
        if (menuVegFilter === 'nonveg') return i.isVeg === false;
        return true;
      });

      // Build category groups — uncategorised goes under "Other"
      const catMap = {};
      filtered.forEach(item => {
        const catKey = item.categoryId || '__uncategorised__';
        if (!catMap[catKey]) catMap[catKey] = [];
        catMap[catKey].push(item);
      });

      const catOrder = categories.map(c => c.categoryId);
      const sortedCatKeys = [
        ...catOrder.filter(k => catMap[k]),
        ...Object.keys(catMap).filter(k => !catOrder.includes(k))
      ];

      if (sortedCatKeys.length === 0) {
        return (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius: '20px', border: '1px dashed rgba(211,191,162,0.16)' }}>
            <UtensilsCrossed size={32} color="#8a8a8a" style={{ marginBottom: '16px' }} />
            <div style={{ color: '#969696', fontSize: '0.85rem', fontWeight: '700' }}>
              {searchQuery ? `NO DISHES MATCH "${searchQuery.toUpperCase()}"` : 'NO DISHES YET'}
            </div>
            <div style={{ color: '#8a8a8a', fontSize: '0.7rem', marginTop: '8px' }}>{!searchQuery && 'Click + ADD DISH to register your first menu item'}</div>
          </div>
        );
      }

      return sortedCatKeys.map(catKey => {
        const catItems = catMap[catKey] || [];
        const catName = catKey === '__uncategorised__'
          ? 'Uncategorised'
          : (categories.find(c => c.categoryId === catKey)?.name || catKey.replace(/^cat_/i, '').replace(/_/g, ' '));
        const allHidden  = catItems.every(i => !i.isAvailable);
        const someHidden = catItems.some(i => !i.isAvailable);
        const availableCount = catItems.filter(i => i.isAvailable).length;

        return (
          <div key={catKey} style={{ marginBottom: '8px' }}>
            {/* Category header row */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '10px 14px', marginBottom: '10px',
              background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', borderRadius: '10px',
              border: '1px solid rgba(211,191,162,0.12)'
            }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: '900', color: '#d3bfa2', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
                  {catName}
                </span>
                <span style={{
                  fontSize: '0.52rem', fontWeight: '900', padding: '2px 8px', borderRadius: '8px',
                  background: allHidden ? 'rgba(184,162,131,0.1)' : 'rgba(211,191,162,0.07)',
                  color: allHidden ? '#b8a283' : '#b4b4b4',
                  border: `1px solid ${allHidden ? 'rgba(184,162,131,0.2)' : 'rgba(211,191,162,0.16)'}`
                }}>
                  {availableCount}/{catItems.length} available
                </span>
                {someHidden && !allHidden && (
                  <span style={{ fontSize: '0.5rem', color: '#b8a283', fontWeight: '700' }}>
                    · some hidden
                  </span>
                )}
              </div>
              {/* Category-level HIDE ALL / SHOW ALL */}
              <button type="button"
                onClick={async () => {
                  const newVal = allHidden; // if all hidden → show all; else → hide all
                  try {
                    const results = await Promise.allSettled(catItems.map(item =>
                      axios.patch(`${BASE_URL}/menu-item/${item._id}`, { isAvailable: newVal, _autoHiddenByIngredient: null, outOfStockReason: '', tenantId })
                    ));
                    // Only the items the server actually saved change on screen; the rest keep their real state.
                    const okItems = catItems.filter((_, i) => results[i].status === 'fulfilled');
                    const okIds = new Set(okItems.map(c => c._id));
                    setMenuItems(prev => prev.map(i =>
                      okIds.has(i._id) ? { ...i, isAvailable: newVal, _autoHiddenByIngredient: null } : i
                    ));
                    // Emit each update so customer menus sync instantly
                    okItems.forEach(item => {
                      socket.emit('menu_change_detected', { tenantId, itemId: item._id, updateData: { ...item, isAvailable: newVal } });
                    });
                    const failedCount = results.length - okItems.length;
                    if (failedCount > 0) showNotif(`${catName}: ${okItems.length} updated, ${failedCount} failed — check and retry`, 'error');
                    else showNotif(`${catName} — all ${newVal ? 'shown' : 'hidden'}`);
                  } catch { showNotif('Category update failed', 'error'); }
                }}
                style={{
                  padding: '6px 14px', borderRadius: '7px', cursor: 'pointer',
                  fontSize: '0.6rem', fontWeight: '900',
                  background: allHidden ? 'rgba(211,191,162,0.08)' : 'rgba(184,162,131,0.07)',
                  border: allHidden ? '1px solid rgba(211,191,162,0.2)' : '1px solid rgba(184,162,131,0.2)',
                  color: allHidden ? '#d3bfa2' : '#b8a283',
                  display: 'flex', alignItems: 'center', gap: '5px',
                  transition: 'all 0.15s'
                }}
              >
                {allHidden ? <><CheckCircle2 size={10}/> SHOW ALL</> : <><X size={10}/> HIDE ALL</>}
              </button>
            </div>

            {/* Dish grid for this category */}
            <div style={styles.fullWidthGrid}>
              {catItems.map(item => (
                <div key={item._id} style={{
                  ...styles.premiumCard,
                  opacity: item.isAvailable ? 1 : 0.5,
                  position: 'relative',
                  borderTop: `2px solid ${
                    item._autoHiddenByIngredient ? 'rgba(184,162,131,0.5)' :
                    item.isAvailable ? 'rgba(211,191,162,0.16)' : '#0f0f0f'
                  }`,
                  transition: 'all 0.2s ease'
                }}>
                  {/* AVAILABILITY DOT */}
                  <div style={{ position: 'absolute', top: '14px', right: '14px', width: '7px', height: '7px', borderRadius: '50%', background: item.isAvailable ? '#d3bfa2' : '#6c6c74', boxShadow: item.isAvailable ? '0 0 6px rgba(211,191,162,0.4)' : 'none' }} />

                  {/* AUTO-HIDDEN BADGE (ingredient depleted) */}
                  {item._autoHiddenByIngredient && !item.isAvailable && (
                    <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(184,162,131,0.15)', border: '1px solid rgba(184,162,131,0.35)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.48rem', fontWeight: '900', color: '#b8a283', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <AlertTriangle size={9}/> STOCK OUT
                    </div>
                  )}

                  {/* 86'D BY KITCHEN BADGE — with the reason chef selected */}
                  {!item._autoHiddenByIngredient && !item.isAvailable && item.outOfStockReason && (
                    <div title={item.outOfStockAt ? new Date(item.outOfStockAt).toLocaleString() : ''} style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(184,162,131,0.15)', border: '1px solid rgba(184,162,131,0.35)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.48rem', fontWeight: '900', color: '#b8a283', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      {item.outOfStockReason === 'ran_out' ? <PackageX size={9}/> : item.outOfStockReason === 'quality_issue' ? <ShieldAlert size={9}/> : <Wrench size={9}/>}
                      {item.outOfStockReason === 'ran_out' ? '86 · RAN OUT' : item.outOfStockReason === 'quality_issue' ? '86 · QUALITY' : '86 · EQUIPMENT'}
                    </div>
                  )}

                  {/* HOT BADGE */}
                  {hotDishes.has(item.name) && item.isAvailable && (
                    <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(184,162,131,0.15)', border: '1px solid rgba(184,162,131,0.4)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.52rem', fontWeight: '900', color: '#b8a283', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Flame size={10} /> HOT
                    </div>
                  )}

                  {/* DISH NAME */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', paddingRight: '20px', paddingTop: item._autoHiddenByIngredient || hotDishes.has(item.name) ? '20px' : '0' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                        <span title={item.isVeg !== false ? 'Vegetarian' : 'Non-Vegetarian'} style={{ width: '13px', height: '13px', border: `2px solid ${item.isVeg !== false ? '#a8957a' : '#9a5a2a'}`, borderRadius: '2px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {item.isVeg !== false
                            ? <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#a8957a' }} />
                            : <span style={{ width: 0, height: 0, borderLeft: '3px solid transparent', borderRight: '3px solid transparent', borderBottom: '5px solid #9a5a2a' }} />}
                        </span>
                        <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '900', color: item.isAvailable ? '#fff' : '#c2c2c2', lineHeight: '1.3' }}>{item.name}</h3>
                      </div>
                      {item.name_mr && <div style={{ fontSize: '0.65rem', color: '#a6a6a6', marginTop: '3px', fontWeight: '600' }}>{item.name_mr}</div>}
                      {item.tags?.length > 0 && (
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '5px' }}>
                          {item.tags.slice(0, 2).map((tag, ti) => (
                            <span key={ti} style={{ fontSize: '0.52rem', padding: '1px 7px', background: 'rgba(211,191,162,0.05)', border: '1px solid rgba(211,191,162,0.16)', borderRadius: '4px', color: '#b4b4b4', fontWeight: '700' }}>{tag}</span>
                          ))}
                          {item.tags.length > 2 && <span style={{ fontSize: '0.52rem', color: '#969696' }}>+{item.tags.length - 2}</span>}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* PRICE ROW */}
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {item.priceHalf ? (
                      <>
                        <span style={{ fontSize: '0.72rem', padding: '3px 10px', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', borderRadius: '6px', color: '#d3bfa2', fontWeight: '800' }}>H ₹{item.priceHalf}</span>
                        <span style={{ fontSize: '0.72rem', padding: '3px 10px', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', borderRadius: '6px', color: '#d3bfa2', fontWeight: '800' }}>F ₹{item.priceFull || item.price}</span>
                      </>
                    ) : (
                      <span style={{ fontSize: '0.72rem', padding: '3px 10px', background: 'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b', border: '1px solid rgba(211,191,162,0.16)', borderRadius: '6px', color: '#d3bfa2', fontWeight: '800' }}>₹{item.price}</span>
                    )}
                    {item.isChefSpecial && (
                      <span style={{ fontSize: '0.62rem', padding: '3px 10px', background: 'rgba(211,191,162,0.06)', border: '1px solid rgba(211,191,162,0.2)', borderRadius: '6px', color: '#d3bfa2', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Sparkles size={9} /> CHEF'S
                      </span>
                    )}
                    {item.spicylevel && (
                      <span style={{ fontSize: '0.58rem', padding: '2px 7px', background: 'rgba(184,162,131,0.06)', border: '1px solid rgba(184,162,131,0.15)', borderRadius: '5px', color: '#8a704d', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                        {Array.from({ length: item.spicylevel === 'low' ? 1 : item.spicylevel === 'medium' ? 2 : 3 }).map((_, i) => (
                          <Flame key={i} size={9} />
                        ))}
                      </span>
                    )}
                  </div>

                  {/* ACTION BUTTONS */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                    <button type="button" onClick={() => {
                      setEditDishModal(item);
                      setEditDishData({ name: item.name, name_mr: item.name_mr || '', price: item.price || '', priceHalf: item.priceHalf || '', priceFull: item.priceFull || '', categoryId: item.categoryId || '', spicylevel: item.spicylevel || '', servingSize: item.servingSize || 1, isVeg: item.isVeg !== false, isAvailable: item.isAvailable !== false, isChefSpecial: item.isChefSpecial || false, tags: item.tags || [], allergens: item.allergens || [], course: item.course || 1, ingredients: item.ingredients || { en: [], mr: [] }, chefMessage: item.chefMessage || '', imageUrl: item.imageUrl || '' });
                    }} style={{ width: '100%', padding: '9px', background: 'rgba(211,191,162,0.04)', border: '1px solid rgba(211,191,162,0.12)', color: '#b8a27f', borderRadius: '9px', fontSize: '0.65rem', fontWeight: '900', cursor: 'pointer', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.3)'; e.currentTarget.style.color = '#d3bfa2'; e.currentTarget.style.background = 'rgba(211,191,162,0.08)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.12)'; e.currentTarget.style.color = '#b8a27f'; e.currentTarget.style.background = 'rgba(211,191,162,0.04)'; }}
                    >
                      <SquarePen size={12} /> EDIT ALL DETAILS
                    </button>
                    <div style={{ display: 'flex', gap: '7px' }}>
                      <button type="button" onClick={async () => {
                        const newVal = !item.isAvailable;
                        // Update instantly for a stable, non-flickering tap response,
                        // then reconcile with the server. Roll back only if the save fails.
                        setMenuItems(prev => prev.map(i => i._id === item._id ? { ...i, isAvailable: newVal, _autoHiddenByIngredient: null } : i));
                        try {
                          await updateMenu(item._id, { isAvailable: newVal, _autoHiddenByIngredient: null, outOfStockReason: '' });
                          announce(`${item.name} is now ${newVal ? 'visible to guests' : 'hidden from guests'}`);
                        } catch {
                          setMenuItems(prev => prev.map(i => i._id === item._id ? { ...i, isAvailable: !newVal } : i));
                          announce(`Could not update ${item.name}. Change was undone.`, 'assertive');
                        }
                      }} style={{ flex: 1, padding: '9px 8px', background: item.isAvailable ? '#101010' : 'rgba(211,191,162,0.06)', border: item.isAvailable ? '1px solid rgba(211,191,162,0.16)' : '1px solid rgba(211,191,162,0.2)', color: item.isAvailable ? '#a6a6a6' : '#d3bfa2', borderRadius: '9px', fontSize: '0.62rem', fontWeight: '900', cursor: 'pointer', transition: 'all 0.15s' }}>
                        {item.isAvailable ? 'HIDE' : 'SHOW'}
                      </button>
                      <button type="button" onClick={() => setPendingDeleteDish(item)} style={{ width: '36px', height: '36px', background: 'transparent', border: '1px solid rgba(211,191,162,0.16)', color: '#969696', borderRadius: '9px', fontSize: '0.7rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', flexShrink: 0 }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.25)'; e.currentTarget.style.color = '#8a704d'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(211,191,162,0.16)'; e.currentTarget.style.color = '#969696'; }}
                        title="Remove dish"><X size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      });
    })()}
  </motion.div>
  );
}
