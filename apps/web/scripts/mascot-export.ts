// Ekspor aset brand satu site dari master maskotnya (ADR-016).
//
//   pnpm mascot:export --site <kode>                tulis ke scripts/sites/<kode>/brand/
//   pnpm mascot:export --site <kode> --check        periksa tanpa menulis (SVG harus sama dengan berkas di repo)
//   pnpm mascot:export --site <kode> --out <folder> tulis ke folder lain (mis. untuk lembar pemeriksaan)
//
// Sumber master dan warna dibaca dari scripts/sites/<kode>/brand/export.json,
// jadi skrip ini tidak menyebut site atau tokoh tertentu.
//
// Hasil: 7 bust SVG, glif + favicon SVG, ikon PNG (48/180/192/512/maskable 512,
// favicon 16/32) dan OG 1200x630. SVG murni dari master; PNG dirender dengan
// sharp (sudah jadi dependensi apps/web). Tidak menulis ke storage atau database:
// salin ke media site lewat skrip server site:brand (M10).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import sharp from 'sharp'
import { ASSET_VERSION, EXPORT_STATES, buildBust, buildWordmark, bustFileName, checkBust, checkWordmark, gzipSize, parseSheet, wordmarkFileName, type WordmarkColors } from './lib/mascot-export'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')

const { values } = parseArgs({ options: { site: { type: 'string' }, check: { type: 'boolean', default: false }, out: { type: 'string' } }, strict: true })
if (!values.site || !/^[a-z0-9-]+$/.test(values.site)) {
  console.error('Pemakaian: mascot:export --site <kode> [--check] [--out <folder>]')
  process.exit(1)
}
const defaultOut = join(here, 'sites', values.site, 'brand')
const spec = JSON.parse(readFileSync(join(defaultOut, 'export.json'), 'utf8')) as {
  master: string, sheet: string, icon: string, glyph: string, idPrefix: string, wordmark: string, ink: string, paper: string,
  /** Varian wordmark berwarna tetap (D5.4): x awal akhiran dan warna per varian. */
  wordmarkVariants: { suffixFromX: number, ink: WordmarkColors, light: WordmarkColors }
}
const master = join(root, spec.master)
const out = values.out ? resolve(values.out) : defaultOut
const checkOnly = values.check

const NAVY = spec.ink
const PAPER = spec.paper
const problems: string[] = []
const report: string[] = []

function fail(message: string): void {
  problems.push(message)
}

function writeText(name: string, text: string): void {
  const file = join(out, name)
  if (checkOnly) {
    if (!existsSync(file)) return fail(`${name}: tidak ada di ${out}`)
    if (readFileSync(file, 'utf8') !== text) fail(`${name}: berbeda dari ekspor master (jalankan ulang tanpa --check)`)
    return
  }
  mkdirSync(out, { recursive: true })
  writeFileSync(file, text)
}

async function writePng(name: string, png: Buffer, size: { width: number, height: number }, maxBytes?: number): Promise<void> {
  const meta = await sharp(png).metadata()
  if (meta.width !== size.width || meta.height !== size.height) fail(`${name}: ukuran ${String(meta.width)}x${String(meta.height)}, seharusnya ${size.width}x${size.height}`)
  if (maxBytes && png.length > maxBytes) fail(`${name}: ${png.length} B melebihi ${maxBytes} B`)
  report.push(`${name} ${png.length} B`)
  if (checkOnly) return
  mkdirSync(out, { recursive: true })
  writeFileSync(join(out, name), png)
}

const read = (name: string) => readFileSync(join(master, name), 'utf8')

// 1. Bust per state.
const sheet = parseSheet(read(spec.sheet), spec.idPrefix)
const busts = new Map<string, string>()
for (const state of EXPORT_STATES) {
  const svg = buildBust(sheet, state, spec.idPrefix)
  busts.set(state, svg)
  for (const problem of checkBust(svg)) fail(`${bustFileName(state)}: ${problem}`)
  writeText(bustFileName(state), svg)
  report.push(`${bustFileName(state)} ${gzipSize(svg)} B gzip`)
}

