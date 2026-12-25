import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { Smartphone, Copy, Check, CheckCircle2, Loader2, XCircle, HelpCircle } from 'lucide-react';
import { API_BASE_URL } from '../../shared/lib/apiBase.js';
import { buildUpiLink, appsFor, detectPlatform, formatUpiAmount, roundMoney, UPI_ID_RE } from './upi.js';
import { UPI_LOGOS } from './upiLogos.js';

const GOLD = '#d3bfa2';
const T = {
  en: { qrBtn: 'Pay with a pre-filled QR instead', qrHow: 'Save this QR, open Google Pay / PhonePe / Paytm, choose “Scan”, then pick it from your gallery. The amount and payee are filled in; it is not blocked like a link.', qrSave: 'Save QR image', qrHide: 'Hide QR', roundNote: 'Bill', roundNote2: 'rounded to the nearest rupee for UPI', subManual: 'Tap your app. It opens on this payee and the amount is already copied: enter it, then your PIN.', tryPrefill: 'Try with the amount pre-filled instead', enterAmt: 'Enter this amount in your app',
        tipLbl: 'Add a tip for the staff (optional)', tipNone: 'No tip',
        splitLbl: 'Split the bill equally between', splitNote: 'Each person pays their own share. Staff close the table once the whole bill is paid.',
        title: 'Pay with UPI', sub: 'Tap your app. It opens with the amount ready; you only enter your PIN.', other: 'Other UPI app', copy: 'Copy UPI ID', copied: 'Copied',
        manual: 'Amount not accepted or limit error? Pay manually', manualHint: 'The amount is copied. Your app opens on this payee: paste or type', copyAmt: 'Copy amount', amtCopied: 'Amount copied',
        noOpen: 'Did not open? Choose “Other UPI app”, or pay this UPI ID manually.', scan: 'Scan with any UPI app on your phone', amount: 'Amount to pay',
        q: 'Did your payment go through?', yes: 'Yes, I paid', no: 'It failed', unsure: 'Not sure', sent: 'Staff have been told. They will confirm your payment.', sending: 'Sending…',
        fail: 'Could not notify staff. Please tell them at the counter.', note: 'Staff confirm every payment before closing your table.',
        whyH: 'What did your UPI app say?', r_limit: 'Limit exceeded', r_declined: 'Declined / bank error', r_noopen: 'The app did not open', r_other: 'Something else',
        h_limit: 'Google Pay and PhonePe often refuse a pre-filled amount sent to a personal UPI ID, whatever the amount. Tap “Pay manually” below: the app opens on the payee and you type the amount yourself. Or use another app, or ask staff to take payment at the counter.',
        h_declined: 'Your bank or UPI app declined it. Check your balance and PIN, try again, or use another app or account. Staff can also take payment at the counter.',
        h_noopen: 'Choose “Other UPI app” to pick from the apps on your phone, or copy the UPI ID and pay manually.',
        h_other: 'Please try another UPI app, or ask staff to take payment at the counter.',
        reported: 'Staff have been told about the problem.', tryAgain: 'Try another way', unsureH: 'Check your UPI app’s payment history. If the money left your account, tap “Yes, I paid”.' },
  mr: { qrBtn: 'त्याऐवजी आधी भरलेल्या QR ने पैसे द्या', qrHow: 'हा QR सेव्ह करा, Google Pay / PhonePe / Paytm उघडा, “Scan” निवडा आणि गॅलरीतून हा QR निवडा. रक्कम व payee आधीच भरलेले असतात; लिंकसारखे ब्लॉक होत नाही.', qrSave: 'QR इमेज सेव्ह करा', qrHide: 'QR लपवा', roundNote: 'बिल', roundNote2: 'UPI साठी जवळच्या रुपयात पूर्णांक केले', subManual: 'तुमचे अ‍ॅप निवडा. ते या payee वर उघडते आणि रक्कम कॉपी झाली आहे: ती टाका, मग PIN टाका.', tryPrefill: 'त्याऐवजी रक्कम आधीच भरून पाहा', enterAmt: 'तुमच्या अ‍ॅपमध्ये ही रक्कम टाका',
        tipLbl: 'स्टाफसाठी टिप (ऐच्छिक)', tipNone: 'टिप नाही',
        splitLbl: 'बिल समान वाटून द्या', splitNote: 'प्रत्येकाने आपला हिस्सा द्यायचा. पूर्ण बिल भरल्यावर स्टाफ टेबल बंद करतील.',
        title: 'UPI ने पैसे द्या', sub: 'तुमचे अ‍ॅप निवडा. रक्कम तयार उघडते; तुम्ही फक्त PIN टाका.', other: 'इतर UPI अ‍ॅप', copy: 'UPI आयडी कॉपी करा', copied: 'कॉपी झाले',
        manual: 'रक्कम चालत नाही / मर्यादा त्रुटी? स्वतः पैसे द्या', manualHint: 'रक्कम कॉपी झाली. तुमचे अ‍ॅप या प्राप्तकर्त्यावर उघडेल: रक्कम पेस्ट करा किंवा टाईप करा', copyAmt: 'रक्कम कॉपी करा', amtCopied: 'रक्कम कॉपी झाली',
        noOpen: 'उघडले नाही? “इतर UPI अ‍ॅप” निवडा किंवा हा UPI आयडी वापरून पैसे द्या.', scan: 'तुमच्या फोनवरील कोणत्याही UPI अ‍ॅपने स्कॅन करा', amount: 'भरायची रक्कम',
        q: 'तुमचे पेमेंट झाले का?', yes: 'हो, पैसे दिले', no: 'अयशस्वी झाले', unsure: 'खात्री नाही', sent: 'स्टाफला कळवले आहे. ते तुमचे पेमेंट तपासतील.', sending: 'पाठवत आहे…',
        fail: 'स्टाफला कळवता आले नाही. कृपया काउंटरवर सांगा.', note: 'टेबल बंद करण्यापूर्वी स्टाफ प्रत्येक पेमेंट तपासतात.',
        whyH: 'तुमच्या UPI अ‍ॅपने काय सांगितले?', r_limit: 'मर्यादा ओलांडली', r_declined: 'नाकारले / बँक त्रुटी', r_noopen: 'अ‍ॅप उघडले नाही', r_other: 'दुसरे काही',
        h_limit: 'वैयक्तिक UPI आयडीवर आधीच भरलेली रक्कम Google Pay आणि PhonePe अनेकदा नाकारतात, रक्कम कितीही असो. खालील “स्वतः पैसे द्या” दाबा: अ‍ॅप प्राप्तकर्त्यावर उघडेल आणि तुम्ही रक्कम टाईप करा. किंवा दुसरे अ‍ॅप वापरा किंवा काउंटरवर पेमेंट घेण्यास स्टाफला सांगा.',
        h_declined: 'तुमच्या बँकेने किंवा UPI अ‍ॅपने नाकारले. शिल्लक आणि PIN तपासा, पुन्हा प्रयत्न करा किंवा दुसरे अ‍ॅप वापरा. स्टाफ काउंटरवरही पेमेंट घेऊ शकतात.',
        h_noopen: '“इतर UPI अ‍ॅप” निवडा किंवा UPI आयडी कॉपी करून स्वतः पैसे द्या.', h_other: 'कृपया दुसरे UPI अ‍ॅप वापरा किंवा काउंटरवर पेमेंट घेण्यास स्टाफला सांगा.',
        reported: 'स्टाफला समस्येची माहिती दिली आहे.', tryAgain: 'दुसरा मार्ग वापरा', unsureH: 'तुमच्या UPI अ‍ॅपचा पेमेंट इतिहास पाहा. पैसे खात्यातून गेले असतील तर “हो, पैसे दिले” दाबा.' },
};

