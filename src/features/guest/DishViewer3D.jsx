// Full-screen 3D dish view of the guest menu: rotate the dish, put it on the table (AR), read about it, hear it in
// English / Hindi / Marathi. Opened from the "3D" button on a menu card.
//
// What changed in this version
//  - The viewer used to render blank when the model-viewer script was slow or blocked. It now shows a loading state with
//    progress, and a clear message with "Try again" if the library or the model cannot load.
//  - A real "View on your table" AR button (model-viewer's slot="ar-button"): it appears only on devices that can do AR,
//    and runs in WebXR, Android Scene Viewer or iOS Quick Look, whichever the phone supports.
//  - Vertical swipes over the dish now scroll the page (touch-action: pan-y); before, the model trapped the finger.
//  - New controls: auto-rotate toggle, reset view, language switch, one-tap play / pause / stop with a progress ring.
//  - Text is readable (the old screen used 7–10 px type).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const MotionDiv = motion.div;
import { ChevronLeft, RotateCw, Focus, Box, Play, Pause, Square, Volume2, Flame, Users, Tag, ChefHat, Crown, TriangleAlert, RefreshCw, Hand } from 'lucide-react';
import { ensureModelViewer } from './modelViewer.js';
import { useDishVoice, VOICE_LANGS, descriptionFor } from './dishVoice.js';
import { useFocusTrap, announce } from '../../shared/lib/a11y.js';

const GOLD = '#d3bfa2';

// ── labels ──
const UI = {
  en: { views: 'Views', vFront: 'Front', vTop: 'Top', vAngle: 'Angled', b3d: '3D model', bLoad: 'Loading 3D…', bImg: 'Image preview', bNone: 'Preview unavailable', ready3d: '3D view ready. Drag to turn the dish.', close: 'Close 3D view', rotate: 'Auto-rotate', reset: 'Reset view', ar: 'View on your table', hint: 'Drag to rotate · pinch to zoom', loading: 'Loading 3D dish…', loadingModel: 'Preparing the dish…', slow: 'Still working, the model is a big one…', libFail: "The 3D viewer couldn't load", modelFail: "This dish's 3D model couldn't load", failHelp: 'Check your connection and try again.', retry: 'Try again', none: 'No 3D preview for this dish yet', scroll: 'Scroll for details', about: 'About this dish', ingredients: 'Key ingredients', veg: 'Veg', nonveg: 'Non-veg', serves: 'Serves', spice: 'Spice', half: 'Half', full: 'Full', best: 'Bestseller', chef: "Chef's special", chefSay: "My personal favourite, you'll love the flavours." },
  mr: { views: 'दृश्य', vFront: 'समोर', vTop: 'वरून', vAngle: 'तिरके', b3d: '३डी मॉडेल', bLoad: '३डी लोड होत आहे…', bImg: 'फोटो पूर्वावलोकन', bNone: 'पूर्वावलोकन उपलब्ध नाही', ready3d: '३डी दृश्य तयार. पदार्थ फिरवण्यासाठी ओढा.', close: '३डी दृश्य बंद करा', rotate: 'आपोआप फिरवा', reset: 'दृश्य रीसेट करा', ar: 'तुमच्या टेबलवर पाहा', hint: 'फिरवण्यासाठी ओढा · झूमसाठी पिंच करा', loading: '३डी पदार्थ लोड होत आहे…', loadingModel: 'पदार्थ तयार होत आहे…', slow: 'थोडा वेळ लागतोय, मॉडेल मोठे आहे…', libFail: '३डी व्ह्यूअर लोड झाला नाही', modelFail: 'या पदार्थाचे ३डी मॉडेल लोड झाले नाही', failHelp: 'इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.', retry: 'पुन्हा प्रयत्न करा', none: 'या पदार्थाचा ३डी प्रीव्ह्यू अजून नाही', scroll: 'तपशीलासाठी स्क्रोल करा', about: 'या पदार्थाबद्दल', ingredients: 'मुख्य घटक', veg: 'शाकाहारी', nonveg: 'मांसाहारी', serves: 'जणांसाठी', spice: 'तिखटपणा', half: 'अर्धा', full: 'पूर्ण', best: 'बेस्टसेलर', chef: 'शेफ स्पेशल', chefSay: 'माझा आवडता पदार्थ, चव नक्की आवडेल.' },
};

const VOICE_UI = {
  'en-IN': { title: 'Listen to this dish', sub: 'A short spoken description', play: 'Tap to listen', starting: 'Getting ready…', playing: 'Speaking…', paused: 'Paused, tap to continue', pause: 'Pause', resume: 'Resume', stop: 'Stop', empty: 'Press play and I will tell you about this dish.', lang: 'Voice language' },
  'hi-IN': { title: 'इस डिश के बारे में सुनें', sub: 'छोटा सा बोला हुआ विवरण', play: 'सुनने के लिए दबाएं', starting: 'तैयार हो रहा है…', playing: 'बोल रहा है…', paused: 'रुका हुआ, जारी रखने के लिए दबाएं', pause: 'रोकें', resume: 'जारी रखें', stop: 'बंद करें', empty: 'प्ले दबाइए, मैं इस डिश के बारे में बताती हूँ।', lang: 'आवाज़ की भाषा' },
  'mr-IN': { title: 'या पदार्थाबद्दल ऐका', sub: 'थोडक्यात बोललेले वर्णन', play: 'ऐकण्यासाठी दाबा', starting: 'तयार होत आहे…', playing: 'बोलत आहे…', paused: 'थांबवले, पुन्हा सुरू करण्यासाठी दाबा', pause: 'थांबवा', resume: 'सुरू ठेवा', stop: 'बंद करा', empty: 'प्ले दाबा, मी या पदार्थाबद्दल सांगते.', lang: 'आवाजाची भाषा' },
};