// 2. Glif dan favicon (16 sampai 32 px memakai glif, bukan wajah).
const glyph = read(spec.glyph)
writeText(`glyph.${ASSET_VERSION}.svg`, glyph)
writeText(`favicon.${ASSET_VERSION}.svg`, glyph)

// 2b. Wordmark berwarna tetap untuk <img> (D5.4): kop putih (tinta + akhiran abu)
// dan latar gelap (putih + akhiran kuning). Master currentColor tidak dipakai di <img>.
for (const variant of ['ink', 'light'] as const) {
  const svg = buildWordmark(readFileSync(join(defaultOut, spec.wordmark), 'utf8'), spec.wordmarkVariants.suffixFromX, spec.wordmarkVariants[variant])
  for (const problem of checkWordmark(svg)) fail(`${wordmarkFileName(variant)}: ${problem}`)
  writeText(wordmarkFileName(variant), svg)
  report.push(`${wordmarkFileName(variant)} ${gzipSize(svg)} B gzip`)
}

// 3. Ikon PNG: wajah di ubin untuk 48 px ke atas, glif untuk favicon 16/32.
const face = Buffer.from(read(spec.icon))
const png = (input: Buffer, size: number) => sharp(input, { density: Math.max(72, (size / 512) * 72 * 4) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer()
for (const size of [48, 180, 192, 512]) await writePng(`icon-${size}.${ASSET_VERSION}.png`, await png(face, size), { width: size, height: size })
// Maskable: bidang penuh biru tua, wajah 80% di tengah (zona aman 40% radius).
const inner = await png(face, 410)
const maskable = await sharp({ create: { width: 512, height: 512, channels: 4, background: NAVY } })
  .composite([{ input: inner, left: 51, top: 51 }]).png({ compressionLevel: 9 }).toBuffer()
await writePng(`icon-maskable-512.${ASSET_VERSION}.png`, maskable, { width: 512, height: 512 })
for (const size of [16, 32]) await writePng(`favicon-${size}.${ASSET_VERSION}.png`, await png(Buffer.from(glyph), size), { width: size, height: size })

// 4. OG 1200x630: kertas, garis ganda, glif + wordmark, bust welcoming di kanan; tanpa teks kecil dan tanpa cap.
const wordmarkFile = join(defaultOut, spec.wordmark)
const wordmark = readFileSync(wordmarkFile, 'utf8').replace('fill="currentColor"', `fill="${NAVY}"`)
const wordmarkPng = await sharp(Buffer.from(wordmark), { density: 288 }).resize({ width: 610 }).png().toBuffer()
const bustPng = await sharp(Buffer.from(busts.get('welcoming') as string), { density: 216 }).resize(512, 512).png().toBuffer()
const glyphPng = await png(Buffer.from(glyph), 128)
const rule = (y: number, h: number, width = 1040) => ({ input: { create: { width, height: h, channels: 4 as const, background: NAVY } }, left: 80, top: y })
const og = await sharp({ create: { width: 1200, height: 630, channels: 4, background: PAPER } })
  .composite([
    rule(56, 4), rule(66, 2),
    { input: bustPng, left: 640, top: 118 },
    { input: glyphPng, left: 80, top: 190 },
    { input: wordmarkPng, left: 80, top: 352 },
    // Garis bawah berhenti sebelum bust agar tidak memotong tokoh.
    rule(552, 2, 520), rule(560, 4, 520),
  ])
  .png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer()
await writePng(`og-default.${ASSET_VERSION}.png`, og, { width: 1200, height: 630 }, 300 * 1024)

for (const line of report) console.log(`[brand] ${line}`)
for (const problem of problems) console.error(`[brand] GAGAL ${problem}`)
console.log(`[brand] ${checkOnly ? 'periksa' : 'tulis'} ${out}: ${problems.length === 0 ? 'ok' : `${problems.length} masalah`}`)
if (problems.length > 0) process.exit(1)
