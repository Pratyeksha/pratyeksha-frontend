import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import { buildSite, outPath } from './site/build.js'

// The marketing site (landing, features, restaurants, cafes, about, demo, privacy, terms, thank-you) is generated from ./site as real, fully
// pre-rendered HTML at build time, with its own tiny CSS and JavaScript: search engines and AI crawlers read the actual content without running
// any script. Absolute URLs (canonical, Open Graph, sitemap, llms.txt, structured data) come from VITE_SITE_URL, for example https://www.yourdomain.com.
// If it is not set, tags that need an absolute URL are left out instead of pointing at a wrong host.
function site(env) {
  const opts = () => ({ siteUrl: env.VITE_SITE_URL, apiUrl: env.VITE_API_URL, ga: env.VITE_GA_MEASUREMENT_ID })
  const base = String(env.VITE_SITE_URL || '').trim().replace(/\/+$/, '').replace(/\/landing$/, '')
  return {
    name: 'pratyeksha-site',
    // The app shell (index.html) still uses __SITE__ placeholders for its own tags.
    transformIndexHtml(html) {
      if (base) return html.replaceAll('__SITE__', base)
      return html.split('\n').filter((l) => !l.includes('__SITE__')).join('\n')
    },
    // `npm run dev`: the same pages, built per request from ./site (restart the dev server after editing site/*.js; CSS edits show on reload).
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const raw = (req.url || '').split('?')[0]
        const url = raw.length > 1 ? raw.replace(/\/+$/, '') : raw
        const mine = url.startsWith('/landing') || url === '/privacy' || url === '/terms' || url === '/thank-you' || url.startsWith('/assets/') || /^\/(robots\.txt|sitemap\.xml|llms(-full)?\.txt)$/.test(url)
        if (!mine) return next()
        const f = buildSite(opts()).files.get(url)
        if (!f) return next()
        res.setHeader('Content-Type', f.type); res.setHeader('Cache-Control', 'no-store'); res.end(f.body)
      })
    },
    generateBundle() {
      for (const [p, f] of buildSite(opts()).files) this.emitFile({ type: 'asset', fileName: outPath(p, f.type), source: f.body })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // `@` → src/ is required by the vendored Bklit chart sources (shadcn-style imports); tailwindcss() only touches CSS that opts in (see src/shared/ui/bklit.css).
  return {
    plugins: [react(), tailwindcss(), site(env)],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    // Production-only trimming: no debugger statements, and console.log/debug calls are dropped (warn/error stay for diagnostics).
    esbuild: mode === 'production' ? { drop: ['debugger'], pure: ['console.log', 'console.debug'], legalComments: 'none' } : {},
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          // Stable vendor chunks: app releases no longer invalidate the browser's cached React / animation / HTTP code,
          // and every route shares one copy instead of re-bundling it.
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined
            if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run)\//.test(id)) return 'vendor-react'
            // Two animation libraries are in use (see main.jsx): keep each in its own chunk so a route only ever fetches the one it needs.
            if (/node_modules\/motion\//.test(id)) return 'vendor-motion'                                  // `motion` + its nested framer-motion (portals)
            if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'vendor-framer'  // framer-motion v11 (guest, kitchen)
            if (/node_modules\/axios\//.test(id)) return 'vendor-http'
            return undefined
          },
        },
      },
    },
  }
})