const VOICE_NOTE = {
  en: { viaHindi: "A Marathi voice isn't installed on this device, so a Hindi voice is reading it. For the best sound, add Marathi in your phone's text-to-speech settings.", missing: "This device has no voice for the selected language, so it may sound off. You can add one in your phone's text-to-speech settings." },
  mr: { viaHindi: 'या फोनमध्ये मराठी आवाज नाही, म्हणून हिंदी आवाज वाचतोय. उत्तम आवाजासाठी फोनच्या टेक्स्ट-टू-स्पीच सेटिंग्जमध्ये मराठी जोडा.', missing: 'या फोनमध्ये निवडलेल्या भाषेचा आवाज नाही, त्यामुळे उच्चार वेगळे वाटू शकतात. फोनच्या टेक्स्ट-टू-स्पीच सेटिंग्जमध्ये तो जोडता येईल.' },
};

const SPICE_MR = { high: 'जास्त', medium: 'मध्यम', low: 'कमी', mild: 'सौम्य', none: 'अजिबात नाही' };
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const CSS = `
.pxv-root{position:fixed;inset:0;z-index:7000;display:flex;flex-direction:column;background:#070707;color:#f3ece1;font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;overflow:hidden;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent}
.pxv-root *{box-sizing:border-box}
.pxv-root button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pxv-root button:focus-visible,.pxv-root [role=radio]:focus-visible{outline:2px solid ${GOLD};outline-offset:2px}

/* header */
.pxv-top{flex-shrink:0;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px 18px;background:linear-gradient(180deg,rgba(7,7,7,.98),rgba(7,7,7,.86));border-bottom:1px solid rgba(211,191,162,.1);z-index:12}
.pxv-titlebox{min-width:0;flex:1}
.pxv-title{margin:0;font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;font-weight:800;font-size:1.3rem;line-height:1.2;color:var(--pxv-accent,${GOLD});overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.pxv-tags{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}
.pxv-tag{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px;border-radius:99px;font-size:.68rem;font-weight:700;letter-spacing:.2px;color:rgba(243,236,225,.78);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.pxv-tag.gold{color:#1b1610;background:linear-gradient(135deg,#e6d5b8,#c2a77c);border-color:transparent}
.pxv-vegmark{width:16px;height:16px;border:1.6px solid;border-radius:3px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.pxv-vegmark i{width:8px;height:8px;border-radius:50%;display:block}
.pxv-iconbtn{width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:#f3ece1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);transition:transform .15s,background .15s,border-color .15s}
.pxv-iconbtn:hover{background:rgba(255,255,255,.12)}
.pxv-iconbtn:active{transform:scale(.92)}

/* scroll area */
.pxv-scroll{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}

/* stage */
.pxv-poster{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.9;transition:opacity .7s ease;z-index:0;pointer-events:none}.pxv-poster.gone{opacity:0}.pxv-poster.dim{opacity:.55}
.pxv-stage.has-poster .pxv-state{background:linear-gradient(180deg,rgba(7,7,7,.35),rgba(7,7,7,.72))}
.pxv-badge{position:absolute;top:12px;left:14px;z-index:9;display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 11px;border-radius:99px;font-size:.68rem;font-weight:700;letter-spacing:.04em;background:rgba(13,10,7,.62);border:1px solid rgba(211,191,162,.28);color:#e9dcc6;backdrop-filter:blur(6px)}
.pxv-views{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}.pxv-views>span{font-size:.72rem;font-weight:600;color:rgba(243,236,225,.55);margin-right:2px}
.pxv-stage{position:relative;width:100%;height:min(52vh,460px);min-height:290px;background:radial-gradient(ellipse at 50% 55%,#2a2116 0%,#0d0a07 62%,#070707 100%)}
.pxv-stage model-viewer{display:block;width:100%;height:100%;--poster-color:transparent;--progress-bar-color:transparent;background:transparent;outline:none}
.pxv-ctrls{position:absolute;top:14px;right:14px;display:flex;flex-direction:column;gap:10px;z-index:6}
.pxv-glass{background:rgba(20,16,12,.55);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(211,191,162,.22)}
.pxv-glass[aria-pressed=true]{background:rgba(211,191,162,.22);border-color:rgba(211,191,162,.6);color:#fff}
.pxv-hint{position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:5;display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:99px;font-size:.72rem;font-weight:600;color:rgba(243,236,225,.85);white-space:nowrap;pointer-events:none;animation:pxvFade .5s ease both}
.pxv-ar{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:6;display:inline-flex;align-items:center;gap:9px;height:48px;padding:0 22px 0 18px;border-radius:99px;border:none;font-size:.86rem;font-weight:800;letter-spacing:.2px;color:#1b1610;background:linear-gradient(135deg,#f0e2c8,#cbb084);box-shadow:0 8px 26px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.35) inset;transition:transform .15s}
.pxv-ar:active{transform:translateX(-50%) scale(.96)}
.pxv-fadebottom{position:absolute;left:0;right:0;bottom:0;height:60px;pointer-events:none;background:linear-gradient(to top,#0c0a08,transparent);z-index:2}

/* loading / error */
.pxv-state{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;background:radial-gradient(ellipse at 50% 55%,#2a2116 0%,#0d0a07 62%,#070707 100%)}
.pxv-spin{width:46px;height:46px;border-radius:50%;border:3px solid rgba(211,191,162,.18);border-top-color:${GOLD};animation:pxvSpin .9s linear infinite}
.pxv-state b{font-size:.95rem;font-weight:700;color:#f3ece1}
.pxv-state span{font-size:.8rem;line-height:1.5;color:rgba(243,236,225,.62);max-width:280px}
.pxv-bar{width:170px;height:4px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden}
.pxv-bar i{display:block;height:100%;background:linear-gradient(90deg,#c2a77c,#f0e2c8);border-radius:4px;transition:width .25s}
.pxv-retry{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 20px;border-radius:99px;border:1px solid rgba(211,191,162,.5);background:rgba(211,191,162,.12);color:${GOLD};font-size:.85rem;font-weight:800}

/* chef */
.pxv-chef{position:absolute;left:8px;bottom:78px;z-index:4;display:flex;align-items:flex-end;pointer-events:none}
.pxv-chef model-viewer{width:92px;height:150px}
.pxv-chefsay{pointer-events:auto;margin:0 0 56px -14px;max-width:150px;padding:9px 12px;border-radius:4px 14px 14px 14px;font-size:.72rem;font-weight:600;line-height:1.45;color:rgba(243,236,225,.85);background:rgba(26,22,17,.92);border:1px solid rgba(211,191,162,.2)}

/* sheet */
.pxv-sheet{position:relative;z-index:3;margin-top:-18px;border-radius:22px 22px 0 0;background:#0c0a08;border-top:1px solid rgba(211,191,162,.14);padding:20px 18px calc(36px + env(safe-area-inset-bottom))}
.pxv-grab{width:38px;height:4px;border-radius:4px;background:rgba(255,255,255,.14);margin:-8px auto 16px}
.pxv-h{margin:0 0 9px;font-size:.7rem;font-weight:800;letter-spacing:1.8px;text-transform:uppercase;color:rgba(211,191,162,.8)}
.pxv-sec{padding:0 0 18px;margin-bottom:18px;border-bottom:1px solid rgba(255,255,255,.06)}
.pxv-p{margin:0;font-size:.92rem;line-height:1.7;color:rgba(243,236,225,.78)}
.pxv-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:9px}
.pxv-stat{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);text-align:center}
.pxv-stat svg{color:rgba(211,191,162,.75)}
.pxv-stat b{font-size:.92rem;font-weight:800;color:#f3ece1}
.pxv-stat small{font-size:.66rem;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:rgba(243,236,225,.5)}
.pxv-chips{display:flex;flex-wrap:wrap;gap:7px}
.pxv-chip{padding:7px 13px;border-radius:99px;font-size:.8rem;font-weight:600;color:rgba(243,236,225,.85);background:rgba(211,191,162,.08);border:1px solid rgba(211,191,162,.18)}

/* voice card */
.pxv-voice{border-radius:20px;padding:16px;background:linear-gradient(180deg,rgba(211,191,162,.09),rgba(211,191,162,.03));border:1px solid rgba(211,191,162,.2)}
.pxv-vhead{display:flex;align-items:center;gap:11px;margin-bottom:14px}
.pxv-vico{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(211,191,162,.14);border:1px solid rgba(211,191,162,.3);color:${GOLD};flex-shrink:0}
.pxv-vhead b{display:block;font-size:.95rem;font-weight:800;color:#f3ece1;line-height:1.25}
.pxv-vhead small{display:block;font-size:.74rem;color:rgba(243,236,225,.55);margin-top:2px}
.pxv-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.08);margin-bottom:14px}
.pxv-seg button{height:42px;border-radius:10px;border:1px solid transparent;background:transparent;font-size:.88rem;font-weight:800;color:rgba(243,236,225,.55);transition:background .15s,color .15s,border-color .15s}
.pxv-seg button[aria-checked=true]{background:rgba(211,191,162,.2);border-color:rgba(211,191,162,.5);color:#fff}
.pxv-player{display:flex;align-items:center;gap:14px;margin-bottom:12px}
.pxv-playwrap{position:relative;width:68px;height:68px;flex-shrink:0}
.pxv-ring{position:absolute;inset:0;transform:rotate(-90deg)}
.pxv-ring circle{fill:none;stroke-width:3.5}
.pxv-ring .bg{stroke:rgba(211,191,162,.18)}
.pxv-ring .fg{stroke:${GOLD};stroke-linecap:round;transition:stroke-dashoffset .25s linear}
.pxv-play{position:absolute;inset:7px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;color:#1b1610;background:linear-gradient(135deg,#f0e2c8,#cbb084);box-shadow:0 6px 18px rgba(0,0,0,.45);transition:transform .15s}
.pxv-play:active{transform:scale(.93)}
.pxv-play:disabled{opacity:.7}
.pxv-pstat{flex:1;min-width:0}
.pxv-pstat b{display:block;font-size:.92rem;font-weight:800;color:#f3ece1}
.pxv-wave{display:flex;align-items:center;gap:3px;height:20px;margin-top:5px}
.pxv-wave i{width:3px;border-radius:3px;background:${GOLD};height:5px;animation:pxvWave 1s ease-in-out infinite}
.pxv-wave.off i{animation:none;opacity:.35}
.pxv-stopbtn{width:44px;height:44px}
.pxv-text{position:relative;max-height:132px;overflow-y:auto;padding:12px 14px;border-radius:14px;background:rgba(0,0,0,.32);border:1px solid rgba(211,191,162,.12);font-size:.9rem;line-height:1.85;overscroll-behavior:contain}
.pxv-text p{margin:0}
.pxv-text .w{color:rgba(243,236,225,.55);transition:color .15s}
.pxv-text .w.done{color:rgba(243,236,225,.4)}
.pxv-text .w.now{color:${GOLD};font-weight:800;background:rgba(211,191,162,.14);border-radius:4px;padding:0 2px}
.pxv-text .empty{color:rgba(243,236,225,.5);font-style:italic}
.pxv-note{display:flex;gap:9px;align-items:flex-start;margin-top:12px;padding:10px 12px;border-radius:12px;font-size:.76rem;line-height:1.55;color:rgba(243,236,225,.75);background:rgba(224,170,80,.1);border:1px solid rgba(224,170,80,.28)}
.pxv-note svg{flex-shrink:0;margin-top:2px;color:#e0aa50}

@keyframes pxvSpin{to{transform:rotate(360deg)}}
@keyframes pxvFade{from{opacity:0;transform:translate(-50%,-6px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes pxvWave{0%,100%{height:5px}50%{height:18px}}
@media (min-width:760px){.pxv-sheet{max-width:640px;margin-left:auto;margin-right:auto;margin-top:-18px}.pxv-stage{height:min(58vh,560px)}.pxv-top{padding-left:max(18px,calc((100vw - 640px)/2))}}
@media (prefers-reduced-motion:reduce){.pxv-root *{animation:none !important;transition:none !important}}
/* ===== v3: premium header, clean stage (nothing floats over the dish), dock of controls ===== */
.pxv-top{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 14px 6px;background:#070707;border-bottom:none;text-align:center}
.pxv-back{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(211,191,162,.2);background:rgba(255,255,255,.06);color:#f3ece1;transition:transform .2s}
.pxv-back:active{transform:scale(.92)}
.pxv-topsp{width:44px}
.pxv-titlebox{min-width:0;display:flex;flex-direction:column;align-items:center}
.pxv-title{font-family:ui-serif,"New York","Iowan Old Style",Georgia,serif;font-weight:600;font-size:1.45rem;line-height:1.15;letter-spacing:-.015em;background:linear-gradient(180deg,#fcf5e6,#d9c4a1);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.pxv-tags{justify-content:center;gap:10px;margin-top:8px}
.pxv-tag{height:auto;padding:0;border:none;background:none;font-size:.72rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(243,236,225,.62);gap:6px}
.pxv-tag.gold{color:#d9c4a1;background:none}
.pxv-tag+.pxv-tag::before{content:"";width:3px;height:3px;border-radius:50%;background:rgba(243,236,225,.3);margin-right:4px}
.pxv-stage{display:flex;flex-direction:column;height:min(62vh,540px);min-height:380px;background:radial-gradient(ellipse at 50% 42%,#2a2116 0%,#0d0a07 60%,#070707 100%)}
.pxv-stage model-viewer{flex:1 1 auto;min-height:0;width:100%;height:auto}
.pxv-stage.compact{height:150px;min-height:0}
@media (max-height:640px){.pxv-stage{min-height:220px;height:min(40vh,540px)}.pxv-stage.compact{height:120px;min-height:0}}
.pxv-dock{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:10px;padding:6px 16px 18px}
.pxv-cap{margin:0;display:inline-flex;align-items:center;gap:7px;font-size:.74rem;font-weight:500;color:rgba(243,236,225,.5)}
.pxv-dockrow{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.pxv-pill{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;border:1px solid rgba(211,191,162,.22);background:rgba(255,255,255,.06);color:#f3ece1;font-size:.8rem;font-weight:600;transition:background .2s,transform .2s}
.pxv-pill:active{transform:scale(.95)}
.pxv-pill[aria-pressed=true]{background:rgba(211,191,162,.18);border-color:rgba(211,191,162,.5);color:#ecdcbd}
.pxv-pill.ar{background:linear-gradient(135deg,#f0e2c8,#cbb084);border-color:transparent;color:#1b1610;font-weight:700}
.pxv-sheet{margin-top:0;border-radius:26px 26px 0 0}
.pxv-chefcard{display:flex;align-items:center;gap:14px;margin:0 0 18px;padding:12px 14px;border-radius:18px;background:rgba(211,191,162,.07);border:1px solid rgba(211,191,162,.16)}
.pxv-chefcard model-viewer{width:64px;height:84px;flex:0 0 auto}
.pxv-chefcard small{display:block;font-size:.68rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#d3bfa2;margin-bottom:4px}
.pxv-chefcard p{margin:0;font-size:.9rem;line-height:1.5;color:rgba(243,236,225,.85)}

/* ===== v4: left-aligned editorial layout ===== */
.pxv-top{grid-template-columns:44px 1fr;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 16px 10px 12px;text-align:left;border-bottom:1px solid rgba(255,255,255,.06)}
.pxv-topsp{display:none}
.pxv-titlebox{align-items:flex-start;text-align:left}
.pxv-eyebrow{font-size:.62rem;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:rgba(217,196,161,.7);margin:0 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.pxv-title{font-size:1.5rem;text-align:left}
.pxv-tags{justify-content:flex-start;margin-top:7px}
.pxv-dock{align-items:flex-start;padding:6px 18px 18px}
.pxv-dockrow{justify-content:flex-start}
.pxv-cap{justify-content:flex-start}
.pxv-sheet{text-align:left;padding:22px 20px calc(36px + env(safe-area-inset-bottom));background:#0a0907}
.pxv-grab{margin:-10px 0 18px 0}
.pxv-h{font-size:.66rem;letter-spacing:.22em;color:#d3bfa2;margin-bottom:10px}
.pxv-p{font-size:.98rem;line-height:1.7;color:rgba(243,236,225,.82);max-width:34em}
.pxv-sec{border-bottom:1px solid rgba(255,255,255,.07)}
.pxv-stats{display:flex;gap:0;border:1px solid rgba(255,255,255,.08);border-radius:16px;overflow:hidden;background:rgba(255,255,255,.025)}
.pxv-stat{flex:1;align-items:flex-start;text-align:left;border:0;border-radius:0;background:none;padding:12px 14px;gap:3px;border-left:1px solid rgba(255,255,255,.07)}
.pxv-stat:first-child{border-left:0}
.pxv-stat svg{width:15px;height:15px;margin-bottom:3px}
.pxv-stat b{font-size:.95rem}
.pxv-stat small{font-size:.6rem;letter-spacing:.14em}
.pxv-chip{background:none;border:1px solid rgba(211,191,162,.25);font-weight:500;font-size:.82rem}
.pxv-chefcard{text-align:left}
.pxv-voice{padding:16px;border-radius:22px;background:#12100c;border:1px solid rgba(211,191,162,.16)}
.pxv-vhead{align-items:center;margin-bottom:12px}
.pxv-vhead b{font-family:ui-serif,Georgia,serif;font-weight:600;font-size:1.05rem}
.pxv-seg{background:rgba(255,255,255,.05);border-color:transparent;border-radius:999px;margin-bottom:14px}
.pxv-seg button{border-radius:999px;height:38px;font-size:.84rem}
.pxv-seg button[aria-checked=true]{background:linear-gradient(135deg,#f0e2c8,#cbb084);color:#1b1610;border-color:transparent}
.pxv-player{gap:14px}
.pxv-pstat{text-align:left}
.pxv-text{text-align:left;max-height:150px;font-size:.95rem;line-height:1.8;background:rgba(255,255,255,.03);border-color:rgba(255,255,255,.06)}
@media(min-width:760px){.pxv-top{padding-left:max(12px,calc((100vw - 640px)/2))}}

`;

