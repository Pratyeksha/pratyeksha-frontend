// Quality gate for the marketing site: node site/check.mjs
// Builds the site in memory and checks what search engines, AI answer engines, screen readers and visitors depend on. Exit code 1 on any failure.
import { parse } from 'node-html-parser';
import { buildSite } from './build.js';
import { PAGES, FAQ, MODULES } from './content.js';

const BASE = 'https://www.example.com';
const { files } = buildSite({ siteUrl: BASE, apiUrl: 'https://api.example.com/api', ga: 'G-TEST' });
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.log('  FAIL ' + msg); } };
const sec = (t) => console.log('\n' + t);

const pages = Object.entries(PAGES).map(([key, p]) => ({ key, ...p, html: files.get(p.path)?.body, root: null }));
for (const p of pages) { ok(!!p.html, `page exists: ${p.path}`); if (p.html) p.root = parse(p.html, { comment: false }); }
const hasFile = (u) => files.has(u.split('#')[0].replace(/\/+$/, '') || '/');
const pagePaths = new Set(pages.map((p) => p.path));

for (const p of pages.filter((x) => x.root)) {
  sec(`${p.path}`);
  const r = p.root, html = p.html;
  // ---- SEO basics
  ok(/<html lang="[a-zA-Z-]+"/.test(html), 'html lang set');
  const title = r.querySelector('title')?.text || ''; ok(title.length >= 15 && title.length <= 72, `title length 15-72 (is ${title.length}): "${title}"`);
  const desc = r.querySelector('meta[name="description"]')?.getAttribute('content') || ''; ok(desc.length >= 70 && desc.length <= 175, `meta description length 70-175 (is ${desc.length})`);
  const canon = r.querySelector('link[rel="canonical"]')?.getAttribute('href'); ok(p.noindex ? true : canon === BASE + p.path, `canonical is ${BASE + p.path} (is ${canon})`);
  const robots = r.querySelector('meta[name="robots"]')?.getAttribute('content') || ''; ok(p.noindex ? /noindex/.test(robots) : /index,follow/.test(robots), `robots meta correct (${robots})`);
  for (const k of ['og:title', 'og:description', 'og:image', 'og:type']) ok(!!r.querySelector(`meta[property="${k}"]`), `meta ${k}`);
  ok(!!r.querySelector('meta[name="twitter:card"]'), 'twitter card');
  ok(!!r.querySelector('meta[name="viewport"]'), 'viewport meta');
  // ---- structure
  const h1s = r.querySelectorAll('h1'); ok(h1s.length === 1, `exactly one h1 (found ${h1s.length})`);
  ok(r.querySelectorAll('main').length === 1, 'one <main>'); ok(!!r.querySelector('header'), '<header>'); ok(!!r.querySelector('footer'), '<footer>'); ok(!!r.querySelector('nav[aria-label="Primary"]'), 'labelled primary nav');
  ok(!!r.querySelector('a.skip[href="#main"]'), 'skip link');
  let last = 1; const order = []; for (const h of r.querySelectorAll('h1,h2,h3,h4')) { const n = Number(h.tagName[1]); order.push(n); if (n > last + 1) { ok(false, `heading level jumps h${last} to h${n}: "${h.text.trim().slice(0, 50)}"`); } last = n; }
  // ---- ids and anchors
  const ids = new Map(); for (const el of r.querySelectorAll('[id]')) ids.set(el.id, (ids.get(el.id) || 0) + 1);
  ok([...ids.values()].every((n) => n === 1), `ids unique (dupes: ${[...ids].filter(([, n]) => n > 1).map(([k]) => k).join(',')})`);
  for (const a of r.querySelectorAll('a[href^="#"]')) { const t = a.getAttribute('href').slice(1); if (t) ok(ids.has(t), `anchor #${t} exists`); }
  // ---- links
  for (const a of r.querySelectorAll('a[href]')) { const h = a.getAttribute('href'); if (/^(https?:|mailto:|tel:|#)/.test(h)) continue;
    const [path, frag] = h.split('#'); const pth = (path || '').replace(/\/+$/, '');
    if (!pth) continue; const isApp = ['/owner', '/operator', '/kitchen'].includes(pth);
    ok(isApp || pagePaths.has(pth) || hasFile(pth), `internal link resolves: ${h}`);
    if (frag && pagePaths.has(pth)) { const tgt = parse(files.get(pth).body); ok(!!tgt.querySelector(`[id="${frag}"]`), `link target exists: ${h}`); } }
  for (const a of r.querySelectorAll('a[target="_blank"]')) ok(/noopener/.test(a.getAttribute('rel') || ''), 'target=_blank has rel=noopener');
  // ---- assets exist
  for (const el of r.querySelectorAll('link[href^="/assets/"],script[src^="/assets/"],img[src^="/assets/"]')) ok(hasFile(el.getAttribute('href') || el.getAttribute('src')), `asset exists: ${el.getAttribute('href') || el.getAttribute('src')}`);
  ok(!html.includes('__MARK__') && !html.includes('undefined') && !html.includes('[object Object]'), 'no template leftovers (__MARK__, undefined, [object Object])');
  // ---- images and accessibility
  for (const img of r.querySelectorAll('img')) ok(img.hasAttribute('alt'), `img has alt: ${img.getAttribute('src')}`);
  for (const f of r.querySelectorAll('figure[role="img"]')) ok((f.getAttribute('aria-label') || '').length > 30, 'mock-up figure has a real description');
  for (const el of r.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not(.hp),select,textarea')) ok(!!el.closest('label') || (el.id && !!r.querySelector('label[for="' + el.id + '"]')) || !!el.getAttribute('aria-label'), `form control has a label: ${el.getAttribute('name')}`);
  // ---- CSP: no inline scripts or inline event handlers (script-src 'self')
  for (const s of r.querySelectorAll('script')) ok(s.getAttribute('type') === 'application/ld+json' || !!s.getAttribute('src'), 'no inline executable script');
  ok(!/\son(click|load|error|submit|change)=/i.test(html), 'no inline event handlers');
  // ---- structured data
  const lds = r.querySelectorAll('script[type="application/ld+json"]'); ok(lds.length === 1, 'one JSON-LD block');
  let graph = null; try { graph = JSON.parse(lds[0].text); } catch { ok(false, 'JSON-LD parses'); }
  if (graph) {
    const types = graph['@graph'].map((n) => n['@type']); for (const t of ['Organization', 'WebSite', 'SoftwareApplication']) ok(types.includes(t), `JSON-LD has ${t}`);
    ok(types.some((t) => /Page$/.test(t)), 'JSON-LD has a page node');
    const ids2 = graph['@graph'].map((n) => n['@id']).filter(Boolean); ok(new Set(ids2).size === ids2.length, 'JSON-LD @ids unique');
    const faq = graph['@graph'].find((n) => n['@type'] === 'FAQPage');
    const sums = r.querySelectorAll('.faq details summary span:first-child').map((s) => s.text.trim());
    if (faq) { const qs = faq.mainEntity.map((q) => q.name); ok(JSON.stringify(qs) === JSON.stringify(sums), 'FAQPage questions match the visible questions, in order');
      const vis = r.querySelectorAll('.faq .ans p').map((x) => x.text.trim()); ok(JSON.stringify(faq.mainEntity.map((q) => q.acceptedAnswer.text)) === JSON.stringify(vis), 'FAQPage answers match the visible answers'); }
    else ok(sums.length === 0, 'visible FAQ has FAQPage markup');
    if (p.key === 'home') { ok(types.includes('HowTo') && types.includes('ItemList'), 'home has HowTo and ItemList'); ok(!!r.querySelector('[data-speakable]'), 'speakable summary present'); }
    if (p.path !== '/landing' && !p.noindex) ok(types.includes('BreadcrumbList') === !!r.querySelector('nav.crumbs'), 'breadcrumb markup matches visible breadcrumbs');
  }
  ok(Buffer.byteLength(html) < 120 * 1024, `HTML under 120 KB (is ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
}

sec('Whole site');
ok(pages.filter((p) => !p.noindex).every((p) => files.get('/sitemap.xml').body.includes(`<loc>${BASE}${p.path}</loc>`)), 'sitemap lists every indexable page');
ok(!files.get('/sitemap.xml').body.includes('/thank-you'), 'sitemap leaves out noindex pages');
const robots = files.get('/robots.txt').body; ok(/Sitemap: https:\/\/www\.example\.com\/sitemap\.xml/.test(robots), 'robots.txt points to the sitemap');
for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) ok(new RegExp(`User-agent: ${bot}\\nAllow: /`).test(robots), `robots.txt allows ${bot}`);
ok(/Disallow: \/owner/.test(robots) && /Disallow: \/api\//.test(robots), 'robots.txt keeps private apps and API out');
const llms = files.get('/llms.txt').body; ok(llms.startsWith('# Pratyeksha') && /^> /m.test(llms), 'llms.txt has a title and summary');
for (const m of llms.matchAll(/\]\((https:\/\/www\.example\.com[^)]*)\)/g)) ok(hasFile(m[1].replace(BASE, '')), `llms.txt link resolves: ${m[1]}`);
const full = files.get('/llms-full.txt').body; ok(MODULES.every((m) => full.includes(m.name)) && FAQ.every(([q]) => full.includes(q)), 'llms-full.txt covers every module and every FAQ');
const css = [...files].find(([k]) => /site-.*\.css$/.test(k))[1].body, js = [...files].find(([k]) => /site-.*\.js$/.test(k))[1].body;
ok(Buffer.byteLength(css) < 80 * 1024, `CSS under 80 KB (is ${(Buffer.byteLength(css) / 1024).toFixed(0)} KB)`); ok(Buffer.byteLength(js) < 20 * 1024, `JS under 20 KB (is ${(Buffer.byteLength(js) / 1024).toFixed(1)} KB)`);
ok(!/https:\/\/fonts\.(googleapis|gstatic)\.com/.test(css), 'fonts are self-hosted (no third-party font request)');

sec('Colour contrast (WCAG AA, 4.5:1 for text)');
const lum = (hex) => { const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const tok = {}; for (const m of (await import('node:fs')).readFileSync(new URL('./site.css', import.meta.url), 'utf8').matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)) tok[m[1]] = m[2];
const pairs = [['ink', 'paper'], ['ink-2', 'paper'], ['muted', 'paper'], ['muted', 'paper-2'], ['muted', 'white'], ['bronze-ink', 'paper'], ['bronze-ink', 'paper-2'], ['bronze-ink', 'white'], ['paper', 'ink'], ['on-night', 'night'], ['on-night-muted', 'night'], ['bronze-soft', 'night'], ['on-night-muted', 'night-2'], ['ok', 'white'], ['bad', 'white']];
for (const [f, b] of pairs) { const r2 = ratio(tok[f], tok[b]); ok(r2 >= 4.5, `${f} on ${b} = ${r2.toFixed(2)}:1`); }
ok(ratio('#ffffff', tok['bronze-ink']) >= 4.5, `white on bronze-ink (sticky CTA) = ${ratio('#ffffff', tok['bronze-ink']).toFixed(2)}:1`);

const dk = { ...tok }; const dkCss = (await import('node:fs')).readFileSync(new URL('./fx.css', import.meta.url), 'utf8').match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)[1]; for (const m of dkCss.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)) dk[m[1]] = m[2];
for (const [f, b] of [['ink', 'paper'], ['ink-2', 'paper'], ['muted', 'paper'], ['muted', 'paper-2'], ['muted', 'white'], ['bronze-ink', 'paper'], ['bronze-ink', 'paper-2'], ['bronze-ink', 'white'], ['on-night-muted', 'night-2']]) { const r2 = ratio(dk[f], dk[b]); ok(r2 >= 4.5, `dark theme: ${f} on ${b} = ${r2.toFixed(2)}:1`); }
sec('Experience page');
{ const x = files.get('/landing/experience').body; const R = parse(x);
  ok((x.match(/<h1[ >]/g) || []).length === 1, 'experience: one h1'); ok(!!R.querySelector('#xmotion'), 'experience: less-motion button present'); ok(R.querySelectorAll('canvas[role=img][aria-label],canvas[aria-hidden=true]').length >= 3, 'experience: every canvas is labelled or hidden');
  ok(R.querySelectorAll('[data-cmp]').length === 1 && !!R.querySelector('[data-cmp]').getAttribute('aria-label'), 'experience: before/after slider is a labelled range');
  ok(!x.includes('__MARK__') && !x.includes('__LAND__'), 'experience: no unreplaced placeholders'); ok(/Sample|sample|Illustrative|illustrative/.test(x), 'experience: demo figures are labelled as sample data');
  ok(R.querySelectorAll('.tk[aria-pressed],.tsw[role=switch][aria-checked]').length >= 5, 'experience: toggles expose pressed/checked state'); ok(!!R.querySelector('.sr-x[aria-label]'), 'experience: swipe rows have a button alternative'); ok(!!R.querySelector('[data-move],[data-grav-drop]'), 'experience: drag demos have button alternatives'); }

console.log(`\n${checks - fails}/${checks} checks passed${fails ? `, ${fails} FAILED` : ''}`);
process.exit(fails ? 1 : 0);
