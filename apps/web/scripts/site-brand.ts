// Menyalin berkas brand satu site (maskot, ikon, OG) ke storage media (ADR-016).
//
//   pnpm --filter @framework/web site:brand --site <kode> [--dry-run]
//   produksi: /srv/blog/bin/tools site:brand --site <kode>
//
// Sumber: scripts/sites/<kode>/brand.json + brand/. Tujuan: <kode>/brand/<berkas>
// di storage media aktif (MEDIA_DIR atau R2). Aman diulang: berkas yang isinya
// sama dilewati. Tidak menyentuh database. Berkas di storage tidak dihapus oleh
// skrip ini; versi lama bisa tetap dilayani selama nama berkasnya berbeda (.vN).
import { existsSync, readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { createMediaStorageFromEnv, splitStorageKey } from '@framework/core'
import { BRAND_MEDIA_FOLDER, SITE_BRAND_FILE, brandFileNames, parseBrandConfig } from '../server/utils/site-brand-config'

const USAGE = 'Pemakaian: site:brand --site <kode> [--dry-run]'

function fail(message: string): never {
  console.error(`[brand] ${message}`)
  process.exit(1)
}

const { values } = parseArgs({ options: { site: { type: 'string' }, 'dry-run': { type: 'boolean', default: false } }, strict: true })
const code = values.site
if (!code || !/^[a-z0-9-]+$/.test(code)) fail(`--site wajib\n${USAGE}`)

const siteDir = new URL(`./sites/${code}/`, import.meta.url)
const configFile = new URL(SITE_BRAND_FILE, siteDir)
if (!existsSync(configFile)) fail(`${code}/${SITE_BRAND_FILE} tidak ada`)
const config = parseBrandConfig(JSON.parse(readFileSync(configFile, 'utf8')), code)

// Semua berkas yang dirujuk brand.json (OG bawaan tidak ikut: diunggah pemilik lewat admin).
const names = brandFileNames(config)
const missing = names.filter((name) => !existsSync(new URL(`brand/${name}`, siteDir)))
if (missing.length > 0) fail(`berkas brand tidak ada di brand/: ${missing.join(', ')}`)

const MIME_OK = /\.(svg|png|webp)$/
for (const name of names) {
  if (!MIME_OK.test(name)) fail(`${name}: hanya svg, png, webp`)
  if (name.endsWith('.svg')) {
    const text = readFileSync(new URL(`brand/${name}`, siteDir), 'utf8')
    // SVG masuk lewat skrip server, bukan upload admin (ADR-016 butir 6): tolak yang bisa menjalankan skrip.
    if (/<script\b|<foreignObject\b|\son[a-z]+=|javascript:/i.test(text)) fail(`${name}: memuat elemen/atribut yang bisa menjalankan skrip`)
  }
}

const storage = createMediaStorageFromEnv(process.env)
if (!storage && !values['dry-run']) fail('storage media belum diatur (MEDIA_DIR atau kredensial R2); tambah --dry-run untuk hanya memeriksa')

let copied = 0
let same = 0
for (const name of names) {
  const key = `${code}/${BRAND_MEDIA_FOLDER}/${name}`
  if (!splitStorageKey(key)) fail(`storage_key tidak sah: ${key}`)
  const data = new Uint8Array(readFileSync(new URL(`brand/${name}`, siteDir)))
  const current = storage ? await storage.read(key) : null
  if (current && Buffer.compare(Buffer.from(current), Buffer.from(data)) === 0) {
    same++
    continue
  }
  if (!values['dry-run']) await storage?.put(key, data)
  copied++
  console.log(`[brand] ${values['dry-run'] ? 'akan menyalin' : 'salin'} ${key} (${data.length} B)`)
}
console.log(`[brand] ${code}: ${copied} ${values['dry-run'] ? 'akan disalin' : 'disalin'}, ${same} sudah sama, ${names.length} berkas dirujuk`)