const VegMark = ({ veg }) => (
  <span className="pxv-vegmark" style={{ borderColor: veg ? '#3fae5a' : '#d8453b' }} aria-hidden="true"><i style={{ background: veg ? '#3fae5a' : '#d8453b' }} /></span>
);

export default function DishViewer3D({ item, language = 'en', primaryColor, restaurantName = '', getPairing, onClose }) {
  const ui = UI[language === 'mr' ? 'mr' : 'en'];
  const appCode = language === 'mr' ? 'mr-IN' : 'en-IN';
  const isVeg = item.isVeg !== false;
  const hasModel = !!item.modelUrl;

  // ── 3D state ──
  const viewerRef = useRef(null);
  const [lib, setLib] = useState(hasModel ? 'loading' : 'none'); // loading | ok | fail | none
  const [model, setModel] = useState('loading'); // loading | ready | fail
  const [arFail, setArFail] = useState(false);  // AR could not start on this device
  const [progress, setProgress] = useState(0);
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [rotating, setRotating] = useState(() => !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  const hintSeen = () => { try { return localStorage.getItem('pxv_hint_seen') === '1'; } catch { return false; } };
  const [hintOn, setHintOn] = useState(() => !hintSeen());
  const [view, setView] = useState('');
  const [posterOk, setPosterOk] = useState(true);
  const rotatingRef = useRef(true);
  const idleTimer = useRef(0);
  const posterUrl = typeof item.imageUrl === 'string' && /^https:\/\//i.test(item.imageUrl) && posterOk ? item.imageUrl : '';
  const rootRef = useRef(null);
  const [arOk, setArOk] = useState(false);
  useEffect(() => { if (model !== 'ready') return undefined; const chk = () => { try { setArOk(!!viewerRef.current?.canActivateAR); } catch { setArOk(false); } }; const ids = [0, 350, 1000, 2200].map((d) => setTimeout(chk, d)); return () => ids.forEach(clearTimeout); }, [model, attempt]);

  useEffect(() => {
    if (!hasModel) return undefined;
    let alive = true;
    ensureModelViewer().then((ok) => { if (alive) setLib(ok ? 'ok' : 'fail'); });
    return () => { alive = false; };
  }, [attempt, hasModel]);

  // model-viewer events (attached natively: React 18 does not wire custom-element events)
  useEffect(() => {
    if (lib !== 'ok') return undefined;
    const el = viewerRef.current;
    if (!el) return undefined;
    const onLoad = () => { setModel('ready'); setProgress(1); };
    const onErr = () => setModel('fail');
    const onProg = (e) => setProgress(e.detail?.totalProgress ?? 0);
    // While a finger or mouse is on the dish, stop the auto-spin; resume a few seconds after the last touch (only if the guest has it switched on).
    const onCam = (e) => {
      if (e.detail?.source !== 'user-interaction') return;
      setHintOn(false); setView('');
      try { el.autoRotate = false; } catch { /* element not ready */ }
      clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => { try { el.autoRotate = rotatingRef.current; } catch { /* closed */ } }, 4500);
    };
    el.addEventListener('load', onLoad);
    el.addEventListener('error', onErr);
    el.addEventListener('progress', onProg);
    el.addEventListener('camera-change', onCam);
    const onAr = (e) => { const st = e.detail && e.detail.status; if (st === 'failed') { setArFail(true); announce('AR could not start on this device. You can keep viewing in 3D.', 'assertive'); setTimeout(() => setArFail(false), 6000); } };
    el.addEventListener('ar-status', onAr);
    if (el.loaded) onLoad();
    const slowTimer = setTimeout(() => setSlow(true), 9000);
    const failTimer = setTimeout(() => setModel((m) => (m === 'loading' ? 'fail' : m)), 40000);
    return () => {
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onErr);
      el.removeEventListener('progress', onProg);
      el.removeEventListener('ar-status', onAr);
    el.removeEventListener('camera-change', onCam);
      clearTimeout(slowTimer); clearTimeout(failTimer); clearTimeout(idleTimer.current);
      try { el.removeAttribute('src'); } catch { /* already gone */ } // release the model and its textures when the viewer closes or retries
    };
  }, [lib, attempt]);

  // auto-rotate via the element property (a "false" attribute would still count as on)
  useEffect(() => { rotatingRef.current = rotating; const el = viewerRef.current; if (el && lib === 'ok') el.autoRotate = rotating; }, [rotating, lib, model]);
  // the gesture hint is shown once on this device, then remembered, so it never keeps covering the dish
  useEffect(() => { if (!hintOn) return undefined; const id = setTimeout(() => setHintOn(false), 7000); return () => clearTimeout(id); }, [hintOn]);
  useEffect(() => { if (!hintOn && model === 'ready') { try { localStorage.setItem('pxv_hint_seen', '1'); } catch { /* private mode */ } } }, [hintOn, model]);
  useEffect(() => { if (model === 'ready') announce(ui.ready3d); }, [model, ui.ready3d]);

  // model-viewer remembers a failed model per URL and never re-requests it. A "#retryN" suffix gives a fresh cache key but is
  // never sent to the server, so signed (S3 / Cloudinary) URLs keep working.
  const modelSrc = attempt > 0 && item.modelUrl ? `${item.modelUrl.split('#')[0]}#retry${attempt}` : item.modelUrl;

  const retry = () => { setLib('loading'); setModel('loading'); setProgress(0); setSlow(false); setAttempt((n) => n + 1); };

  // Camera presets: front, top, three-quarter. The dish keeps its own scale and target; only the angle changes.
  const PRESETS = { front: '0deg 82deg auto', top: '0deg 8deg auto', angle: '38deg 62deg auto' };
  const goView = (name) => {
    const el = viewerRef.current;
    if (!el || !PRESETS[name]) return;
    el.cameraOrbit = PRESETS[name];
    try { el.autoRotate = false; } catch { /* ignore */ }
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => { try { el.autoRotate = rotatingRef.current; } catch { /* closed */ } }, 6000);
    setView(name); setHintOn(false);
  };
  const resetView = () => {
    const el = viewerRef.current;
    if (!el) return;
    setView('');
    el.cameraOrbit = 'auto auto auto';
    el.cameraTarget = 'auto auto auto';
    el.fieldOfView = 'auto';
    el.jumpCameraToGoal?.();
    setHintOn(false);
  };

  // ── voice ──
  const voice = useDishVoice();
  const [voiceLang, setVoiceLang] = useState(() => { try { const v = sessionStorage.getItem('pxv_voice_lang'); return v && VOICE_UI[v] ? v : appCode; } catch { return appCode; } });
  const vui = VOICE_UI[voiceLang];
  const speakNow = useCallback((code) => voice.speak(item, code, { restaurantName, pairing: getPairing ? getPairing(item) : null }), [voice, item, restaurantName, getPairing]);
  const pickLang = (code) => {
    if (code === voiceLang) return;
    const wasActive = voice.status !== 'idle';
    voice.stop();
    setVoiceLang(code);
    try { sessionStorage.setItem('pxv_voice_lang', code); } catch { /* private mode */ }
    if (wasActive) setTimeout(() => speakNow(code), 120); // keep listening, now in the new language
  };
  const onPlay = () => {
    if (voice.status === 'idle') speakNow(voiceLang);
    else if (voice.status === 'playing' || voice.status === 'paused') voice.togglePause();
  };

  // karaoke text: keep the current word in view inside its own box (never scrolls the page)
  const boxRef = useRef(null);
  const nowRef = useRef(null);
  useEffect(() => {
    const box = boxRef.current; const w = nowRef.current;
    if (!box || !w) return;
    box.scrollTo({ top: Math.max(0, w.offsetTop - box.clientHeight / 2 + w.clientHeight / 2), behavior: 'smooth' });
  }, [voice.wordIndex]);

  // keyboard + focus
  const closeRef = useRef(null);
  useEffect(() => { closeRef.current?.focus({ preventScroll: true }); }, []);
  useFocusTrap(rootRef, true, onClose); // Tab stays inside the viewer, Escape closes it, focus goes back to the dish card

  // ── data for the page ──
  const title = (language === 'mr' && item.name_mr) || item.name;
  const about = descriptionFor(item, appCode, { allowEnglishFallback: true });
  const ingList = (language === 'mr' && item.ingredients?.mr?.length ? item.ingredients.mr : item.ingredients?.en) || [];
  const best = item.isBestSeller === true || item._eng?.quadrant === 'star';
  const stats = [
    item.servingSize && { icon: <Users size={16} />, label: ui.serves, value: item.servingSize },
    item.spicylevel && { icon: <Flame size={16} />, label: ui.spice, value: language === 'mr' ? (SPICE_MR[String(item.spicylevel).toLowerCase()] || cap(String(item.spicylevel))) : cap(String(item.spicylevel)) },
    item.priceHalf > 0 && { icon: <Tag size={16} />, label: ui.half, value: `₹${item.priceHalf}` },
    item.priceFull > 0 && { icon: <Tag size={16} />, label: ui.full, value: `₹${item.priceFull}` },
  ].filter(Boolean);

  const words = voice.words;
  const pct = voice.status === 'idle' || !words.length ? 0 : Math.max(0, voice.wordIndex + 1) / words.length;
  const R = 31; const C = 2 * Math.PI * R;
  const active = voice.status !== 'idle';
  const statusText = voice.status === 'playing' ? vui.playing : voice.status === 'paused' ? vui.paused : voice.status === 'starting' ? vui.starting : vui.play;
  const note = VOICE_NOTE[language === 'mr' ? 'mr' : 'en'][voice.note];

  return (
    <MotionDiv
      ref={rootRef}
      className="pxv-root"
      role="dialog" aria-modal="true" aria-label={title}
      style={{ '--pxv-accent': primaryColor || GOLD }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}
    >
      <style>{CSS}</style>

      <header className="pxv-top">
        <button ref={closeRef} type="button" className="pxv-back" aria-label={ui.close} onClick={onClose}><ChevronLeft size={22} strokeWidth={2} /></button>
        <div className="pxv-titlebox">
          {restaurantName && <p className="pxv-eyebrow">{restaurantName}</p>}
          <h2 className="pxv-title">{title}</h2>
          <div className="pxv-tags">
            {item.isVeg !== undefined && <span className="pxv-tag"><VegMark veg={isVeg} />{isVeg ? ui.veg : ui.nonveg}</span>}
            {best && <span className="pxv-tag gold"><Crown size={11} />{ui.best}</span>}
            {item.isChefSpecial && <span className="pxv-tag gold"><ChefHat size={11} />{ui.chef}</span>}
          </div>
        </div>
        <span className="pxv-topsp" aria-hidden="true" />
      </header>

      <div className="pxv-scroll">
        <section className={`pxv-stage${posterUrl ? ' has-poster' : ''}${!hasModel && !posterUrl ? ' compact' : ''}`}>
          {posterUrl && (
            <img className={`pxv-poster${lib === 'ok' && model === 'ready' ? ' gone' : lib === 'ok' && model === 'loading' ? '' : ' dim'}`} src={posterUrl} alt="" aria-hidden="true" decoding="async" onError={() => setPosterOk(false)} />
          )}
          <span className="pxv-badge" role="status">{lib === 'ok' && model === 'ready' ? <Box size={12} /> : null}{lib === 'ok' && model === 'ready' ? ui.b3d : lib === 'loading' || (lib === 'ok' && model === 'loading') ? ui.bLoad : posterUrl ? ui.bImg : ui.bNone}</span>
          {lib === 'none' && (
            <div className="pxv-state"><Box size={34} color={GOLD} style={{ opacity: 0.7 }} /><b>{ui.none}</b></div>
          )}

          {arFail && <div role="status" style={{ position: 'absolute', left: 16, right: 16, bottom: 78, zIndex: 8, padding: '10px 14px', borderRadius: 12, background: 'rgba(20,17,12,.92)', color: '#f1e6d0', fontSize: 13, textAlign: 'center' }}>AR could not start on this device. You can keep viewing in 3D.</div>}

          {lib === 'ok' && (
            <model-viewer
              key={`${item._id}-${attempt}`}
              ref={viewerRef}
              src={modelSrc}
              alt={title}
              ar=""
              ar-modes="webxr scene-viewer quick-look"
              ar-scale="auto"
              ar-placement="floor"
              camera-controls=""
              auto-rotate=""
              touch-action="pan-y"
              loading="eager"
              environment-image="neutral"
              shadow-intensity="1.1"
              shadow-softness="1"
              exposure="1"
            >
            </model-viewer>
          )}

          {lib === 'ok' && model === 'ready' && (
            <>
              <div className="pxv-dock">
                {hintOn && <p className="pxv-cap"><Hand size={13} />{ui.hint}</p>}
                <div className="pxv-views" role="group" aria-label={ui.views}>
                  <span>{ui.views}</span>
                  {[['front', ui.vFront], ['top', ui.vTop], ['angle', ui.vAngle]].map(([k, l]) => (
                    <button key={k} type="button" className="pxv-pill" aria-pressed={view === k} onClick={() => goView(k)}>{l}</button>
                  ))}
                </div>
                <div className="pxv-dockrow">
                  <button type="button" className="pxv-pill" aria-pressed={rotating} onClick={() => setRotating((v) => !v)}><RotateCw size={16} />{ui.rotate}</button>
                  <button type="button" className="pxv-pill" onClick={resetView}><Focus size={16} />{ui.reset}</button>
                  {arOk && <button type="button" className="pxv-pill ar" onClick={() => { try { viewerRef.current?.activateAR(); } catch { /* AR not available */ } }}><Box size={16} />{ui.ar}</button>}
                </div>
              </div>
            </>
          )}

          {(lib === 'loading' || (lib === 'ok' && model === 'loading')) && (
            <div className="pxv-state" role="status" aria-live="polite">
              <div className="pxv-spin" />
              <b>{lib === 'loading' ? ui.loading : ui.loadingModel}</b>
              {lib === 'ok' && progress > 0 && <div className="pxv-bar"><i style={{ width: `${Math.round(progress * 100)}%` }} /></div>}
              {slow && <span>{ui.slow}</span>}
            </div>
          )}

          {(lib === 'fail' || (lib === 'ok' && model === 'fail')) && (
            <div className="pxv-state" role="alert">
              <TriangleAlert size={34} color="#e0aa50" />
              <b>{lib === 'fail' ? ui.libFail : ui.modelFail}</b>
              <span>{ui.failHelp}</span>
              <button type="button" className="pxv-retry" onClick={retry}><RefreshCw size={16} />{ui.retry}</button>
            </div>
          )}
        </section>

        <div className="pxv-sheet">
          <div className="pxv-grab" aria-hidden="true" />

          {item.isChefSpecial && (item.chefMessage || item.chefurl) && (
            <div className="pxv-chefcard">
              {item.chefurl && <model-viewer src={item.chefurl} autoplay="" interaction-prompt="none" shadow-intensity="0" camera-orbit="10deg 80deg 3m" camera-target="0m 0.8m 0m" />}
              <div><small>{ui.chef}</small><p>“{item.chefMessage || ui.chefSay}”</p></div>
            </div>
          )}

          {about && (
            <section className="pxv-sec">
              <h3 className="pxv-h">{ui.about}</h3>
              <p className="pxv-p">{about}</p>
            </section>
          )}

          {stats.length > 0 && (
            <section className="pxv-sec">
              <div className="pxv-stats">
                {stats.map((s) => (
                  <div className="pxv-stat" key={s.label}>
                    {s.icon}
                    <b>{s.value}</b>
                    <small>{s.label}</small>
                  </div>
                ))}
              </div>
            </section>
          )}

          {ingList.length > 0 && (
            <section className="pxv-sec">
              <h3 className="pxv-h">{ui.ingredients}</h3>
              <div className="pxv-chips">{ingList.slice(0, 8).map((g, i) => <span className="pxv-chip" key={`${g}-${i}`}>{g}</span>)}</div>
            </section>
          )}

          {voice.supported && (
            <section className="pxv-voice" aria-label={vui.title}>
              <div className="pxv-vhead">
                <div className="pxv-vico"><Volume2 size={19} /></div>
                <div><b>{vui.title}</b><small>{vui.sub}</small></div>
              </div>

              <div className="pxv-seg" role="radiogroup" aria-label={vui.lang}>
                {VOICE_LANGS.map(({ code, label }) => (
                  <button key={code} type="button" role="radio" aria-checked={voiceLang === code} onClick={() => pickLang(code)}>{label}</button>
                ))}
              </div>

              <div className="pxv-player">
                <div className="pxv-playwrap">
                  <svg className="pxv-ring" viewBox="0 0 68 68" aria-hidden="true">
                    <circle className="bg" cx="34" cy="34" r={R} />
                    <circle className="fg" cx="34" cy="34" r={R} strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
                  </svg>
                  <button type="button" className="pxv-play" onClick={onPlay} disabled={voice.status === 'starting'}
                    aria-label={voice.status === 'playing' ? vui.pause : voice.status === 'paused' ? vui.resume : vui.play}>
                    {voice.status === 'playing' ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />}
                  </button>
                </div>
                <div className="pxv-pstat">
                  <b>{statusText}</b>
                  <div className={`pxv-wave${voice.status === 'playing' ? '' : ' off'}`} aria-hidden="true">
                    {[0, 0.15, 0.3, 0.1, 0.4, 0.22, 0.05, 0.35, 0.18, 0.28].map((d, i) => <i key={i} style={{ animationDelay: `${d}s` }} />)}
                  </div>
                </div>
                {active && (
                  <button type="button" className="pxv-iconbtn pxv-stopbtn" aria-label={vui.stop} title={vui.stop} onClick={voice.stop}><Square size={16} fill="currentColor" /></button>
                )}
              </div>

              <div className="pxv-text" ref={boxRef} aria-live="polite">
                {active && words.length ? (
                  <p>
                    {words.map((w, i) => (
                      <span key={i} ref={i === voice.wordIndex ? nowRef : null} className={`w${i === voice.wordIndex ? ' now' : i < voice.wordIndex ? ' done' : ''}`}>{w}{' '}</span>
                    ))}
                  </p>
                ) : (
                  <p className="empty">{vui.empty}</p>
                )}
              </div>

              {note && <div className="pxv-note" role="note"><TriangleAlert size={15} /><span>{note}</span></div>}
            </section>
          )}
        </div>
      </div>
    </MotionDiv>
  );
}
