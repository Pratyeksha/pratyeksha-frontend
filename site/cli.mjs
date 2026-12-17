// node site/cli.mjs <outDir> : writes the built site to a folder (used for local checks and by the Vite plugin's tests).
import fs from 'node:fs'; import path from 'node:path';
import { buildSite, outPath } from './build.js';
const out = path.resolve(process.argv[2] || 'site-out');
const { files } = buildSite({ siteUrl: process.env.VITE_SITE_URL || 'https://example.test', apiUrl: process.env.VITE_API_URL || '', ga: process.env.VITE_GA_MEASUREMENT_ID || '' });
fs.rmSync(out, { recursive: true, force: true });
for (const [p, f] of files) { const o = path.join(out, outPath(p, f.type)); fs.mkdirSync(path.dirname(o), { recursive: true }); fs.writeFileSync(o, f.body); }
let total = 0; for (const [p, f] of files) { const n = Buffer.byteLength(f.body); total += n; if (!p.includes('/fonts/')) console.log(String(n).padStart(8), p); }
console.log('files:', files.size, ' total KB:', Math.round(total / 1024));
