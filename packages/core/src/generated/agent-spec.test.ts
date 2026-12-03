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
import { REFERENCE_KINDS, generatedPayloadSchema, parseGeneratedPayload, type GeneratedPayload } from './payload'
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

const HIGHLIGHT_LABELS = ['Biaya', 'Tenggat']

/** Aturan outputContract yang bisa dicek tanpa database; kosong = patuh. */
function contractIssues(p: GeneratedPayload): string[] {
  const issues: string[] = []
  const blocks = p.body.blocks
  const refUrls = new Set(p.references.map((r) => r.url))
  const check = (ok: boolean, message: string) => {
    if (!ok) issues.push(message)
  }

  check(Boolean(p.slug) && (p.slug?.length ?? 0) <= 120, 'slug wajib, maks 120')
  check(Boolean(p.excerpt), 'excerpt wajib')
  check(Boolean(p.author), 'author wajib')
  check((spec.validPostingCategorySlugs as string[]).includes(p.category), `kategori ${p.category} tidak ada di validPostingCategorySlugs`)
  check(p.tags.length >= 1 && p.tags.length <= 6, 'tags 1-6')
  check(p.tags.every((t) => t.length <= 60), 'nama tag maks 60')
  check(!p.tags.some((t) => t.toLowerCase() === 'urusan populer'), 'tag Urusan populer dilarang')
  check(p.body.version === 3, 'body.version wajib 3')
  check(blocks.length >= 3 && blocks.length <= 200, 'blocks 3-200')
  check(p.references.length >= 1, 'references minimal 1')
  check(Boolean(p.seo.description), 'seo.description wajib')
  check(p.images.every((img) => Boolean(img.credit || img.sourceUrl)), 'gambar wajib credit atau sourceUrl')

  const factsAt = blocks.flatMap((b, i) => (b.type === 'facts' ? [i] : []))
  check(factsAt.length <= 1 && (factsAt[0] ?? 0) === 0, 'facts maksimal satu dan hanya di indeks 0')
  const lead = factsAt.length ? 1 : 0
  check(blocks[lead]?.type === 'paragraph', 'block pertama setelah facts wajib paragraph')
  const firstParagraph = blocks[lead]
  if (firstParagraph?.type === 'paragraph') check(firstParagraph.text !== p.excerpt, 'excerpt tidak boleh sama dengan paragraf pembuka')

  blocks.forEach((b, i) => {
    const at = `blocks.${i}`
    if (b.type === 'heading') check(b.level === 2 || b.level === 3, `${at}: heading wajib level 2 atau 3`)
    if (b.type === 'list') check(b.items.length <= 50, `${at}: list maks 50 item`)
    if (b.type === 'quote') check(Boolean(b.cite), `${at}: quote wajib cite`)
    if (b.type === 'embed') {
      check(b.provider === 'youtube' || b.provider === 'vimeo', `${at}: embed hanya youtube/vimeo`)
      check(embedSrc(b.provider, b.url) !== null, `${at}: URL embed tidak dikenali`)
      check(refUrls.has(b.url), `${at}: URL embed wajib di references`)
    }
    if (b.type === 'facts') {
      check(b.title === undefined, `${at}: title facts wajib kosong (Intinya)`)
      b.items.forEach((item, j) => {
        if (item.highlight) check(HIGHLIGHT_LABELS.includes(item.label), `${at}.items.${j}: highlight hanya Biaya/Tenggat`)
      })
      const biaya = b.items.findIndex((item) => item.label === 'Biaya')
      check(biaya <= 0, `${at}: baris Biaya wajib pertama`)
      if (b.source) check(refUrls.has(b.source.url), `${at}: URL facts.source wajib di references`)
    }
  })
  return issues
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
    expect(contractIssues(result.payload)).toEqual([])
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
