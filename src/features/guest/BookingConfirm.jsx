import React, { useState, useEffect } from 'react';
import ActivityHistory, { recordActivity, cancelActivity } from './ActivityHistory.jsx';
import { motion } from 'framer-motion';
import { Check, Download, Plus, Users, Phone, User, Clock3, CalendarClock, Armchair, ShoppingBag, MessageSquareText, Bell } from 'lucide-react';

/**
 * One compact confirmation screen for waitlist, reservation and pickup.
 * No prices on purpose: guests only need to see what they asked for. Fits a phone screen without scrolling.
 */
const ICON = { waitlist: Armchair, reservation: CalendarClock, pickup: ShoppingBag };

export default function BookingConfirm({ kind, language = 'en', restaurantName, title, subtitle, eyebrow, big, bigSub, status, facts = [], items = [], note, onDownload, downloadLabel, onAddOrder, addOrderLabel, onCancel: rawCancel, cancelLabel, recordId, children }) {
  const itemText = items.map((i) => `${i.quantity}× ${i.name}`).join(', ');
  useEffect(() => { recordActivity({ id: recordId, kind, place: restaurantName, status: status?.text, when: typeof big === 'string' ? big : '', items: itemText }); }, [recordId, kind, restaurantName, status?.text, big, itemText]);
  const onCancel = rawCancel && (() => { cancelActivity(recordId); rawCancel(); });
  const mr = language === 'mr';
  const [all, setAll] = useState(false);
  const Ico = ICON[kind] || ShoppingBag;
  const shown = all ? items : items.slice(0, 3);
  const FI = { name: User, phone: Phone, guests: Users, time: Clock3, note: MessageSquareText };
  return (
    <div className="pxb">
      <div className="pxb-bar"><span className="pxb-rest">{restaurantName}</span><span className="pxb-kind"><Ico size={12} strokeWidth={2} />{kind === 'waitlist' ? (mr ? 'वेटलिस्ट' : 'Waitlist') : kind === 'reservation' ? (mr ? 'बुकिंग' : 'Reservation') : (mr ? 'पिकअप' : 'Pickup')}</span></div>
      <div className="pxb-body">
        <motion.div className="pxb-hero" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5, ease: [.2, .8, .2, 1] }}>
          <span className="pxb-tick" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          <div><h1>{title}</h1><p>{subtitle}</p></div>
        </motion.div>

        <motion.section className="pxb-ticket" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1, duration: .55, ease: [.2, .8, .2, 1] }}>
          <div className="pxb-top">
            <div>
              <span className="pxb-eyebrow">{eyebrow}</span>
              <strong className="pxb-big">{big}</strong>
              {bigSub && <span className="pxb-sub">{bigSub}</span>}
            </div>
            {status && <span className={`pxb-status${status.ok ? ' ok' : ''}`}><i />{status.text}</span>}
          </div>
          <div className="pxb-tear" aria-hidden="true"><i /><b /><i /></div>
          <ul className="pxb-facts">
            {facts.map((f, i) => { const I = FI[f.icon] || User; return (
              <li key={i} className={f.wide ? 'wide' : ''}><I size={14} strokeWidth={1.8} /><span><small>{f.label}</small><b>{f.val}</b></span></li>
            ); })}
          </ul>
        </motion.section>

        {items.length > 0 && (
          <motion.section className="pxb-items" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .18, duration: .55, ease: [.2, .8, .2, 1] }}>
            <div className="pxb-ih"><span>{mr ? 'तुमची ऑर्डर' : 'Your order'}</span><em>{items.reduce((a, b) => a + (Number(b.quantity) || 0), 0)} {mr ? 'वस्तू' : 'items'}</em></div>
            {shown.map((it, i) => (
              <div key={i} className="pxb-it"><b>{it.quantity}×</b><span>{it.name}{it.portion && it.portion !== 'Single' ? <small> · {it.portion}</small> : null}</span></div>
            ))}
            {items.length > 3 && <button type="button" className="pxb-more" onClick={() => setAll(!all)}>{all ? (mr ? 'कमी दाखवा' : 'Show less') : `+${items.length - 3} ${mr ? 'अजून' : 'more'}`}</button>}
          </motion.section>
        )}

        {note && <p className="pxb-note"><Bell size={13} strokeWidth={1.9} />{note}</p>}

        <div className="pxb-acts">
          <button type="button" className="pxb-primary" onClick={onDownload}><Download size={16} strokeWidth={2.2} />{downloadLabel}</button>
          {onAddOrder && <button type="button" className="pxb-ghost" onClick={onAddOrder}><Plus size={15} strokeWidth={2.2} />{addOrderLabel}</button>}
        </div>
        {children}
        <ActivityHistory />
        <button type="button" className="pxb-cancel" onClick={onCancel}>{cancelLabel}</button>
      </div>
    </div>
  );
}
