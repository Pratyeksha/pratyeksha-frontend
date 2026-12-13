// Spoken dish descriptions (English · Hindi · Marathi) for the 3D dish screen.
//
// Why this file exists / what it fixes
//  1. A Hindi or Marathi voice cannot read Latin text, and an English voice cannot read Devanagari. The old script mixed them
//     in one utterance (English dish names, English descriptions and ingredients inside Hindi/Marathi sentences), so the
//     speech came out garbled or silent. Every sentence is now split by script and each part is read by the right voice.
//  2. Chrome silently stops long utterances after ~15 s. The script is spoken sentence by sentence instead.
//  3. Voices are ranked: natural/neural female voices first (Microsoft "Online (Natural)", Google, Apple), robotic ones (eSpeak) last.
//  4. Android Chrome reports languages as "hi_IN" (underscore) – the old exact match missed those voices completely.
//  5. If a device has no Marathi voice, a Hindi voice reads the Devanagari text (close enough to be understood) and the UI says so.
//  6. Pause is implemented as "stop and resume from this sentence" because speechSynthesis.pause() is unreliable on Android.
//
// Nothing here speaks prices. Only data the menu already has is used.
import { useCallback, useEffect, useRef, useState } from 'react';

export const VOICE_LANGS = [
  { code: 'en-IN', label: 'English', short: 'EN' },
  { code: 'hi-IN', label: 'हिन्दी', short: 'हि' },
  { code: 'mr-IN', label: 'मराठी', short: 'मरा' },
];

const DEVANAGARI = /[\u0900-\u0963\u0966-\u097F]/; // letters only: the danda (U+0964/0965) is punctuation and must not make an English word count as Hindi
const LATIN = /[A-Za-z]/;
const MAX_CHUNK = 150; // characters per utterance, short enough for every engine

const langKey = (code) => String(code).slice(0, 2).toLowerCase();

// ───────────────────────── text helpers ─────────────────────────
const tidy = (v = '') => String(v).replace(/\s+/g, ' ').trim().replace(/[.।!?\s]+$/, '');

