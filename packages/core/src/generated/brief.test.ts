// Prompt pembuat konten AI: aturan umum netral + arahan redaksi per site dari
// spec agent site (audit multi-site D1).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { GENERAL_RULES, briefBlocker, buildChatPrompt, type BriefContext } from './brief'
import { parseSiteAgentSpec, specCategoryMismatch } from './site-spec'

const ctx: BriefContext = {
  site: { code: 'resep-contoh', name: 'Resep Contoh' },
  categories: [
    { slug: 'sarapan', name: 'Sarapan', parentSlug: null },
    { slug: 'kue', name: 'Kue', parentSlug: null },
  ],
  authors: [{ slug: 'redaksi', name: 'Redaksi' }],
  tags: [],
  recentTitles: [],
  rejections: [],
}

const rawSpec = {
  specVersion: '1.0.0',
  site: { code: 'resep-contoh', name: 'Resep Contoh' },
  llmSections: ['writingRules', 'categories'],
  validPostingCategorySlugs: ['sarapan', 'kue'],
  writingRules: ['WAJIB menulis takaran dalam gram.'],
  categories: { sarapan: { topicScope: ['menu pagi'] } },
  verification: { verifiedOn: '2026-12-03' },
}
const now = new Date('2026-12-03T00:00:00Z')

describe('aturan umum', () => {
  it('netral: tidak menyebut jenis site atau contoh khas satu site', () => {
    expect(GENERAL_RULES).not.toMatch(/berita\/panduan|\.go\.id|paspor|skck|bansos|cpns|\b(Daftar|Bawa|Lama)\b \(/i)
  })

  it('agent contoh memuat aturan umum yang sama persis', () => {
    const file = fileURLToPath(new URL('../../../../examples/agent-minimal/src/generate.ts', import.meta.url))
    expect(readFileSync(file, 'utf8'), 'salin GENERAL_RULES ke examples/agent-minimal/src/generate.ts').toContain(GENERAL_RULES)
  })
})

describe('spec agent site', () => {
  it('hanya bagian llmSections yang ikut ke LLM', () => {
    const spec = parseSiteAgentSpec(rawSpec, 'resep-contoh')
    expect(Object.keys(spec.guidance)).toEqual(['writingRules', 'categories'])
    expect(spec.version).toBe('1.0.0')
  })

  it('spec milik site lain, bagian yang hilang, atau bentuk salah = galat', () => {
    expect(() => parseSiteAgentSpec(rawSpec, 'site-lain')).toThrow(/bukan site-lain/)
    expect(() => parseSiteAgentSpec({ ...rawSpec, llmSections: ['tidakAda'] }, 'resep-contoh')).toThrow(/tidakAda/)
    expect(() => parseSiteAgentSpec({ site: { code: 'resep-contoh' } }, 'resep-contoh')).toThrow(/tidak sah/)
  })

  it('kategori spec harus sama dengan kategori ACTIVE', () => {
    const spec = parseSiteAgentSpec(rawSpec, 'resep-contoh')
    expect(specCategoryMismatch(spec, ['kue', 'sarapan'])).toBeNull()
    const issue = specCategoryMismatch(spec, ['sarapan', 'minuman'])
    expect(issue).toContain('tidak ada di spec: minuman')
    expect(issue).toContain('tidak aktif di database: kue')
    expect(specCategoryMismatch({ ...spec, postingCategories: null }, ['apa-saja'])).toBeNull()
  })
})

describe('prompt Mode A per site', () => {
  it('tanpa spec: hanya aturan umum', () => {
    const prompt = buildChatPrompt(ctx, { now })
    expect(prompt).toContain(GENERAL_RULES)
    expect(prompt).not.toContain('## Arahan redaksi situs')
  })

  it('dengan spec: arahan redaksi ikut, bagian orkestrator tidak', () => {
    const prompt = buildChatPrompt({ ...ctx, spec: parseSiteAgentSpec(rawSpec, 'resep-contoh') }, { now })
    expect(prompt).toContain('## Arahan redaksi situs')
    expect(prompt).toContain('WAJIB menulis takaran dalam gram.')
    expect(prompt).not.toContain('verifiedOn')
    expect(prompt.indexOf(GENERAL_RULES)).toBeLessThan(prompt.indexOf('## Arahan redaksi situs'))
  })

  it('spec basi: brief ditolak, tidak menebak', () => {
    const stale = { ...ctx, spec: parseSiteAgentSpec({ ...rawSpec, validPostingCategorySlugs: ['sarapan'] }, 'resep-contoh') }
    expect(briefBlocker(stale)).toContain('perlu diperbarui')
    expect(() => buildChatPrompt(stale, { now })).toThrow(/perlu diperbarui/)
  })
})
