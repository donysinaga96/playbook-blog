/* global document, window */
// Tangkapan M7 (kategori, tag, penulis, arsip, cari, 404, Tentang) dari server
// lokal dengan data contoh. Pemakaian: node capture.mjs <dir>
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const require = createRequire(new URL('../../../../../apps/web/package.json', import.meta.url))
const { chromium } = require('playwright')
const out = process.argv[2] ?? '.'
mkdirSync(out, { recursive: true })
const base = 'http://konoha.localhost:3100'
const pages = {
  'kategori': '/category/bantuan-sosial',
  'kategori-latihan': '/category/cpns',
  'kategori-induk': '/category/panduan-layanan',
  'tag': '/tag/syarat-dokumen',
  'penulis': '/author/redaksi-berita-konoha',
  'arsip': '/archive',
  'cari': '/search?q=bansos',
  'cari-kosong': '/search?q=zzzqxq',
  '404': '/alamat-yang-salah',
  'tentang': '/p/tentang-kami',
}
const browser = await chromium.launch()
const metrics = {}
for (const [width, height] of [[320, 568], [360, 640], [1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'id-ID', hasTouch: width < 1000, isMobile: width < 768 })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(`${m.type()}: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  for (const [name, path] of Object.entries(pages)) {
    errors.length = 0
    const res = await page.goto(base + path, { waitUntil: 'networkidle' })
    for (let y = 0; y < 6000; y += 400) { await page.mouse.wheel(0, 400); await page.waitForTimeout(30) }
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(400)
    const m = await page.evaluate(() => ({
      headings: [...document.querySelectorAll('main h1, main h2, main h3')].map((e) => e.tagName[1]).join(''),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
      mascot: [...document.querySelectorAll('img.mascot-image')].map((i) => `${i.getAttribute('src').split('/').pop()}@${Math.round(i.getBoundingClientRect().width)}`),
      small: [...document.querySelectorAll('main a, main button, main input, .cv-about a')]
        .filter((e) => e.offsetParent && !e.closest('.breadcrumb, .prose, .article-card__meta, .article-card__category, .article-card__title, .cv-row__title, .archive__body'))
        .map((e) => [String(e.className || e.tagName), e.textContent.trim().slice(0, 24), Math.round(e.getBoundingClientRect().height)])
        .filter((r) => r[2] < 44),
    }))
    m.status = res.status()
    // 404 memang membuat browser mencatat satu galat jaringan.
    m.errors = [...errors]
    metrics[`${name}.${width}`] = m
    await page.screenshot({ path: join(out, `${name}.${width}.png`), fullPage: true })
  }
  await ctx.close()
}
await browser.close()
writeFileSync(join(out, 'metrics.json'), JSON.stringify(metrics, null, 1) + '\n')
for (const [k, v] of Object.entries(metrics)) console.log(k, JSON.stringify(v))
