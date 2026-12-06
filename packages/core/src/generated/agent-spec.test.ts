// Aturan agent Berita Konoha (apps/web/scripts/sites/beritakonoha/agent-spec.json) tidak boleh
// basi diam-diam, sama seperti contoh di docs/kontrak-agent.md (payload.test.ts):
//  - spec terbaca oleh parseSiteAgentSpec (dipakai prompt jalur cadangan);
//  - setiap contoh payload di spec lolos skema payload v1;
//  - setiap contoh juga mematuhi aturan ketat spec itu sendiri (outputContract),
//    jadi contoh tidak mengajarkan hal yang dilarang spec;
//  - nilai yang disalin spec dari kode (batas, enum, perilaku embed) masih sama
//    dengan kodenya;
//  - bagian spec saling konsisten (kategori, routing, bentuk artikel).
// Gagal di sini = perbarui spec (lihat bagian `verification` di spec), bukan
// melonggarkan test.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { BODY_VERSION, MAX_FACTS, embedBlock } from '../content/blocks'
import { embedSrc } from '../content/embed'
import { SLUG_MAX } from '../editor/slug'
import { MAX_IMAGE_BYTES } from '../media/image-info'
import { MAX_RELATED_ARTICLES, RELATED_WEIGHTS } from '../repositories/content-repository'
import { REFERENCE_KINDS, generatedPayloadSchema, parseGeneratedPayload } from './payload'
import { contractIssues } from './pre-insert'
import { parseSiteAgentSpec, specCategoryMismatch } from './site-spec'

const SPEC_PATH = '../../../../apps/web/scripts/sites/beritakonoha/agent-spec.json'
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- dokumen JSON bebas bentuk; bagian yang dipakai dicek di test
const spec: any = JSON.parse(readFileSync(fileURLToPath(new URL(SPEC_PATH, import.meta.url)), 'utf8'))

/** Semua objek berbentuk payload v1 di spec, beserta lokasinya. */
function examplePayloads(node: unknown, path = '$'): { path: string; payload: unknown }[] {
  if (Array.isArray(node)) return node.flatMap((n, i) => examplePayloads(n, `${path}[${i}]`))
  if (!node || typeof node !== 'object') return []
  const o = node as Record<string, unknown>
  const self = o['version'] === 1 && 'title' in o && 'category' in o && 'body' in o ? [{ path, payload: node }] : []
  return [...self, ...Object.entries(o).flatMap(([k, v]) => examplePayloads(v, `${path}.${k}`))]
}

describe('spec agent beritakonoha', () => {
  const examples = examplePayloads(spec)

  it('terbaca sebagai spec agent site; bagian untuk LLM tidak memuat bagian khusus orkestrator', () => {
    const parsed = parseSiteAgentSpec(spec, 'beritakonoha')
    expect(Object.keys(parsed.guidance)).toEqual(spec.llmSections)
    for (const internal of ['verification', 'agentPipeline', 'preInsertValidation', 'approvalChecks', 'payloadSchemaReference', 'agentConfig']) {
      expect(spec.llmSections).not.toContain(internal)
    }
    expect(specCategoryMismatch(parsed, spec.validPostingCategorySlugs)).toBeNull()
  })

  it('punya contoh payload', () => {
    expect(examples.length).toBeGreaterThan(0)
  })

  it.each(examples)('contoh $path lolos skema payload v1', ({ payload }) => {
    const result = parseGeneratedPayload(payload)
    expect(result.ok ? [] : result.issues).toEqual([])
  })

  it.each(examples)('contoh $path mematuhi outputContract', ({ payload }) => {
    const result = parseGeneratedPayload(payload)
    if (!result.ok) return // sudah dilaporkan test skema
    expect(contractIssues(result.payload, { validCategories: spec.validPostingCategorySlugs })).toEqual([])
  })

  describe('nilai yang disalin dari kode', () => {
    it('provider embed: x diterima skema tetapi tidak punya pemutar (galat saat approval)', () => {
      // Bila x mendapat pemutar, perbarui outputContract.embedRules di spec dan docs/kontrak-agent.md.
      expect(embedBlock.shape.provider.options).toEqual(['youtube', 'vimeo', 'x'])
      expect(embedSrc('x', 'https://x.com/akun/status/1234567890')).toBeNull()
    })

    it('versi body, batas, dan enum sama dengan kode', () => {
      const root = spec.payloadSchemaReference.rootFields
      expect(BODY_VERSION, 'outputContract.fields.body mewajibkan versi 3').toBe(3)
      expect(root.body.fields.version.enum).toEqual([1, 2, 3])
      expect(root.references.itemFields.kind.enum).toEqual([...REFERENCE_KINDS])
      expect(root.format.values).toEqual(generatedPayloadSchema.shape.format.unwrap().options)
      expect(root.slug.maxLength).toBe(SLUG_MAX)
      expect(MAX_FACTS, 'blockSchemas.facts dan blockRules.facts menyebut 1-12 baris').toBe(12)
      expect(MAX_IMAGE_BYTES, 'imageRules menyebut maks 10 MB').toBe(10 * 1024 * 1024)
      expect(MAX_RELATED_ARTICLES, 'seriesAndInternalLinks menyebut artikel terkait maks 4').toBe(4)
      expect(RELATED_WEIGHTS, 'seriesAndInternalLinks menyebut skor 3/2/20').toEqual({ sharedTag: 3, sameCategory: 2, textRank: 20 })
    })
  })

  describe('konsistensi antarbagian', () => {
    const slugs = spec.validPostingCategorySlugs as string[]

    it('validPostingCategorySlugs = daftar categories', () => {
      const described = Object.keys(spec.categories).filter((k) => typeof spec.categories[k] === 'object')
      expect([...described].sort()).toEqual([...slugs].sort())
      for (const slug of described) expect(spec.categories[slug].slug).toBe(slug)
    })

    it('setiap kategori menjadi tujuan routing, dan routing hanya ke kategori yang sah', () => {
      const targets = (spec.categoryRoutingRules.rules as { targetCategorySlug?: string }[]).flatMap((r) => (r.targetCategorySlug ? [r.targetCategorySlug] : []))
      expect([...new Set(targets)].sort()).toEqual([...slugs].sort())
    })

    it('bentuk artikel dari articleTypeRules ada di articleShapes dan hanya memakai kategori sah', () => {
      const shapes = Object.keys(spec.articleShapes).filter((k) => typeof spec.articleShapes[k] === 'object')
      for (const rule of spec.articleTypeRules.rules as { shape: string }[]) expect(shapes).toContain(rule.shape)
      for (const id of shapes) {
        for (const category of spec.articleShapes[id].applicableCategories as string[]) expect(slugs).toContain(category)
      }
    })
  })
})
