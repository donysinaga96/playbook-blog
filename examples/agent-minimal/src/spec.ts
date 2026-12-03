// Spec agent per site (AGENT_SPEC_FILE): arahan redaksi khusus site, sumber
// yang sama dengan prompt jalur cadangan di admin. Versi ringkas dari
// packages/core/src/generated/site-spec.ts (contoh ini di luar workspace,
// tidak bisa meng-import paket repo).
import { readFileSync } from 'node:fs'
import type { SiteContext } from './db.ts'

export interface SiteSpec {
  version: string
  /** Bagian llmSections, dikirim ke LLM sebagai arahan redaksi. */
  guidance: Record<string, unknown>
}

/**
 * Baca spec dan cocokkan dengan database. Spec untuk site lain, bagian
 * llmSections yang hilang, atau kategori yang tidak sama dengan kategori
 * ACTIVE = galat: agent berhenti, bukan menebak (stopRule spec).
 */
export function loadSpec(file: string, ctx: SiteContext): SiteSpec {
  const raw = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown> & {
    specVersion?: string
    site?: { code?: string }
    llmSections?: string[]
    validPostingCategorySlugs?: string[]
  }
  if (raw.site?.code !== ctx.site.code) throw new Error(`${file} untuk site ${raw.site?.code}, bukan ${ctx.site.code}`)
  if (!raw.specVersion || !raw.llmSections?.length) throw new Error(`${file}: specVersion dan llmSections wajib`)
  const guidance: Record<string, unknown> = {}
  for (const key of raw.llmSections) {
    if (raw[key] === undefined) throw new Error(`${file}: bagian llmSections "${key}" tidak ada`)
    guidance[key] = raw[key]
  }
  if (raw.validPostingCategorySlugs) {
    const spec = [...raw.validPostingCategorySlugs].sort().join(', ')
    const db = ctx.categories.map((c) => c.slug).sort().join(', ')
    if (spec !== db) throw new Error(`${file} perlu diperbarui: kategori spec [${spec}] tidak sama dengan kategori ACTIVE [${db}]`)
  }
  return { version: raw.specVersion, guidance }
}

/** Arahan redaksi untuk prompt sistem; teksnya sama dengan siteGuidanceText() di aplikasi. */
export function guidanceText(spec: SiteSpec): string {
  const format = 'input tool submit_article'
  return [
    `Arahan khusus situs ini (spec agent versi ${spec.version}), berbentuk JSON. Arahan ini lebih ketat dari aturan umum di atas dan berlaku untuk isi: topik, kategori, bentuk artikel, gaya, dan aturan block.`,
    `Bila arahan menyebut field atau langkah yang tidak ada di ${format} (mis. gambar, cover, embed, author, format, version, atau menulis ke database), abaikan bagian itu: jalur ini hanya menerima field di ${format}. Bila arahan mewajibkan isi yang butuh field itu (mis. bentuk artikel video atau galeri), pilih bentuk lain.`,
    '',
    '```json',
    JSON.stringify(spec.guidance, null, 1),
    '```',
  ].join('\n')
}
