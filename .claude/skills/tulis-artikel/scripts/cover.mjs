// Ubah gambar sumber (PNG/JPEG/WebP dari Figma) menjadi sampul artikel:
// WebP 1280x720 (16:9), dipotong dari tengah, metadata dibuang, kualitas
// diturunkan bertahap sampai < 250 KB.
//
//   node .claude/skills/tulis-artikel/scripts/cover.mjs <masuk> <keluar.webp>
//
// sharp diambil dari dependensi apps/web (jalankan dari root repo).
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { writeFile } from 'node:fs/promises'

const [input, output] = process.argv.slice(2)
if (!input || !output?.endsWith('.webp')) {
  console.error('Pakai: cover.mjs <masuk> <keluar.webp>')
  process.exit(2)
}
const sharp = createRequire(resolve('apps/web/package.json'))('sharp')
const TARGET = 250 * 1024

let out
for (const quality of [82, 76, 70, 64, 58]) {
  out = await sharp(input).rotate().resize(1280, 720, { fit: 'cover', position: 'centre' }).webp({ quality }).toBuffer()
  if (out.length <= TARGET) break
}
await writeFile(output, out)
console.log(`${output}: 1280x720 webp, ${Math.round(out.length / 1024)} KB`)
