// Screenshot + metrik baseline Dapur Nusantara dan Kabar Tekno (M0c, dan
// pembanding setelah M2+). Pemakaian: node capture.mjs <dir-keluaran> [port]
// Server: build produksi apps/web dengan database dev lokal (README.md).
/* global document, window, getComputedStyle */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const require = createRequire(new URL('../../../../apps/web/package.json', import.meta.url))
const { chromium } = require('playwright')
const out = resolve(process.argv[2])
const port = process.argv[3] ?? '3100'

const SITES = {
  'baseline-dapur': {
    host: 'kuliner.localhost',
    pages: { beranda: '/', kategori: '/category/resep', 'kategori-hal2': '/category/resep?page=2', artikel: '/sumatera/saksang-khas-batak', tag: '/tag/pedas', cari: '/search?q=catatan', 404: '/tidak-ada-xyz' },
  },
  'baseline-tekno': {
    host: 'tekno.localhost',
    pages: { beranda: '/', kategori: '/category/gadget', 'kategori-hal2': '/category/gadget?page=2', artikel: '/review/ponsel-lipat-makin-murah', tag: '/tag/android', cari: '/search?q=catatan', 404: '/tidak-ada-xyz' },
  },
}
// Status fokus: [nama, halaman, selector]
const FOCUS = [
  ['menu', 'beranda', 'header nav a'],
  ['tombol', 'cari', 'main button'],
  ['paginasi', 'kategori', '[aria-label*="alaman" i] a'],
  ['tag', 'artikel', 'a[href^="/tag/"]'],
  ['footer', 'beranda', 'footer a'],
]

const browser = await chromium.launch()
const metrics = {}
for (const [dir, site] of Object.entries(SITES)) {
  mkdirSync(join(out, dir), { recursive: true })
  for (const width of [360, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: width === 360 ? 640 : 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'id-ID', timezoneId: 'Asia/Jakarta' })
    const page = await context.newPage()
    const errors = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    const open = async (path) => {
      errors.length = 0
      const response = await page.goto(`http://${site.host}:${port}${path}`, { waitUntil: 'networkidle' })
      return response.status()
    }
    for (const [name, path] of Object.entries(site.pages)) {
      const status = await open(path)
      await page.screenshot({ path: join(out, dir, `${name}.${width}.png`), fullPage: true })
      metrics[`${dir}/${name}.${width}`] = {
        path,
        status,
        ...(await page.evaluate(() => ({
          h1: document.querySelectorAll('h1').length,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
        }))),
        errors: [...errors],
      }
    }
    for (const [name, pageName, selector] of FOCUS) {
      await open(site.pages[pageName])
      const target = page.locator(`${selector}:visible`).first()
      if ((await target.count()) === 0) {
        metrics[`${dir}/fokus-${name}.${width}`] = { found: false }
        continue
      }
      await page.keyboard.press('Tab') // agar focus() berikutnya cocok dengan :focus-visible
      await target.focus()
      await target.scrollIntoViewIfNeeded()
      await page.screenshot({ path: join(out, dir, `fokus-${name}.${width}.png`) })
      metrics[`${dir}/fokus-${name}.${width}`] = await target.evaluate((el) => {
        const s = getComputedStyle(el)
        const r = el.getBoundingClientRect()
        return { found: true, outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`, width: Math.round(r.width), height: Math.round(r.height) }
      })
    }
    await context.close()
  }
}
await browser.close()
writeFileSync(join(out, 'baseline-multisite-metrics.json'), JSON.stringify(metrics, null, 2) + '\n')
console.log(Object.entries(metrics).filter(([, m]) => m.found === false || m.overflow || m.brokenImages || (m.status >= 400 && !m.path.includes('tidak-ada'))).map(([k, m]) => `${k} ${JSON.stringify(m)}`).join('\n') || 'tanpa anomali')
