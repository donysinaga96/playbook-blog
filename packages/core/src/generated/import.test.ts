// Jalur cadangan Mode A: prompt untuk Claude Chat/Code dan pengurai jawaban yang ditempel.
import { describe, expect, it } from 'vitest'
import { briefAnswerJsonSchema, buildChatPrompt, type BriefContext } from './brief'
import { buildRepairPrompt, extractJsonText, parseAnswerText } from './import'

const ctx: BriefContext = {
  site: { code: 'beritakonoha', name: 'Berita Konoha' },
  categories: [
    { slug: 'cpns', name: 'CPNS', parentSlug: null },
    { slug: 'perizinan', name: 'Perizinan', parentSlug: 'panduan-layanan' },
  ],
  authors: [{ slug: 'redaksi', name: 'Redaksi' }],
  tags: ['Seleksi'],
  recentTitles: ['Jadwal SKD 2026'],
  rejections: ['Sumber tidak resmi'],
}

const answer = {
  title: 'Syarat Daftar CPNS 2027',
  slug: 'syarat-daftar-cpns-2027',
  excerpt: 'Ringkasan syarat.',
  category: 'cpns',
  tags: ['Seleksi', 'CPNS 2027'],
  blocks: [
    { type: 'paragraph', text: 'Pembuka.' },
    { type: 'heading', level: 2, text: 'Syarat' },
    { type: 'list', style: 'bullet', items: ['KTP'] },
    { type: 'link', url: 'https://sscasn.bkn.go.id', label: 'Portal SSCASN' },
  ],
  references: [{ title: 'SSCASN', url: 'https://sscasn.bkn.go.id', publisher: 'BKN', kind: 'ARTICLE' }],
  seoDescription: 'Syarat daftar CPNS 2027.',
  agentNote: 'Dua sumber resmi dicek.',
}
const opts = { categorySlugs: ['cpns', 'perizinan'], author: 'redaksi' }

describe('prompt Mode A', () => {
  it('memuat kategori, judul terbaru, alasan penolakan, topik, dan JSON Schema yang sah', () => {
    const prompt = buildChatPrompt(ctx, { topic: 'pendaftaran CPNS 2027', now: new Date('2026-11-28T00:00:00Z') })
    for (const s of ['Berita Konoha', '- cpns: CPNS', '(sub dari panduan-layanan)', 'Jadwal SKD 2026', 'Sumber tidak resmi', 'pendaftaran CPNS 2027', '2026-11-28', 'Jangan pernah mengarang URL']) {
      expect(prompt).toContain(s)
    }
    const schemaText = prompt.slice(prompt.lastIndexOf('```json') + 7, prompt.lastIndexOf('```')).trim()
    expect(JSON.parse(schemaText)).toMatchObject({ type: 'object' })
  })

  it('kategori bisa dibatasi; kategori tidak ada = galat', () => {
    const schema = briefAnswerJsonSchema(['cpns']) as { properties: { category: { enum: string[] } } }
    expect(schema.properties.category.enum).toEqual(['cpns'])
    expect(buildChatPrompt(ctx, { category: 'perizinan', now: new Date() })).not.toContain('- cpns: CPNS')
    expect(() => buildChatPrompt(ctx, { category: 'tidak-ada', now: new Date() })).toThrow()
  })
})

describe('mengambil JSON dari jawaban', () => {
  it('dari pagar ```json dengan kalimat di sekitarnya', () => {
    expect(extractJsonText('Berikut hasilnya:\n```json\n{"a": 1}\n```\nSemoga membantu.')).toBe('{"a": 1}')
  })
  it('melewati blok kode lain yang bukan objek', () => {
    expect(extractJsonText('```bash\nls\n```\n```\n{"a": {"b": 2}}\n```')).toBe('{"a": {"b": 2}}')
  })
  it('tanpa pagar: dari { pertama sampai } terakhir', () => {
    expect(extractJsonText('hasil: {"a": "x}"} selesai')).toBe('{"a": "x}"}')
  })
  it('tanpa objek', () => {
    expect(extractJsonText('maaf, saya tidak bisa membuka web')).toBeNull()
  })
})

describe('mengurai jawaban', () => {
  it('jawaban brief -> payload v1 (body v2, penulis, seo, tanpa gambar)', () => {
    const r = parseAnswerText(`\`\`\`json\n${JSON.stringify(answer)}\n\`\`\``, opts)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.form).toBe('answer')
    expect(r.agentNote).toBe('Dua sumber resmi dicek.')
    expect(r.payload).toMatchObject({
      version: 1, title: answer.title, category: 'cpns', author: 'redaksi', images: [],
      body: { version: 3 }, seo: { description: answer.seoDescription },
    })
    expect(r.payload.body.blocks).toHaveLength(4)
  })

  it('payload v1 lengkap diterima apa adanya', () => {
    const payload = { version: 1, title: 'X', category: 'cpns', body: { version: 1, blocks: [{ type: 'paragraph', text: 'isi' }] } }
    const r = parseAnswerText(JSON.stringify(payload), opts)
    expect(r.ok && r.form).toBe('payload')
  })

  it.each([
    ['kosong', '  ', ''],
    ['bukan JSON', 'maaf', ''],
    ['JSON rusak', '{"title": "x",}', ''],
    ['array tanpa objek', '[1, 2]', ''],
  ])('%s -> galat', (_label, text, path) => {
    const r = parseAnswerText(text, opts)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.issues[0]?.path).toBe(path)
  })

  it('galat per field: kategori di luar daftar, field tambahan, referensi kosong, tag dobel', () => {
    const bad = { ...answer, category: 'olahraga', status: 'PUBLISHED', references: [] }
    const r = parseAnswerText(JSON.stringify(bad), opts)
    expect(r.ok).toBe(false)
    if (r.ok) return
    const paths = r.issues.map((i) => i.path)
    expect(paths).toContain('category')
    expect(paths).toContain('references')
    expect(r.issues.some((i) => i.message.includes('status'))).toBe(true)

    const dup = parseAnswerText(JSON.stringify({ ...answer, tags: ['CPNS', 'cpns'] }), opts)
    expect(dup.ok).toBe(false)
    if (!dup.ok) expect(dup.issues[0]?.path).toBe('tags.1')
  })

  it('site tanpa kategori aktif', () => {
    const r = parseAnswerText(JSON.stringify(answer), { categorySlugs: [], author: null })
    expect(r.ok).toBe(false)
  })
})

describe('prompt perbaikan', () => {
  it('memuat setiap galat dan meminta JSON lengkap', () => {
    const prompt = buildRepairPrompt([{ field: 'slug', message: 'slug "x" sudah dipakai artikel lain' }, { path: '', message: 'JSON tidak sah' }])
    expect(prompt).toContain('- slug: slug "x" sudah dipakai artikel lain')
    expect(prompt).toContain('- JSON tidak sah')
    expect(prompt).toContain('```json')
  })
})
