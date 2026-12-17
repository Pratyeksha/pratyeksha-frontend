// node site/og.mjs <outDir>: writes og.html (1200x630 share card) next to the built site so it can be screenshotted into public/og-image.png.
import fs from 'node:fs'; import path from 'node:path';
import { buildSite } from './build.js';
import { phoneMenu } from './mock.js';
const out = path.resolve(process.argv[2] || '/tmp/site-out');
const { files, urls } = buildSite({ siteUrl: 'https://example.test' });
const logo = [...files.keys()].find((k) => /^\/assets\/logo-[0-9a-f]+\.png$/.test(k));
const mark = [...files.keys()].find((k) => /^\/assets\/mark-/.test(k));
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${urls.css}"><style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:var(--paper)}
.og{position:relative;width:1200px;height:630px;overflow:hidden;background:var(--paper)}
.og::before{content:"";position:absolute;width:900px;height:900px;right:-240px;top:-300px;border-radius:50%;background:radial-gradient(closest-side,rgba(150,110,66,.26),rgba(150,110,66,0))}
.og::after{content:"";position:absolute;left:0;right:0;bottom:0;height:10px;background:var(--bronze)}
.og-l{position:absolute;left:72px;top:60px;width:640px}
.og-l img{height:54px;margin-bottom:46px}
.og-l h1{font-size:84px;line-height:1.0;margin:0 0 30px}
.og-l p{font-size:25px;line-height:1.45;color:var(--ink-2);margin:0;max-width:560px}
.og-tags{position:absolute;left:72px;bottom:46px;display:flex;gap:10px}
.og-tags span{font-size:17px;font-weight:600;padding:9px 16px;border-radius:999px;border:1px solid var(--line-2);color:var(--ink-2);background:rgba(255,253,249,.7)}
.og-r{position:absolute;right:86px;top:56px}
.og-r .ph{transform:rotate(3deg) scale(1.16);transform-origin:top center}
</style></head><body><div class="og">
<div class="og-l"><img src="${logo}" alt=""><h1>Every table, every order, every rupee, <em>in plain sight.</em></h1><p>QR ordering, kitchen display, GST billing and live profit for restaurants and caf\u00e9s.</p></div>
<div class="og-tags"><span>Nothing for guests to install</span><span>English &amp; Marathi</span><span>GST-ready</span></div>
<div class="og-r">${phoneMenu().replace(/<figcaption>.*?<\/figcaption>/, '')}</div></div></body></html>`.replaceAll('__MARK__', mark);
fs.writeFileSync(path.join(out, 'og.html'), html); console.log('wrote', path.join(out, 'og.html'));