// Characters a speech engine would read out loud ("dash", "bullet", emoji names…) or that make it stumble.
const speakable = (text, code) => {
  const and = { en: 'and', hi: 'और', mr: 'आणि' }[langKey(code)] || 'and';
  return String(text)
    .replace(/&/g, ` ${and} `)
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, ' ')
    .replace(/\u{FE0F}/gu, '')
    .replace(/[—–•·|*_#~^]+/g, ', ')
    .replace(/[()[\]{}"“”]/g, ' ')
    .replace(/\s*,(\s*,)+/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
};

const joinList = (list, code) => {
  const items = list.filter(Boolean);
  if (items.length <= 1) return items[0] || '';
  const and = { en: 'and', hi: 'और', mr: 'आणि' }[langKey(code)] || 'and';
  return `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;
};

// ───────────────────────── menu data per language ─────────────────────────
const dishNameFor = (item, code) => {
  const k = langKey(code);
  if (k === 'mr') return item.name_mr || item.name || '';
  if (k === 'hi') return item.name_hi || item.name || '';
  return item.name || '';
};

const ingredientsFor = (item, code) => {
  const k = langKey(code);
  const ing = item.ingredients || {};
  const pickList = (arr) => (Array.isArray(arr) ? arr.filter((x) => typeof x === 'string' && x.trim()).slice(0, 5) : []);
  return pickList(ing[k]).length ? pickList(ing[k]) : pickList(ing.en);
};

// Only a real translation is returned for Hindi/Marathi. The English description is NOT read inside a Hindi/Marathi
// script (it would be a block of English in the middle of the sentences); the screen still shows it as text.
export const descriptionFor = (item, code, { allowEnglishFallback = false } = {}) => {
  const k = langKey(code);
  const d = item.description;
  let out = '';
  if (d && typeof d === 'object') out = d[k] || '';
  else if (k === 'mr') out = item.description_mr || item.descriptionMarathi || '';
  else if (k === 'hi') out = item.description_hi || item.descriptionHindi || '';
  else out = d || '';
  if (!out && allowEnglishFallback) out = typeof d === 'object' ? d?.en || '' : d || '';
  return tidy(out);
};

const SPICE = {
  en: { high: "It's on the spicy side.", medium: 'The spice level is medium, just right for most people.', low: "It's only lightly spiced.", mild: "It's mild and gentle on the palate.", none: "It isn't spicy at all." },
  hi: { high: 'यह काफ़ी तीखा है।', medium: 'इसका तीखापन मध्यम है, ज़्यादातर लोगों को पसंद आता है।', low: 'यह हल्का तीखा है।', mild: 'यह हल्के मसालों वाला है।', none: 'इसमें बिल्कुल तीखापन नहीं है।' },
  mr: { high: 'हा चांगलाच तिखट आहे.', medium: 'याचा तिखटपणा मध्यम आहे, बहुतेकांना आवडतो.', low: 'हा थोडासाच तिखट आहे.', mild: 'हा सौम्य चवीचा आहे.', none: 'यात अजिबात तिखट नाही.' },
};

const nativeList = (list) => list.every((x) => DEVANAGARI.test(x));

const servesNumber = (v) => {
  const s = String(v ?? '').trim();
  return /^\d+(\s*[-–]\s*\d+)?$/.test(s) ? s.replace(/\s*[-–]\s*/, ' to ') : '';
};

// ───────────────────────── the script ─────────────────────────
// Returns an array of short sentences in the requested language.
export const buildScript = (code, d) => {
  const k = langKey(code);
  const out = [];
  const spiceKey = String(d.spice || '').toLowerCase();
  const serves = servesNumber(d.serves);
  const has = (x) => x !== undefined && x !== null && x !== '';

  if (k === 'hi') {
    out.push(d.rest ? `${d.rest} में आपका स्वागत है! आइए, ${d.dish} के बारे में जानते हैं।` : `आइए, ${d.dish} के बारे में जानते हैं।`);
    if (d.best) out.push('यह हमारे यहाँ सबसे ज़्यादा पसंद किए जाने वाले व्यंजनों में से एक है।');
    else if (d.chef) out.push('यह हमारे शेफ़ की ख़ास पसंद है, बड़े प्यार से बनाया जाता है।');
    if (has(d.veg)) out.push(d.veg ? 'यह एक शाकाहारी व्यंजन है।' : 'यह एक लाजवाब मांसाहारी व्यंजन है।');
    if (d.description) out.push(`${d.description}।`);
    if (d.ingredients.length) {
      // English ingredient names stay one contiguous run (one English utterance) instead of 5 tiny hops between voices.
      if (nativeList(d.ingredients)) out.push(`इसमें ${joinList(d.ingredients, code)} डाले जाते हैं।`);
      else out.push('इसकी मुख्य सामग्री है', `${d.ingredients.join(', ')}।`);
    }
    if (SPICE.hi[spiceKey]) out.push(SPICE.hi[spiceKey]);
    if (serves) out.push(`यह लगभग ${serves.replace(' to ', ' से ')} लोगों के लिए काफ़ी रहता है।`);
    if (d.pairing) out.push(`इसके साथ ${d.pairing} भी ज़रूर आज़माइए, बहुत अच्छी जोड़ी बनती है।`);
    out.push('तो फिर देर किस बात की, एक बार ज़रूर चखिए!');
    return out;
  }

  if (k === 'mr') {
    out.push(d.rest ? `${d.rest} मध्ये तुमचे मनापासून स्वागत आहे! चला, ${d.dish} बद्दल जाणून घेऊया.` : `चला, ${d.dish} बद्दल जाणून घेऊया.`);
    if (d.best) out.push('आमच्याकडे हा पदार्थ सगळ्यात जास्त पसंत केला जातो.');
    else if (d.chef) out.push('हा आमच्या शेफचा खास पदार्थ आहे, अगदी प्रेमाने बनवलेला.');
    if (has(d.veg)) out.push(d.veg ? 'हा एक चविष्ट शाकाहारी पदार्थ आहे.' : 'हा एक चविष्ट मांसाहारी पदार्थ आहे.');
    if (d.description) out.push(`${d.description}.`);
    if (d.ingredients.length) {
      if (nativeList(d.ingredients)) out.push(`यात ${joinList(d.ingredients, code)} वापरले जाते.`);
      else out.push('यातले मुख्य घटक आहेत', `${d.ingredients.join(', ')}.`);
    }
    if (SPICE.mr[spiceKey]) out.push(SPICE.mr[spiceKey]);
    if (serves) out.push(`हा साधारण ${serves.replace(' to ', ' ते ')} जणांसाठी पुरेसा आहे.`);
    if (d.pairing) out.push(`याच्यासोबत ${d.pairing} पण नक्की घेऊन पाहा, छान जोडी जमते.`);
    out.push('तर मग, एकदा नक्की चाखून पाहा!');
    return out;
  }

  out.push(d.rest ? `Welcome to ${d.rest}! Let me tell you about ${d.dish}.` : `Let me tell you about ${d.dish}.`);
  if (d.best) out.push("It's one of our most loved dishes, and guests keep coming back for it.");
  else if (d.chef) out.push("It's our chef's own special, made with a lot of care.");
  if (has(d.veg)) out.push(d.veg ? "It's a vegetarian dish." : "It's a non-vegetarian dish.");
  if (d.description) out.push(`${d.description}.`);
  if (d.ingredients.length) out.push(`It's made with ${joinList(d.ingredients, code)}.`);
  out.push(SPICE.en[spiceKey] || (d.spice ? `The spice level is ${d.spice}.` : ''));
  if (serves) out.push(`It serves about ${serves} people.`);
  if (d.pairing) out.push(`It goes really well with ${d.pairing}.`);
  out.push('I hope you enjoy it!');
  return out.filter(Boolean);
};

// ───────────────────────── sentence → speakable segments ─────────────────────────
// Long sentences are cut at commas/spaces so no utterance is longer than MAX_CHUNK characters.
const chunkSentence = (sentence) => {
  const text = sentence.trim();
  if (text.length <= MAX_CHUNK) return text ? [text] : [];
  const parts = [];
  let rest = text;
  while (rest.length > MAX_CHUNK) {
    let cut = Math.max(rest.lastIndexOf(', ', MAX_CHUNK), rest.lastIndexOf('; ', MAX_CHUNK));
    if (cut < 40) cut = rest.lastIndexOf(' ', MAX_CHUNK);
    if (cut < 20) cut = MAX_CHUNK;
    parts.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) parts.push(rest);
  return parts;
};

// Words made of Devanagari belong to the Hindi/Marathi voice, words made only of Latin letters to the English voice.
// Digits and punctuation stay with the neighbouring word so a number is not read by a different voice.
const splitByScript = (text, primary) => {
  const words = text.split(/\s+/).filter(Boolean);
  const runs = [];
  words.forEach((w) => {
    const lang = DEVANAGARI.test(w) ? primary : LATIN.test(w) ? 'en-IN' : (runs.length ? runs[runs.length - 1].lang : primary);
    const last = runs[runs.length - 1];
    if (last && last.lang === lang) last.text += ` ${w}`;
    else runs.push({ text: w, lang });
  });
  return runs;
};

export const toSegments = (sentences, code) => {
  const segs = [];
  let startWord = 0;
  sentences.forEach((raw) => {
    chunkSentence(speakable(raw, code)).forEach((chunk) => {
      const runs = langKey(code) === 'en' ? [{ text: chunk, lang: code }] : splitByScript(chunk, code);
      runs.forEach((r) => {
        const n = r.text.split(/\s+/).filter(Boolean).length;
        if (!n) return;
        segs.push({ text: r.text, lang: r.lang, startWord, wordCount: n });
        startWord += n;
      });
    });
  });
  return segs;
};

// ───────────────────────── voice choice ─────────────────────────
const FEMALE = /neerja|swara|aarohi|heera|kalpana|lekha|veena|priya|aditi|raveena|sangeeta|shruti|female|woman|zira|hazel|susan|samantha/i;
const MALE = /prabhat|madhur|manohar|ravi\b|hemant|rishi|kunal|(^|[^a-z])male([^a-z]|$)|david|mark\b|james/i;

const voiceLangOf = (v) => String(v.lang || '').replace('_', '-').toLowerCase();

const scoreVoice = (v, code) => {
  const want = code.toLowerCase();
  const have = voiceLangOf(v);
  const name = `${v.name || ''} ${v.voiceURI || ''}`;
  let s;
  if (have === want) s = 100;
  else if (have.startsWith(want.slice(0, 2))) s = 60;
  else return -1;
  if (/natural|neural|online|enhanced|premium/i.test(name)) s += 50;
  if (/google/i.test(name)) s += 25;
  if (/microsoft/i.test(name)) s += 15;
  if (v.localService === false) s += 8;
  if (/espeak|festival|pico|compact/i.test(name)) s -= 60;
  if (FEMALE.test(name)) s += 22;
  else if (MALE.test(name)) s -= 18;
  return s;
};

export const pickVoice = (voices, code) => {
  let best = null;
  let bestScore = -1;
  (voices || []).forEach((v) => {
    const sc = scoreVoice(v, code);
    if (sc > bestScore) { best = v; bestScore = sc; }
  });
  return best;
};

// Voice for one language code, with Marathi → Hindi as a fallback.
export const resolveVoice = (voices, code) => {
  const direct = pickVoice(voices, code);
  if (direct) return { voice: direct, via: null };
  if (langKey(code) === 'mr') {
    const hi = pickVoice(voices, 'hi-IN');
    if (hi) return { voice: hi, via: 'hi' };
  }
  return { voice: null, via: null };
};

const RATE = { en: 0.97, hi: 0.93, mr: 0.9 };
const PITCH = 1.05; // a touch brighter than neutral; most natural voices ignore pitch and stay as they are

const waitForVoices = (synth, timeoutMs = 1500) => new Promise((resolve) => {
  const have = synth.getVoices();
  if (have.length) { resolve(have); return; }
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    synth.removeEventListener?.('voiceschanged', finish);
    clearTimeout(timer);
    resolve(synth.getVoices());
  };
  const timer = setTimeout(finish, timeoutMs); // Safari and some Android WebViews never fire voiceschanged
  synth.addEventListener?.('voiceschanged', finish);
});

// ───────────────────────── React hook ─────────────────────────
const IDLE = { status: 'idle', words: [], wordIndex: -1, note: '' };

export function useDishVoice() {
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined' ? window.speechSynthesis : null;
  const supported = !!synth;
  const [state, setState] = useState(IDLE);
  const r = useRef({ id: 0, segs: [], idx: 0, utter: null, resolver: null, estimator: null });

  const clearEstimator = () => { if (r.current.estimator) { clearInterval(r.current.estimator); r.current.estimator = null; } };

  const playNext = useRef(null); // playFrom calls itself for the next sentence; via a ref so the hook stays pure

  const stop = useCallback(() => {
    r.current.id += 1;
    clearEstimator();
    r.current.segs = [];
    r.current.utter = null;
    try { synth?.cancel(); } catch { /* ignore */ }
    setState(IDLE);
  }, [synth]);

  const playFrom = useCallback((runId, i) => {
    const run = r.current;
    if (run.id !== runId || !synth) return;
    if (i >= run.segs.length) { clearEstimator(); run.utter = null; setState(IDLE); return; }
    run.idx = i;
    const seg = run.segs[i];
    const { voice } = run.resolver(seg.lang);
    const k = langKey(seg.lang);
    const u = new window.SpeechSynthesisUtterance(seg.text);
    u.lang = voice ? voice.lang : seg.lang;
    if (voice) u.voice = voice;
    u.rate = RATE[k] || 0.95;
    u.pitch = PITCH;
    u.volume = 1;

    let sawBoundary = false;
    u.onstart = () => {
      if (run.id !== runId) return;
      setState((p) => ({ ...p, status: 'playing', wordIndex: seg.startWord }));
      // Many voices (Google network voices, Android) never send word boundaries: estimate the highlight from the speaking rate.
      clearEstimator();
      const t0 = Date.now();
      const secs = Math.max(0.8, seg.wordCount / (2.5 * (u.rate || 1)));
      run.estimator = setInterval(() => {
        if (sawBoundary || run.id !== runId) { clearEstimator(); return; }
        const frac = Math.min(0.98, (Date.now() - t0) / 1000 / secs);
        setState((p) => ({ ...p, wordIndex: seg.startWord + Math.min(seg.wordCount - 1, Math.floor(frac * seg.wordCount)) }));
      }, 140);
    };
    u.onboundary = (e) => {
      if (run.id !== runId || (e.name && e.name !== 'word')) return;
      sawBoundary = true;
      const before = seg.text.slice(0, e.charIndex).split(/\s+/).filter(Boolean).length;
      setState((p) => ({ ...p, wordIndex: seg.startWord + Math.min(seg.wordCount - 1, before) }));
    };
    u.onend = () => {
      if (run.id !== runId) return;
      clearEstimator();
      playNext.current(runId, i + 1);
    };
    u.onerror = (e) => {
      if (run.id !== runId) return;
      clearEstimator();
      if (e?.error === 'canceled' || e?.error === 'interrupted') return;
      if (e?.error === 'not-allowed') { stop(); return; }
      playNext.current(runId, i + 1); // a single bad sentence should not end the whole description
    };
    run.utter = u; // keep a reference: Chrome can garbage-collect a playing utterance and never fire onend
    synth.speak(u);
  }, [synth, stop]);

  // item: the menu item · code: 'en-IN' | 'hi-IN' | 'mr-IN' · ctx: { restaurantName, pairing }
  useEffect(() => { playNext.current = playFrom; }, [playFrom]);

  const speak = useCallback((item, code, ctx = {}) => {
    if (!synth || !item) return;
    const run = r.current;
    run.id += 1;
    const runId = run.id;
    clearEstimator();

    const data = {
      dish: speakable(dishNameFor(item, code), code),
      rest: speakable(ctx.restaurantName || '', code),
      veg: item.isVeg === undefined ? undefined : item.isVeg !== false,
      best: item.isBestSeller === true || item._eng?.quadrant === 'star',
      chef: item.isChefSpecial === true,
      serves: item.servingSize,
      spice: item.spicylevel,
      ingredients: ingredientsFor(item, code).map((x) => speakable(x, code)),
      description: speakable(descriptionFor(item, code), code),
      pairing: ctx.pairing ? speakable(dishNameFor(ctx.pairing, code), code) : '',
    };
    const segs = toSegments(buildScript(code, data), code);
    if (!segs.length) return;
    run.segs = segs;
    run.idx = 0;
    const words = segs.flatMap((s) => s.text.split(/\s+/).filter(Boolean));
    setState({ status: 'starting', words, wordIndex: -1, note: '' });

    const begin = (voices) => {
      if (run.id !== runId) return;
      const cache = {};
      run.resolver = (c) => (cache[c] ||= resolveVoice(voices, c));
      let note = '';
      if (langKey(code) !== 'en') {
        const main = run.resolver(code);
        if (!main.voice) note = 'missing';
        else if (main.via) note = 'viaHindi';
      }
      setState((p) => ({ ...p, note }));
      playFrom(runId, 0);
    };

    const start = () => { if (synth.getVoices().length) begin(synth.getVoices()); else waitForVoices(synth).then(begin); };
    // Chrome occasionally drops an utterance queued in the same tick as cancel(): give it a beat when something was playing.
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(start, 90); } else start();
  }, [synth, playFrom]);

  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  const togglePause = useCallback(() => {
    const run = r.current;
    if (!synth) return;
    const status = stateRef.current.status;
    if (status === 'playing') {
      run.id += 1; // invalidate callbacks of the sentence being cancelled
      clearEstimator();
      try { synth.cancel(); } catch { /* ignore */ }
      setState((p) => ({ ...p, status: 'paused' }));
    } else if (status === 'paused') {
      run.id += 1;
      const runId = run.id;
      setState((p) => ({ ...p, status: 'starting' }));
      playFrom(runId, run.idx);
    }
  }, [synth, playFrom]);

  // Leaving the screen (or the tab going to the background for good) must never leave a voice talking.
  useEffect(() => () => {
    r.current.id += 1;
    clearEstimator();
    try { synth?.cancel(); } catch { /* ignore */ }
  }, [synth]);

  return { supported, ...state, speak, stop, togglePause };
}
