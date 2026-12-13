// Operator screen "reservations". Moved out of OperatorPortal.jsx unchanged; every value it needs from the portal arrives as a prop.
import axios from 'axios';
import { BkColumns } from '../../owner/ownerCharts.jsx';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, RefreshCw, CalendarClock, Users, SquarePen } from 'lucide-react';
import { BASE_URL, EditedTag, OpDonut, OpVisualGrid, opPanel, opSub, opTitle } from '../operatorShared.jsx';

export default function ReservationsTab({
  fetchCounterQueue, reservationEntries, reservationViewDate, setAssignTableModal,
  setReservationEditModal, setReservationViewDate, showNotif, tenantId
}) {
  return (
    <motion.div key="reservations" initial={false} animate={{opacity:1,y:0}}
    style={{display:'flex',flexDirection:'column',gap:'24px',paddingBottom:'100px',width:'100%'}}>

    {/* Header */}
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',paddingBottom:'20px',borderBottom:'1px solid rgba(211,191,162,0.12)'}}>
      <div>
        <div style={{fontSize:'0.58rem',color:'#b4b4b4',fontWeight:'900',letterSpacing:'2px',marginBottom:'6px'}}>BOOKING MANAGEMENT</div>
        <h2 style={{margin:0,fontSize:'1.2rem',fontWeight:'900',color:'#fff'}}>RESERVATION CALENDAR</h2>
        <p style={{margin:'5px 0 0',fontSize:'0.7rem',color:'#a6a6a6',lineHeight:'1.5'}}>
          Manage advance bookings, table assignments and guest pre-orders.
        </p>
      </div>
      <div style={{display:'flex',gap:'8px',alignItems:'center'}}>
        {/* Date navigator */}
        <button type="button" onClick={() => {
          const d = new Date(reservationViewDate);
          d.setUTCDate(d.getUTCDate() - 1);
          setReservationViewDate(d.toISOString().split('T')[0]);
        }} style={{width:'32px',height:'32px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',borderRadius:'8px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.3)';e.currentTarget.style.color='#d3bfa2';}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.16)';e.currentTarget.style.color='#a6a6a6';}}>
          <ChevronLeft size={14}/>
        </button>
        <input type="date" value={reservationViewDate}
          onChange={e => setReservationViewDate(e.target.value)}
          style={{padding:'8px 12px',background:'#070707',border:'1px solid rgba(211,191,162,0.2)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.75rem',fontWeight:'900',outline:'none',colorScheme:'dark',cursor:'pointer'}}/>
        <button type="button" onClick={() => {
          const d = new Date(reservationViewDate);
          d.setUTCDate(d.getUTCDate() + 1);
          setReservationViewDate(d.toISOString().split('T')[0]);
        }} style={{width:'32px',height:'32px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',borderRadius:'8px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.3)';e.currentTarget.style.color='#d3bfa2';}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.16)';e.currentTarget.style.color='#a6a6a6';}}>
          <ChevronRight size={14}/>
        </button>
        <button type="button" onClick={fetchCounterQueue}
          style={{padding:'8px 14px',background:'transparent',border:'1px solid rgba(211,191,162,0.2)',color:'#d3bfa2',borderRadius:'8px',fontSize:'0.62rem',fontWeight:'900',cursor:'pointer'}}>
          <span style={{display:'inline-flex',alignItems:'center',gap:'6px'}}><RefreshCw size={11} /> REFRESH</span>
        </button>
      </div>
    </div>

    {reservationEntries.length > 0 && (() => {
      const r = reservationEntries;
      const st = (s) => r.filter(x => x.status === s).length;
      const active = r.filter(x => !['cancelled', 'no-show'].includes(x.status));
      const sizes = [['1-2', 1, 2], ['3-4', 3, 4], ['5-6', 5, 6], ['7+', 7, Infinity]].map(([label, lo, hi]) => ({ label, value: active.filter(x => (x.partySize || 0) >= lo && (x.partySize || 0) <= hi).length }));
      const known = st('confirmed') + st('pending') + st('cancelled') + st('no-show');
      return (
        <OpVisualGrid mb={0}>
          <OpDonut title="Booking status" sub="For the selected day" size={140} centerValue={r.length} centerLabel="BOOKINGS"
            rows={[{ label: 'Confirmed', value: st('confirmed') }, { label: 'Pending', value: st('pending') }, { label: 'Cancelled', value: st('cancelled') }, { label: 'No-show', value: st('no-show') }, { label: 'Seated / other', value: Math.max(0, r.length - known) }]} />
          <div style={opPanel}>
            <div style={opTitle}>Party sizes</div>
            <div style={opSub}>{`Active bookings by group size \u00B7 ${active.reduce((a, x) => a + (x.partySize || 0), 0)} covers`}</div>
            <BkColumns height={150} label="Bookings" rows={sizes} valueFormat={(v) => `${v} ${v === 1 ? 'booking' : 'bookings'}`} />
          </div>
        </OpVisualGrid>
      );
    })()}

    {/* Timeline — hourly slots */}
    <div style={{background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',border:'1px solid rgba(211,191,162,0.07)',borderRadius:'20px',overflow:'hidden'}}>
      <div style={{padding:'16px 20px',borderBottom:'1px solid rgba(211,191,162,0.12)',background:'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.012)), #090909',display:'flex',alignItems:'center',gap:'10px'}}>
        <CalendarClock size={16} color="#d3bfa2"/>
        <span style={{fontSize:'0.72rem',fontWeight:'900',color:'#fff'}}>
          {new Date(reservationViewDate).toLocaleDateString('en-IN',{ timeZone: 'Asia/Kolkata',weekday:'long',day:'numeric',month:'long',year:'numeric'})}
        </span>
      </div>
      <div style={{padding:'20px'}}>
        {/* Generate hour slots 11am–11pm */}
        {Array.from({length:13},(_,i)=>i+11).map(hour => {
          const slotEntries = reservationEntries.filter(r => {
            const h = new Date(new Date(r.reservationTime).getTime() + 330 * 60000).getUTCHours(); // IST hour (device-local getHours() mis-bucketed slots on non-IST devices)
            return h === hour;
          });
          const fmt = h => h === 12 ? '12:00 PM' : h < 12 ? `${h}:00 AM` : `${h-12}:00 PM`;
          const isCurrentHour = new Date(Date.now() + 330 * 60000).getUTCHours() === hour;

          return (
            <div key={hour} style={{
              display:'flex',gap:'14px',
              paddingBottom:'14px',marginBottom:'14px',
              borderBottom:'1px solid rgba(211,191,162,0.12)',
              background: isCurrentHour ? 'rgba(211,191,162,0.02)' : 'transparent',
              borderRadius: isCurrentHour ? '8px' : '0',
              padding: isCurrentHour ? '8px' : '0 0 14px 0'
            }}>
              {/* Hour label */}
              <div style={{
                minWidth:'70px',textAlign:'right',
                fontSize:'0.65rem',fontWeight:'900',
                color: isCurrentHour ? '#d3bfa2' : '#969696',
                paddingTop:'2px',flexShrink:0
              }}>
                {fmt(hour)}
                {isCurrentHour && (
                  <div style={{fontSize:'0.48rem',color:'rgba(211,191,162,0.4)',letterSpacing:'0.5px',marginTop:'2px'}}>NOW</div>
                )}
              </div>

              {/* Slot content */}
              <div style={{flex:1,display:'flex',flexDirection:'column',gap:'6px'}}>
                {slotEntries.length === 0 ? (
                  <div style={{height:'32px',border:'1px dashed rgba(211,191,162,0.12)',borderRadius:'8px',display:'flex',alignItems:'center',paddingLeft:'12px'}}>
                    <span style={{fontSize:'0.58rem',color:'#8a8a8a',fontWeight:'700'}}>Available</span>
                  </div>
                ) : slotEntries.map(entry => {
                  const sc = {
                    pending:   {bg:'rgba(211,191,162,0.05)',border:'rgba(211,191,162,0.12)',text:'#8a704d'},
                    confirmed: {bg:'rgba(211,191,162,0.1)', border:'rgba(211,191,162,0.3)', text:'#d3bfa2'},
                    seated:    {bg:'rgba(211,191,162,0.03)',border:'rgba(211,191,162,0.16)',               text:'#a3a3ab'},
                    cancelled: {bg:'#0f0f0f',               border:'rgba(211,191,162,0.16)',               text:'#92929a'},
                  }[entry.status] || {bg:'rgba(211,191,162,0.05)',border:'rgba(211,191,162,0.12)',text:'#8a704d'};
                  return (
                    <div key={entry._id} style={{
                      display:'flex',justifyContent:'space-between',alignItems:'center',
                      padding:'10px 14px',
                      background:sc.bg, border:`1px solid ${sc.border}`,
                      borderLeft:`3px solid ${sc.text}`,
                      borderRadius:'10px'
                    }}>
                      <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                        <div style={{fontWeight:'900',fontSize:'0.82rem',color:'#fff'}}>{entry.customerName}<EditedTag e={entry} /></div>
                        <div style={{display:'flex',alignItems:'center',gap:'4px'}}>
                          <Users size={10} color="#a6a6a6"/>
                          <span style={{fontSize:'0.6rem',color:'#a6a6a6',fontWeight:'700'}}>{entry.partySize}p</span>
                        </div>
                        {entry.tablePreference && (
                          <span style={{fontSize:'0.58rem',padding:'2px 7px',background:'rgba(211,191,162,0.06)',border:'1px solid rgba(211,191,162,0.12)',borderRadius:'4px',color:'#8a704d',fontWeight:'800'}}>
                            T{entry.tablePreference}
                          </span>
                        )}
                        <span style={{fontSize:'0.52rem',color:sc.text,fontWeight:'900',letterSpacing:'0.5px'}}>
                          {entry.status.toUpperCase()}
                        </span>
                      </div>
                      <div style={{display:'flex',gap:'5px'}}>
                        {entry.status==='pending' && (
                          <button type="button" onClick={async()=>{
                            try {
                              await axios.patch(`${BASE_URL}/reservations/${entry._id}`,{status:'confirmed', tenantId});
                              fetchCounterQueue();
                              showNotif(`${entry.customerName} confirmed`);
                            } catch (err) { showNotif(err.response?.data?.error || 'Could not confirm the reservation', 'error'); }
                          }} style={{padding:'4px 10px',background:'linear-gradient(135deg,#d3bfa2,#bda88a)',border:'none',color:'#0c0c0c',borderRadius:'6px',fontSize:'0.58rem',fontWeight:'900',cursor:'pointer'}}>
                            CONFIRM
                          </button>
                        )}
                        {['pending','confirmed'].includes(entry.status) && (
                          <button type="button" onClick={()=>setAssignTableModal({ ...entry, _fromReservation: true })}
                            style={{padding:'4px 10px',background:'rgba(211,191,162,0.08)',border:'1px solid rgba(211,191,162,0.2)',color:'#d3bfa2',borderRadius:'6px',fontSize:'0.58rem',fontWeight:'900',cursor:'pointer'}}>
                            SEAT
                          </button>
                        )}
                        <button type="button" onClick={()=>setReservationEditModal(entry)}
                          style={{width:'26px',height:'26px',background:'transparent',border:'1px solid rgba(211,191,162,0.16)',color:'#a6a6a6',borderRadius:'6px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.65rem'}}
                          onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.25)';e.currentTarget.style.color='#d3bfa2';}}
                          onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(211,191,162,0.16)';e.currentTarget.style.color='#a6a6a6';}}>
                          <SquarePen size={12} />
                        </button>
                      </div>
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
