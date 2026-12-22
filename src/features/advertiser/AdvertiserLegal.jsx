import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

// Plain-language terms and privacy notice for advertisers. It only states what the portal and ad system actually do;
// commercial terms (price, billing, refunds) are whatever was agreed in the campaign order, so they are not restated here.
const TERMS = [
  ['Who we are', 'Pratyeksha is a restaurant-management platform based in Kolhapur, Maharashtra. We show paid advertisements inside our guest "Customer Home" pages and our owner and operator dashboards. We never show ads inside the table menu or on the kitchen display.'],
  ['Your campaigns', 'A campaign is the ad you supplied (headline, text, image and link), where it shows, the cities it targets, its dates and its budget or plan. We may ask you to change an ad, or pause or end it, if it is misleading, unlawful, unsafe, adult, or does not match what was agreed.'],
  ['Labelling', 'Every ad is shown with an "Ad" or "Sponsored" label. We do not remove or hide this label.'],
  ['What is counted', 'A view is counted at most once per visitor per hour. A click is counted when someone opens your link from the ad. Numbers in this portal are our own counts, shown in Indian time, and may differ slightly from your own site analytics.'],
  ['Budget and billing', 'Budget remaining is worked out from the plan on your campaign: a fixed amount, a price per 1,000 views, or a price per click. Pricing, invoices, payment dates and refunds follow your campaign agreement with us.'],
  ['Your content', 'You confirm you have the right to use everything in your ad and that it follows the law, including consumer and advertising rules. You are responsible for the offer you advertise and for what happens after someone clicks.'],
  ['Your access code', 'Your access code gives access to your campaign numbers. Keep it private. You can ask us to withdraw it and issue a new one at any time. Access lasts up to 7 days per sign-in on a device.'],
  ['Availability', 'We work to keep the portal and ads running but cannot promise they will never be interrupted. We may change or stop the portal with reasonable notice.'],
  ['Changes and contact', 'We may update these terms; the version on this page is the current one. For questions, call, WhatsApp or email us from the Contact button. The general Pratyeksha terms at /terms also apply.'],
];
const PRIVACY = [
  ['What this portal shows', 'Only your own campaigns: ad content, dates, cities, views, clicks, budget and spend. You cannot see other advertisers, and they cannot see you.'],
  ['What we keep about you', 'Your advertiser name, your campaign details and results, and a scrambled (hashed) version of your access code. We do not store the code itself. When you sign in we record the time of your last sign-in.'],
  ['Security', 'Sign-in attempts are limited per device, sign-in tokens expire after 7 days, and the portal data is not cached. Always sign out on shared devices.'],
  ['Guests who see your ad', 'We count views and clicks only as totals per day. We do not give you names, phone numbers or any personal details of guests, and the portal has no way to show them.'],
  ['On this device', 'The portal stores your sign-in token in this browser so you stay signed in, plus small preferences such as the help-tour state. Signing out removes the token.'],
  ['Sharing', 'We do not sell your information. We share it only with service providers that run our systems, or where the law requires it.'],
  ['Your choices', 'Ask us to correct your details, withdraw your access code, or remove your advertiser account data by using the Contact button. The general Pratyeksha privacy policy at /privacy also applies.'],
];

export default function AdvertiserLegal({ open, tab: initial = 'terms', onClose }) {
  const [tab, setTab] = useState(initial);
  useEffect(() => { setTab(initial); }, [initial, open]);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  const list = tab === 'terms' ? TERMS : PRIVACY;
  return createPortal(
    <div className="adv-legal-bg" onClick={onClose}>
      <div className="adv-legal" role="dialog" aria-modal="true" aria-label="Terms and privacy" onClick={(e) => e.stopPropagation()}>
        <div className="adv-legal-h">
          <div><small>Advertiser portal</small><h2>{tab === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}</h2></div>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="adv-legal-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'terms'} className={tab === 'terms' ? 'on' : ''} onClick={() => setTab('terms')}>Terms</button>
          <button type="button" role="tab" aria-selected={tab === 'privacy'} className={tab === 'privacy' ? 'on' : ''} onClick={() => setTab('privacy')}>Privacy</button>
        </div>
        <div className="adv-legal-body">
          {list.map(([h, t], i) => <section key={h}><h3><i>{i + 1}</i>{h}</h3><p>{t}</p></section>)}
          <p className="adv-legal-upd">Last updated 22 December 2026.</p>
        </div>
      </div>
    </div>, document.body);
}

export function LegalLinks({ onOpen, light }) {
  return (
    <span className={`adv-legal-links${light ? ' light' : ''}`}>
      <button type="button" onClick={() => onOpen('terms')}>Terms &amp; Conditions</button><i aria-hidden="true">·</i><button type="button" onClick={() => onOpen('privacy')}>Privacy Policy</button>
    </span>
  );
}