const Logo = ({ id, size = 30 }) => {
  const l = UPI_LOGOS[id];
  if (!l) return <Smartphone size={size - 8} color="#14110c" />;
  return <svg viewBox="0 0 24 24" width={size - 6} height={size - 6} role="img" aria-label={l.title}><path d={l.path} fill={l.hex} /></svg>;
};

/**
 * Pay-by-UPI block. `payInfo` = { enabled, upiId, payeeName, merchant, mcc } from the restaurant (Owner app > Settings).
 * A UPI link cannot report back whether the payment succeeded, so after the guest returns we ASK, and we tell the operator what really
 * happened (paid / failed and why). A genuine provider failure (for example "limit exceeded") is shown and reported, never hidden.
 */
export default function UpiPay({ amount, payInfo, note, language = 'en', tenantId, tableNumber, guestName, claimed = false, onClaimed, txnSeed = 'bill' }) {
  const tr = T[language] || T.en;
  const platform = useMemo(() => detectPlatform(), []);
  const [tapped, setTapped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedAmt, setCopiedAmt] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const qrRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [step, setStep] = useState('ask');            // ask | failed | unsure | reported
  const [reason, setReason] = useState('');
  const [manualMsg, setManualMsg] = useState(false);
  const [people, setPeople] = useState(1); // equal split: each person pays their own share
  const [tipPct, setTipPct] = useState(0);   // optional tip, % of this phone's share
  const hintTimer = useRef(null);
  useEffect(() => () => clearTimeout(hintTimer.current), []);

  const fullBill = roundMoney(amount);
  const shareAmt = people > 1 ? roundMoney(fullBill / people) : fullBill; // this phone pays its share
  const tipAmt = tipPct > 0 ? roundMoney(shareAmt * tipPct / 100) : 0;
  const billAmt = roundMoney(shareAmt + tipAmt);                           // what the UPI payment is for: share + tip
  const amt = billAmt > 0 ? Math.max(1, Math.round(billAmt)) : 0; // UPI apps get a whole-rupee amount (₹53, not ₹52.50)
  const ready = !!(payInfo && payInfo.enabled && UPI_ID_RE.test(payInfo.upiId || '') && payInfo.payeeName && Number.isFinite(amt) && amt > 0);
  if (!ready) return null;

  const merchant = payInfo.merchant === true;
  // A personal UPI ID: PhonePe / Google Pay refuse (or cap) a pre-filled amount sent to it, so by default the app opens on the payee and the guest types the copied amount.
  const personal = false; // pre-filled amount is the default for every payee; manual entry stays available as the fallback button
  // Pre-filled links always carry the merchant category code and a unique transaction reference: PhonePe / Google Pay decline ("for security reasons") a
  // pre-filled payment to a business UPI ID that lacks them. Only the amount-less manual link to a personal ID leaves them out.
  const paramsFor = (manual = false) => ({
    upiId: payInfo.upiId, payeeName: payInfo.payeeName, amount: amt, note,
    ...(merchant || !manual ? { merchantCode: payInfo.mcc || '5812', txnRef: `PX${String(txnSeed).replace(/[^A-Za-z0-9]/g, '').slice(-10)}${Date.now().toString(36)}`.slice(0, 35) } : {}),
  });
  let genericLink = '';
  try { genericLink = buildUpiLink('any', { ...paramsFor() }, platform); } catch { return null; }

  const open = async (appId, manual = false) => {
    let link;
    try { link = buildUpiLink(appId, { ...paramsFor(manual), withAmount: !manual }, platform); } catch { return; }
    if (manual) {
      try { await navigator.clipboard.writeText(formatUpiAmount(amt)); } catch { /* blocked: the amount is shown on screen anyway */ }
      setManualMsg(true);
    }
    setTapped(true); setShowHint(false); setStep('ask'); setReason('');
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => { if (!document.hidden) setShowHint(true); }, 2500);   // still visible => the app did not open
    window.location.href = link;
  };
  // Pre-filled QR: scanning is handled inside the UPI app (gallery scan), so it is not subject to the browser-link restrictions of GPay / PhonePe.
  const saveQr = () => {
    try {
      const svg = qrRef.current && qrRef.current.querySelector('svg');
      if (!svg) return;
      const xml = new XMLSerializer().serializeToString(svg);
      const img = new Image();
      img.onload = () => {
        const size = 640, pad = 48;
        const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
        const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, size, size); cx.imageSmoothingEnabled = false;
        cx.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
        cv.toBlob((blob) => { if (!blob) return; const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = `pay-${formatUpiAmount(amt)}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }, 'image/png');
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    } catch { /* long-press the QR to save it instead */ }
  };
  const copyAmount = async () => { try { await navigator.clipboard.writeText(formatUpiAmount(amt)); setCopiedAmt(true); setTimeout(() => setCopiedAmt(false), 1800); } catch { /* blocked */ } };
  const copyId = async () => { try { await navigator.clipboard.writeText(payInfo.upiId); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* blocked */ } };
  const post = async (path, body) => {
    setBusy(true); setErr('');
    try { await axios.post(`${API_BASE_URL}/payments/${path}`, { tenantId, tableNumber, amount: amt, name: guestName || '', splitWays: people, billTotal: fullBill, tip: tipAmt || undefined, ...body }); return true; }
    catch (e) { setErr(e?.response?.data?.error || tr.fail); return false; }
    finally { setBusy(false); }
  };
  const claim = async () => { if (await post('upi-claim', {})) onClaimed && onClaimed(); };
  const report = async (r) => { setReason(r); if (await post('upi-failed', { reason: r })) setStep('reported'); };

  const tile = { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 14, border: '1px solid rgba(211,191,162,0.35)', background: 'rgba(211,191,162,0.08)', color: '#f7f3eb', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left' };
  const plain = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 10px', borderRadius: 12, border: '1px solid rgba(211,191,162,0.35)', background: 'transparent', color: '#f7f3eb', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer' };
  const hint = { h_limit: tr.h_limit, h_declined: tr.h_declined, h_noopen: tr.h_noopen, h_other: tr.h_other };

  return (
    <div style={{ width: '100%', boxSizing: 'border-box', padding: 16, borderRadius: 18, border: '1px solid rgba(211,191,162,0.3)', background: 'linear-gradient(160deg, rgba(211,191,162,0.1), rgba(211,191,162,0.03))', textAlign: 'left' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.62rem', fontWeight: 900, letterSpacing: 2, color: GOLD, textTransform: 'uppercase' }}><Smartphone size={14} /> {tr.title}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, margin: '10px 0 4px' }}>
        <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)' }}>{tr.amount} · {payInfo.payeeName}</span>
        <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff' }}>₹{formatUpiAmount(amt)}</span>
      </div>
      {/* Optional tip, added to what this phone pays. It is reported to the staff separately and is not part of the bill. */}
      {!claimed && (
        <div style={{ margin: '2px 0 8px' }}>
          <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.65)', marginBottom: 6 }}>{tr.tipLbl}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[0, 5, 10].map(pc => (
              <button type="button" key={pc} aria-pressed={tipPct === pc} onClick={() => setTipPct(pc)}
                style={{ flex: 1, padding: '8px 4px', borderRadius: 10, fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', border: `1px solid ${tipPct === pc ? GOLD : 'rgba(211,191,162,0.3)'}`, background: tipPct === pc ? 'rgba(211,191,162,0.15)' : 'transparent', color: tipPct === pc ? GOLD : 'rgba(255,255,255,0.7)' }}>
                {pc === 0 ? tr.tipNone : `${pc}%`}
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Equal split: the phone pays 1/N of the bill; the staff are told it is a share, not the whole bill. */}
      {!claimed && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, margin: '2px 0 8px', fontSize: '0.68rem', color: 'rgba(255,255,255,0.65)' }}>
          <span>{tr.splitLbl}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" aria-label="Fewer people" onClick={() => setPeople(n => Math.max(1, n - 1))} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(211,191,162,0.4)', background: 'transparent', color: GOLD, fontSize: '1rem', lineHeight: 1, cursor: 'pointer' }}>−</button>
            <b style={{ minWidth: 18, textAlign: 'center', color: '#fff' }}>{people}</b>
            <button type="button" aria-label="More people" onClick={() => setPeople(n => Math.min(20, n + 1))} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(211,191,162,0.4)', background: 'transparent', color: GOLD, fontSize: '1rem', lineHeight: 1, cursor: 'pointer' }}>+</button>
          </span>
        </div>
      )}
      {people > 1 && <div style={{ fontSize: '0.64rem', color: '#e0c48f', margin: '-2px 0 8px', textAlign: 'right' }}>{tr.splitNote} (₹{fullBill.toFixed(2)} ÷ {people})</div>}
      {amt !== billAmt && <div style={{ fontSize: '0.64rem', color: '#e0c48f', margin: '-2px 0 6px', textAlign: 'right' }}>{tr.roundNote} ₹{billAmt.toFixed(2)} · {tr.roundNote2}</div>}
      <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.55)', marginBottom: 12, lineHeight: 1.5 }}>{personal && platform !== 'desktop' ? tr.subManual : tr.sub}</div>

      {claimed ? (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 8, color: GOLD, fontSize: '0.8rem', fontWeight: 800 }}><CheckCircle2 size={17} /> {tr.sent}</div>
      ) : (
        <>
          {platform === 'desktop' ? (
            <div style={{ textAlign: 'center', padding: '6px 0 4px' }}>
              <div className="px-keep" style={{ display: 'inline-block', background: '#fff', padding: 10, borderRadius: 12 }}><QRCodeSVG value={genericLink} size={168} level="M" /></div>
              <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.6)', marginTop: 8 }}>{tr.scan}</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {appsFor(platform).map((a) => (
                <button key={a.id} type="button" onClick={() => open(a.id, personal)} style={tile} aria-label={`${a.label}`}>
                  <span className="px-keep" style={{ width: 34, height: 34, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Logo id={a.id} /></span>{a.label}
                </button>
              ))}
              <button type="button" onClick={() => open('any', personal)} style={{ ...tile, background: 'transparent' }}>
                <span className="px-keep" style={{ width: 34, height: 34, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Smartphone size={18} color="#14110c" /></span>{tr.other}
              </button>
            </div>
          )}
          {platform !== 'desktop' && (
            <button type="button" onClick={() => open('any', !personal)} style={{ ...plain, width: '100%', marginTop: 10, fontSize: '0.72rem', borderStyle: 'dashed' }}>{personal ? tr.tryPrefill : tr.manual}</button>
          )}
          {platform !== 'desktop' && (
            <>
              <button type="button" onClick={() => setShowQr((v) => !v)} style={{ ...plain, width: '100%', marginTop: 8, fontSize: '0.72rem', borderStyle: 'dashed' }}>{showQr ? tr.qrHide : tr.qrBtn}</button>
              {showQr && (
                <div style={{ marginTop: 10, textAlign: 'center', padding: '12px 10px', borderRadius: 12, border: '1px solid rgba(211,191,162,0.3)' }}>
                  <div ref={qrRef} className="px-keep" style={{ display: 'inline-block', background: '#fff', padding: 10, borderRadius: 12, lineHeight: 0 }}><QRCodeSVG value={genericLink} size={176} level="M" /></div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.55, margin: '10px 0' }}>{tr.qrHow}</div>
                  <button type="button" onClick={saveQr} style={{ ...plain, width: '100%' }}>{tr.qrSave}</button>
                </div>
              )}
            </>
          )}
          {manualMsg && (
            <div role="status" style={{ marginTop: 10, padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(224,196,143,0.45)', background: 'rgba(224,196,143,0.08)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.66rem', color: '#e0c48f', letterSpacing: 1, fontWeight: 800, textTransform: 'uppercase' }}>{tr.enterAmt}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff', marginTop: 2 }}>₹{formatUpiAmount(amt)}</div>
            </div>
          )}
          {showHint && <div role="status" style={{ marginTop: 10, fontSize: '0.7rem', color: '#e0c48f', lineHeight: 1.5 }}>{tr.noOpen}</div>}

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button type="button" onClick={copyId} style={{ ...plain, padding: '8px 12px', fontSize: '0.68rem' }}>{copied ? <Check size={13} /> : <Copy size={13} />} {copied ? tr.copied : tr.copy}</button>
            <button type="button" onClick={copyAmount} style={{ ...plain, padding: '8px 12px', fontSize: '0.68rem' }}>{copiedAmt ? <Check size={13} /> : <Copy size={13} />} {copiedAmt ? tr.amtCopied : tr.copyAmt}</button>
            <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', wordBreak: 'break-all' }}>{payInfo.upiId}</span>
          </div>

          {(tapped || platform === 'desktop') && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(211,191,162,0.2)' }}>
              {step === 'ask' && (
                <>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, marginBottom: 10 }}>{tr.q}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    <button type="button" disabled={busy} onClick={claim} style={{ ...plain, background: GOLD, color: '#14110c', border: 'none', padding: '11px 6px', fontSize: '0.74rem' }}>{busy ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <CheckCircle2 size={14} />} {tr.yes}</button>
                    <button type="button" disabled={busy} onClick={() => setStep('failed')} style={{ ...plain, padding: '11px 6px', fontSize: '0.74rem' }}><XCircle size={14} /> {tr.no}</button>
                    <button type="button" disabled={busy} onClick={() => setStep('unsure')} style={{ ...plain, padding: '11px 6px', fontSize: '0.74rem' }}><HelpCircle size={14} /> {tr.unsure}</button>
                  </div>
                </>
              )}
              {step === 'unsure' && (
                <>
                  <div style={{ fontSize: '0.76rem', lineHeight: 1.55, color: 'rgba(255,255,255,0.75)', marginBottom: 10 }}>{tr.unsureH}</div>
                  <button type="button" onClick={() => setStep('ask')} style={plain}>{tr.q}</button>
                </>
              )}
              {step === 'failed' && (
                <>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, marginBottom: 10 }}>{tr.whyH}</div>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {[['limit', tr.r_limit], ['declined', tr.r_declined], ['noopen', tr.r_noopen], ['other', tr.r_other]].map(([id, label]) => (
                      <button key={id} type="button" disabled={busy} onClick={() => report(id)} style={{ ...plain, justifyContent: 'flex-start', padding: '11px 12px' }}>{label}</button>
                    ))}
                  </div>
                </>
              )}
              {step === 'reported' && (
                <>
                  <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 8, color: GOLD, fontSize: '0.78rem', fontWeight: 800, marginBottom: 8 }}><CheckCircle2 size={16} /> {tr.reported}</div>
                  <div style={{ fontSize: '0.76rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', marginBottom: 10 }}>{hint[`h_${reason}`] || tr.h_other}</div>
                  <button type="button" onClick={() => { setStep('ask'); setTapped(true); }} style={plain}>{tr.tryAgain}</button>
                </>
              )}
              {err && <div role="alert" style={{ marginTop: 8, fontSize: '0.7rem', color: '#d9907a' }}>{err}</div>}
            </div>
          )}
        </>
      )}
      <div style={{ marginTop: 10, fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>{tr.note}</div>
    </div>
  );
}