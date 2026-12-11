/* global document, window, localStorage */
// Tangkapan dan uji fungsi arena (M8) dari server lokal dengan data contoh:
// pilih tes, pengarahan, soal, benar, salah, dialog, hasil. Pemakaian:
//   node capture.mjs <dir> [questions.json]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const require = createRequire(new URL('../../../../../apps/web/package.json', import.meta.url))
const { chromium } = require('playwright')
const out = process.argv[2] ?? '.'
mkdirSync(out, { recursive: true })
const base = 'http://konoha.localhost:3100'
const url = '/p/latihan-cpns'
const bank = JSON.parse(readFileSync(new URL('../../../../../apps/web/scripts/sites/beritakonoha/practice-questions.json', import.meta.url))).questions

const browser = await chromium.launch()
const metrics = {}
for (const [width, height] of [[320, 568], [360, 640], [1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'id-ID', hasTouch: width < 1000, isMobile: width < 768 })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(`${m.type()}: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  const log = metrics[width] = {}
  const shot = async (name, full = true) => {
    await page.waitForTimeout(700)
    log[name] = await page.evaluate(() => ({
      h1: [...document.querySelectorAll('h1')].map((e) => e.textContent.trim()),
      headings: [...document.querySelectorAll('main h1, main h2, main h3')].map((e) => e.tagName[1]).join(''),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      mascot: [...document.querySelectorAll('img.mascot-image')].map((i) => `${i.getAttribute('src').split('/').pop()}@${Math.round(i.getBoundingClientRect().width)}`),
      live: document.querySelector('.practice__live')?.textContent.trim(),
      focus: document.activeElement?.textContent.trim().slice(0, 40),
      small: [...document.querySelectorAll('.practice button, .practice summary, .practice__reading a')]
        .filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5 && !e.classList.contains('pg__bubble'))
        .map((e) => [String(e.className), e.textContent.trim().slice(0, 20), Math.round(e.getBoundingClientRect().height)]),
    }))
    if (full) await page.screenshot({ path: join(out, `${name}.${width}.png`), fullPage: true })
    else await page.screenshot({ path: join(out, `${name}.${width}.png`) })
  }
  /** Klik pilihan benar (nilai tertinggi) atau salah, lewat teks bank soal. */
  const answer = async (right) => {
    const prompt = (await page.locator('.practice-q__prompt').textContent()).trim()
    const q = bank.find((x) => x.prompt.trim() === prompt)
    const best = q.scores ? q.options[q.scores.indexOf(Math.max(...q.scores))] : q.options['ABCDE'.indexOf(q.answer)]
    const texts = (await page.locator('.practice-q__options .practice-opt__text').allTextContents()).map((t) => t.trim())
    const index = texts.findIndex((t) => (t === best.trim()) === right)
    await page.locator('button.practice-opt').nth(index).click()
  }
  const start = async (name, exam) => {
    await page.getByRole('button', { name: `Latihan dengan ${name}` }).click()
    if (exam) await page.getByText('Simulasi: berwaktu').click()
    await page.getByRole('button', { name: /^Mulai \d+ soal/ }).click()
  }

  await page.goto(base + url, { waitUntil: 'networkidle' })
  // Catatan lama di perangkat harus tetap terbaca (kunci practice:v1:).
  await page.evaluate(() => localStorage.setItem('practice:v1:twk', JSON.stringify({ attempts: 2, best: 55, last: 40, history: [55, 40] })))
  await page.reload({ waitUntil: 'networkidle' })
  await shot('menu')
  await shot('menu-layar', false)
  await page.getByRole('button', { name: 'Latihan dengan Kak Bima' }).click()
  await shot('pengarahan')
  await page.getByRole('button', { name: /^Mulai \d+ soal/ }).click()
  await shot('soal', false)
  await answer(true)
  await shot('benar')
  await page.getByRole('button', { name: 'Berikutnya', exact: true }).click()
  await answer(false)
  await shot('salah')
  // Papan ketik: panah kiri kembali ke soal sebelumnya.
  await page.keyboard.press('ArrowLeft')
  log.panahKiri = (await page.locator('.practice-q__meta span').first().textContent()).trim()
  await page.keyboard.press('ArrowRight')
  // Selesaikan semua benar (di atas ambang).
  const total = Number((await page.locator('.practice-q__meta span').first().textContent()).match(/dari (\d+)/)[1])
  for (let i = 3; i <= total; i++) {
    await page.getByRole('button', { name: 'Berikutnya', exact: true }).click()
    await answer(true)
  }
  await page.getByRole('button', { name: 'Lihat hasil' }).click()
  await page.waitForTimeout(1200)
  await shot('hasil-di-atas')
  log.simpanan = await page.evaluate(() => localStorage.getItem('practice:v1:twk'))
  // Ulangi yang belum tepat: satu soal, skor terbaik tidak berubah.
  await page.getByRole('button', { name: /soal yang belum tepat/ }).click()
  await answer(true)
  await page.getByRole('button', { name: 'Lihat hasil' }).click()
  log.setelahUlang = await page.evaluate(() => localStorage.getItem('practice:v1:twk'))
  await page.getByRole('button', { name: '← Pilih tes lain' }).click()

  // Simulasi: dialog (fokus, Esc, kembali ke pemicu), ragu-ragu, hasil di bawah ambang.
  await start('Prof. Sena', true)
  await page.getByRole('button', { name: 'Tandai ragu-ragu' }).click()
  await page.keyboard.press('B')
  if (width < 1000) await page.locator('.practice__map summary').click()
  await shot('simulasi', false)
  await page.getByRole('button', { name: 'Selesai', exact: true }).click()
  await shot('dialog', false)
  await page.keyboard.press('a')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  log.setelahEsc = await page.evaluate(() => ({ dialog: Boolean(document.querySelector('.practice__dialog')), focus: document.activeElement?.textContent.trim() }))
  await page.getByRole('button', { name: 'Selesai', exact: true }).click()
  await page.getByRole('button', { name: 'Selesai sekarang' }).click()
  await page.waitForTimeout(1200)
  await shot('hasil-di-bawah')

  // TKP berbobot.
  await page.getByRole('button', { name: '← Pilih tes lain' }).click()
  await start('Mas Tegar', false)
  await answer(false)
  await shot('tkp-berbobot', false)

  // Tautan dalam ke set.
  await page.goto('about:blank')
  await page.goto(`${base}${url}#set-tkp`, { waitUntil: 'networkidle' })
  log.set = await page.evaluate(() => ({ top: Math.round(document.getElementById('set-tkp').getBoundingClientRect().top), target: document.querySelector(':target')?.id }))
  await page.screenshot({ path: join(out, `set-tkp.${width}.png`) })
  log.errors = errors
  await ctx.close()
}
// Artikel ber-tag twk menaut ke #set-twk.
const page = await browser.newPage()
await page.goto(`${base}/panduan-layanan/membaca-passing-grade-skd`)
await page.goto(`${base}/cpns/membaca-passing-grade-skd`)
metrics.tautanArtikel = await page.evaluate(() => [...document.querySelectorAll('a[href*="latihan-cpns"]')].map((a) => a.getAttribute('href')))
await browser.close()
writeFileSync(join(out, 'metrics.json'), JSON.stringify(metrics, null, 1) + '\n')
console.log(JSON.stringify(metrics, null, 1))
