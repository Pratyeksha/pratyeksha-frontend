// Operator screen "extras". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import axios from 'axios';
import { SkelCards } from '../OperatorSkeleton.jsx';
import { motion, AnimatePresence } from 'motion/react';
import { X, Package2, AlertTriangle, Search, Package, SquarePen } from 'lucide-react';
import { BASE_URL, OpBars, OpDonut, OpGauge, OpVisualGrid } from '../operatorShared.jsx';

export default function ExtrasTab({
  activeExtraCategory, extraItemEditData, extraItemEditModal, extraItemSearchQuery, extraItems,
  extraItemsLoading, extraRestockModal, extraRestockQty, fetchExtraItems, isSubmittingExtraRestock,
  newExtraItem, pickupFiringRef, setActiveExtraCategory, setConfirmModal, setExtraItemEditData,
  setExtraItemEditModal, setExtraItemSearchQuery, setExtraItems, setExtraRestockModal,
  setExtraRestockQty, setNewExtraItem, showNotif, submitExtraRestock, tenantId
}) {
  return (
    <motion.div key="extras" initial={false} animate={{opacity:1,y:0}}
  style={{display:'flex',flexDirection:'column',gap:'24px',paddingBottom:'100px',width:'100%'}}>
 
  {/* ── EDIT MODAL ── */}
  <AnimatePresence>
    {extraItemEditModal&&(
      <motion.div initial={false} animate={{opacity:1}}
        style={{position:'fixed',inset:0,background:'rgba(8,8,10,0.7)',zIndex:9000,display:'flex',alignItems:'center',justifyContent:'center',padding:'20px'}}
        onClick={e=>{if(e.target===e.currentTarget)setExtraItemEditModal(null);}}>
        <motion.div initial={false} animate={{scale:1,opacity:1}}
          style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderTop:'2px solid rgba(211,191,162,0.35)',borderRadius:'20px',padding:'28px',width:'100%',maxWidth:'540px',maxHeight:'88vh',overflowY:'auto'}}
          className="custom-scroll">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'24px'}}>
            <div>
              <h3 style={{margin:0,fontSize:'0.95rem',fontWeight:'900',color:'#d3bfa2'}}>EDIT ITEM</h3>
              <p style={{margin:'3px 0 0',fontSize:'0.62rem',color:'#a6a6a6'}}>{extraItemEditModal.name}</p>
            </div>
            <button type="button" onClick={()=>setExtraItemEditModal(null)}
              style={{background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',width:'30px',height:'30px',borderRadius:'7px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <X size={13}/>
            </button>
          </div>
 
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'14px'}}>
            <div>
              <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Item Name *</div>
              <input value={extraItemEditData.name||''} onChange={e=>setExtraItemEditData(p=>({...p,name:e.target.value}))}
                style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}/>
            </div>
            <div>
              <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Category</div>
              <select value={extraItemEditData.category||'Cold Drinks'} onChange={e=>setExtraItemEditData(p=>({...p,category:e.target.value}))}
                style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',cursor:'pointer'}}>
                {['Cold Drinks','Ice Cream','Packaged Snacks','Juices','Mineral Water','Tobacco','Dairy','Sweets','Other'].map(c=><option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
 
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'14px'}}>
            <div>
              <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Sell Price (₹) *</div>
              <input type="number" value={extraItemEditData.price??''} onChange={e=>setExtraItemEditData(p=>({...p,price:e.target.value}))}
                style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.9rem',fontWeight:'900',outline:'none',boxSizing:'border-box'}}/>
            </div>
            <div>
              <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Cost Price (₹)</div>
              <input type="number" value={extraItemEditData.costPrice??''} onChange={e=>setExtraItemEditData(p=>({...p,costPrice:e.target.value}))}
                style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.9rem',outline:'none',boxSizing:'border-box'}}/>
              {extraItemEditData.price>0&&extraItemEditData.costPrice!==''&&(
                <div style={{fontSize:'0.58rem',color:'#ecdcb9',marginTop:'4px',fontWeight:'700'}}>
                  Margin: {Math.round(((Number(extraItemEditData.price)-Number(extraItemEditData.costPrice))/Number(extraItemEditData.price))*100)}%
                </div>
              )}
            </div>
          </div>
 
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'12px',marginBottom:'14px'}}>
            <div>
              <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Unit</div>
              <select value={extraItemEditData.unit||'piece'} onChange={e=>setExtraItemEditData(p=>({...p,unit:e.target.value}))}
                style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',cursor:'pointer'}}>
                {['piece','bottle','can','pack','cup','cone','bar','pouch','litre','ml'].map(u=><option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Current Stock</div>
              <input type="number" value={extraItemEditData.currentStock??''} onChange={e=>setExtraItemEditData(p=>({...p,currentStock:e.target.value}))}
                style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}/>
            </div>
            <div>
              <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Alert At</div>
              <input type="number" value={extraItemEditData.lowStockThreshold??''} onChange={e=>setExtraItemEditData(p=>({...p,lowStockThreshold:e.target.value}))}
                placeholder="e.g. 5"
                style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box'}}/>
            </div>
          </div>
 
          <div style={{marginBottom:'16px'}}>
            <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Description</div>
            <input value={extraItemEditData.description||''} onChange={e=>setExtraItemEditData(p=>({...p,description:e.target.value}))}
              placeholder="Optional short description"
              style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',color:'#888',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}}/>
          </div>
 
          <div role="switch" tabIndex={0} aria-checked={!!extraItemEditData.isAvailable} aria-label="Visible on menu" onKeyDown={(e)=>{ if (e.key===' '||e.key==='Enter') { e.preventDefault(); setExtraItemEditData(p=>({...p,isAvailable:!p.isAvailable})); } }} onClick={()=>setExtraItemEditData(p=>({...p,isAvailable:!p.isAvailable}))}
            style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 14px',background:extraItemEditData.isAvailable?'rgba(236,220,185,0.04)':'#0d0d0d',border:`1px solid ${extraItemEditData.isAvailable?'rgba(236,220,185,0.18)':'rgba(211,191,162,0.16)'}`,borderRadius:'10px',cursor:'pointer',marginBottom:'20px',transition:'all 0.15s'}}>
            <span style={{fontSize:'0.68rem',fontWeight:'800',color:extraItemEditData.isAvailable?'#ecdcb9':'#969696'}}>
              {extraItemEditData.isAvailable?'Visible on menu':'Hidden from menu'}
            </span>
            <div style={{width:'36px',height:'19px',borderRadius:'10px',position:'relative',background:extraItemEditData.isAvailable?'#ecdcb9':'#171717',transition:'background 0.2s',flexShrink:0}}>
              <div style={{position:'absolute',top:'3px',left:extraItemEditData.isAvailable?'19px':'3px',width:'13px',height:'13px',borderRadius:'50%',background:extraItemEditData.isAvailable?'#070707':'#444',transition:'left 0.2s'}}/>
            </div>
          </div>
 
          <div style={{display:'flex',gap:'10px'}}>
            <button type="button" onClick={async()=>{
              if(!extraItemEditData.name?.trim())return showNotif('Name is required','error');
              if(!extraItemEditData.price||Number(extraItemEditData.price)<=0)return showNotif('Valid price required','error');
              if(extraItemEditData.costPrice!==''&&Number(extraItemEditData.costPrice)<0)return showNotif('Cost cannot be negative','error');
              // Stock is only written when the operator actually changed it: sending the value captured when the modal opened
              // reset stock to an old number if sales had deducted stock while the modal was open.
              const stockChanged=String(extraItemEditData.currentStock??'')!==String(extraItemEditModal.currentStock??'');
              if(stockChanged&&(extraItemEditData.currentStock===''||Number(extraItemEditData.currentStock)<0))return showNotif('Stock must be 0 or more','error');
              try {
                const payload={
                  name:extraItemEditData.name.trim(),category:extraItemEditData.category,
                  price:Number(extraItemEditData.price),
                  costPrice:extraItemEditData.costPrice===''?0:Number(extraItemEditData.costPrice),
                  unit:extraItemEditData.unit,
                  lowStockThreshold:extraItemEditData.lowStockThreshold===''?5:Number(extraItemEditData.lowStockThreshold),
                  description:extraItemEditData.description?.trim()||'',isAvailable:extraItemEditData.isAvailable,
                };
                if(stockChanged) payload.currentStock=Number(extraItemEditData.currentStock);
                const res=await axios.patch(`${BASE_URL}/extra-items/item/${extraItemEditModal._id}`,{...payload,tenantId});
                setExtraItems(prev=>prev.map(i=>(i._id===res.data.item._id?res.data.item:i)));
                showNotif(`${payload.name} — updated`);setExtraItemEditModal(null);
              } catch(err){showNotif(err.response?.data?.error||'Update failed','error');}
            }} style={{flex:1,padding:'12px',background:'linear-gradient(135deg,#d3bfa2,#bda88a)',border:'none',color:'#0c0c0c',borderRadius:'10px',fontSize:'0.72rem',fontWeight:'900',cursor:'pointer',letterSpacing:'0.5px'}}>
              SAVE CHANGES
            </button>
            <button type="button" onClick={()=>setExtraItemEditModal(null)}
              style={{padding:'12px 20px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',borderRadius:'10px',fontSize:'0.72rem',fontWeight:'900',cursor:'pointer'}}>
              CANCEL
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
 
  {/* ── RESTOCK MODAL ── */}
  <AnimatePresence>
    {extraRestockModal&&(
      <motion.div initial={false} animate={{opacity:1}}
        style={{position:'fixed',inset:0,background:'rgba(8,8,10,0.7)',zIndex:9000,display:'flex',alignItems:'center',justifyContent:'center',padding:'20px'}}
        onClick={e=>{if(e.target===e.currentTarget){setExtraRestockModal(null);setExtraRestockQty('');}}}>
        <motion.div initial={false} animate={{scale:1,opacity:1}}
          style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderTop:'2px solid rgba(211,191,162,0.3)',borderRadius:'16px',padding:'26px',width:'100%',maxWidth:'340px'}}>
          <div style={{marginBottom:'20px'}}>
            <h3 style={{margin:'0 0 4px',fontSize:'0.9rem',fontWeight:'900',color:'#d3bfa2'}}>RESTOCK</h3>
            <p style={{margin:0,fontSize:'0.62rem',color:'#a6a6a6',fontWeight:'600'}}>{extraRestockModal.name} · current: {extraRestockModal.currentStock} {extraRestockModal.unit}s</p>
          </div>
          <div style={{marginBottom:'18px'}}>
            <div style={{fontSize:'0.5rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'8px',textTransform:'uppercase'}}>Quantity to Add</div>
            <input type="number" min="1"
              value={extraRestockQty} onChange={e=>setExtraRestockQty(e.target.value)}
              onKeyDown={e=>{
                if(e.key==='Enter'&&extraRestockQty&&Number(extraRestockQty)>0){
                  submitExtraRestock();
                }
              }}
              placeholder="e.g. 24"
              style={{width:'100%',padding:'14px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.18)',color:'#d3bfa2',borderRadius:'8px',fontSize:'1.2rem',fontWeight:'900',outline:'none',boxSizing:'border-box',textAlign:'center'}}/>
            {extraRestockQty&&Number(extraRestockQty)>0&&(
              <div style={{fontSize:'0.62rem',color:'#b4b4b4',marginTop:'7px',textAlign:'center'}}>
                New total: <span style={{color:'#d3bfa2',fontWeight:'800'}}>{extraRestockModal.currentStock+Number(extraRestockQty)} {extraRestockModal.unit}s</span>
              </div>
            )}
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <button type="button" disabled={isSubmittingExtraRestock} onClick={submitExtraRestock}
              style={{flex:1,padding:'11px',background:'linear-gradient(135deg,#d3bfa2,#bda88a)',border:'none',color:'#0c0c0c',borderRadius:'8px',fontSize:'0.72rem',fontWeight:'900',cursor:isSubmittingExtraRestock?'not-allowed':'pointer',letterSpacing:'0.5px',opacity:isSubmittingExtraRestock?0.55:1}}>
              {isSubmittingExtraRestock ? 'SAVING…' : '+ ADD STOCK'}
            </button>
            <button type="button" onClick={()=>{setExtraRestockModal(null);setExtraRestockQty('');}}
              style={{padding:'11px 16px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',borderRadius:'8px',fontSize:'0.72rem',fontWeight:'900',cursor:'pointer'}}>
              CANCEL
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
 
  {extraItems.length > 0 && (() => {
    const out = extraItems.filter(i => i.currentStock <= 0).length;
    const low = extraItems.filter(i => i.currentStock > 0 && i.currentStock <= (i.lowStockThreshold || 5)).length;
    const avail = extraItems.filter(i => i.isAvailable).length;
    return (
      <OpVisualGrid mb={0}>
        <OpDonut title="Stock status" sub="Retail and extras" size={140} centerValue={extraItems.length} centerLabel="ITEMS"
          rows={[{ label: 'In stock', value: Math.max(0, extraItems.length - low - out) }, { label: 'Running low', value: low }, { label: 'Out of stock', value: out }]} />
        <OpBars title="Stock value" sub={`Capital tied up \u00B7 \u20B9${extraItems.reduce((a, i) => a + Math.round((Number(i.currentStock) || 0) * (Number(i.costPrice) || Number(i.price) || 0)), 0).toLocaleString('en-IN')} in total`} nameWidth={112} valueFormat={(v) => `\u20B9${Math.round(v).toLocaleString('en-IN')}`}
          rows={extraItems.map(i => ({ label: i.name, value: Math.round((Number(i.currentStock) || 0) * (Number(i.costPrice) || Number(i.price) || 0)) })).sort((a, b) => b.value - a.value)} />
        <OpGauge title="Available" sub="Items guests can buy" value={(avail / extraItems.length) * 100} centerValue={Math.round((avail / extraItems.length) * 100)} label="ON SALE" hint={`${extraItems.length - avail} hidden`} />
      </OpVisualGrid>
    );
  })()}
 
  {/* ── ADD ITEM FORM ── */}
  <div style={{
    background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',
    borderRadius:'16px',overflow:'hidden'
  }}>
    <div style={{
      display:'flex',alignItems:'center',gap:'12px',
      padding:'16px 22px',borderBottom:'1px solid rgba(211,191,162,0.12)',background:'#070707'
    }}>
      <Package2 size={14} color="#d3bfa2"/>
      <div style={{textAlign:'left'}}>
        <div style={{fontSize:'0.6rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'2px'}}>REGISTER NEW ITEM</div>
        <div style={{fontSize:'0.56rem',color:'#969696',marginTop:'1px'}}>Add beverage, snack or any retail item to your catalog</div>
      </div>
    </div>
    <div style={{padding:'20px 22px'}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:'12px',marginBottom:'12px'}}>
        <div>
          <label style={{fontSize:'0.5rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'block',textTransform:'uppercase'}}>Item Name *</label>
          <input type="text" placeholder="e.g. Thums Up 750ml"
            style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box'}}
            value={newExtraItem.name} onChange={e=>setNewExtraItem(prev => ({...prev, name:e.target.value}))}/>
        </div>
        <div>
          <label style={{fontSize:'0.5rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'block',textTransform:'uppercase'}}>Category</label>
          <select style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',cursor:'pointer'}}
            value={newExtraItem.category} onChange={e=>setNewExtraItem(prev => ({...prev, category:e.target.value}))}>
            {['Cold Drinks','Ice Cream','Packaged Snacks','Juices','Mineral Water','Tobacco','Dairy','Sweets','Other'].map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{fontSize:'0.5rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'block',textTransform:'uppercase'}}>Sell Price (₹) *</label>
          <input type="number" placeholder="e.g. 40"
            style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.8rem',fontWeight:'900',outline:'none',boxSizing:'border-box'}}
            value={newExtraItem.price} onChange={e=>setNewExtraItem(prev => ({...prev, price:e.target.value}))}/>
        </div>
        <div>
          <label style={{fontSize:'0.5rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'block',textTransform:'uppercase'}}>Cost Price (₹)</label>
          <input type="number" placeholder="e.g. 28"
            style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box'}}
            value={newExtraItem.costPrice} onChange={e=>setNewExtraItem(prev => ({...prev, costPrice:e.target.value}))}/>
          {newExtraItem.price&&newExtraItem.costPrice&&Number(newExtraItem.price)>0&&(
            <div style={{fontSize:'0.56rem',color:'#ecdcb9',marginTop:'4px',fontWeight:'700'}}>
              Margin: {Math.round(((newExtraItem.price-newExtraItem.costPrice)/newExtraItem.price)*100)}%
            </div>
          )}
        </div>
        <div>
          <label style={{fontSize:'0.5rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'block',textTransform:'uppercase'}}>Unit</label>
          <select style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',cursor:'pointer'}}
            value={newExtraItem.unit} onChange={e=>setNewExtraItem(prev => ({...prev, unit:e.target.value}))}>
            {['piece','bottle','can','pack','cup','cone','bar','pouch','litre','ml'].map(u=><option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label style={{fontSize:'0.5rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'block',textTransform:'uppercase'}}>Opening Stock</label>
          <input type="number" placeholder="e.g. 24"
            style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box'}}
            value={newExtraItem.currentStock} onChange={e=>setNewExtraItem(prev => ({...prev, currentStock:e.target.value}))}/>
        </div>
      </div>
      <div style={{display:'flex',gap:'12px',alignItems:'flex-end'}}>
        <div style={{flex:1}}>
          <label style={{fontSize:'0.5rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'block',textTransform:'uppercase'}}>Description (optional)</label>
          <input type="text" placeholder="e.g. Chilled carbonated drink, served in bottle"
            style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}}
            value={newExtraItem.description} onChange={e=>setNewExtraItem(prev => ({...prev, description:e.target.value}))}/>
        </div>
        <button type="button" onClick={async()=>{
          if(!newExtraItem.name?.trim())return showNotif('Item name is required','error');
          if(!newExtraItem.price||Number(newExtraItem.price)<=0)return showNotif('Valid price is required','error');
          if(Number(newExtraItem.currentStock)<0||Number(newExtraItem.costPrice)<0)return showNotif('Stock and cost cannot be negative','error'); // negative opening stock was accepted
          if(pickupFiringRef.current.has('extra-create'))return; // double-click registered the item twice
          pickupFiringRef.current.add('extra-create');
          try {
            await axios.post(`${BASE_URL}/extra-items/${tenantId}`,{
              name:newExtraItem.name.trim(),category:newExtraItem.category,
              price:Number(newExtraItem.price),costPrice:Number(newExtraItem.costPrice)||0,
              unit:newExtraItem.unit,currentStock:Number(newExtraItem.currentStock)||0,
              description:newExtraItem.description.trim(),isAvailable:true
            });
            setNewExtraItem({name:'',category:'Cold Drinks',price:'',costPrice:'',unit:'piece',currentStock:'',description:'',isAvailable:true,image:''});
            showNotif(`${newExtraItem.name} added to catalog`);fetchExtraItems();
          } catch(err){showNotif(err.response?.data?.error||'Failed to add item','error');}
          finally{pickupFiringRef.current.delete('extra-create');}
        }} style={{
          padding:'10px 24px',
          background:'linear-gradient(135deg,#d3bfa2,#bda88a)',
          color:'#0c0c0c',border:'none',borderRadius:'8px',
          fontWeight:'900',fontSize:'0.72rem',cursor:'pointer',
          whiteSpace:'nowrap',letterSpacing:'0.5px',flexShrink:0
        }}>+ REGISTER ITEM</button>
      </div>
    </div>
  </div>
 
  {/* ── FILTER BAR ── */}
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'14px',flexWrap:'wrap'}}>
    <div style={{display:'flex',gap:'7px',flexWrap:'wrap',flex:1}}>
      {['All',...new Set(extraItems.map(i=>i.category))].map(cat=>(
        <button type="button" key={cat} onClick={()=>setActiveExtraCategory(cat)} style={{
          padding:'7px 16px',borderRadius:'20px',fontSize:'0.62rem',fontWeight:'900',cursor:'pointer',
          border:activeExtraCategory===cat?'none':'1px solid rgba(211,191,162,0.16)',
          background:activeExtraCategory===cat?'linear-gradient(135deg,#d3bfa2,#bda88a)':'#0f0f0f',
          color:activeExtraCategory===cat?'#0c0c0c':'#a6a6a6',transition:'all 0.15s',
          whiteSpace:'nowrap'
        }}>
          {cat} {cat!=='All'&&<span style={{opacity:0.7}}>({extraItems.filter(i=>i.category===cat).length})</span>}
        </button>
      ))}
    </div>
    <div style={{display:'flex',gap:'8px',alignItems:'center',flexShrink:0}}>
      {/* Low stock filter */}
      <button type="button" onClick={()=>setActiveExtraCategory(activeExtraCategory==='__lowstock__'?'All':'__lowstock__')}
        style={{
          display:'flex',alignItems:'center',gap:'6px',
          padding:'7px 14px',borderRadius:'20px',fontSize:'0.62rem',fontWeight:'900',cursor:'pointer',
          border:activeExtraCategory==='__lowstock__'?'none':'1px solid rgba(184,162,131,0.2)',
          background:activeExtraCategory==='__lowstock__'?'linear-gradient(135deg,#8f7a5c,#b8a283)':'rgba(184,162,131,0.05)',
          color:activeExtraCategory==='__lowstock__'?'#0c0c0c':'#b8a283',transition:'all 0.15s'
        }}>
        <AlertTriangle size={10}/>
        LOW STOCK ({extraItems.filter(i=>i.currentStock<=(i.lowStockThreshold||5)&&i.currentStock>0).length})
      </button>
      {/* Search */}
      <div style={{display:'flex',alignItems:'center',gap:'8px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'8px',padding:'8px 13px'}}>
        <Search size={12} color="#969696"/>
        <input type="text" placeholder="Search items..." value={extraItemSearchQuery}
          onChange={e=>setExtraItemSearchQuery(e.target.value)}
          style={{background:'transparent',border:'none',color:'#fff',outline:'none',fontSize:'0.72rem',width:'150px'}}/>
        {extraItemSearchQuery&&<button type="button" onClick={()=>setExtraItemSearchQuery('')} style={{background:'transparent',border:'none',color:'#969696',cursor:'pointer',padding:0,display:'flex'}}><X size={11}/></button>}
      </div>
    </div>
  </div>
 
  {/* ── ITEMS GRID ── */}
  {extraItemsLoading?(
    <SkelCards count={8} label="Loading catalog" />
  ):(()=>{
    const filtered=extraItems.filter(i=>{
      if(activeExtraCategory==='__lowstock__') return i.currentStock<=(i.lowStockThreshold||5)&&i.currentStock>0;
      const matchCat=activeExtraCategory==='All'||i.category===activeExtraCategory;
      const matchSearch=i.name.toLowerCase().includes(extraItemSearchQuery.toLowerCase());
      return matchCat&&matchSearch;
    });
 
    if(filtered.length===0) return (
      <div style={{textAlign:'center',padding:'60px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',borderRadius:'16px',border:'1px dashed rgba(211,191,162,0.12)'}}>
        <Package2 size={28} color="#0c0c0c" style={{marginBottom:'12px'}}/>
        <div style={{color:'#8a8a8a',fontSize:'0.8rem',fontWeight:'700'}}>
          {extraItemSearchQuery?`No items matching "${extraItemSearchQuery}"`:'No items in this category'}
        </div>
      </div>
    );
 
    // Group by category if "All"
    const groups=activeExtraCategory==='All'||activeExtraCategory==='__lowstock__'
      ? [...new Set(filtered.map(i=>i.category))].map(cat=>({cat,items:filtered.filter(i=>i.category===cat)}))
      : [{cat:activeExtraCategory,items:filtered}];
 
    return groups.map(({cat,items})=>(
      <div key={cat} style={{marginBottom:'8px'}}>
        {/* Category header */}
        <div style={{
          display:'flex',alignItems:'center',justifyContent:'space-between',
          padding:'9px 14px',marginBottom:'12px',
          background:'#070707',borderRadius:'10px',border:'1px solid rgba(211,191,162,0.12)'
        }}>
          <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
            <span style={{width:'3px',height:'14px',background:'#d3bfa2',borderRadius:'2px'}}/>
            <span style={{fontSize:'0.6rem',fontWeight:'900',color:'#8a704d',letterSpacing:'1.5px',textTransform:'uppercase'}}>{cat}</span>
            <span style={{fontSize:'0.52rem',color:'#969696',fontWeight:'700'}}>{items.length} {items.length === 1 ? 'item' : 'items'}</span>
          </div>
          <div style={{display:'flex',gap:'6px'}}>
            <span style={{fontSize:'0.52rem',color:'#ecdcb9',fontWeight:'700',padding:'2px 8px',background:'rgba(236,220,185,0.06)',border:'1px solid rgba(236,220,185,0.12)',borderRadius:'6px'}}>
              {items.filter(i=>i.isAvailable).length} available
            </span>
            {items.filter(i=>i.currentStock<=(i.lowStockThreshold||5)&&i.currentStock>0).length>0&&(
              <span style={{fontSize:'0.52rem',color:'#b8a283',fontWeight:'700',padding:'2px 8px',background:'rgba(184,162,131,0.06)',border:'1px solid rgba(184,162,131,0.15)',borderRadius:'6px'}}>
                {items.filter(i=>i.currentStock<=(i.lowStockThreshold||5)&&i.currentStock>0).length} low
              </span>
            )}
          </div>
        </div>
 
        {/* Items grid */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(min(100%, 260px), 1fr))',gap:'14px'}}>
          {items.map(item=>{
            const isLow=item.currentStock<=(item.lowStockThreshold||5)&&item.currentStock>0;
            const isOut=item.currentStock<=0;
            const margin=item.costPrice>0?Math.round(((item.price-item.costPrice)/item.price)*100):null;
            return (
              <div key={item._id} style={{
                background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',
                border:`1px solid ${isOut?'rgba(201,170,136,0.2)':isLow?'rgba(184,162,131,0.2)':'rgba(211,191,162,0.12)'}`,
                borderTop:`2px solid ${isOut?'rgba(201,170,136,0.4)':isLow?'rgba(184,162,131,0.35)':item.isAvailable?'rgba(211,191,162,0.12)':'#121212'}`,
                borderRadius:'14px',padding:'18px',
                opacity:item.isAvailable?1:0.55,
                position:'relative',
                transition:'all 0.2s'
              }}>
                {/* Status dot */}
                <div style={{
                  position:'absolute',top:'14px',right:'14px',
                  width:'7px',height:'7px',borderRadius:'50%',
                  background:item.isAvailable?'#d3bfa2':'#171717',
                  boxShadow:item.isAvailable?'0 0 6px rgba(211,191,162,0.4)':'none'
                }}/>
 
                {/* Stock warning badges */}
                {(isOut||isLow)&&(
                  <div style={{
                    position:'absolute',top:'10px',left:'10px',
                    display:'flex',alignItems:'center',gap:'4px',
                    padding:'2px 8px',borderRadius:'4px',
                    background:isOut?'rgba(201,170,136,0.12)':'rgba(184,162,131,0.1)',
                    border:`1px solid ${isOut?'rgba(201,170,136,0.3)':'rgba(184,162,131,0.25)'}`,
                    fontSize:'0.48rem',fontWeight:'900',
                    color:isOut?'#c9aa88':'#b8a283'
                  }}>
                    <AlertTriangle size={8}/>{isOut?'OUT OF STOCK':'LOW STOCK'}
                  </div>
                )}
 
                {/* Name + category */}
                <div style={{paddingTop:isOut||isLow?'18px':'0',marginBottom:'10px'}}>
                  <div style={{fontSize:'0.9rem',fontWeight:'900',color:'#fff',marginBottom:'2px',paddingRight:'20px'}}>{item.name}</div>
                  <div style={{fontSize:'0.58rem',color:'#a6a6a6',fontWeight:'600'}}>{item.category}</div>
                  {item.description&&(
                    <div style={{fontSize:'0.6rem',color:'#969696',marginTop:'4px',lineHeight:1.4}}>{item.description}</div>
                  )}
                </div>
 
                {/* Price + margin */}
                <div style={{display:'flex',gap:'7px',alignItems:'center',marginBottom:'12px',flexWrap:'wrap'}}>
                  <span style={{
                    fontSize:'0.78rem',fontWeight:'900',color:'#d3bfa2',
                    padding:'4px 10px',background:'rgba(211,191,162,0.06)',
                    border:'1px solid rgba(211,191,162,0.12)',borderRadius:'6px',fontFamily:'monospace'
                  }}>₹{item.price}</span>
                  {item.costPrice>0&&(
                    <span style={{fontSize:'0.6rem',color:'#b4b4b4',fontFamily:'monospace'}}>cost ₹{item.costPrice}</span>
                  )}
                  {margin!==null&&(
                    <span style={{
                      fontSize:'0.58rem',fontWeight:'900',
                      color:margin>=40?'#ecdcb9':margin>=20?'#8a704d':'#c9aa88',
                      padding:'2px 7px',borderRadius:'4px',
                      background:margin>=40?'rgba(236,220,185,0.06)':margin>=20?'rgba(138,112,77,0.06)':'rgba(201,170,136,0.06)',
                      border:`1px solid ${margin>=40?'rgba(236,220,185,0.14)':margin>=20?'rgba(138,112,77,0.14)':'rgba(201,170,136,0.14)'}`
                    }}>{margin}% margin</span>
                  )}
                </div>
 
                {/* Stock gauge */}
                <div style={{marginBottom:'14px'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'5px'}}>
                    <span style={{fontSize:'0.55rem',color:'#969696',fontWeight:'700',textTransform:'uppercase',letterSpacing:'0.5px'}}>Stock</span>
                    <span style={{fontSize:'0.7rem',fontWeight:'900',color:isOut?'#c9aa88':isLow?'#b8a283':'#d3bfa2',fontFamily:'monospace'}}>
                      {item.currentStock} <span style={{fontSize:'0.55rem',color:'#a6a6a6'}}>{item.unit}s</span>
                    </span>
                  </div>
                  <div style={{height:'4px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',borderRadius:'4px',overflow:'hidden'}}>
                    <div style={{
                      height:'100%',borderRadius:'4px',transition:'width 0.3s',
                      width:`${Math.min(100,Math.max(0,(item.currentStock/(item.lowStockThreshold||5)*100)))}%`,
                      background:isOut?'#c9aa88':isLow?'linear-gradient(90deg,#8f7a5c,#b8a283)':'linear-gradient(90deg,#8a704d,#d3bfa2)'
                    }}/>
                  </div>
                  {item.lowStockThreshold>0&&(
                    <div style={{fontSize:'0.52rem',color:'#969696',marginTop:'3px',textAlign:'right'}}>alert at {item.lowStockThreshold}</div>
                  )}
                </div>
 
                {/* Actions */}
                <div style={{display:'flex',flexDirection:'column',gap:'7px'}}>
                  {/* Restock */}
                  <button type="button" onClick={()=>{setExtraRestockModal(item);setExtraRestockQty('');}}
                    style={{
                      width:'100%',padding:'9px',borderRadius:'8px',cursor:'pointer',
                      background:isOut?'rgba(211,191,162,0.08)':'rgba(211,191,162,0.04)',
                      border:isOut?'1px solid rgba(211,191,162,0.25)':'1px solid rgba(211,191,162,0.12)',
                      color:isOut?'#d3bfa2':'#8a704d',fontSize:'0.65rem',fontWeight:'900',
                      display:'flex',alignItems:'center',justifyContent:'center',gap:'6px',
                      transition:'all 0.15s',letterSpacing:'0.5px'
                    }}
                    onMouseEnter={e=>{e.currentTarget.style.background='rgba(211,191,162,0.1)';e.currentTarget.style.borderColor='rgba(211,191,162,0.3)';e.currentTarget.style.color='#d3bfa2';}}
                    onMouseLeave={e=>{e.currentTarget.style.background=isOut?'rgba(211,191,162,0.08)':'rgba(211,191,162,0.04)';e.currentTarget.style.borderColor=isOut?'rgba(211,191,162,0.25)':'rgba(211,191,162,0.12)';e.currentTarget.style.color=isOut?'#d3bfa2':'#8a704d';}}>
                    <Package size={11}/>+ ADD STOCK
                  </button>
 
                  {/* Hide/Show + Edit + Delete */}
                  <div style={{display:'flex',gap:'6px'}}>
                    <button type="button" onClick={async()=>{
                      try {
                        await axios.patch(`${BASE_URL}/extra-items/item/${item._id}`,{isAvailable:!item.isAvailable,tenantId});
                        fetchExtraItems();
                        showNotif(`${item.name} ${!item.isAvailable?'shown on menu':'hidden'}`);
                      } catch (err) { showNotif(err.response?.data?.error || 'Could not update the item', 'error'); }
                    }} style={{
                      flex:1,padding:'8px 6px',
                      background:item.isAvailable?'#0d0d0d':'rgba(236,220,185,0.05)',
                      border:item.isAvailable?'1px solid rgba(211,191,162,0.16)':'1px solid rgba(236,220,185,0.18)',
                      color:item.isAvailable?'#a6a6a6':'#ecdcb9',
                      borderRadius:'7px',fontSize:'0.6rem',fontWeight:'900',cursor:'pointer',transition:'all 0.15s'
                    }}>
                      {item.isAvailable?'HIDE':'SHOW'}
                    </button>
                    <button type="button" onClick={()=>{setExtraItemEditModal(item);setExtraItemEditData({...item});}}
                      style={{width:'34px',height:'34px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#969696',borderRadius:'7px',fontSize:'0.7rem',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'all 0.15s'}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.25)';e.currentTarget.style.color='#d3bfa2';}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.16)';e.currentTarget.style.color='#969696';}}><SquarePen size={12} /></button>
                    <button type="button" onClick={()=>setConfirmModal({
                      show:true,title:`Remove "${item.name}"?`,
                      subtitle:'This permanently removes the item from your catalog.',
                      onConfirm:async()=>{try{await axios.delete(`${BASE_URL}/extra-items/item/${item._id}?tenantId=${encodeURIComponent(tenantId)}`);}catch(err){showNotif(err?.response?.data?.error||'Could not remove item','error');return;}fetchExtraItems();showNotif(`${item.name} removed`);}
                    })} style={{width:'34px',height:'34px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#969696',borderRadius:'7px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'all 0.15s'}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(201,170,136,0.25)';e.currentTarget.style.color='#c9aa88';}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.16)';e.currentTarget.style.color='#969696';}}><X size={12} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ));
  })()}
 
</motion.div>
  );
}
