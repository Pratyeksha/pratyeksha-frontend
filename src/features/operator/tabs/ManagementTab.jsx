// Operator screen "management". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import RollText from '../../../shared/ui/RollText.jsx';
import React from 'react';
import axios from 'axios';
import { motion } from 'motion/react';
import { Users, TableProperties, ClipboardList, CheckCircle2, UserRoundCog, Layers, Search, X, ChevronLeft, ChevronRight, Clock, CalendarCog, Calendar, RefreshCw, AlertTriangle } from 'lucide-react';
import { BASE_URL, calculateTenure } from '../operatorShared.jsx';

export default function ManagementTab({
  attendanceDate, attendanceLogs, changeMonth, fetchAttendanceForDate, fetchManagementData,
  filteredStaff, istTodayStr, ledgerSortConfig, liveFloorIntelligence, menuItems, monthlySalaryRecords,
  newStaff, pickupFiringRef, requestLedgerSort, rosterSearchQuery, setAttendanceDate, setConfirmModal,
  setNewStaff, setPayPassword, setPayPrompt, setRosterSearchQuery, showNotif, staff, tableCount,
  tenantId, viewDate
}) {
  return (
    <motion.div key="management" initial={false} animate={{opacity:1,y:0}} transition={{duration:0.4}}
  style={{display:'flex',flexDirection:'column',gap:'32px',paddingBottom:'100px',width:'100%'}}>
 
  {/* ── LIVE FLOOR INTELLIGENCE HUD ── */}
  <div style={{
    display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:'14px'
  }}>
    {[
      {
        label:'On Duty Now', icon:<Users size={16}/>,
val: new Set(attendanceLogs.filter(l=>l.date===istTodayStr&&l.clockIn&&!l.clockOut).map(l=>String(l.staffId))).size,
sub: (()=>{const ids=new Set(attendanceLogs.filter(l=>l.date===istTodayStr&&l.clockIn&&!l.clockOut).map(l=>String(l.staffId)));const on=staff.filter(s=>ids.has(String(s._id)));const c=on.filter(s=>s.role==='Chef').length, w=on.filter(s=>s.role==='Waiter').length; return `${c} ${c===1?'chef':'chefs'} · ${w} ${w===1?'waiter':'waiters'}`;})(), accent:'#d3bfa2'
      },
      {
        label:'Table Coverage', icon:<TableProperties size={16}/>,
        val:`${liveFloorIntelligence.coveredCount}/${tableCount}`,
        sub: liveFloorIntelligence.coveredList || 'No coverage data', accent:'#8a704d'
      },
      {
        label:'Staff on Roster', icon:<ClipboardList size={16}/>,
        val: staff.length,
        sub:`${staff.filter(s=>s.role==='Waiter').length}W · ${staff.filter(s=>s.role==='Chef').length}Ch · ${staff.filter(s=>s.role==='Manager').length}Mg`, accent:'#d3bfa2'
      },
      {
        label:'Today Attendance', icon:<CheckCircle2 size={16}/>,
        val: new Set(attendanceLogs.filter(l => l.date === istTodayStr && l.clockIn).map(l => String(l.staffId))).size,
        sub:'punched in today', accent:'#ecdcb9'
      },
    ].map((s,i)=>(
      <div key={i} style={{
        background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border:'1px solid rgba(211,191,162,0.12)',
        borderTop:`2px solid ${s.accent}22`,
        borderRadius:'14px', padding:'18px 20px',
        display:'flex', flexDirection:'column', gap:'10px'
      }}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div style={{
            width:'32px',height:'32px',borderRadius:'9px',
            background:`${s.accent}0d`,border:`1px solid ${s.accent}22`,
            display:'flex',alignItems:'center',justifyContent:'center',
            color:s.accent
          }}>{s.icon}</div>
          <span style={{fontSize:'0.5rem',color:'#969696',fontWeight:'900',letterSpacing:'1.5px',textTransform:'uppercase'}}>{s.label}</span>
        </div>
        <div>
          <div style={{fontSize:'1.7rem',fontWeight:'900',color:'#fff',lineHeight:1,fontFamily:'monospace'}}><RollText text={s.val} /></div>
          <div style={{fontSize:'0.58rem',color:'#a6a6a6',marginTop:'5px',fontWeight:'600'}}>{s.sub}</div>
        </div>
      </div>
    ))}
  </div>
 
  {/* ═══════════════════════════════════════════════════════
      SECTION A — WORKFORCE REGISTER TERMINAL
  ═══════════════════════════════════════════════════════ */}
  <div style={{
    background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border:'1px solid rgba(211,191,162,0.12)',
    borderRadius:'18px', overflow:'hidden'
  }}>
    {/* Section header */}
    <div style={{
      display:'flex',alignItems:'center',gap:'14px',
      padding:'20px 26px',
      borderBottom:'1px solid rgba(211,191,162,0.12)',
      background:'#070707'
    }}>
      <div style={{
        width:'36px',height:'36px',borderRadius:'10px',
        background:'rgba(211,191,162,0.06)',border:'1px solid rgba(211,191,162,0.14)',
        display:'flex',alignItems:'center',justifyContent:'center'
      }}>
        <UserRoundCog size={16} color="#d3bfa2"/>
      </div>
      <div style={{textAlign:'left'}}>
        <div style={{fontSize:'0.62rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'2.5px'}}>WORKFORCE REGISTER TERMINAL</div>
        <div style={{fontSize:'0.6rem',color:'#969696',marginTop:'2px',fontWeight:'600'}}>Enroll new staff — role, shift, table assignments, pay scale</div>
      </div>
    </div>
 
    <div style={{padding:'24px 26px'}}>
      {/* Main fields grid */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:'14px',marginBottom:'16px'}}>
        {[
          {l:'Full Name',k:'name',p:'e.g. Ramesh Pawar',t:'text'},
          {l:'Age',k:'age',p:'25',t:'number'},
          {l:'Contact',k:'contact',p:'9876543210',t:'text'},
          {l:'Monthly Salary (₹)',k:'baseSalary',p:'25,000',t:'number'}
        ].map(f=>(
          <div key={f.k}>
            <label style={{fontSize:'0.52rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'1px',marginBottom:'7px',display:'block',textTransform:'uppercase'}}>{f.l}</label>
            <input type={f.t} placeholder={f.p}
              style={{width:'100%',padding:'10px 13px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'9px',fontSize:'0.82rem',outline:'none',boxSizing:'border-box',fontWeight:'600'}}
              value={newStaff[f.k]} onChange={e=>setNewStaff(p => ({ ...p, [f.k]: e.target.value }))}/>
          </div>
        ))}
 
        {/* Role */}
        <div>
          <label style={{fontSize:'0.52rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'1px',marginBottom:'7px',display:'block',textTransform:'uppercase'}}>Role</label>
          <select
            style={{width:'100%',padding:'10px 13px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'9px',fontSize:'0.82rem',outline:'none',cursor:'pointer'}}
            value={newStaff.role} onChange={e=>setNewStaff(prev => ({...prev, role:e.target.value,assignedTables:[]}))}>
            {['Waiter','Chef','Manager','Cashier','Helper'].map(r=><option key={r} value={r}>{r}</option>)}
          </select>
        </div>
 
        {/* Shift */}
        <div>
          <label style={{fontSize:'0.52rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'1px',marginBottom:'7px',display:'block',textTransform:'uppercase'}}>Shift</label>
          <select
            style={{width:'100%',padding:'10px 13px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'9px',fontSize:'0.82rem',outline:'none',cursor:'pointer'}}
            value={newStaff.shiftType} onChange={e=>setNewStaff(p => ({ ...p, shiftType: e.target.value }))}>
            <option value="Day Shift">Day Shift</option>
            <option value="Night Shift">Night Shift</option>
            <option value="Both Shifts">Both Shifts</option>
          </select>
        </div>
 
        {/* Joining Date */}
        <div>
          <label style={{fontSize:'0.52rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'1px',marginBottom:'7px',display:'block',textTransform:'uppercase'}}>Joining Date</label>
          <input type="date"
            style={{width:'100%',padding:'10px 13px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'9px',fontSize:'0.82rem',outline:'none',colorScheme:'dark',cursor:'pointer',boxSizing:'border-box'}}
            value={newStaff.joiningDate} onChange={e=>setNewStaff(p => ({ ...p, joiningDate: e.target.value }))}/>
        </div>
      </div>
 
      {/* Table assignments — Waiter only */}
      {newStaff.role==='Waiter' && (
        <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}}
          style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'12px',padding:'16px',marginBottom:'16px'}}>
          <div style={{fontSize:'0.52rem',color:'#8a704d',fontWeight:'900',letterSpacing:'1px',marginBottom:'12px',textTransform:'uppercase'}}>Table Assignments</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:'7px'}}>
            {Array.from({length:tableCount},(_,i)=>(i+1).toString()).map(t=>{
              const isSel=newStaff.assignedTables.includes(t);
              return (
                <button key={t} type="button"
                  onClick={()=>setNewStaff(prev => ({...prev, assignedTables:isSel?prev.assignedTables.filter(x=>x!==t):[...prev.assignedTables,t]}))}
                  style={{
                    padding:'7px 14px',borderRadius:'7px',border:'none',fontSize:'0.65rem',fontWeight:'900',cursor:'pointer',transition:'all 0.15s',
                    background:isSel?'linear-gradient(135deg,#8a704d,#d3bfa2)':'#101010',
                    color:isSel?'#0c0c0c':'#a6a6a6'
                  }}>T{t}</button>
              );
            })}
          </div>
          {newStaff.assignedTables.length>0 && (
            <div style={{fontSize:'0.58rem',color:'#b4b4b4',marginTop:'8px'}}>
              Assigned: {newStaff.assignedTables.map(t=>`T${t}`).join(', ')}
            </div>
          )}
        </motion.div>
      )}
 
      {/* Chef cuisine specializations */}
      {newStaff.role==='Chef' && (
        <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}}
          style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'12px',padding:'16px',marginBottom:'16px'}}>
          <div style={{fontSize:'0.52rem',color:'#8a704d',fontWeight:'900',letterSpacing:'1px',marginBottom:'12px',textTransform:'uppercase'}}>Cuisine Specialization</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:'7px'}}>
            {[...new Set(menuItems.map(item=>item.categoryId))].filter(Boolean).map(catId=>{
              const currentSel=newStaff.cookingRole?newStaff.cookingRole.split(', '):[];
              const isChecked=currentSel.includes(catId);
              const displayName=catId.replace(/^cat_/i,'').replace(/_/g,' ');
              return (
                <button key={catId} type="button" onClick={()=>{
                  const updated=isChecked?currentSel.filter(c=>c!==catId):[...currentSel,catId];
                  setNewStaff(prev => ({...prev, cookingRole:updated.join(', ')}));
                }} style={{
                  padding:'6px 14px',borderRadius:'6px',fontSize:'0.62rem',fontWeight:'900',
                  border:isChecked?'none':'1px solid rgba(211,191,162,0.16)',cursor:'pointer',transition:'all 0.15s',
                  background:isChecked?'#d3bfa2':'#101010',color:isChecked?'#0c0c0c':'#b4b4b4'
                }}>
                  {displayName.toUpperCase()}
                </button>
              );
            })}
          </div>
          {newStaff.cookingRole && (
            <div style={{fontSize:'0.58rem',color:'#8a704d',marginTop:'8px',fontWeight:'700'}}>
              Specializes in: {newStaff.cookingRole.split(', ').map(c=>c.replace(/^cat_/i,'').replace(/_/g,' ')).join(' · ')}
            </div>
          )}
        </motion.div>
      )}
 
      {/* Address + Submit */}
      <div style={{display:'flex',gap:'14px',alignItems:'flex-end'}}>
        <div style={{flex:1}}>
          <label style={{fontSize:'0.52rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'1px',marginBottom:'7px',display:'block',textTransform:'uppercase'}}>Residential Address</label>
          <input type="text" placeholder="Full residential address"
            style={{width:'100%',padding:'10px 13px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.16)',color:'#fff',borderRadius:'9px',fontSize:'0.78rem',outline:'none',boxSizing:'border-box'}}
            value={newStaff.address} onChange={e=>setNewStaff(p => ({ ...p, address: e.target.value }))}/>
        </div>
        <button type="button" onClick={async(ev)=>{
          if(!newStaff.name||!newStaff.contact||!newStaff.baseSalary) return showNotif('Fill all required fields','error');
          if(!(Number(newStaff.baseSalary)>0)) return showNotif('Enter a valid monthly salary','error'); // a negative / non-numeric salary was accepted and broke payroll totals
          const enrollBtn=ev.currentTarget; if(enrollBtn.dataset.busy) return; enrollBtn.dataset.busy='1';
          try {
            const res=await axios.post(`${BASE_URL}/staff/register`,{...newStaff,tenantId,age:newStaff.age===''?undefined:Number(newStaff.age),baseSalary:Number(newStaff.baseSalary)});
            if(newStaff.role==='Waiter'&&newStaff.assignedTables.length>0){
              // If only the table assignment failed the staff member already exists: the generic "Failed to enroll" made operators
              // register them again (duplicate roster entry).
              try { await axios.put(`${BASE_URL}/staff/floor-map`,{tenantId,staffId:res.data.member._id,assignedTables:newStaff.assignedTables}); }
              catch { showNotif(`${newStaff.name} enrolled, but table assignment failed — assign tables from the roster`,'error'); }
            }
            showNotif(`${newStaff.name} enrolled`,'success');
            const istResetDate=(()=>{const d=new Date(Date.now() + 330 * 60000) /* IST wall-clock as UTC fields: re-parsing toLocaleString as local time gave yesterday's date 00:00-05:30 IST */;return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');})();
            setNewStaff({name:'',role:'Waiter',age:'',contact:'',address:'',shiftType:'Day Shift',joiningDate:istResetDate,baseSalary:'',assignedTables:[],cookingRole:''});
            fetchManagementData();
          } catch (err) { showNotif(err?.response?.data?.error || 'Failed to enroll', 'error'); }
          finally { delete enrollBtn.dataset.busy; }
        }} style={{
          padding:'10px 28px',
          background:'linear-gradient(135deg,#d3bfa2,#bda88a)',
          border:'none',color:'#0c0c0c',borderRadius:'10px',
          fontSize:'0.72rem',fontWeight:'900',cursor:'pointer',
          whiteSpace:'nowrap',letterSpacing:'0.5px',flexShrink:0
        }}>AUTHORIZE ROSTER</button>
      </div>
    </div>
  </div>
 
  {/* ═══════════════════════════════════════════════════════
      SECTION B — ROSTER REGISTRY TABLE
  ═══════════════════════════════════════════════════════ */}
  <div style={{
    background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border:'1px solid rgba(211,191,162,0.12)',
    borderRadius:'18px', overflow:'hidden'
  }}>
    {/* Header */}
    <div style={{
      display:'flex',alignItems:'center',justifyContent:'space-between',
      padding:'18px 26px', borderBottom:'1px solid rgba(211,191,162,0.12)',
      background:'#070707', gap:'16px', flexWrap:'wrap'
    }}>
      <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
        <Layers size={16} color="#d3bfa2"/>
        <div>
          <div style={{fontSize:'0.62rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'2px'}}>ROSTER REGISTRY</div>
          <div style={{fontSize:'0.58rem',color:'#969696',marginTop:'1px'}}>{filteredStaff.length} staff members</div>
        </div>
      </div>
      <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
        {/* Search */}
        <div style={{display:'flex',alignItems:'center',gap:'8px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'8px',padding:'8px 13px'}}>
          <Search size={12} color="#969696"/>
          <input type="text" placeholder="Filter by name..."
            style={{background:'transparent',border:'none',color:'#fff',outline:'none',fontSize:'0.72rem',width:'160px'}}
            value={rosterSearchQuery} onChange={e=>setRosterSearchQuery(e.target.value)}/>
          {rosterSearchQuery && <button type="button" onClick={()=>setRosterSearchQuery('')} style={{background:'transparent',border:'none',color:'#969696',cursor:'pointer',padding:0,display:'flex'}}><X size={11}/></button>}
        </div>
        {/* Month nav */}
        <div style={{display:'flex',alignItems:'center',gap:'8px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'8px',padding:'6px 12px'}}>
          <button type="button" onClick={()=>changeMonth(-1)} style={{background:'transparent',border:'none',color:'#a6a6a6',cursor:'pointer',display:'flex',alignItems:'center',padding:'2px'}}><ChevronLeft size={13}/></button>
          <span style={{fontSize:'0.7rem',fontWeight:'900',color:'#d3bfa2',minWidth:'80px',textAlign:'center'}}>
            {viewDate.toLocaleString('default',{month:'short',year:'numeric'}).toUpperCase()}
          </span>
          <button type="button" onClick={()=>changeMonth(1)} style={{background:'transparent',border:'none',color:'#a6a6a6',cursor:'pointer',display:'flex',alignItems:'center',padding:'2px'}}><ChevronRight size={13}/></button>
        </div>
      </div>
    </div>
 
    {/* Table */}
    <div style={{overflowX:'auto'}} className="custom-scroll">
      <table style={{width:'100%',borderCollapse:'collapse'}}>
        <thead>
          <tr style={{background:'#070707',fontSize:'0.52rem',color:'#969696',letterSpacing:'1.2px',textTransform:'uppercase'}}>
            {[
              ['name','Staff Member'],['','Assignments'],['','Shift'],
              ['monthlyAttendance','Attendance',true],['joiningDate','Tenure'],
              ['baseSalary','Salary'],['','Payroll'],['','Actions']
            ].map(([k,l,center],i)=>(
              <th key={i} onClick={k?()=>requestLedgerSort(k):undefined}
                style={{
                  padding:'12px 16px',textAlign:center?'center':'left',
                  cursor:k?'pointer':'default',fontWeight:'900',
                  color:ledgerSortConfig.key===k?'#d3bfa2':'#969696',
                  borderBottom:'1px solid rgba(211,191,162,0.12)',
                  whiteSpace:'nowrap'
                }}>
                {l} {ledgerSortConfig.key===k&&(ledgerSortConfig.direction==='asc'?'↑':'↓')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredStaff.length>0 ? ['Chef','Waiter','Manager','Cashier','Helper'].map(role=>{
            const bucket=filteredStaff.filter(m=>(m.role||'Helper')===role);
            if(!bucket.length) return null;
            return (
              <React.Fragment key={role}>
                <tr>
                  <td colSpan="8" style={{padding:'8px 16px',background:'#070707',borderBottom:'1px solid rgba(211,191,162,0.12)',borderTop:'1px solid rgba(211,191,162,0.12)'}}>
                    <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                      <span style={{width:'3px',height:'14px',background:'#d3bfa2',borderRadius:'2px',flexShrink:0}}/>
                      <span style={{fontSize:'0.55rem',fontWeight:'900',color:'#8a704d',letterSpacing:'1.5px'}}>{role.toUpperCase()}S ({bucket.length})</span>
                    </div>
                  </td>
                </tr>
                {bucket.map(m=>{
                  const prefix=viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
                  const days=new Set(attendanceLogs.filter(l=>(l.staffId===m._id||l.staffId?.toString()===m._id?.toString())&&l.date?.startsWith(prefix)).map(l=>l.date)).size;
                  const pureName=m.name.includes(' (')?m.name.split(' (')[0]:m.name;
                  const staffLogs=attendanceLogs.filter(l=>(l.staffId===m._id||l.staffId?.toString()===m._id?.toString())&&l.date?.startsWith(prefix)&&l.clockIn&&l.clockOut);
                  const totalHrs=staffLogs.reduce((a,l)=>a+(l.totalWorkingHours||0),0);
                  const overtimeHrs=Math.max(0,totalHrs-(days*8));
                  return (
                    <tr key={m._id} style={{borderBottom:'1px solid rgba(211,191,162,0.12)',transition:'background 0.15s'}}
                      onMouseEnter={e=>e.currentTarget.style.background='#0d0d0d'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
 
                      {/* Staff name */}
                      <td style={{padding:'14px 16px'}}>
                        <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                          <div style={{
                            width:'32px',height:'32px',borderRadius:'8px',
                            background:'rgba(211,191,162,0.05)',border:'1px solid rgba(211,191,162,0.1)',
                            display:'flex',alignItems:'center',justifyContent:'center',
                            fontSize:'0.72rem',fontWeight:'900',color:'#8a704d',flexShrink:0
                          }}>
                            {pureName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{fontSize:'0.8rem',fontWeight:'800',color:'#fff'}}>{pureName}</div>
                            <div style={{fontSize:'0.58rem',color:'#a6a6a6',marginTop:'1px'}}>
                              {m.role}{m.age?` · ${m.age}y`:''}
                              {m.contact&&<span style={{color:'#969696'}}> · {m.contact}</span>}
                            </div>
                          </div>
                        </div>
                      </td>
 
                      {/* Assignments */}
                      <td style={{padding:'14px 8px',maxWidth:'160px'}}>
                        {m.role==='Waiter'&&m.assignedTables?.length>0?(
                          <div style={{display:'flex',flexWrap:'wrap',gap:'3px'}}>
                            {m.assignedTables.map(t=>(
                              <span key={t} style={{fontSize:'0.58rem',padding:'2px 6px',background:'linear-gradient(160deg, rgba(255,255,255,0.06), rgba(255,255,255,0.016)), #0b0b0b',border:'1px solid rgba(211,191,162,0.16)',borderRadius:'4px',color:'#888',fontFamily:'monospace'}}>T{t}</span>
                            ))}
                          </div>
                        ):m.role==='Chef'&&m.cookingRole?(
                          <div style={{display:'flex',flexWrap:'wrap',gap:'3px'}}>
                            {m.cookingRole.split(', ').filter(Boolean).map((cat,i)=>(
                              <span key={i} style={{fontSize:'0.55rem',padding:'2px 7px',background:'rgba(211,191,162,0.05)',border:'1px solid rgba(211,191,162,0.1)',borderRadius:'4px',color:'#8a704d',fontWeight:'800'}}>
                                {cat.replace(/^cat_/i,'').replace(/_/g,' ')}
                              </span>
                            ))}
                          </div>
                        ):(
                          <span style={{fontSize:'0.62rem',color:'#969696'}}>—</span>
                        )}
                      </td>
 
                      {/* Shift */}
                      <td style={{padding:'14px 8px'}}>
                        <span style={{
                          display:'inline-flex',alignItems:'center',gap:'5px',
                          fontSize:'0.62rem',fontWeight:'800',
                          color:m.shiftType==='Night Shift'?'#8a704d':'#d3bfa2',
                          padding:'3px 9px',borderRadius:'6px',
                          background:m.shiftType==='Night Shift'?'rgba(138,112,77,0.07)':'rgba(211,191,162,0.05)',
                          border:`1px solid ${m.shiftType==='Night Shift'?'rgba(138,112,77,0.15)':'rgba(211,191,162,0.1)'}`
                        }}>
                          <Clock size={9}/>{m.shiftType?.replace(' Shift','') || 'Day'}
                        </span>
                      </td>
 
                      {/* Attendance */}
                      <td style={{padding:'14px 8px',textAlign:'center'}}>
                        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'3px'}}>
                          <span style={{
                            fontSize:'0.8rem',fontWeight:'900',color:'#fff',
                            fontFamily:'monospace'
                          }}>{days}<span style={{fontSize:'0.55rem',color:'#a6a6a6',marginLeft:'3px'}}>days</span></span>
                          {overtimeHrs>0&&(
                            <span style={{fontSize:'0.52rem',fontWeight:'900',color:'#b8a283',background:'rgba(184,162,131,0.08)',padding:'1px 6px',borderRadius:'4px',border:'1px solid rgba(184,162,131,0.2)'}}>
                              +{overtimeHrs.toFixed(1)}h OT
                            </span>
                          )}
                        </div>
                      </td>
 
                      {/* Tenure */}
                      <td style={{padding:'14px 8px'}}>
                        <span style={{fontSize:'0.68rem',color:'#b4b4b4',fontWeight:'600'}}>{calculateTenure(m.joiningDate)}</span>
                      </td>
 
                      {/* Salary */}
                      <td style={{padding:'14px 8px'}}>
                        <span style={{fontSize:'0.8rem',fontWeight:'900',color:'#d3bfa2',fontFamily:'monospace'}}>
                          ₹{Number(m.baseSalary).toLocaleString()}
                        </span>
                        <span style={{fontSize:'0.55rem',color:'#969696',display:'block'}}>per month</span>
                      </td>
 
                      {/* Payroll */}
                      <td style={{padding:'14px 8px'}}>
                        {(()=>{
                          const istNow=new Date(new Date().getTime()+330*60*1000);
                          const selectedMonthDate=new Date(viewDate.getFullYear(),viewDate.getMonth(),1);
                          const currentMonthDate=new Date(istNow.getUTCFullYear(),istNow.getUTCMonth(),1);
                          const isFutureMonth=selectedMonthDate>currentMonthDate;
                          const monthStr=viewDate.getFullYear()+'-'+String(viewDate.getMonth()+1).padStart(2,'0');
                          if(isFutureMonth) return (
                            <span style={{fontSize:'0.6rem',padding:'4px 9px',borderRadius:'6px',fontWeight:'900',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',color:'#8a8a8a',border:'1px solid rgba(211,191,162,0.12)',display:'inline-block'}}>PENDING</span>
                          );
                          const salRecord=monthlySalaryRecords.find(r=>(r.staffId===m._id||r.staffId?.toString()===m._id?.toString())&&r.monthStr===monthStr);
                          if(salRecord?.paidAt||salRecord?.status==='Paid') return (
                            <div>
                              <span style={{fontSize:'0.6rem',padding:'4px 9px',borderRadius:'6px',fontWeight:'900',background:'rgba(236,220,185,0.07)',color:'#ecdcb9',border:'1px solid rgba(236,220,185,0.18)',display:'inline-flex',alignItems:'center',gap:'4px'}}>
                                <CheckCircle2 size={9}/>PAID
                              </span>
                              <div style={{fontSize:'0.52rem',color:'#969696',marginTop:'3px'}}>
                                ₹{Number(salRecord.netSalary||m.baseSalary).toLocaleString()}
                              </div>
                            </div>
                          );
                          return (
                            <button type="button" onClick={async()=>{
                              const istNow2=new Date(new Date().getTime()+330*60*1000);
                              const currentMonthStr=istNow2.getUTCFullYear()+'-'+String(istNow2.getUTCMonth()+1).padStart(2,'0');
                              if(monthStr>currentMonthStr){showNotif('Cannot pay future month','error');return;}
                              const monthLogs=attendanceLogs.filter(l=>(l.staffId===m._id||l.staffId?.toString()===m._id?.toString())&&l.date?.startsWith(monthStr));
                              const workDays=[...new Set(monthLogs.map(l=>l.date))].length;
                              const perDay=Number(m.baseSalary)/26;
                              // 30/31 attended days of a /26 per-day rate paid MORE than the monthly salary; pay is capped at the base salary.
                              const net=Math.min(Math.round(Number(m.baseSalary)||0),Math.round(perDay*workDays));
                              // No attendance rows (not recorded, or the month failed to load) would have recorded a ₹0 salary as PAID.
                              if(workDays===0||net<=0){showNotif('No attendance found for this month — nothing to pay yet','error');return;}
                              setPayPassword('');
                              setPayPrompt({ staffId: m._id, name: pureName, monthStr, monthLabel: viewDate.toLocaleString('default',{month:'long'}), workDays, estimate: net, base: Number(m.baseSalary) || 0 });
                            }} style={{
                              padding:'5px 11px',borderRadius:'7px',cursor:'pointer',
                              fontSize:'0.6rem',fontWeight:'900',
                              border:'1px solid rgba(184,162,131,0.25)',
                              background:'rgba(184,162,131,0.07)',color:'#b8a283'
                            }}>PAY NOW</button>
                          );
                        })()}
                      </td>
 
                      {/* Actions */}
                      <td style={{padding:'14px 8px'}}>
                        <button type="button" onClick={()=>setConfirmModal({
                          show:true,title:`Remove ${pureName}?`,
                          subtitle:'This will permanently remove the staff member.',
                          onConfirm:async()=>{
try { await axios.delete(`${BASE_URL}/staff/remove/${m._id}`, { data: { tenantId } }); } catch (err) { showNotif(err?.response?.data?.error || 'Could not remove staff member', 'error'); return; }
                            showNotif(`${pureName} removed`);
                            fetchManagementData();
                          }
                        })} style={{
                          width:'30px',height:'30px',background:'transparent',
                          border:'1px solid rgba(211,191,162,0.12)',color:'#969696',borderRadius:'7px',
                          cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',
                          transition:'all 0.15s'
                        }}
                          onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(201,170,136,0.3)';e.currentTarget.style.color='#c9aa88';}}
                          onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.12)';e.currentTarget.style.color='#969696';}}>
                          <X size={12}/>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            );
          }) : (
            <tr><td colSpan="8" style={{padding:'50px',textAlign:'center',color:'#8a8a8a',fontSize:'0.78rem'}}>
              {rosterSearchQuery?`No staff matching "${rosterSearchQuery}"`:'No staff enrolled yet'}
            </td></tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
 
  {/* ═══════════════════════════════════════════════════════
      SECTION C — ATTENDANCE TERMINAL (side-by-side layout)
  ═══════════════════════════════════════════════════════ */}
  <div style={{
    background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909', border:'1px solid rgba(211,191,162,0.12)',
    borderRadius:'18px', overflow:'hidden'
  }}>
    {/* Header */}
    <div style={{
      display:'flex',alignItems:'center',justifyContent:'space-between',
      padding:'18px 26px', borderBottom:'1px solid rgba(211,191,162,0.12)',
      background:'#070707', gap:'16px', flexWrap:'wrap'
    }}>
      <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
        <CalendarCog size={16} color="#d3bfa2"/>
        <div>
          <div style={{fontSize:'0.62rem',color:'#d3bfa2',fontWeight:'900',letterSpacing:'2px'}}>ATTENDANCE TERMINAL</div>
          <div style={{fontSize:'0.58rem',color:'#969696',marginTop:'1px'}}>Clock in/out · Session logs · Overtime detection</div>
        </div>
      </div>
      {/* Date picker */}
      <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'8px',padding:'6px 13px'}}>
          <Calendar size={12} color="#8a704d"/>
          <input type="date" value={attendanceDate}
            onChange={e=>{setAttendanceDate(e.target.value);fetchAttendanceForDate(e.target.value);}}
            style={{background:'transparent',border:'none',color:'#fff',outline:'none',fontSize:'0.75rem',fontWeight:'700',colorScheme:'dark',cursor:'pointer'}}/>
        </div>
        <button type="button" onClick={()=>fetchAttendanceForDate(attendanceDate)}
          style={{width:'34px',height:'34px',background:'transparent',border:'1px solid rgba(211,191,162,0.12)',color:'#a6a6a6',borderRadius:'8px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'all 0.15s'}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.25)';e.currentTarget.style.color='#d3bfa2';}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.12)';e.currentTarget.style.color='#a6a6a6';}}>
          <RefreshCw size={13}/>
        </button>
      </div>
    </div>
 
    {/* Quick stats row */}
    {(()=>{
      const dayLogs=attendanceLogs.filter(l=>l.date===attendanceDate);
      const presentStaffIds=[...new Set(dayLogs.map(l=>l.staffId?.toString()))];
      const onDuty=dayLogs.filter(l=>l.clockIn&&!l.clockOut).length;
      const completedToday=dayLogs.filter(l=>l.clockIn&&l.clockOut).length;
      const absent=staff.length-presentStaffIds.length;
      return (
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',borderBottom:'1px solid rgba(211,191,162,0.12)'}}>
          {[
            {l:'Present',v:presentStaffIds.length,c:'#d3bfa2'},
            {l:'On Duty',v:onDuty,c:'#ecdcb9'},
            {l:'Completed',v:completedToday,c:'#8a704d'},
            {l:'Absent',v:Math.max(0,absent),c:'#b4b4b4'},
          ].map((s,i)=>(
            <div key={i} style={{
              padding:'14px 20px',
              borderRight:i<3?'1px solid rgba(211,191,162,0.12)':'none',
              textAlign:'center'
            }}>
              <div style={{fontSize:'1.4rem',fontWeight:'900',color:s.c,fontFamily:'monospace'}}><RollText text={s.v} /></div>
              <div style={{fontSize:'0.52rem',color:'#969696',fontWeight:'900',letterSpacing:'1px',marginTop:'3px'}}>{s.l.toUpperCase()}</div>
            </div>
          ))}
        </div>
      );
    })()}
 
    {/* Staff cards grid */}
    <div style={{padding:'20px 24px'}}>
      {['Chef','Waiter','Manager','Cashier','Helper'].map(role=>{
        const roleStaff=filteredStaff.filter(m=>m.role===role);
        if(!roleStaff.length) return null;
        return (
          <div key={role} style={{marginBottom:'24px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'14px'}}>
              <span style={{width:'3px',height:'14px',background:'#8a704d',borderRadius:'2px'}}/>
              <span style={{fontSize:'0.55rem',fontWeight:'900',color:'#b4b4b4',letterSpacing:'1.5px'}}>{role.toUpperCase()}S ({roleStaff.length})</span>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(min(100%, 280px), 1fr))',gap:'12px'}}>
              {roleStaff.map(m=>{
                const dayLogs=attendanceLogs.filter(l=>l.date===attendanceDate&&(l.staffId===m._id||l.staffId?.toString()===m._id?.toString())).sort((a,b)=>new Date(a.clockIn)-new Date(b.clockIn));
                const activeLogs=dayLogs.filter(l=>l.clockIn&&!l.clockOut);
                const completedLogs=dayLogs.filter(l=>l.clockIn&&l.clockOut);
                const totalHoursToday=completedLogs.reduce((a,l)=>a+(l.totalWorkingHours||0),0);
                const isCurrentlyClockedIn=activeLogs.length>0;
                const hasAnyPunch=dayLogs.length>0;
                const latestActiveLog=activeLogs[activeLogs.length-1];
                const name=m.name.includes(' (')?m.name.split(' (')[0]:m.name;
                let statusLabel='Not punched'; let statusColor='#969696';
                if(isCurrentlyClockedIn){statusLabel='On duty';statusColor='#ecdcb9';}
                else if(completedLogs.length>0){statusLabel=`Done · ${totalHoursToday.toFixed(1)}h`;statusColor='#8a704d';}
                return (
                  <div key={m._id} style={{
                    padding:'14px',borderRadius:'12px',background:'#070707',
                    border:isCurrentlyClockedIn?'1px solid rgba(236,220,185,0.15)':completedLogs.length>0?'1px solid rgba(138,112,77,0.12)':'1px solid #0f0f0f',
                    transition:'all 0.2s'
                  }}>
                    {/* Header */}
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'10px'}}>
                      <div style={{display:'flex',alignItems:'center',gap:'9px'}}>
                        <div style={{
                          width:'30px',height:'30px',borderRadius:'8px',flexShrink:0,
                          background:isCurrentlyClockedIn?'rgba(236,220,185,0.08)':'rgba(255,255,255,0.03)',
                          border:`1px solid ${isCurrentlyClockedIn?'rgba(236,220,185,0.2)':'rgba(211,191,162,0.12)'}`,
                          display:'flex',alignItems:'center',justifyContent:'center',
                          fontSize:'0.68rem',fontWeight:'900',
                          color:isCurrentlyClockedIn?'#ecdcb9':'#969696'
                        }}>{name.charAt(0).toUpperCase()}</div>
                        <div>
                          <div style={{fontSize:'0.78rem',fontWeight:'800',color:'#fff'}}>{name}</div>
                          <div style={{fontSize:'0.58rem',color:statusColor,fontWeight:'700',marginTop:'1px'}}>{statusLabel}</div>
                        </div>
                      </div>
                      <button type="button"
                        onClick={async()=>{
                          // Double-tap clocked a person in twice (two open sessions); errors were silent.
                          const busyKey=`clock-${m._id}`;
                          if(pickupFiringRef.current.has(busyKey)) return;
                          pickupFiringRef.current.add(busyKey);
                          try{
                            if(!isCurrentlyClockedIn){
                              await axios.post(`${BASE_URL}/staff/attendance/clock-in`,{tenantId,staffId:m._id});
                            } else {
                              await axios.patch(`${BASE_URL}/staff/attendance/clock-out/${latestActiveLog._id}`, { tenantId });
                            }
                          }catch(err){ showNotif(err.response?.data?.error||'Clock action failed','error'); }
                          finally{ pickupFiringRef.current.delete(busyKey); }
                          fetchAttendanceForDate(attendanceDate);
                        }}
                        style={{
                          background:isCurrentlyClockedIn?'rgba(138,112,77,0.1)':'rgba(211,191,162,0.9)',
                          color:isCurrentlyClockedIn?'#8a704d':'#0c0c0c',
                          border:isCurrentlyClockedIn?'1px solid rgba(138,112,77,0.25)':'none',
                          padding:'7px 14px',borderRadius:'7px',
                          fontSize:'0.6rem',fontWeight:'900',cursor:'pointer',
                          whiteSpace:'nowrap',flexShrink:0,transition:'all 0.15s'
                        }}>
                        {isCurrentlyClockedIn?'Clock Out':'Clock In'}
                      </button>
                    </div>
 
                    {/* Session log */}
                    {dayLogs.length>0&&(
                      <div style={{display:'flex',flexDirection:'column',gap:'4px'}}>
                        {dayLogs.map((log,idx)=>{
                          const inTime=log.clockIn?new Date(log.clockIn).toLocaleTimeString('en-IN',{ timeZone: 'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true}):'—';
                          const outTime=log.clockOut?new Date(log.clockOut).toLocaleTimeString('en-IN',{ timeZone: 'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true}):null;
                          const hrs=log.totalWorkingHours;
                          return (
                            <div key={log._id} style={{
                              display:'flex',alignItems:'center',gap:'7px',
                              padding:'5px 8px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',borderRadius:'6px',border:'1px solid rgba(211,191,162,0.12)'
                            }}>
                              <span style={{fontSize:'0.5rem',color:'#969696',fontWeight:'900',minWidth:'16px',fontFamily:'monospace'}}>#{idx+1}</span>
                              <span style={{fontSize:'0.62rem',color:'#d3bfa2',fontWeight:'700',fontFamily:'monospace'}}>{inTime}</span>
                              {log.autoClosed && <span title="No clock-out was recorded. Closed automatically after 12 hours. Correct the hours." style={{fontSize:'0.5rem',color:'#b8a283',fontWeight:'900',letterSpacing:'0.8px',border:'1px solid rgba(184,162,131,0.45)',borderRadius:'5px',padding:'2px 6px'}}>AUTO-CLOSED · REVIEW</span>}
                              <span style={{fontSize:'0.5rem',color:'#969696'}}>→</span>
                              {outTime?(
                                <>
                                  <span style={{fontSize:'0.62rem',color:'#d3bfa2',fontWeight:'700',fontFamily:'monospace'}}>{outTime}</span>
                                  <span style={{
                                    marginLeft:'auto',fontSize:'0.58rem',fontWeight:'900',
                                    color:hrs>=9?'#b8a283':'#b4b4b4',
                                    padding:'1px 6px',borderRadius:'4px',
                                    background:hrs>=9?'rgba(184,162,131,0.08)':'transparent',
                                    border:hrs>=9?'1px solid rgba(184,162,131,0.2)':'none'
                                  }}>
                                    {hrs?`${hrs.toFixed(1)}h`:'—'}{hrs>=9&&<AlertTriangle size={9} style={{display:'inline',verticalAlign:'middle',marginLeft:'3px'}} />}
                                  </span>
                                </>
                              ):(
                                <span style={{fontSize:'0.6rem',color:'#ecdcb9',fontStyle:'italic',marginLeft:'auto'}}>live…</span>
                              )}
                            </div>
                          );
                        })}
                        {completedLogs.length>0&&(
                          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',paddingTop:'4px'}}>
                            <span style={{fontSize:'0.6rem',color:'#b4b4b4',fontWeight:'700'}}>Total: {totalHoursToday.toFixed(2)}h</span>
                            {totalHoursToday>=9&&(
                              <span style={{fontSize:'0.56rem',fontWeight:'900',padding:'2px 7px',borderRadius:'4px',background:'rgba(184,162,131,0.08)',color:'#b8a283',border:'1px solid rgba(184,162,131,0.2)',display:'inline-flex',alignItems:'center',gap:'4px'}}>
                                <AlertTriangle size={9} /> {(totalHoursToday-8).toFixed(1)}h overtime
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
 
                    {!hasAnyPunch&&(
                      <div style={{padding:'8px',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',borderRadius:'6px',border:'1px solid rgba(211,191,162,0.12)',textAlign:'center'}}>
                        <span style={{fontSize:'0.58rem',color:'#8a8a8a',fontWeight:'700'}}>No punch recorded</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  </div>
 
</motion.div>
  );
}
