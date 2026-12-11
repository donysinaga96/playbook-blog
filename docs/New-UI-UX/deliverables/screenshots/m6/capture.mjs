/* global document, window, getComputedStyle, location */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
const require = createRequire('/home/vha0327502/playbook/apps/web/package.json')
const { chromium } = require('playwright')
const out = process.argv[2] ?? '.'; mkdirSync(out, { recursive: true })
const base = 'http://konoha.localhost:3100'
const pages = {
  panduan: '/surat-pribadi/cara-membuat-skck-online',
  serius: '/bantuan-sosial/cek-penerima-pkh-bpnt',
  'tanpa-maskot': '/politik-nasional/revisi-aturan-layanan-publik',
  cpns: '/cpns/dokumen-pendaftaran-cpns',
}
const browser = await chromium.launch()
const metrics = {}
for (const [width, height] of [[320, 568], [360, 640], [768, 1024], [1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'id-ID', hasTouch: width < 1000, isMobile: width < 768 })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(`${m.type()}: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  for (const [name, path] of Object.entries(pages)) {
    errors.length = 0
    const res = await page.goto(base + path, { waitUntil: 'networkidle' })
    const m = await page.evaluate(() => {
      const top = (s) => Math.round(document.querySelector(s)?.getBoundingClientRect().top ?? -1)
      const small = [...document.querySelectorAll('main a, main button, main summary, main input')]
        .filter((e) => e.offsetParent && !e.closest('.prose, .facts, .breadcrumb, .article__references, .cv-meta__author, figcaption'))
        .map((e) => [e.className || e.tagName, e.textContent.trim().slice(0, 24), Math.round(e.getBoundingClientRect().height)]).filter((r) => r[2] < 44)
      return {
        h1: document.querySelectorAll('h1').length,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        h1Bottom: Math.round(document.querySelector('h1').getBoundingClientRect().bottom),
        facts: top('.facts'),
        mascot: [...document.querySelectorAll('.cv-article img.mascot-image')].map((i) => i.src.split('/').pop()),
        guide: document.querySelectorAll('.cv-next__guide').length,
        mascotClass: document.querySelector('.cv-next__mascot')?.className ?? null,
        barHidden: document.querySelector('.cv-readbar')?.hidden ?? null,
        small,
      }
    })
    await page.screenshot({ path: join(out, `layar-pertama-${name}.${width}.png`) })
    // Gulir bertahap agar gambar lazy dan animasi masuk selesai sebelum tangkapan penuh.
    for (let y = 0; y < 12000; y += 400) { await page.mouse.wheel(0, 400); await page.waitForTimeout(40) }
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(500)
    await page.screenshot({ path: join(out, `${name}.${width}.png`), fullPage: true })
    m.mascotAfter = await page.evaluate(() => document.querySelector('.cv-next__mascot')?.className ?? null)
    m.broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length)
    // Bilah bagian + dialog.
    if (m.barHidden !== null) {
      await page.evaluate(() => document.querySelectorAll('.cv-article__body .prose h2')[1]?.scrollIntoView())
      await page.waitForTimeout(400)
      m.bar = await page.evaluate(() => ({ hidden: document.querySelector('.cv-readbar').hidden, h: document.querySelector('.cv-readbar').offsetHeight, current: document.querySelector('.cv-readbar__current').textContent, progress: getComputedStyle(document.querySelector('.cv-readbar__progress')).display }))
      await page.screenshot({ path: join(out, `bilah-${name}.${width}.png`) })
      if (width < 1000) {
        await page.click('.cv-readbar__button')
        await page.waitForTimeout(300)
        m.dialogFocus = await page.evaluate(() => document.activeElement?.className)
        await page.screenshot({ path: join(out, `dialog-${name}.${width}.png`) })
        await page.keyboard.press('Escape')
        m.focusReturn = await page.evaluate(() => document.activeElement?.className)
        await page.click('.cv-readbar__button')
        await page.click('.cv-tocdialog li:last-child a')
        await page.waitForTimeout(300)
        m.jump = await page.evaluate(() => ({ open: document.querySelector('.cv-tocdialog').open, top: Math.round(document.getElementById(location.hash.slice(1)).getBoundingClientRect().top) }))
      }
    }
    m.status = res.status()
    m.errors = [...errors]
    metrics[`${name}.${width}`] = m
  }
  await ctx.close()
}
await browser.close()
writeFileSync(join(out, 'metrics.json'), JSON.stringify(metrics, null, 1) + '\n')
for (const [k, v] of Object.entries(metrics)) console.log(k, JSON.stringify(v))
