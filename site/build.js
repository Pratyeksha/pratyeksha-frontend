// Builds the whole marketing site in memory: pages, hashed CSS and JS, fonts, images, robots.txt, sitemap.xml, llms.txt.
// Used by the Vite plugin both in dev (served from memory) and in production (written into dist/). No React, no client framework.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';
import * as R from './render.js';
import { BRAND, PAGES, MODULES, FAQ, FACTS, PERSONAS, STEPS, SAFEGUARDS, JOURNEY } from './content.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NM = path.resolve(HERE, '../node_modules');
const read = (p) => fs.readFileSync(p);
const hash = (buf) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);

// Fonts are self-hosted (faster, no third-party request, works with the strict content-security policy).
const FONT_FILES = {
  'inter-latin.woff2': path.join(NM, '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
  'inter-rupee.woff2': path.join(HERE, 'assets/fonts/inter-rupee.woff2'),
  'serif.woff2': path.join(NM, '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2'),
  'serif-italic.woff2': path.join(NM, '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2'),
  'devanagari.woff2': path.join(NM, '@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-500-normal.woff2'),
};
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

export function buildSite({ siteUrl = '', apiUrl = '', ga = '', day = BRAND.updated } = {}) {
  const base = String(siteUrl || '').trim().replace(/\/+$/, '').replace(/\/landing$/, '');
  const files = new Map(); // url path -> { body, type }
  const put = (p, body, type) => files.set(p, { body, type });

  // 1. fonts (content-hashed)
  const fontUrl = {};
  for (const [name, src] of Object.entries(FONT_FILES)) { const buf = read(src); fontUrl[name] = `/assets/fonts/${name.replace('.woff2', '')}-${hash(buf)}.woff2`; put(fontUrl[name], buf, 'font/woff2'); }
  const faces = `@font-face{font-family:"Inter Variable";font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontUrl['inter-latin.woff2']}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"Inter Variable";font-style:normal;font-display:swap;font-weight:100 900;src:url(${fontUrl['inter-rupee.woff2']}) format("woff2");unicode-range:U+20B9}
@font-face{font-family:"Instrument Serif";font-style:normal;font-display:swap;font-weight:400;src:url(${fontUrl['serif.woff2']}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"Instrument Serif";font-style:italic;font-display:swap;font-weight:400;src:url(${fontUrl['serif-italic.woff2']}) format("woff2");unicode-range:${LATIN}}
@font-face{font-family:"Noto Sans Devanagari";font-style:normal;font-display:swap;font-weight:500;src:url(${fontUrl['devanagari.woff2']}) format("woff2");unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF}
`;

  // 2. CSS + JS (minified, content-hashed)
  const cssRaw = faces + read(path.join(HERE, 'site.css')).toString() + '\n' + read(path.join(HERE, 'mock.css')).toString() + '\n.linkbtn{background:none;border:0;padding:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;text-underline-offset:.2em}.linkbtn:hover{color:var(--bronze-soft)}.rs{font-family:var(--sans);font-size:.7em;font-weight:500;vertical-align:.14em;margin-right:.04em}.sec--night .stage .shot{width:100%}';
  const min = (code, loader) => transformSync(code, { loader, minify: true, legalComments: 'none', target: 'es2018' }).code;
  const cssMin = min(cssRaw, 'css');
  const jsMin = min(read(path.join(HERE, 'site.js')).toString(), 'js');
  // Motion layer (all pages), boot script (theme + page-transition flag, runs before first paint) and the Experience-page demos (that page only).
  const cssMin2 = min(cssRaw + '\n' + read(path.join(HERE, 'fx.css')).toString(), 'css');
  const searchIndex = JSON.stringify([
    ...Object.entries(PAGES).filter(([, p]) => !p.noindex).map(([k, p]) => ({ t: p.title.split(/[:|]/)[0].trim(), u: p.path, k: 'Page', w: p.description })),
    ...MODULES.map((m) => ({ t: m.name, u: `/landing/features#${m.id}`, k: 'Module', w: m.promise })),
    ...FAQ.map(([q, a], i) => ({ t: q, u: `/landing#faq`, k: 'FAQ', w: a.slice(0, 120) })),
  ]);
  const fxMin = min(read(path.join(HERE, 'fx.js')).toString().replace('__INDEX__', () => searchIndex), 'js');
  const bootMin = min(read(path.join(HERE, 'boot.js')).toString(), 'js');
  const labMin = min(read(path.join(HERE, 'lab.js')).toString().replace('__LAND__', () => 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf4P+AAAAAAAAAAAAAAAD+P//ADQAAAYAAAAAAAZL8f/+AAAACADgAAAAAAYvsB/+AAAAgH/9BAAA8ADy/g/4AAMADf///+Ah////64/gAB/z/f/////A////7wcBgDv///////+B///+DAMAAPf//////9cAIP/+DoAACLP/////+BAAAD//j8AACCf/////4DAAAB//7+AAF////////CAAAAf//wAAB////////AAAAAf//wAAB/9e////9AAAAAf//gAAF34d////5AAAAAf/+AAAHBz+///9gAAAAAf/+AAAHCX+///+iAAAAAP/8AAAD4A////8MAAAAAH/4AAAH+Y////+QAAAAAB8IAAAP/+9///+AAAAAAA8AAAAf//+P//8AAAAAAAYEAAAf//fx/fwAAAAAAAcggAAf//Pg8egAAAAAAAHgAAA///vA4fCAAAAAAAAwAAA///8AYHAAAAAAAAAR0AAf//+AYBAAAAAAAAAD8AAP//+AAABAAAAAAAAD/gAEP/8AAIMAAAAAAAAD/gAAH/4AAG4AAAAAAAAH/4AAH/wAACaIAAAAAAAH/+AAD/gAACAHAAAAAAAH//AAD/gAAAwDgAAAAAAD//AAD/gAAAAAAAAAAAAB/+AAD/yAAAAZAAAAAAAA/+AAD/mAAAB9gAAAAAAAf+AAD/EAAAD/gAAAAAAAf8AAB/MAAAP/wAAAAAAA/wAAB+AAAAP/4AAAAAAA/wAAB+AAAAP/4AAAAAAA/gAAA8AAAAH/4AAAAAAA/AAAAgAAAAEDwAAAAAAB+AAAAAAAAAABwCAAAAAB4AAAAAAAAAAAACAAAAAAwAAAAAAAAAAAAEAAAAABwAAAAAAAAAAAAIAAAAABgAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAQAAAAADwH///gAAAAAAA4AAALv/+/////AAAAQL08AAf/////////wAB////gAH//////////gAj///8AcP//////////AAH////8////////////g/9//////////////////////////////////////'), 'js');
  const labCssMin = min(read(path.join(HERE, 'lab.css')).toString(), 'css');
  const cssUrl = `/assets/site-${hash(cssMin2)}.css`, jsUrl = `/assets/site-${hash(jsMin)}.js`;
  const fxUrl = `/assets/fx-${hash(fxMin)}.js`, bootUrl = `/assets/boot-${hash(bootMin)}.js`, labUrl = `/assets/lab-${hash(labMin)}.js`, labCssUrl = `/assets/lab-${hash(labCssMin)}.css`;
  put(cssUrl, cssMin2, 'text/css; charset=utf-8'); put(jsUrl, jsMin, 'application/javascript; charset=utf-8');
  put(fxUrl, fxMin, 'application/javascript; charset=utf-8'); put(bootUrl, bootMin, 'application/javascript; charset=utf-8');
  put(labUrl, labMin, 'application/javascript; charset=utf-8'); put(labCssUrl, labCssMin, 'text/css; charset=utf-8');

  // 3. images (brand lockups made from the real logo)
  const img = {};
  for (const [k, f] of [['logo', 'logo.png'], ['logoDark', 'logo-dark.png'], ['mark', 'mark.png']]) { const buf = read(path.join(HERE, 'assets', f)); img[k] = `/assets/${f.replace('.png', '')}-${hash(buf)}.png`; put(img[k], buf, 'image/png'); }

  const ctx = { base, api: apiUrl, ga, assets: { css: cssUrl, js: jsUrl, fx: fxUrl, boot: bootUrl, lab: labUrl, labCss: labCssUrl, logo: img.logo, logoDark: img.logoDark, mark: img.mark, fonts: { inter: fontUrl['inter-latin.woff2'], serif: fontUrl['serif.woff2'] } } };

  // 4. pages
  const pages = [
    ['home', R.home(ctx)], ['features', R.features(ctx)], ['experience', R.experience(ctx)], ['restaurants', R.persona('restaurants', ctx)], ['cafes', R.persona('cafes', ctx)],
    ['about', R.about(ctx)], ['demo', R.demo(ctx)], ['privacy', R.legal('privacy', ctx)], ['terms', R.legal('terms', ctx)], ['thanks', R.thanks(ctx)],
  ];
  for (const [key, html] of pages) put(PAGES[key].path, html.replaceAll('__MARK__', img.mark), 'text/html; charset=utf-8');

  // 5. robots.txt, sitemap.xml, llms.txt
  const allow = ['/'], deny = ['/thank-you', '/api/', '/owner', '/operator', '/kitchen', '/master-admin'];
  const group = (agent) => [`User-agent: ${agent}`, ...allow.map((p) => `Allow: ${p}`), ...deny.map((p) => `Disallow: ${p}`), ''].join('\n');
  const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Amazonbot', 'CCBot'];
  put('/robots.txt', [
    '# Pratyeksha. Search engines and AI answer engines are welcome on the public pages.',
    '# Private apps (owner, operator, kitchen, master admin) and the API are not for crawlers.',
    group('*'),
    '# AI search and assistant crawlers: allowed explicitly so the product can be described accurately in AI answers.',
    '# To keep content out of AI model training while staying in search, change Google-Extended, GPTBot, ClaudeBot, Applebot-Extended and CCBot to Disallow: /',
    ...ai.map(group),
    base ? `Sitemap: ${base}/sitemap.xml` : '', '',
  ].join('\n'), 'text/plain; charset=utf-8');
  if (base) {
    const prio = { home: '1.0', features: '0.9', experience: '0.7', restaurants: '0.9', cafes: '0.9', demo: '0.8', about: '0.6', privacy: '0.3', terms: '0.3' };
    const urls = Object.entries(PAGES).filter(([, p]) => !p.noindex).map(([k, p]) => `  <url><loc>${base}${p.path}</loc><lastmod>${day}</lastmod><changefreq>${k === 'privacy' || k === 'terms' ? 'yearly' : 'monthly'}</changefreq><priority>${prio[k] || '0.5'}</priority></url>`).join('\n');
    put('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, 'application/xml; charset=utf-8');
  }
  const abs = (p) => `${base}${p}`;
  const summary = 'Pratyeksha is a restaurant and caf\u00e9 management system from Kolhapur, Maharashtra, India. It connects a QR menu and ordering app for guests, a kitchen display, a manager portal and an owner app in one live system: GST billing, UPI payments, inventory, staff, and guest marketing. Guests install nothing. The menu works in English and Marathi.';
  put('/llms.txt', [
    '# Pratyeksha', '', `> ${summary}`, '',
    'Pratyeksha is for both restaurants and caf\u00e9s. Pricing is confirmed by the team after a short conversation; no public price list.', '',
    '## Pages', '',
    ...['home', 'features', 'restaurants', 'cafes', 'about', 'demo'].map((k) => `- [${PAGES[k].title}](${abs(PAGES[k].path)}): ${PAGES[k].description}`), '',
    '## The five modules', '', ...MODULES.map((m) => `- [${m.name}](${abs('/landing/features')}#${m.id}): ${m.promise}`), '',
    '## Optional', '', `- [Full text for AI models](${abs('/llms-full.txt')})`, `- [Privacy Policy](${abs('/privacy')})`, `- [Terms of Service](${abs('/terms')})`, '',
  ].join('\n'), 'text/plain; charset=utf-8');
  put('/llms-full.txt', [
    '# Pratyeksha: full description', '', `> ${summary}`, '', `Last updated: ${day}`, '',
    '## Key facts', '', ...FACTS.map(([k, v]) => `- ${k}: ${v}`), '',
    '## Modules and features', '',
    ...MODULES.flatMap((m) => [`### ${m.no}. ${m.name} (${m.kind}; used by: ${m.who})`, '', `${m.tagline} ${m.promise}`, '', ...m.groups.flatMap(([g, items]) => [`**${g}**`, ...items.map(([n, d]) => `- ${n}: ${d}`), '']), `Benefit: ${m.benefit}`, '']),
    '## Safeguards', '', ...SAFEGUARDS.map(([t, d]) => `- ${t}: ${d}`), '',
    '## A guest\u2019s visit', '', ...JOURNEY.map(([t, d], i) => `${i + 1}. ${t}: ${d}`), '',
    '## For restaurants', '', PERSONAS.restaurants.lead.replace(/<[^>]+>/g, ''), '', ...PERSONAS.restaurants.pains.map(([t, d]) => `- ${t}: ${d}`), '',
    '## For caf\u00e9s', '', PERSONAS.cafes.lead.replace(/<[^>]+>/g, ''), '', ...PERSONAS.cafes.pains.map(([t, d]) => `- ${t}: ${d}`), '',
    '## Getting started', '', ...STEPS.map(([t, d], i) => `${i + 1}. ${t}: ${d}`), '',
    '## Frequently asked questions', '', ...FAQ.flatMap(([q, a]) => [`**${q}**`, a, '']),
    '## Contact', '', `- Email: ${BRAND.email}`, ...BRAND.phones.map((p) => `- Phone / WhatsApp: ${p.display}`), `- Based in: ${BRAND.city}, ${BRAND.region}, India`, `- Instagram: ${BRAND.instagram}`, '',
  ].join('\n'), 'text/plain; charset=utf-8');

  return { files, base, urls: { css: cssUrl, js: jsUrl } };
}


/** Pages that exist as folders in dist: '/landing' -> 'landing/index.html'. Everything else keeps its own path. */
export const outPath = (urlPath, type) => (type.startsWith('text/html') ? `${urlPath.replace(/^\//, '')}/index.html` : urlPath.replace(/^\//, ''));
