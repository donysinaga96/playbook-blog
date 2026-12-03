// Spec agent per site: arahan redaksi khusus satu site untuk pembuat konten AI
// (jenis site, pembaca, kategori dan cara memilihnya, bentuk artikel, gaya).
// File-nya apps/web/scripts/sites/<kode>/agent-spec.json, satu sumber untuk
// agent luar (ADR-010) dan prompt jalur cadangan (brief.ts). Aturan umum semua
// site tetap di kode (brief.ts, GENERAL_RULES).
//
// Kode hanya membaca bagian yang dibutuhkannya; isi lainnya bebas bentuk dan
// dijaga test spec masing-masing site.
import { z } from 'zod'

/** Nama file spec di folder site. */
export const SITE_AGENT_SPEC_FILE = 'agent-spec.json'

const rawSpecSchema = z.looseObject({
  specVersion: z.string().min(1),
  site: z.looseObject({ code: z.string().min(1) }),
  /** Bagian spec yang dikirim ke LLM, berurutan. */
  llmSections: z.array(z.string().min(1)).min(1),
  /** Bila ada: harus sama dengan kategori ACTIVE di database (stopRule spec). */
  validPostingCategorySlugs: z.array(z.string().min(1)).optional(),
})

export interface SiteAgentSpec {
  version: string
  siteCode: string
  /** Bagian llmSections, siap dikirim ke LLM. */
  guidance: Record<string, unknown>
  /** Kategori yang dikenal spec; null = spec tidak membatasi. */
  postingCategories: string[] | null
}

/** Spec mentah -> bagian yang dipakai kode. Galat bila bentuknya salah atau milik site lain. */
export function parseSiteAgentSpec(raw: unknown, siteCode: string): SiteAgentSpec {
  const parsed = rawSpecSchema.safeParse(raw)
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.') || '(akar)'}: ${i.message}`).join('; ')
    throw new Error(`spec agent site ${siteCode} tidak sah: ${issues}`)
  }
  const spec = parsed.data
  if (spec.site.code !== siteCode) throw new Error(`spec agent untuk site ${spec.site.code}, bukan ${siteCode}`)
  const guidance: Record<string, unknown> = {}
  for (const key of spec.llmSections) {
    if (spec[key] === undefined) throw new Error(`spec agent site ${siteCode}: bagian llmSections "${key}" tidak ada`)
    guidance[key] = spec[key]
  }
  return { version: spec.specVersion, siteCode, guidance, postingCategories: spec.validPostingCategorySlugs ?? null }
}

/**
 * Kategori ACTIVE di database harus sama dengan kategori di spec. Bila
 * berbeda, spec sudah basi: pembuat konten berhenti, bukan menebak.
 * null = cocok (atau spec tidak membatasi).
 */
export function specCategoryMismatch(spec: SiteAgentSpec, activeSlugs: readonly string[]): string | null {
  if (!spec.postingCategories) return null
  const known = new Set(spec.postingCategories)
  const active = new Set(activeSlugs)
  const missing = [...active].filter((s) => !known.has(s)).sort()
  const extra = [...known].filter((s) => !active.has(s)).sort()
  if (!missing.length && !extra.length) return null
  return [
    `Spec agent site ${spec.siteCode} perlu diperbarui: kategori tidak sama dengan database.`,
    missing.length ? `Aktif di database, tidak ada di spec: ${missing.join(', ')}.` : '',
    extra.length ? `Ada di spec, tidak aktif di database: ${extra.join(', ')}.` : '',
  ].filter(Boolean).join(' ')
}
