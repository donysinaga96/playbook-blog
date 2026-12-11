// Screenshot + ukuran layar pertama beranda civic (M5). Server: build produksi
// apps/web dengan database uji berisi make-fixtures.mjs + beranda-civic.sql,
// host konoha.localhost. Pemakaian: node capture.mjs <dir> [port]
/* global document, window */
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const require = createRequire(new URL('../../../../../apps/web/package.json', import.meta.url))
const { chromium } = require('playwright')
const out = resolve(process.argv[2])
const base = `http://konoha.localhost:${process.argv[3] ?? '3100'}`

const browser = await chromium.launch()
const metrics = {}
for (const [width, height] of [[320, 568], [320, 640], [359, 640], [360, 640], [768, 1024], [1280, 800]]) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'id-ID', timezoneId: 'Asia/Jakarta' })
  const page = await context.newPage()
  const messages = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && messages.push(m.text()))
  page.on('pageerror', (e) => messages.push(e.message))
  await page.addInitScript(() => {
    window.__cls = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto(`${base}/`, { waitUntil: 'networkidle' })
  const key = `${width}x${height}`
  await page.screenshot({ path: join(out, `layar-pertama.${key}.png`) })
  const first = await page.evaluate(() => {
    const bottom = (el) => (el ? Math.round(el.getBoundingClientRect().bottom) : null)
    const doors = [...document.querySelectorAll('.cv-doors__link')]
    return {
      h1Bottom: bottom(document.querySelector('h1')),
      dekBottom: bottom(document.querySelector('.cv-opening__dek')),
      searchBottom: bottom(document.querySelector('.cv-ask__form')),
      doorBottoms: doors.map(bottom),
      doorsFullyVisible: doors.filter((d) => d.getBoundingClientRect().bottom <= window.innerHeight && d.offsetParent).length,
      mascotTop: Math.round(document.querySelector('.cv-speech')?.getBoundingClientRect().top ?? 0),
    }
  })
  // Gulir bertahap agar gambar lazy dimuat sebelum screenshot penuh.
  for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += height / 2) {
    await page.evaluate((to) => window.scrollTo(0, to), y)
    await page.waitForTimeout(40)
  }
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(200)
  await page.screenshot({ path: join(out, `beranda.${key}.png`), fullPage: true })
  metrics[key] = {
    ...first,
    ...(await page.evaluate(() => {
      const small = [...document.querySelectorAll('.cv-home a, .cv-home button, .cv-home input')]
        .filter((e) => e.offsetParent && !e.closest('[aria-hidden="true"]'))
        .map((e) => {
          // Tautan baris ledger diperluas ::after ke seluruh baris.
          const box = (e.classList.contains('cv-row__link') ? e.closest('.cv-row') : e).getBoundingClientRect()
          return { cls: e.className, text: e.textContent.trim().slice(0, 30), w: Math.round(box.width), h: Math.round(box.height) }
        })
        .filter((t) => t.h < 44 || t.w < 44)
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        h1: document.querySelectorAll('h1').length,
        brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
        images: document.images.length,
        mascots: document.querySelectorAll('.mascot-image').length,
        wordmark: Math.round(document.querySelector('.cv-brand__wordmark')?.getBoundingClientRect().width ?? 0),
        wordmarkRight: Math.round(document.querySelector('.cv-brand__wordmark')?.getBoundingClientRect().right ?? 0),
        toolsLeft: Math.round(document.querySelector('.cv-header__tools')?.getBoundingClientRect().left ?? 0),
        footerHeight: Math.round(document.querySelector('.cv-footer').getBoundingClientRect().height),
        cls: Math.round(window.__cls * 1000) / 1000,
        runningAnimations: document.getAnimations().length,
        smallTargets: small,
      }
    })),
    console: messages,
  }
  await context.close()
}
await browser.close()
writeFileSync(join(out, 'metrics.json'), `${JSON.stringify(metrics, null, 2)}\n`)
for (const [k, m] of Object.entries(metrics)) console.log(k, JSON.stringify(m))
