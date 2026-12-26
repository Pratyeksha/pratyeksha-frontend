// Operator screen "marketing". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import RollText from '../../../shared/ui/RollText.jsx';
import axios from 'axios';
import NotifImagePicker from '../NotifImagePicker.jsx';
import ComboBuilder from '../ComboBuilder.jsx';
import { SkelRows, SkelAnalytics } from '../OperatorSkeleton.jsx';
import DiscoveryAnalytics from '../../../shared/analytics/DiscoveryAnalytics.jsx';
import { motion } from 'motion/react';
import { Megaphone, Tag, Layers, Send, BarChart3, Search, Percent, Sparkles, Clock, Eye, Zap, X, RefreshCw, ShoppingCart, Users, Star, AlertTriangle, UserPlus } from 'lucide-react';
import { BASE_URL, OpBars, OpDonut, OpGauge, OpVisualGrid, getTimeRemaining, istAt, istDayStr, istDow, istFields } from '../operatorShared.jsx';

export default function MarketingTab({
  announcements, campaignSending, campaigns, csvButton, downloadCsv, fetchAnnouncements,
  fetchCampaigns, fetchOffers, fetchPushAnalytics, istDate, loadDiscovery, marketingSubTab, menuItems,
  mktReady, newAnnouncement, newCampaign, newOffer, offFeatures, offers, pickupFiringRef,
  pushAnalytics, pushDays, pushKind, pushLoading, setCampaignSending, setConfirmModal,
  setMarketingSubTab, setNewAnnouncement, setNewCampaign, setNewOffer, setPushDays, setPushKind,
  showNotif, tenantConfig, tenantId
}) {
  return (
    <motion.div key="marketing" initial={false} animate={{opacity:1,y:0}}
  style={{display:'flex',flexDirection:'column',gap:'0px',paddingBottom:'80px'}}>
 
  {/* ── MARKETING HUB: hero + segmented switcher ── */}
  {(() => {
    const bannerLive = announcements.filter(a => a.isActive && new Date(a.expiresAt) > new Date()).length;
    const offerLive = (Array.isArray(offers) ? offers : []).filter(o => o.isActive && (!o.expiresAt || new Date(o.expiresAt).getTime() > Date.now())).length;
    const tabs = [
      { id: 'announcements', label: 'Menu Banners', icon: <Megaphone size={14} />, badge: bannerLive },
      { id: 'offers', label: 'Offers', icon: <Tag size={14} />, badge: offerLive },
      { id: 'combos', label: 'Combos', icon: <Layers size={14} />, badge: null },
      { id: 'campaigns', label: 'Campaigns', icon: <Send size={14} />, badge: null },
      { id: 'analytics', label: 'Push Analytics', icon: <BarChart3 size={14} />, badge: null },
      { id: 'discovery', label: 'Directory Insights', icon: <Search size={14} />, badge: null },
    ].filter(st => !(st.id === 'combos' && offFeatures.includes('combos')));
    return (
      <>
        <div style={{ position: 'sticky', top: -8, zIndex: 6, margin: '0 -2px 20px', padding: '8px 2px', background: 'rgba(5,5,5,0.82)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}>
          <div role="tablist" aria-label="Marketing sections" style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch', padding: 5, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(211,191,162,0.12)' }}>
            {tabs.map(st => {
              const on = marketingSubTab === st.id;
              return (
                <button type="button" role="tab" aria-selected={on} key={st.id} onClick={() => setMarketingSubTab(st.id)}
                  style={{ position: 'relative', flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 16px', borderRadius: 12, border: 'none', background: 'transparent', cursor: 'pointer', whiteSpace: 'nowrap',
                    color: on ? '#f7f3eb' : '#969696', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.3px', transition: 'color .15s' }}>
                  {on && <motion.span layoutId="mkt-pill" aria-hidden="true" transition={{ type: 'spring', stiffness: 500, damping: 38 }} style={{ position: 'absolute', inset: 0, borderRadius: 12, background: 'linear-gradient(135deg, rgba(211,191,162,0.22), rgba(211,191,162,0.06))', border: '1px solid rgba(211,191,162,0.45)' }} />}
                  <span style={{ position: 'relative', display: 'flex', color: on ? '#d3bfa2' : '#969696' }}>{st.icon}</span>
                  <span style={{ position: 'relative' }}>{st.label}</span>
                  {st.badge > 0 && <span style={{ position: 'relative', fontSize: '0.52rem', fontWeight: 900, padding: '1px 7px', borderRadius: 8, fontFamily: 'monospace', background: on ? 'rgba(211,191,162,0.18)' : 'rgba(255,255,255,0.05)', color: on ? '#ecdcb9' : '#969696', border: `1px solid ${on ? 'rgba(211,191,162,0.3)' : 'rgba(255,255,255,0.07)'}` }}>{st.badge}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </>
    );
  })()}

  {/* ══════════════════════════════════════════════════
      SUB-TAB: ANNOUNCEMENTS (MENU BANNERS)
  ══════════════════════════════════════════════════ */}
  {marketingSubTab === 'announcements' && (
  <motion.div key="ann-tab" initial={false} animate={{opacity:1}} style={{display:'flex',flexDirection:'column',gap:'20px'}}>
 
    {announcements.length > 0 && (() => {
      const now = new Date();
      const live = announcements.filter(a => a.isActive && new Date(a.expiresAt) > now).length;
      const sched = announcements.filter(a => !a.isActive && a.startsAt && new Date(a.startsAt) > now).length;
      return (
        <OpVisualGrid mb={0}>
          <OpDonut title="Banner status" sub="Live, scheduled and ended" size={140} centerValue={announcements.length} centerLabel="BANNERS"
            rows={[{ label: 'Live now', value: live }, { label: 'Scheduled', value: sched }, { label: 'Ended', value: Math.max(0, announcements.length - live - sched) }]} />
          <OpBars title="Most viewed" sub={`Views per banner \u00B7 ${announcements.reduce((a, x) => a + (x.viewCount || 0), 0).toLocaleString('en-IN')} in total`} nameWidth={120}
            rows={[...announcements].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 5).map(a => ({ label: a.title || a.text || 'Banner', value: a.viewCount || 0 }))} />
        </OpVisualGrid>
      );
    })()}
 
    {/* Two-column layout */}
    <div className="op-split" style={{display:'grid',gridTemplateColumns:'390px 1fr',gap:'22px',alignItems:'start'}}>
 
      {/* ── COMPOSE FORM ── */}
      <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'16px',overflow:'hidden',position:'sticky',top:'20px'}}>
        <div style={{padding:'16px 20px',borderBottom:'1px solid rgba(211,191,162,0.12)',background:'#070707'}}>
          <div style={{fontSize:'0.58rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'2px'}}>COMPOSE BANNER</div>
          <div style={{fontSize:'0.54rem',color:'#969696',marginTop:'2px'}}>Shown on every customer's QR menu in real-time</div>
        </div>
        <div style={{padding:'18px 20px',display:'flex',flexDirection:'column',gap:'13px'}}>
 
          {/* Type picker */}
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'1.5px',marginBottom:'7px',textTransform:'uppercase'}}>Banner Type</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px'}}>
              {[
                {id:'offer',        label:'Offer',        icon:<Tag size={12}/>},
                {id:'discount',     label:'Discount',     icon:<Percent size={12}/>},
                {id:'wish',         label:'Festive Wish', icon:<Sparkles size={12}/>},
                {id:'announcement', label:'Notice',       icon:<Megaphone size={12}/>},
              ].map(opt=>(
                <button type="button" key={opt.id} onClick={()=>setNewAnnouncement(p=>({...p,type:opt.id}))}
                  style={{
                    display:'flex',alignItems:'center',gap:'7px',padding:'9px 10px',
                    borderRadius:'8px',cursor:'pointer',transition:'all 0.15s',
                    border:newAnnouncement.type===opt.id?'1px solid rgba(211,191,162,0.3)':'1px solid rgba(211,191,162,0.16)',
                    background:newAnnouncement.type===opt.id?'rgba(211,191,162,0.07)':'#0d0d0d',
                    color:newAnnouncement.type===opt.id?'#d3bfa2':'#a6a6a6',
                    fontSize:'0.65rem',fontWeight:'800'
                  }}>
                  {opt.icon}{opt.label}
                </button>
              ))}
            </div>
          </div>
 
          {/* Headline */}
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'1.5px',marginBottom:'6px',display:'flex',justifyContent:'space-between',textTransform:'uppercase'}}>
              <span>Headline *</span><span style={{color:'#969696'}}>{newAnnouncement.title.length}/60</span>
            </div>
            <input value={newAnnouncement.title}
              onChange={e=>setNewAnnouncement(p=>({...p,title:e.target.value}))}
              placeholder="e.g. Weekend Special — 20% Off"
              maxLength={60}
              style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',fontWeight:'700',boxSizing:'border-box'}}/>
          </div>
 
          {/* Message */}
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'1.5px',marginBottom:'6px',display:'flex',justifyContent:'space-between',textTransform:'uppercase'}}>
              <span>Message *</span><span style={{color:'#969696'}}>{newAnnouncement.message.length}/140</span>
            </div>
            <textarea value={newAnnouncement.message}
              onChange={e=>setNewAnnouncement(p=>({...p,message:e.target.value}))}
              placeholder="e.g. Enjoy 20% off on all main course dishes this weekend!"
              rows={3} maxLength={140}
              style={{width:'100%',padding:'10px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',resize:'vertical',fontFamily:'inherit',lineHeight:1.5,boxSizing:'border-box'}}/>
          </div>
 
          {/* Discount fields */}
          {(newAnnouncement.type==='offer'||newAnnouncement.type==='discount') && (
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px'}}>
              <div>
                <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'1.5px',marginBottom:'6px',textTransform:'uppercase'}}>Value (optional)</div>
                <input type="number" value={newAnnouncement.discountValue}
                  onChange={e=>setNewAnnouncement(p=>({...p,discountValue:e.target.value}))}
                  placeholder="e.g. 20"
                  style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.9rem',fontWeight:'900',outline:'none',boxSizing:'border-box'}}/>
              </div>
              <div>
                <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'1.5px',marginBottom:'6px',textTransform:'uppercase'}}>Unit</div>
                <select value={newAnnouncement.discountType}
                  onChange={e=>setNewAnnouncement(p=>({...p,discountType:e.target.value}))}
                  style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',outline:'none',cursor:'pointer',appearance:'none'}}>
                  <option value="percent">% Off</option>
                  <option value="fixed">₹ Off</option>
                </select>
              </div>
            </div>
          )}
 
          {/* Scheduled start */}
          <div style={{background:'rgba(184,162,131,0.04)',border:'1px solid rgba(184,162,131,0.12)',borderRadius:'10px',padding:'12px'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'8px'}}>
              <div style={{fontSize:'0.48rem',color:'#b8a283',fontWeight:'900',letterSpacing:'1.5px',display:'flex',alignItems:'center',gap:'5px',textTransform:'uppercase'}}>
                <Clock size={9}/> Goes Live At
                <span style={{color:'#a6a6a6',fontWeight:'600',marginLeft:'3px'}}>(blank = now)</span>
              </div>
              {(newAnnouncement.startDate||newAnnouncement.startTime) && (
                <button type="button" onClick={()=>setNewAnnouncement(p=>({...p,startDate:'',startTime:''}))}
                  style={{fontSize:'0.48rem',color:'#a6a6a6',background:'transparent',border:'none',cursor:'pointer',fontWeight:'800'}}>CLEAR</button>
              )}
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'8px'}}>
              <input type="date" value={newAnnouncement.startDate}
                min={new Date(Date.now() + 330 * 60000).toISOString().split('T')[0]}
                onChange={e=>setNewAnnouncement(p=>({...p,startDate:e.target.value}))}
                style={{width:'100%',padding:'8px 10px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'7px',fontSize:'0.72rem',outline:'none',colorScheme:'dark',boxSizing:'border-box'}}/>
              <input type="time" value={newAnnouncement.startTime}
                onChange={e=>setNewAnnouncement(p=>({...p,startTime:e.target.value}))}
                style={{width:'100%',padding:'8px 10px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'7px',fontSize:'0.72rem',outline:'none',colorScheme:'dark',boxSizing:'border-box'}}/>
            </div>
            {/* Quick presets */}
            <div style={{display:'flex',gap:'5px',flexWrap:'wrap'}}>
              {[
                {label:'Tonight 7PM',fn:()=>istAt(istDayStr(0),19)},
                {label:'Tomorrow 12PM',fn:()=>istAt(istDayStr(1),12)},
                {label:'Fri 7PM',fn:()=>istAt(istDayStr((5-istDow()+7)%7||7),19)},
                {label:'Sat 12PM',fn:()=>istAt(istDayStr((6-istDow()+7)%7||7),12)},
              ].map(p=>(
                <button type="button" key={p.label} onClick={()=>{const f=istFields(p.fn());setNewAnnouncement(prev=>({...prev,startDate:f.date,startTime:f.time}));}}
                  style={{padding:'3px 8px',borderRadius:'5px',border:'1px solid rgba(184,162,131,0.2)',background:'rgba(184,162,131,0.06)',color:'#b8a283',fontSize:'0.52rem',fontWeight:'800',cursor:'pointer'}}>{p.label}</button>
              ))}
            </div>
            {newAnnouncement.startDate && newAnnouncement.startTime && (
              <div style={{marginTop:'8px',display:'flex',alignItems:'center',gap:'5px',padding:'5px 9px',borderRadius:'6px',background:'rgba(184,162,131,0.07)',border:'1px solid rgba(184,162,131,0.15)'}}>
                <Clock size={9} color="#b8a283"/>
                <span style={{fontSize:'0.56rem',color:'#b8a283',fontWeight:'800'}}>
                  Goes live: {new Date(`${newAnnouncement.startDate}T${newAnnouncement.startTime}:00+05:30`).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:true})}
                </span>
              </div>
            )}
          </div>
 
          {/* Expiry */}
          <div style={{background:'rgba(211,191,162,0.03)',border:'1px solid rgba(211,191,162,0.09)',borderRadius:'10px',padding:'12px'}}>
            <div style={{fontSize:'0.48rem',color:'#8a704d',fontWeight:'900',letterSpacing:'1.5px',display:'flex',alignItems:'center',gap:'5px',marginBottom:'8px',textTransform:'uppercase'}}>
              <Clock size={9}/> Expires At <span style={{color:'#a6a6a6',fontWeight:'600',marginLeft:'3px'}}>(required)</span>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'8px'}}>
              <input type="date" value={newAnnouncement.expiryDate}
                min={new Date(Date.now() + 330 * 60000).toISOString().split('T')[0]}
                onChange={e=>setNewAnnouncement(p=>({...p,expiryDate:e.target.value}))}
                style={{width:'100%',padding:'8px 10px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'7px',fontSize:'0.72rem',outline:'none',colorScheme:'dark',boxSizing:'border-box'}}/>
              <input type="time" value={newAnnouncement.expiryTime}
                onChange={e=>setNewAnnouncement(p=>({...p,expiryTime:e.target.value}))}
                style={{width:'100%',padding:'8px 10px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'7px',fontSize:'0.72rem',outline:'none',colorScheme:'dark',boxSizing:'border-box'}}/>
            </div>
            <div style={{display:'flex',gap:'5px',flexWrap:'wrap'}}>
              {[
                {label:'Tonight 11PM',fn:()=>istAt(istDayStr(0),23,59)},
                {label:'+24h',fn:()=>new Date(Date.now()+86400000)},
                {label:'+3 days',fn:()=>new Date(Date.now()+3*86400000)},
                {label:'+7 days',fn:()=>new Date(Date.now()+7*86400000)},
              ].map(p=>(
                <button type="button" key={p.label} onClick={()=>{const f=istFields(p.fn());setNewAnnouncement(prev=>({...prev,expiryDate:f.date,expiryTime:f.time}));}}
                  style={{padding:'3px 8px',borderRadius:'5px',border:'1px solid rgba(211,191,162,0.16)',background:'transparent',color:'#8a704d',fontSize:'0.52rem',fontWeight:'800',cursor:'pointer'}}>{p.label}</button>
              ))}
            </div>
          </div>
 
          <NotifImagePicker tenantId={tenantId} value={newAnnouncement.imageUrl||''} onChange={(u)=>setNewAnnouncement(p=>({...p,imageUrl:u}))} onError={(m)=>showNotif(m,'error')} hint="Shown on the customer menu banner and in the push notification" />

          {/* Live preview */}
          {(newAnnouncement.title||newAnnouncement.message) && (
            <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'10px',padding:'12px'}}>
              <div style={{fontSize:'0.48rem',color:'#969696',fontWeight:'900',letterSpacing:'1.5px',marginBottom:'9px',textTransform:'uppercase'}}>Customer Preview</div>
              <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',borderRadius:'9px',padding:'13px',borderLeft:'3px solid #d9c8a6',display:'flex',alignItems:'flex-start',gap:'11px'}}>
                <div style={{width:'32px',height:'32px',borderRadius:'7px',flexShrink:0,background:'rgba(217,200,166,0.1)',border:'1px solid rgba(217,200,166,0.2)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  {newAnnouncement.type==='offer'?<Tag size={14} color="#d9c8a6"/>:newAnnouncement.type==='discount'?<Percent size={14} color="#d9c8a6"/>:newAnnouncement.type==='wish'?<Sparkles size={14} color="#d9c8a6"/>:<Megaphone size={14} color="#d9c8a6"/>}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  {newAnnouncement.imageUrl && <img loading="lazy" decoding="async" src={newAnnouncement.imageUrl} alt="" style={{width:'100%',maxHeight:120,objectFit:'cover',borderRadius:7,marginBottom:8,display:'block'}} />}
                  <div style={{fontSize:'0.82rem',fontWeight:'800',color:'#fff',marginBottom:'3px'}}>{newAnnouncement.title||'Your headline'}</div>
                  <div style={{fontSize:'0.68rem',color:'#888',lineHeight:1.5}}>{newAnnouncement.message||'Your message'}</div>
                  {newAnnouncement.discountValue && newAnnouncement.type!=='wish' && (
                    <div style={{marginTop:'7px',display:'inline-flex',padding:'2px 9px',borderRadius:'5px',background:'rgba(217,200,166,0.1)',border:'1px solid rgba(217,200,166,0.2)'}}>
                      <span style={{fontSize:'0.65rem',fontWeight:'900',color:'#d9c8a6'}}>{newAnnouncement.discountValue}{newAnnouncement.discountType==='percent'?'%':'₹'} OFF</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
 
          {/* Publish button */}
          <button type="button"
            onClick={async()=>{
              if(!newAnnouncement.title||!newAnnouncement.message||!newAnnouncement.expiryDate||!newAnnouncement.expiryTime){
                showNotif('Headline, message and expiry are required','error');return;
              }
              // Parsed in the DEVICE timezone: a laptop/tablet not set to IST published the announcement hours early or late. Times are entered as IST.
              const expiresAt=new Date(`${newAnnouncement.expiryDate}T${newAnnouncement.expiryTime}:00+05:30`);
              if(expiresAt<=new Date()){showNotif('Expiry must be in the future','error');return;}
              let startsAt=null;
              if(newAnnouncement.startDate&&newAnnouncement.startTime){
                startsAt=new Date(`${newAnnouncement.startDate}T${newAnnouncement.startTime}:00+05:30`);
                if(startsAt>=expiresAt){showNotif('Start time must be before expiry time','error');return;}
              }
              const isScheduled=startsAt&&startsAt>new Date();
              if(newAnnouncement.discountValue!==''&&newAnnouncement.discountValue!=null&&newAnnouncement.type!=='wish'){
                const dv=Number(newAnnouncement.discountValue);
                if(!(dv>0)||(newAnnouncement.discountType==='percent'&&dv>100)){showNotif('Discount must be above 0 (and at most 100%)','error');return;}
              }
              if(pickupFiringRef.current.has('announce')) return; // double-click published it twice
              pickupFiringRef.current.add('announce');
              try{
                await axios.post(`${BASE_URL}/announcements/${tenantId}`,{
                  title:newAnnouncement.title,
                  message:newAnnouncement.message,
                  type:newAnnouncement.type,
                  accentColor:newAnnouncement.accentColor||'gold',
                  icon:newAnnouncement.icon||'tag',
                  discountValue:newAnnouncement.discountValue||null,
                  discountType:newAnnouncement.discountType||null,
                  imageUrl:newAnnouncement.imageUrl||'',
                  expiresAt:expiresAt.toISOString(),
                  startsAt:startsAt?startsAt.toISOString():new Date().toISOString(),
                  isActive:!isScheduled,
                });
                showNotif(isScheduled
                  ?`Scheduled for ${startsAt.toLocaleString('en-IN',{ timeZone: 'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:true})} ✓`
                  :'Live on customer menu now ✓');
                setNewAnnouncement({title:'',message:'',type:'offer',accentColor:'gold',icon:'tag',discountValue:'',discountType:'percent',startDate:'',startTime:'',expiryDate:'',expiryTime:''});
                fetchAnnouncements();
              }catch(err){showNotif(err.response?.data?.error||'Failed to publish','error');}
              finally{pickupFiringRef.current.delete('announce');}
            }}
            disabled={!newAnnouncement.title||!newAnnouncement.message}
            style={{
              padding:'12px',borderRadius:'9px',border:'none',
              background:(newAnnouncement.title&&newAnnouncement.message)
                ?(newAnnouncement.startDate?'linear-gradient(135deg,#8f7a5c,#b8a283)':'linear-gradient(135deg,#bda88a,#d3bfa2)')
                :'#121212',
              color:(newAnnouncement.title&&newAnnouncement.message)?'#0c0c0c':'#969696',
              fontWeight:'900',fontSize:'0.72rem',letterSpacing:'0.5px',
              cursor:(newAnnouncement.title&&newAnnouncement.message)?'pointer':'not-allowed',
              display:'flex',alignItems:'center',justifyContent:'center',gap:'7px',transition:'all 0.2s'
            }}>
            {newAnnouncement.startDate
              ?<><Clock size={12}/> SCHEDULE ANNOUNCEMENT</>
              :<><Send size={12}/> PUBLISH TO CUSTOMER MENU</>}
          </button>
        </div>
      </div>
 
      {/* ── ANNOUNCEMENTS LIST ── */}
      <div style={{display:'flex',flexDirection:'column',gap:'9px'}}>
        {!mktReady.announcements ? (
          <SkelRows count={3} label="Loading banners" />
        ) : announcements.length===0 ? (
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'14px',padding:'70px 20px',border:'1px dashed rgba(211,191,162,0.12)',borderRadius:'14px',color:'#8a8a8a'}}>
            <Megaphone size={30} color="#8a8a8a"/>
            <div>
              <div style={{fontSize:'0.78rem',fontWeight:'700',color:'#8a8a8a',textAlign:'center'}}>No banners yet</div>
              <div style={{fontSize:'0.62rem',color:'#8a8a8a',textAlign:'center',marginTop:'4px'}}>Compose on the left · publish instantly or schedule</div>
            </div>
          </div>
        ) : announcements.map(a=>{
          const now=new Date();
          const isScheduled=!a.isActive&&a.startsAt&&new Date(a.startsAt)>now;
          const isLive=a.isActive&&new Date(a.expiresAt)>now;
          const isEnded=!isLive&&!isScheduled;
          const timeLeft=isLive?getTimeRemaining(a.expiresAt):null;
          const timeUntil=isScheduled?getTimeRemaining(a.startsAt):null;
 
          return (
            <motion.div key={a._id} initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}}
              style={{
                position:'relative',
                background:isLive?'rgba(211,191,162,0.025)':isScheduled?'rgba(184,162,131,0.03)':'#0f0f0f',
                border:`1px solid ${isLive?'rgba(211,191,162,0.15)':isScheduled?'rgba(184,162,131,0.15)':'rgba(211,191,162,0.12)'}`,
                borderLeft:`3px solid ${isLive?'rgba(211,191,162,0.45)':isScheduled?'rgba(184,162,131,0.45)':'rgba(211,191,162,0.16)'}`,
                borderRadius:'13px',padding:'16px 18px',
                boxShadow: isLive ? '0 8px 22px rgba(211,191,162,0.06), inset 0 1px 0 rgba(255,255,255,0.02)' : '0 4px 12px rgba(0,0,0,0.15)',
                opacity:isEnded?0.42:1,transition:'all 0.2s',overflow:'hidden'
              }}>
              {isLive&&<div style={{position:'absolute',top:0,left:0,right:0,height:'1px',background:'linear-gradient(90deg,transparent,rgba(211,191,162,0.3),transparent)'}}/>}
 
              <div style={{display:'flex',alignItems:'flex-start',gap:'12px'}}>
                <div style={{width:'34px',height:'34px',borderRadius:'8px',flexShrink:0,background:'rgba(217,200,166,0.07)',border:'1px solid rgba(217,200,166,0.14)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  {a.type==='offer'?<Tag size={14} color="#d9c8a6"/>:a.type==='discount'?<Percent size={14} color="#d9c8a6"/>:a.type==='wish'?<Sparkles size={14} color="#d9c8a6"/>:<Megaphone size={14} color="#d9c8a6"/>}
                </div>
 
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:'7px',marginBottom:'4px',flexWrap:'wrap'}}>
                    <span style={{fontWeight:'800',color:'#e8e4de',fontSize:'0.82rem'}}>{a.title}</span>
                    {isLive&&<span style={{fontSize:'0.46rem',fontWeight:'900',padding:'2px 7px',borderRadius:'10px',background:'rgba(236,220,185,0.07)',color:'#ecdcb9',border:'1px solid rgba(236,220,185,0.18)',letterSpacing:'1px'}}>● LIVE</span>}
                    {isScheduled&&<span style={{fontSize:'0.46rem',fontWeight:'900',padding:'2px 7px',borderRadius:'10px',background:'rgba(184,162,131,0.07)',color:'#b8a283',border:'1px solid rgba(184,162,131,0.18)',letterSpacing:'1px'}}>◷ SCHEDULED</span>}
                    {isEnded&&<span style={{fontSize:'0.46rem',fontWeight:'900',padding:'2px 7px',borderRadius:'10px',background:'rgba(255,255,255,0.02)',color:'#969696',border:'1px solid rgba(255,255,255,0.04)',letterSpacing:'1px'}}>ENDED</span>}
                  </div>
                  <div style={{fontSize:'0.7rem',color:'#b4b4b4',lineHeight:1.5,marginBottom:'8px'}}>{a.message}</div>
                  <div style={{display:'flex',gap:'10px',flexWrap:'wrap',fontSize:'0.56rem',color:'#969696',alignItems:'center'}}>
                    {a.discountValue&&(
                      <span style={{padding:'2px 8px',borderRadius:'4px',background:'rgba(217,200,166,0.07)',border:'1px solid rgba(217,200,166,0.13)',color:'#d9c8a6',fontWeight:'900',fontFamily:'monospace'}}>
                        {a.discountValue}{a.discountType==='percent'?'%':'₹'} OFF
                      </span>
                    )}
                    {isScheduled&&timeUntil&&<span style={{color:'#b8a283',fontWeight:'700',display:'flex',alignItems:'center',gap:'3px'}}><Clock size={8}/>starts in {timeUntil} · {new Date(a.startsAt).toLocaleString('en-IN',{ timeZone: 'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:true})}</span>}
                    {isLive&&timeLeft&&<span style={{color:'#8a704d',fontWeight:'700',display:'flex',alignItems:'center',gap:'3px'}}><Clock size={8}/>ends in {timeLeft}</span>}
                    {isEnded&&<span style={{display:'flex',alignItems:'center',gap:'3px'}}><Clock size={8}/>ended {new Date(a.expiresAt).toLocaleString('en-IN',{ timeZone: 'Asia/Kolkata',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span>}
                    <span style={{display:'flex',alignItems:'center',gap:'3px'}}><Eye size={8}/>{a.viewCount||0} views</span>
                  </div>
                </div>
 
                {/* Actions */}
                <div style={{display:'flex',flexDirection:'column',gap:'5px',flexShrink:0,alignItems:'flex-end'}}>
                  <div style={{display:'flex',gap:'5px'}}>
                    {isLive&&(
                      <button type="button" onClick={()=>setConfirmModal({show:true,title:'End this announcement?',subtitle:'Removed from customer menu immediately.',onConfirm:async()=>{try{await axios.patch(`${BASE_URL}/announcements/${a._id}`,{isActive:false, tenantId});fetchAnnouncements();showNotif('Announcement ended');}catch{showNotif('Failed','error');}}})}
                        style={{padding:'5px 10px',borderRadius:'6px',cursor:'pointer',border:'1px solid rgba(184,162,131,0.22)',background:'rgba(184,162,131,0.06)',color:'#b8a283',fontSize:'0.56rem',fontWeight:'900',display:'flex',alignItems:'center',gap:'4px'}}>
                        <Zap size={8}/> END
                      </button>
                    )}
                    {isScheduled&&(
                      <button type="button" onClick={()=>setConfirmModal({show:true,title:'Cancel this scheduled announcement?',subtitle:'It will not go live.',onConfirm:async()=>{try{await axios.delete(`${BASE_URL}/announcements/${a._id}`, { data: { tenantId } });fetchAnnouncements();showNotif('Schedule cancelled');}catch{showNotif('Failed','error');}}})}
                        style={{padding:'5px 10px',borderRadius:'6px',cursor:'pointer',border:'1px solid rgba(211,191,162,0.16)',background:'transparent',color:'#a6a6a6',fontSize:'0.56rem',fontWeight:'900',display:'flex',alignItems:'center',gap:'4px'}}>
                        <X size={8}/> CANCEL
                      </button>
                    )}
                    {isEnded&&(
                      <button type="button" onClick={()=>setConfirmModal({show:true,title:'Delete announcement?',subtitle:'This cannot be undone.',onConfirm:async()=>{try{await axios.delete(`${BASE_URL}/announcements/${a._id}`, { data: { tenantId } });fetchAnnouncements();}catch{showNotif('Could not delete announcement','error');}}})}
                        style={{width:'26px',height:'26px',padding:0,borderRadius:'6px',cursor:'pointer',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#969696',display:'flex',alignItems:'center',justifyContent:'center'}}><X size={10}/></button>
                    )}
                  </div>
                  {isEnded&&(
                    <button type="button" onClick={()=>{
                      setNewAnnouncement({
                        title:a.title,message:a.message,type:a.type,
                        accentColor:a.accentColor||'gold',icon:a.icon||'tag',
                        discountValue:a.discountValue?String(a.discountValue):'',
                        discountType:a.discountType||'percent',
                        startDate:'',startTime:'',expiryDate:'',expiryTime:''
                      });
                      window.scrollTo({top:0,behavior:'smooth'});
                      showNotif('Pre-filled · set a new expiry and publish');
                    }} style={{padding:'5px 10px',borderRadius:'6px',cursor:'pointer',border:'1px solid rgba(211,191,162,0.16)',background:'rgba(211,191,162,0.04)',color:'#d3bfa2',fontSize:'0.56rem',fontWeight:'900',display:'flex',alignItems:'center',gap:'4px',transition:'all 0.15s'}}
                      onMouseEnter={e=>{e.currentTarget.style.background='rgba(211,191,162,0.09)';}}
                      onMouseLeave={e=>{e.currentTarget.style.background='rgba(211,191,162,0.04)';}}>
                      <RefreshCw size={8}/> RELAUNCH
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  </motion.div>
  )}
 
  {/* ══════════════════════════════════════════════════
      SUB-TAB: OFFERS
  ══════════════════════════════════════════════════ */}
  {marketingSubTab === 'offers' && (
  <motion.div key="offers-tab" initial={false} animate={{opacity:1}} style={{display:'flex',flexDirection:'column',gap:'20px'}}>
 
    {(() => {
      const list = Array.isArray(offers) ? offers : [];
      if (list.length === 0) return null;
      const isLive = (o) => o.isActive && (!o.expiresAt || new Date(o.expiresAt).getTime() > Date.now());
      const live = list.filter(isLive).length;
      const types = {}; list.forEach(o => { const k = String(o.type || 'other').replace(/_/g, ' '); types[k] = (types[k] || 0) + 1; });
      return (
        <OpVisualGrid mb={0}>
          <OpGauge title="Live offers" sub="Running right now" value={(live / list.length) * 100} centerValue={Math.round((live / list.length) * 100)} label="LIVE" hint={`${live} of ${list.length} offers are active`} />
          <OpDonut title="Offer types" sub="How your offers are built" size={140} centerValue={list.length} centerLabel="OFFERS" rows={Object.entries(types).map(([label, value]) => ({ label, value }))} />
          <OpBars title="Discount given" sub={`Top offers by total discount \u00B7 ${list.reduce((a, o) => a + (o.usageCount || 0), 0).toLocaleString('en-IN')} redemptions`} nameWidth={112} valueFormat={(v) => `\u20B9${Math.round(v).toLocaleString('en-IN')}`}
            rows={[...list].sort((a, b) => (Number(b.totalDiscount) || 0) - (Number(a.totalDiscount) || 0)).slice(0, 5).map(o => ({ label: o.title || 'Offer', value: Number(o.totalDiscount) || 0 }))} />
        </OpVisualGrid>
      );
    })()}
 
    {/* Create offer form */}
    <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'16px',overflow:'hidden'}}>
      <div style={{padding:'15px 20px',borderBottom:'1px solid rgba(211,191,162,0.12)',background:'#070707',display:'flex',alignItems:'center',gap:'9px'}}>
        <Tag size={13} color="#d3bfa2"/>
        <div style={{textAlign:'left'}}>
          <div style={{fontSize:'0.58rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'2px'}}>CREATE OFFER</div>
          <div style={{fontSize:'0.52rem',color:'#969696',marginTop:'1px'}}>Coupon codes, happy hours, discounts — trackable usage</div>
        </div>
      </div>
      <div style={{padding:'18px 20px'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:'12px',marginBottom:'12px'}}>
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Offer Title *</div>
            <input type="text" placeholder="e.g. Happy Hour Special"
              value={newOffer.title} onChange={e=>setNewOffer(p=>({...p,title:e.target.value}))}
              style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box'}}/>
          </div>
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Coupon Code</div>
            <input type="text" placeholder="e.g. HAPPY20 (optional)"
              value={newOffer.code||''} onChange={e=>setNewOffer(p=>({...p,code:e.target.value.toUpperCase()}))}
              style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#d9c8a6',borderRadius:'8px',fontSize:'0.8rem',fontWeight:'900',outline:'none',boxSizing:'border-box',fontFamily:'monospace'}}/>
          </div>
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Type</div>
            <select value={newOffer.type} onChange={e=>setNewOffer(p=>({...p,type:e.target.value}))}
              style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',cursor:'pointer'}}>
              <option value="percent_off">% Off</option>
              <option value="fixed_off">₹ Off</option>
              <option value="free_item">Free Item</option>
              <option value="happy_hour">Happy Hour</option>
            </select>
          </div>
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>
              {newOffer.type==='free_item'?'Free Item Name':newOffer.type==='happy_hour'?'Happy Hour Start':'Value'}
            </div>
            {newOffer.type==='free_item'?(
              <input type="text" placeholder="e.g. Masala Papad"
                value={newOffer.freeItem} onChange={e=>setNewOffer(p=>({...p,freeItem:e.target.value}))}
                style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box'}}/>
            ):(
              <input type={newOffer.type==='happy_hour'?'time':'number'} placeholder="e.g. 20"
                value={newOffer.type==='happy_hour'?newOffer.happyStart:newOffer.value}
                onChange={e=>setNewOffer(p=>({...p,[newOffer.type==='happy_hour'?'happyStart':'value']:e.target.value}))}
                style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.9rem',fontWeight:'900',outline:'none',boxSizing:'border-box',colorScheme:'dark'}}/>
            )}
          </div>
          {newOffer.type==='happy_hour'&&(
            <div>
              <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Happy Hour Discount (%)</div>
              <input type="number" min="1" max="100" placeholder="e.g. 20" value={newOffer.value} onChange={e=>setNewOffer(p=>({...p,value:e.target.value}))}
                style={{width:'100%',padding:'9px 12px',background:'#090909',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box'}} />
            </div>
          )}
          {newOffer.type==='happy_hour'&&(
            <div>
              <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Happy Hour End</div>
              <input type="time" value={newOffer.happyEnd} onChange={e=>setNewOffer(p=>({...p,happyEnd:e.target.value}))}
                style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.9rem',fontWeight:'900',outline:'none',boxSizing:'border-box',colorScheme:'dark'}}/>
            </div>
          )}
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Min Order (₹)</div>
            <input type="number" placeholder="0 = no min"
              value={newOffer.minOrder} onChange={e=>setNewOffer(p=>({...p,minOrder:e.target.value}))}
              style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box'}}/>
          </div>
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Total uses allowed</div>
            <input type="number" min="0" placeholder="0 = unlimited" value={newOffer.maxUses} onChange={e=>setNewOffer(p=>({...p,maxUses:e.target.value}))}
              style={{width:'100%',padding:'9px 12px',background:'#090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}} />
          </div>
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Uses per guest</div>
            <input type="number" min="0" placeholder="0 = unlimited" value={newOffer.perCustomerLimit} onChange={e=>setNewOffer(p=>({...p,perCustomerLimit:e.target.value}))}
              style={{width:'100%',padding:'9px 12px',background:'#090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}} />
          </div>
          <div>
            <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Expires At (optional)</div>
            <input type="date" value={newOffer.expiresAt} min={new Date(Date.now() + 330 * 60000).toISOString().split('T')[0]}
              onChange={e=>setNewOffer(p=>({...p,expiresAt:e.target.value}))}
              style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.8rem',outline:'none',boxSizing:'border-box',colorScheme:'dark'}}/>
          </div>
        </div>
        <div style={{marginBottom:12}}>
          <NotifImagePicker tenantId={tenantId} value={newOffer.imageUrl||''} onChange={(u)=>setNewOffer(p=>({...p,imageUrl:u}))} onError={(m)=>showNotif(m,'error')} hint="Shown with this offer in the push notification and on the customer menu" />
        </div>
        <button type="button" onClick={async()=>{
          if(!newOffer.title?.trim()){showNotif('Offer title is required','error');return;}
          {
            const v=Number(newOffer.value);
            if(newOffer.type==='percent_off'&&!(v>0&&v<=100)){showNotif('A % offer needs a value between 1 and 100','error');return;}
            if(newOffer.type==='fixed_off'&&!(v>0)){showNotif('A flat offer needs an amount greater than 0','error');return;}
            // Happy-hour offers had NO discount input at all (the Value field was swapped for the start time), so they were saved as 0% off.
            if(newOffer.type==='happy_hour'){
              if(!newOffer.happyStart||!newOffer.happyEnd){showNotif('Set both the start and end time of the happy hour','error');return;}
              if(newOffer.happyStart===newOffer.happyEnd){showNotif('Happy hour start and end cannot be the same','error');return;}
              if(!(v>0&&v<=100)){showNotif('Enter a happy-hour discount between 1 and 100%','error');return;}
            }
            if(newOffer.type==='free_item'&&!newOffer.freeItem?.trim()){showNotif('Enter the name of the free item','error');return;}
            if(Number(newOffer.minOrder)<0){showNotif('Minimum order cannot be negative','error');return;}
          }
          if(newOffer.expiresAt && new Date(`${newOffer.expiresAt}T23:59:59+05:30`) <= new Date()){showNotif('Expiry date must be today or later','error');return;}
          try{
            const payload={
              title:newOffer.title.trim(),
              type:newOffer.type,
              value:Number(newOffer.value)||0,
              freeItem:newOffer.freeItem?.trim()||undefined,
              code:newOffer.code?.trim()||undefined,
              minOrder:Number(newOffer.minOrder)||0,
              maxUses:Number(newOffer.maxUses)||0,
              perCustomerLimit:Number(newOffer.perCustomerLimit)||0,
              happyStart:newOffer.happyStart||undefined,
              happyEnd:newOffer.happyEnd||undefined,
              expiresAt:newOffer.expiresAt?new Date(`${newOffer.expiresAt}T23:59:59+05:30`).toISOString():undefined, // end of that day in IST (was UTC midnight = 05:30 AM IST)
              imageUrl:newOffer.imageUrl||'',
              isActive:true
            };
            await axios.post(`${BASE_URL}/offers/${tenantId}`,payload);
            setNewOffer({title:'',type:'percent_off',value:'',freeItem:'',code:'',minOrder:'',maxUses:'',perCustomerLimit:'',categoryId:'',happyStart:'',happyEnd:'',expiresAt:''});
            showNotif(`Offer "${payload.title}" created`);
            fetchOffers();
          }catch(err){showNotif(err.response?.data?.error||'Failed to create offer','error');}
        }} style={{padding:'10px 24px',background:'linear-gradient(135deg,#d3bfa2,#bda88a)',border:'none',color:'#0c0c0c',borderRadius:'8px',fontWeight:'900',fontSize:'0.7rem',cursor:'pointer',letterSpacing:'0.5px',display:'flex',alignItems:'center',gap:'6px'}}>
          <Tag size={12}/> CREATE OFFER
        </button>
      </div>
    </div>
 
    {(Array.isArray(offers) ? offers : []).length > 0 && (
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        {csvButton(() => downloadCsv('offers.csv', ['Offer', 'Active', 'Used', 'Discount given (\u20B9)', 'Expires'],
          (Array.isArray(offers) ? offers : []).map(o => [o.title, (o.isActive !== false && !(o.expiresAt && new Date(o.expiresAt).getTime() <= Date.now())) ? 'yes' : 'no', o.usageCount || 0, o.totalDiscount || 0, o.expiresAt ? istDate(o.expiresAt) : 'never'])), 'Export offer performance')}
      </div>
    )}

    {/* Offers grid */}
    {!mktReady.offers?(
      <SkelRows count={3} label="Loading offers" />
    ):(Array.isArray(offers)?offers:[]).length===0?(
      <div style={{textAlign:'center',padding:'50px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',borderRadius:'13px',border:'1px dashed rgba(211,191,162,0.12)'}}>
        <Tag size={26} color="#8a8a8a" style={{marginBottom:'12px'}}/>
        <div style={{color:'#8a8a8a',fontSize:'0.78rem',fontWeight:'700'}}>No offers yet — create one above</div>
      </div>
    ):(
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(min(100%, 280px), 1fr))',gap:'13px'}}>
        {(Array.isArray(offers)?offers:[]).map((offer,oi)=>(
          <motion.div key={offer._id} initial={{opacity:0,y:12}} animate={{opacity:offer.isActive?1:0.5,y:0}} whileHover={{y:-3}} transition={{duration:0.35,delay:Math.min(oi,8)*0.04}} style={{
            background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',
            border:`1px solid ${offer.isActive?'rgba(236,220,185,0.1)':'rgba(211,191,162,0.12)'}`,
            borderTop:`2px solid ${offer.isActive?'rgba(236,220,185,0.28)':'rgba(211,191,162,0.16)'}`,
            borderRadius:'13px',padding:'17px',opacity:offer.isActive?1:0.5,transition:'all 0.2s'
          }}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'10px'}}>
              <div>
                <div style={{fontSize:'0.85rem',fontWeight:'900',color:'#fff',marginBottom:'4px'}}>{offer.title}</div>
                {offer.code&&(
                  <span style={{fontSize:'0.62rem',fontWeight:'900',padding:'2px 9px',borderRadius:'5px',background:'rgba(217,200,166,0.07)',border:'1px solid rgba(217,200,166,0.15)',color:'#d9c8a6',fontFamily:'monospace'}}>{offer.code}</span>
                )}
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'5px',padding:'3px 8px',borderRadius:'6px',background:offer.isActive?'rgba(236,220,185,0.05)':'rgba(255,255,255,0.02)',border:`1px solid ${offer.isActive?'rgba(236,220,185,0.14)':'rgba(255,255,255,0.04)'}`}}>
                <div style={{width:'5px',height:'5px',borderRadius:'50%',background:offer.isActive?'#ecdcb9':'#171717'}}/>
                <span style={{fontSize:'0.48rem',fontWeight:'900',color:offer.isActive?'#ecdcb9':'#969696'}}>{offer.isActive?'ACTIVE':'PAUSED'}</span>
              </div>
            </div>
 
            <div style={{display:'flex',gap:'7px',marginBottom:'12px',flexWrap:'wrap',alignItems:'center'}}>
              <span style={{fontSize:'0.72rem',fontWeight:'900',color:'#d3bfa2',padding:'4px 10px',background:'rgba(211,191,162,0.06)',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'6px',fontFamily:'monospace'}}>
                {offer.type==='percent_off'?`${offer.value}% OFF`:offer.type==='fixed_off'?`₹${offer.value} OFF`:offer.type==='free_item'?`FREE: ${offer.freeItem||'Item'}`:`${offer.happyStart||'?'}–${offer.happyEnd||'?'}`}
              </span>
              {offer.minOrder>0&&<span style={{fontSize:'0.58rem',color:'#a6a6a6'}}>min ₹{offer.minOrder}</span>}
              {(offer.usageCount>0||offer.maxUses>0)&&(
                <span style={{fontSize:'0.58rem',color:'#b4b4b4',display:'flex',alignItems:'center',gap:'3px'}}><ShoppingCart size={9}/>{offer.usageCount||0}{offer.maxUses>0?` of ${offer.maxUses}`:''} used</span>
              )}
              {offer.expiresAt&&(
                <span style={{fontSize:'0.56rem',color:new Date(offer.expiresAt)<new Date()?'#c9aa88':'#b4b4b4',display:'flex',alignItems:'center',gap:'3px'}}>
                  <Clock size={8}/>{new Date(offer.expiresAt).toLocaleDateString('en-IN',{ timeZone: 'Asia/Kolkata',day:'numeric',month:'short'})}
                </span>
              )}
            </div>
 
            <div style={{display:'flex',gap:'6px'}}>
              <button type="button" onClick={async()=>{
                try{
await axios.patch(`${BASE_URL}/offers/${offer._id}`, {isActive:!offer.isActive, tenantId});
                  fetchOffers();
                  showNotif(`"${offer.title}" ${!offer.isActive?'activated':'paused'}`);
                }catch{showNotif('Update failed','error');}
              }} style={{flex:1,padding:'8px',background:offer.isActive?'#0d0d0d':'rgba(236,220,185,0.05)',border:offer.isActive?'1px solid rgba(211,191,162,0.16)':'1px solid rgba(236,220,185,0.16)',color:offer.isActive?'#a6a6a6':'#ecdcb9',borderRadius:'7px',fontSize:'0.6rem',fontWeight:'900',cursor:'pointer',transition:'all 0.15s'}}>
                {offer.isActive?'PAUSE':'ACTIVATE'}
              </button>
              <button type="button" onClick={()=>setConfirmModal({show:true,title:`Delete "${offer.title}"?`,subtitle:'This cannot be undone.',onConfirm:async()=>{try{await axios.delete(`${BASE_URL}/offers/${offer._id}`, { data: { tenantId } });
fetchOffers();showNotif(`"${offer.title}" deleted`);}catch{showNotif('Delete failed','error');}}})}
                style={{width:'34px',height:'34px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#969696',borderRadius:'7px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'all 0.15s'}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(201,170,136,0.25)';e.currentTarget.style.color='#c9aa88';}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.16)';e.currentTarget.style.color='#969696';}}><X size={12} /></button>
            </div>
          </motion.div>
        ))}
      </div>
    )}
  </motion.div>
  )}
 
  {/* ══════════════════════════════════════════════════
      SUB-TAB: CAMPAIGNS
  ══════════════════════════════════════════════════ */}
  {marketingSubTab === 'analytics' && (() => {
  const A = pushAnalytics, S = A?.summary, items = A?.items || [];
  const fmt = (n) => Number(n || 0).toLocaleString('en-IN');
  const kindLabel = { campaign: 'CAMPAIGN', announcement: 'MENU BANNER', offer: 'OFFER', winback: 'WIN-BACK', other: 'OTHER' };
  const GOLD = '#d3bfa2', IVORY = '#ecdcb9', MUTED = '#969696';
  const chip = (active) => ({
    padding: '6px 12px', borderRadius: '16px', cursor: 'pointer', fontSize: '0.56rem', fontWeight: 900, letterSpacing: '0.8px',
    background: active ? 'rgba(211,191,162,0.14)' : 'rgba(255,255,255,0.03)',
    border: `1px solid ${active ? 'rgba(211,191,162,0.35)' : 'rgba(255,255,255,0.07)'}`, color: active ? GOLD : MUTED
  });
  const stat = (label, value, sub) => (
    <div style={{ flex: '1 1 130px', minWidth: '120px', padding: '14px 14px 12px', borderRadius: '12px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(211,191,162,0.12)' }}>
      <div style={{ fontSize: '0.46rem', fontWeight: 900, letterSpacing: '1.2px', color: MUTED, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.5rem', fontWeight: 700, color: IVORY, margin: '6px 0 2px', lineHeight: 1 }}><RollText text={value} /></div>
      <div style={{ fontSize: '0.5rem', color: MUTED, fontWeight: 700 }}>{sub}</div>
    </div>
  );
  const bar = (pct, strong) => (
    <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
      <div style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: '100%', borderRadius: '3px', background: strong ? GOLD : 'rgba(211,191,162,0.45)', transition: 'width 0.4s' }} />
    </div>
  );
  const funnel = S ? [
    { label: 'Customers targeted', v: S.customersTargeted, hint: 'in the chosen segments' },
    { label: 'Devices reached',    v: S.devicesReached,    hint: 'one push per phone, however many customer records it has' },
    { label: 'Delivered',          v: S.delivered,         hint: 'notification was shown on the device' },
    { label: 'Clicked',            v: S.clicked,           hint: 'customer tapped the notification' },
  ] : [];
  const fMax = Math.max(1, ...funnel.map(f => f.v));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* header: crossed spoon & fork instead of a bell */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <img src="/pratyeksha-mark.png" alt="" style={{ width: '22px', height: '25px', objectFit: 'contain' }} />
        <div style={{ flex: 1, minWidth: '180px' }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.05rem', color: IVORY, fontWeight: 600 }}>Notification Analytics</div>
          <div style={{ fontSize: '0.52rem', color: MUTED, fontWeight: 700, marginTop: '2px' }}>Reach, delivery and clicks for every campaign, menu banner and offer push</div>
        </div>
        <button type="button" onClick={fetchPushAnalytics} disabled={pushLoading}
          style={{ ...chip(false), display: 'flex', alignItems: 'center', gap: '6px', opacity: pushLoading ? 0.6 : 1 }}>
          <RefreshCw size={11} style={{ animation: pushLoading ? 'spin 1s linear infinite' : 'none' }} /> REFRESH
        </button>
      </div>

      {/* filters */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        {[['all', 'ALL'], ['campaign', 'CAMPAIGNS'], ['announcement', 'MENU BANNERS'], ['offer', 'OFFERS'], ['winback', 'WIN-BACK']].map(([id, lb]) => (
          <button type="button" key={id} onClick={() => setPushKind(id)} style={chip(pushKind === id)}>{lb}</button>
        ))}
        <span style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
        {[7, 30, 90].map(d => (<button type="button" key={d} onClick={() => setPushDays(d)} style={chip(pushDays === d)}>{d} DAYS</button>))}
      </div>

      {!A && pushLoading && <SkelAnalytics />}
      {A?.error && !S && <div style={{ color: MUTED, fontSize: '0.7rem', padding: '30px', textAlign: 'center' }}>Could not load analytics. Tap REFRESH to try again.</div>}

      {S && (
        <>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {stat('Devices reached', fmt(S.devicesReached), `${fmt(S.customersTargeted)} customers targeted`)}
            {stat('Delivered', fmt(S.delivered), `${S.deliveredRate}% of reached`)}
            {stat('Clicked', fmt(S.clicked), `${S.ctr}% click rate · ${fmt(S.clickTotal)} taps`)}
            {stat('Dismissed', fmt(S.dismissed), 'swiped away')}
            {stat('Viewed in app', fmt(S.viewedInApp), 'banner / offer seen')}
            {stat('Broadcasts', fmt(S.broadcasts), `${fmt(S.pushes)} sends`)}
          </div>

          {/* funnel */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(211,191,162,0.1)' }}>
            <div style={{ fontSize: '0.5rem', fontWeight: 900, letterSpacing: '1.4px', color: GOLD, marginBottom: '12px' }}>ENGAGEMENT FUNNEL · LAST {A.days} DAYS</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              {funnel.map((f, i) => (
                <div key={f.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '5px' }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, color: IVORY }}>{f.label} <span style={{ color: MUTED, fontWeight: 600, fontSize: '0.5rem' }}>· {f.hint}</span></span>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', fontWeight: 700, color: GOLD }}>{fmt(f.v)}</span>
                  </div>
                  {bar((f.v / fMax) * 100, i === funnel.length - 1)}
                </div>
              ))}
            </div>
          </div>

          {/* per broadcast */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '0.5rem', fontWeight: 900, letterSpacing: '1.4px', color: GOLD }}>BY BROADCAST ({items.length})</div>
            {items.length === 0 && (
              <div style={{ padding: '36px 16px', textAlign: 'center', borderRadius: '12px', border: '1px dashed rgba(211,191,162,0.2)', color: MUTED, fontSize: '0.7rem' }}>
                Nothing sent in this period yet. Send a campaign, publish a menu banner or activate an offer and its results will appear here.
              </div>
            )}
            {items.map(it => (
              <div key={`${it.kind}-${it.refId}`} style={{ padding: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(211,191,162,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.44rem', fontWeight: 900, letterSpacing: '1px', padding: '3px 7px', borderRadius: '5px', background: 'rgba(211,191,162,0.12)', color: GOLD, border: '1px solid rgba(211,191,162,0.25)' }}>{kindLabel[it.kind] || 'OTHER'}</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: IVORY, flex: 1, minWidth: '120px' }}>{it.title || '(untitled)'}</span>
                  <span style={{ fontSize: '0.5rem', color: MUTED, fontWeight: 700 }}>
                    {new Date(it.lastSentAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                    {it.pushes > 1 ? ` · sent ×${it.pushes}` : ''}
                  </span>
                </div>
                {it.body && <div style={{ fontSize: '0.58rem', color: MUTED, marginBottom: '10px', lineHeight: 1.5 }}>{it.body}</div>}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: '10px' }}>
                  {[
                    ['REACHED', it.devicesReached, `of ${fmt(it.targetedCustomers)} customers`, it.targetedCustomers ? (it.devicesReached / it.targetedCustomers) * 100 : 0],
                    ['DELIVERED', it.delivered, `${it.deliveredRate}%`, it.deliveredRate],
                    ['CLICKED', it.clicked, `${it.ctr}% · ${fmt(it.clickTotal)} taps`, it.ctr],
                    ['DISMISSED', it.dismissed, 'swiped away', it.devicesReached ? (it.dismissed / it.devicesReached) * 100 : 0],
                    ['VIEWED IN APP', it.viewedInApp, `${fmt(it.viewTotal)} views`, 0],
                  ].map(([lb, v, sub, pc]) => (
                    <div key={lb}>
                      <div style={{ fontSize: '0.42rem', fontWeight: 900, letterSpacing: '1px', color: MUTED }}>{lb}</div>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1rem', fontWeight: 700, color: IVORY, margin: '3px 0 4px' }}>{fmt(v)}</div>
                      {lb !== 'VIEWED IN APP' && bar(pc, lb === 'CLICKED')}
                      <div style={{ fontSize: '0.46rem', color: MUTED, marginTop: '4px', fontWeight: 700 }}>{sub}</div>
                    </div>
                  ))}
                </div>
                {it.failedDevices > 0 && <div style={{ marginTop: '9px', fontSize: '0.48rem', color: '#b8a283', fontWeight: 800 }}>{fmt(it.failedDevices)} device{it.failedDevices > 1 ? 's' : ''} could not be reached (expired or revoked notification permission)</div>}
              </div>
            ))}
          </div>
          <div style={{ fontSize: '0.48rem', color: 'rgba(255,255,255,0.3)', lineHeight: 1.6 }}>
            Delivered and clicked are reported by each customer's phone when the notification appears or is tapped, so they can lag a little behind the send and exclude people who were offline. Updates automatically.
          </div>
        </>
      )}
    </div>
  );
})()}

{marketingSubTab === 'combos' && (
  <div key="combos-tab">
    <ComboBuilder tenantId={tenantId} menuItems={menuItems} notify={showNotif} />
  </div>
)}

{marketingSubTab === 'discovery' && (
  <div key="discovery-tab" style={{display:'flex',flexDirection:'column',gap:'20px'}}>
    <DiscoveryAnalytics load={loadDiscovery} previewUrl={`/?notrack=1`} />
  </div>
)}

{marketingSubTab === 'campaigns' && (
  <motion.div key="campaigns-tab" initial={false} animate={{opacity:1}} style={{display:'flex',flexDirection:'column',gap:'20px'}}>
 
    {(() => {
      const list = Array.isArray(campaigns) ? campaigns : [];
      if (list.length === 0) return null;
      return (
        <OpVisualGrid mb={0}>
          <OpBars title="Reach by campaign" sub={`${list.length} sent \u00B7 ${list.reduce((a, c) => a + (c.sentCount || 0), 0).toLocaleString('en-IN')} guests reached \u00B7 avg ${Math.round(list.reduce((a, c) => a + (c.sentCount || 0), 0) / list.length).toLocaleString('en-IN')}`} nameWidth={120}
            rows={list.slice(0, 6).map((c, i) => ({ label: c.title || c.name || c.subject || `Campaign ${i + 1}`, value: Number(c.sentCount) || 0 }))} />
        </OpVisualGrid>
      );
    })()}
 
    {/* Send campaign */}
    <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'16px',overflow:'hidden'}}>
      <div style={{padding:'15px 20px',borderBottom:'1px solid rgba(211,191,162,0.12)',background:'#070707',display:'flex',alignItems:'center',gap:'9px'}}>
        <Send size={13} color="#d3bfa2"/>
        <div>
          <div style={{fontSize:'0.58rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'2px'}}>{newCampaign.segment==='all'?'SEND CUSTOMER BROADCAST':'SEND PUSH CAMPAIGN'}</div>
          <div style={{fontSize:'0.52rem',color:'#969696',marginTop:'1px'}}>Push notification to customer segments who opted in</div>
        </div>
      </div>
      <div style={{padding:'18px 20px',display:'flex',flexDirection:'column',gap:'14px'}}>
 
        {/* Segment selector */}
        <div>
          <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'8px',textTransform:'uppercase'}}>Target Segment</div>
          <div style={{display:'flex',gap:'7px',flexWrap:'wrap'}}>
            {[
              {id:'all',     label:'Broadcast — All',   icon:<Users size={11}/>,       desc:'Every opted-in customer for this restaurant'},
              {id:'loyal',   label:'Loyal',            icon:<Star size={11}/>,        desc:'10+ visits'},
              {id:'at-risk', label:'At Risk',          icon:<AlertTriangle size={11}/>,desc:'2+ visits, none in the last 21 days'},
              {id:'new',     label:'New',              icon:<UserPlus size={11}/>,    desc:'Exactly 1 visit'},
            ].map(seg=>{
              const isActive=newCampaign.segment===seg.id;
              return(
                <button type="button" key={seg.id} onClick={()=>setNewCampaign(p=>({...p,segment:seg.id}))}
                  title={seg.desc}
                  style={{
                    display:'flex',alignItems:'center',gap:'6px',
                    padding:'8px 14px',borderRadius:'8px',cursor:'pointer',
                    border:isActive?'none':'1px solid rgba(211,191,162,0.16)',
                    background:isActive?'linear-gradient(135deg,#d3bfa2,#bda88a)':'#0d0d0d',
                    color:isActive?'#0c0c0c':'#a6a6a6',fontSize:'0.65rem',fontWeight:'900',transition:'all 0.15s'
                  }}>
                  {seg.icon}{seg.label}
                </button>
              );
            })}
          </div>
        </div>
 
        {/* Title */}
        <div>
          <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',textTransform:'uppercase'}}>Notification Title *</div>
          <input type="text" placeholder="e.g. Weekend Special"
            value={newCampaign.title} onChange={e=>setNewCampaign(p=>({...p,title:e.target.value}))}
            style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.82rem',fontWeight:'700',outline:'none',boxSizing:'border-box'}}/>
        </div>
 
        {/* Body */}
        <div>
          <div style={{fontSize:'0.48rem',color:'#a6a6a6',fontWeight:'900',letterSpacing:'0.8px',marginBottom:'6px',display:'flex',justifyContent:'space-between',textTransform:'uppercase'}}>
            <span>Message *</span><span style={{color:'#969696'}}>{newCampaign.body.length}/200</span>
          </div>
          <textarea rows={3} maxLength={200}
            placeholder="e.g. 20% off your next visit this weekend. Show this notification to our staff."
            value={newCampaign.body} onChange={e=>setNewCampaign(p=>({...p,body:e.target.value}))}
            style={{width:'100%',padding:'9px 12px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'8px',fontSize:'0.78rem',outline:'none',resize:'vertical',fontFamily:'inherit',lineHeight:1.5,boxSizing:'border-box'}}/>
        </div>
 
        <NotifImagePicker tenantId={tenantId} value={newCampaign.imageUrl||''} onChange={(u)=>setNewCampaign(p=>({...p,imageUrl:u}))} onError={(m)=>showNotif(m,'error')} hint="Appears as the large picture inside the push notification" />

        {/* Preview */}
        {(newCampaign.title||newCampaign.body)&&(
          <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'10px',padding:'12px'}}>
            <div style={{fontSize:'0.46rem',color:'#969696',fontWeight:'900',letterSpacing:'1px',marginBottom:'9px',textTransform:'uppercase'}}>Push Preview</div>
            <div style={{background:'#171717',borderRadius:'10px',padding:'12px 14px',display:'flex',alignItems:'flex-start',gap:'10px'}}>
              <img src="/notification-icon.png" alt="Pratyeksha" width={28} height={28} style={{borderRadius:'7px',flexShrink:0,display:'block'}} />
              <div>
                <div style={{fontSize:'0.72rem',fontWeight:'800',color:'#fff',marginBottom:'2px'}}>{newCampaign.title||'Notification title'}</div>
                <div style={{fontSize:'0.62rem',color:'#888',lineHeight:1.4}}>{newCampaign.body||'Your message here'}</div>
                <div style={{fontSize:'0.48rem',color:'#8a704d',fontWeight:'800',marginTop:'6px'}}>FROM: {tenantConfig?.name || tenantId}</div>
                <img loading="lazy" decoding="async" src={newCampaign.imageUrl||'/notif/campaign.jpg'} alt="" style={{width:'100%',maxWidth:260,aspectRatio:'2 / 1',objectFit:'cover',borderRadius:8,marginTop:8,display:'block'}} />
              </div>
            </div>
          </div>
        )}
 
        <button type="button" disabled={campaignSending} onClick={()=>{
          if(!newCampaign.title?.trim()||!newCampaign.body?.trim()){showNotif('Title and message are required','error');return;}
          const doSend=async()=>{
            if(campaignSending||pickupFiringRef.current.has('campaign'))return; // double-click pushed the campaign twice
            pickupFiringRef.current.add('campaign');
            setCampaignSending(true);
            try{
              await axios.post(`${BASE_URL}/campaigns/${tenantId}`, {
                title:        newCampaign.title.trim(),
                body:         newCampaign.body.trim(),
                segment:      newCampaign.segment || 'all',
                customPhones: newCampaign.customPhones || '',
                imageUrl:     newCampaign.imageUrl || '',
                sendNow:      true   // triggers actual push delivery in server
              });
              setNewCampaign({title:'',body:'',segment:'all',customPhones:''});
              showNotif('Campaign sent successfully!','success');
              fetchCampaigns();
            }catch(err){showNotif(err.response?.data?.error||'Failed to send','error');}
            finally{pickupFiringRef.current.delete('campaign');setCampaignSending(false);}
          };
          // A broadcast to every customer cannot be recalled; one mis-tap used to send it immediately.
          if((newCampaign.segment||'all')==='all'){
            setConfirmModal({show:true,title:'Send to ALL customers?',subtitle:'This push notification goes to every opted-in customer and cannot be recalled.',onConfirm:doSend});
          } else { doSend(); }
        }} style={{
          padding:'11px 24px',
          background:campaignSending?'#101010':'linear-gradient(135deg,#d3bfa2,#bda88a)',
          border:'none',color:campaignSending?'#969696':'#0c0c0c',
          borderRadius:'8px',fontWeight:'900',fontSize:'0.7rem',
          cursor:campaignSending?'not-allowed':'pointer',
          display:'flex',alignItems:'center',gap:'6px',letterSpacing:'0.5px',
          alignSelf:'flex-start',transition:'all 0.2s'
        }}>
          <Send size={12}/>{campaignSending?'SENDING…':newCampaign.segment==='all'?'SEND BROADCAST':'SEND CAMPAIGN'}
        </button>
      </div>
    </div>
 
    {/* Campaign history */}
    <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'14px',overflow:'hidden'}}>
      <div style={{padding:'13px 18px',borderBottom:'1px solid rgba(211,191,162,0.12)',background:'#070707',display:'flex',alignItems:'center',gap:'8px'}}>
        <Clock size={12} color="#8a704d"/>
        <div style={{fontSize:'0.56rem',color:'#8a704d',fontWeight:'900',letterSpacing:'1.5px'}}>SEND HISTORY</div>
        <span style={{marginLeft:'auto',fontSize:'0.52rem',color:'#969696'}}>{(Array.isArray(campaigns)?campaigns:[]).length} campaigns</span>
      </div>
      {!mktReady.campaigns?(
        <div style={{padding:'12px'}}><SkelRows count={3} label="Loading campaigns" /></div>
      ):(Array.isArray(campaigns)?campaigns:[]).length===0?(
        <div style={{textAlign:'center',padding:'40px',color:'#969696',fontSize:'0.72rem',fontWeight:'700'}}>No campaigns sent yet</div>
      ):(
        <div style={{padding:'12px',display:'flex',flexDirection:'column',gap:'8px'}}>
          {[...(Array.isArray(campaigns)?campaigns:[])].map((c,ci)=>( /* server already returns newest first; .reverse() put the oldest campaign on top */
            <motion.div key={c._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.3,delay:Math.min(ci,8)*0.04}} style={{display:'flex',alignItems:'flex-start',gap:'12px',padding:'12px',borderRadius:'9px',background:'#070707',border:'1px solid rgba(211,191,162,0.12)'}}>
              <div style={{width:'30px',height:'30px',borderRadius:'8px',flexShrink:0,background:'rgba(211,191,162,0.05)',border:'1px solid rgba(211,191,162,0.1)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <Send size={11} color="#8a704d"/>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'4px',gap:'8px'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'6px',flexWrap:'wrap'}}>
                    <span style={{fontSize:'0.82rem',fontWeight:'800',color:'#fff'}}>{c.title||'Campaign'}</span>
                    <span style={{fontSize:'0.52rem',fontWeight:'900',padding:'2px 8px',borderRadius:'5px',background:'rgba(211,191,162,0.07)',border:'1px solid rgba(211,191,162,0.12)',color:'#8a704d',textTransform:'uppercase'}}>{c.segment||'all'}</span>
                  </div>
                  <span style={{fontSize:'0.58rem',color:'#969696',display:'flex',alignItems:'center',gap:'3px',flexShrink:0,whiteSpace:'nowrap'}}><Users size={8}/>{c.sentCount||0} reached</span>
                </div>
                <div style={{fontSize:'0.68rem',color:'#b4b4b4',lineHeight:1.5,marginBottom:'5px'}}>{c.body||c.message||''}</div>
                {(c.sentCount||0)>0&&(
                  <div role="img" aria-label={`${c.sentCount} guests reached`} style={{height:'4px',borderRadius:'3px',background:'rgba(255,255,255,0.07)',overflow:'hidden',margin:'2px 0 8px'}}>
                    <motion.div initial={{scaleX:0}} animate={{scaleX:1}} transition={{duration:0.8,ease:[0.85,0,0.15,1],delay:Math.min(ci,8)*0.04}}
                      style={{height:'100%',width:`${Math.max(4,((c.sentCount||0)/Math.max(1,...(Array.isArray(campaigns)?campaigns:[]).map(x=>x.sentCount||0)))*100)}%`,background:'linear-gradient(90deg,#8a704d,#d3bfa2)',borderRadius:'3px',transformOrigin:'0 50%'}} />
                  </div>
                )}
                <div style={{display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap',fontSize:'0.54rem',color:'#969696'}}>
                  <span style={{color:'#8a704d',fontWeight:'800'}}>SENT BY: {c.tenantName || tenantConfig?.name || tenantId}</span>
                  <span>•</span>
                  <span>{new Date(c.createdAt||Date.now()).toLocaleString('en-IN',{ timeZone: 'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true})}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  </motion.div>
  )}
 
</motion.div>
  );
}
