// Membuat file media pengganti (blok warna, deterministik) untuk setiap baris
// tabel media DB dev lokal, agar build produksi tidak menampilkan gambar rusak.
// Pemakaian: node media.mjs <daftar-storage_key|lebar|tinggi> <dir-keluaran>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'

const require = createRequire(new URL('../../../../apps/web/package.json', import.meta.url))
const sharp = require('sharp')
const [list, out] = process.argv.slice(2)
for (const line of readFileSync(resolve(list), 'utf8').trim().split('\n')) {
  const [key, w, h] = line.split('|')
  const width = Number(w) || 800
  const height = Number(h) || 450
  const file = join(resolve(out), key)
  mkdirSync(dirname(file), { recursive: true })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#8a8f98"/></svg>`
  if (key.endsWith('.svg')) writeFileSync(file, svg)
  else await sharp(Buffer.from(svg)).toFormat(key.endsWith('.png') ? 'png' : key.endsWith('.jpg') ? 'jpeg' : 'webp').toFile(file)
}
