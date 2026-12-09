// Pemeriksaan pra-insert untuk artikel yang disiapkan di luar aplikasi
// (subagent Claude Code, skill .claude/skills/tulis-artikel) sebelum ditulis
// ke Antrian terbit. Tanpa database dan jaringan: skema payload v1, aturan
// outputContract spec site, aturan redaksi (panjang, subjudul), batas
// agent_note, dan file gambar lokal (isi = JPEG/PNG/WebP sah, ekstensi
// sesuai, maks 10 MB, sampul 16:9).
//
//   pnpm --filter @framework/web articles:check --site <kode> [--social] <folder-run>
//   --social: caption Threads (payload.social.threads) wajib ada; dipakai setelah langkah caption.
//
// Bentuk folder run (satu subfolder per artikel):
//   <folder-run>/<slug>/payload.json     payload v1 (wajib)
//   <folder-run>/<slug>/agent_note.txt   catatan untuk admin (opsional)
//   <folder-run>/<slug>/meta.json        { "length": "short" } untuk berita singkat/seri (opsional)
//   <folder-run>/<slug>/<nama file>      file gambar = segmen terakhir images[].storageKey
//
// Cetak hanya artikel yang bermasalah + ringkasan. Kode keluar 1 bila ada galat.
import { existsSync } from 'node:fs'
import { readdir, readFile, stat } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { MAX_IMAGE_BYTES, preInsertIssues, sniffImage, type PreInsertIssue } from '@framework/core'

const { values, positionals } = parseArgs({ options: { site: { type: 'string' }, social: { type: 'boolean', default: false } }, allowPositionals: true })
const site = values.site
const runDir = positionals[0]
if (!site || !runDir) {
  console.error('Pakai: articles:check --site <kode> [--social] <folder-run>')
  process.exit(2)
}

const specPath = new URL(`./sites/${site}/agent-spec.json`, import.meta.url)
if (!existsSync(specPath)) {
  console.error(`Spec agent site ${site} tidak ada (scripts/sites/${site}/agent-spec.json)`)
  process.exit(2)
}
const spec = JSON.parse(await readFile(specPath, 'utf8')) as {
  validPostingCategorySlugs: string[]
  agentConfig?: { SITE_BASE_URL?: { valueNow?: string } }
  site?: { domains?: { dev?: string } }
}
const internalHosts = [spec.agentConfig?.SITE_BASE_URL?.valueNow, spec.site?.domains?.dev ? `http://${spec.site.domains.dev}` : undefined]
  .filter((u): u is string => Boolean(u))
  .flatMap((u) => {
    const host = new URL(u).hostname
    return [host, `www.${host}`]
  })

async function readOptional(path: string): Promise<string | null> {
  return existsSync(path) ? readFile(path, 'utf8') : null
}

async function imageIssues(dir: string, images: { key: string; storageKey: string }[], cover: string | undefined): Promise<PreInsertIssue[]> {
  const issues: PreInsertIssue[] = []
  for (const [i, img] of images.entries()) {
    const path = `images.${i}`
    if (!img.storageKey.startsWith(`${site}/`)) issues.push({ path, message: `storageKey wajib diawali ${site}/` })
    const file = join(dir, basename(img.storageKey))
    if (!existsSync(file)) {
      issues.push({ path, message: `file ${basename(img.storageKey)} tidak ada di folder artikel` })
      continue
    }
    const size = (await stat(file)).size
    if (size > MAX_IMAGE_BYTES) issues.push({ path, message: `file ${size} byte, maks ${MAX_IMAGE_BYTES}` })
    const info = sniffImage(new Uint8Array(await readFile(file)))
    if (!info) {
      issues.push({ path, message: 'isi file bukan JPEG/PNG/WebP yang sah' })
      continue
    }
    const ext = img.storageKey.split('.').pop()?.toLowerCase()
    const allowed = info.extension === 'jpg' ? ['jpg', 'jpeg'] : [info.extension]
    if (!ext || !allowed.includes(ext)) issues.push({ path, message: `ekstensi .${ext} tidak sesuai isi (${info.mimeType})` })
    if (img.key === cover && Math.abs(info.width / info.height - 16 / 9) > 0.02) {
      issues.push({ path, message: `sampul ${info.width}x${info.height}, wajib 16:9` })
    }
  }
  return issues
}

const root = resolve(runDir)
const entries = (await readdir(root, { withFileTypes: true })).filter((e) => e.isDirectory() && existsSync(join(root, e.name, 'payload.json')))
if (entries.length === 0) {
  console.error(`Tidak ada <slug>/payload.json di ${root}`)
  process.exit(2)
}

let failed = 0
for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
  const dir = join(root, entry.name)
  let raw: unknown
  try {
    raw = JSON.parse(await readFile(join(dir, 'payload.json'), 'utf8'))
  } catch (err) {
    failed++
    console.log(`✗ ${entry.name}\n    payload.json bukan JSON sah: ${(err as Error).message}`)
    continue
  }
  const meta = JSON.parse((await readOptional(join(dir, 'meta.json'))) ?? '{}') as { length?: 'standard' | 'short' }
  const agentNote = await readOptional(join(dir, 'agent_note.txt'))
  const result = preInsertIssues(raw, { validCategories: spec.validPostingCategorySlugs, internalHosts, length: meta.length, agentNote, requireSocial: values.social })
  const issues = result.ok ? [] : [...result.issues]
  if (result.ok) {
    issues.push(...(await imageIssues(dir, result.payload.images, result.payload.cover)))
    if (result.payload.slug && result.payload.slug !== entry.name) issues.push({ path: 'slug', message: `slug ${result.payload.slug} beda dengan nama folder ${entry.name}` })
  }
  if (!agentNote?.trim()) issues.push({ path: 'agent_note', message: 'agent_note.txt wajib (sumber dicek, pelurusan, saran kurasi)' })
  if (issues.length) {
    failed++
    console.log(`✗ ${entry.name} (${result.words ?? '?'} kata)`)
    for (const i of issues) console.log(`    ${i.path || '(payload)'}: ${i.message}`)
  }
}
console.log(`${entries.length - failed}/${entries.length} artikel lolos pemeriksaan pra-insert`)
process.exit(failed ? 1 : 0)
