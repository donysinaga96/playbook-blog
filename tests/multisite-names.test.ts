// Test arsitektur multi-site: satu codebase dan satu database melayani banyak
// site, jadi kode bersama tidak boleh menyebut site nyata tertentu
// (docs/audit/multisite.md, F1). Nama site nyata hanya boleh muncul di folder
// khusus site, dokumen, dan data uji. Gagal di sini = pindahkan nilai itu ke
// scripts/sites/<kode>/, settings site, atau opsi tema, bukan menambah
// pengecualian.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** Site nyata (produksi). Tambah di sini saat site baru dibuat dengan site:create untuk produksi. */
const REAL_SITES = [
  { code: 'beritakonoha', pattern: /konoha/i },
]

/** Path yang boleh menyebut site nyata, dengan alasannya. */
const ALLOWED: [prefix: RegExp, reason: string][] = [
  [/^apps\/web\/scripts\/sites\//, 'skrip, data, dan aset khusus satu site'],
  [/^design-system\/(?!komponen\.md$)/, 'identitas visual per site (design-system/<site>/)'],
  [/^docs\//, 'dokumen, catatan desain, dan riwayat keputusan'],
  [/^\.claude\//, 'definisi agent/skill orkestrasi, bukan kode aplikasi'],
  [/^TASKS\.md$/, 'daftar task'],
  [/^packages\/db\/migrations\//, 'migration yang sudah jalan di produksi tidak diedit'],
  [/^examples\//, 'contoh agent di luar workspace; satu agent memang untuk satu site'],
  [/^apps\/web\/scripts\/revenue-demo\.ts$/, 'data contoh konsol pendapatan menautkan properti contoh ke site dev'],
  [/^packages\/core\/src\/revenue\/adapters\/mock-fetch\.ts$/, 'data tiruan API iklan untuk mode mock'],
  [/\.test\.ts$|\/test-fixtures\.ts$/, 'data uji'],
  [/^tests\/multisite-names\.test\.ts$/, 'test ini'],
]

const TEXT = /\.(ts|mts|mjs|js|vue|css|sql|sh|json|ya?ml|md|html|txt|example)$|(^|\/)(Dockerfile|Caddyfile|\.env\.example)$/

function repoFiles(): string[] {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  return [...new Set(out.split('\n').filter((f) => f && TEXT.test(f)))]
}

describe('nama site nyata hanya di tempat khusus site', () => {
  const files = repoFiles()

  it('daftar file terbaca', () => {
    expect(files.length).toBeGreaterThan(100)
  })

  it.each(REAL_SITES)('kode bersama tidak menyebut $code', ({ pattern }) => {
    const offenders: string[] = []
    for (const file of files) {
      if (ALLOWED.some(([prefix]) => prefix.test(file))) continue
      let content: string
      try {
        content = readFileSync(file, 'utf8')
      } catch {
        continue // file terhapus di working tree tetapi masih di index
      }
      content.split('\n').forEach((line, i) => {
        if (pattern.test(line)) offenders.push(`${file}:${i + 1}: ${line.trim().slice(0, 120)}`)
      })
    }
    expect(offenders, 'pindahkan ke scripts/sites/<kode>/, settings site, atau opsi tema').toEqual([])
  })
})

describe('kosakata satu jenis site tidak tertulis di template bersama', () => {
  // Contoh khas portal panduan; site lain (resep, teknologi) tidak boleh
  // mewarisinya. Kata yang bergantung jenis site masuk lewat settings.labels.
  const PORTAL_WORDS = /\b(paspor|skck|bansos|cpns)\b/i

  it('templates/ dan admin tidak memuat contoh portal panduan', () => {
    const offenders = repoFiles()
      .filter((f) => /^(templates\/|apps\/web\/app\/)/.test(f) && !/\.test\.ts$|\/test-fixtures\.ts$/.test(f))
      .flatMap((file) => readFileSync(file, 'utf8').split('\n').flatMap((line, i) => (PORTAL_WORDS.test(line) ? [`${file}:${i + 1}: ${line.trim().slice(0, 120)}`] : [])))
    expect(offenders).toEqual([])
  })
})
