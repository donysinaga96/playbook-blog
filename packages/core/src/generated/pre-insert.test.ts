import { describe, expect, it } from 'vitest'
import { countArticleWords, preInsertIssues } from './pre-insert'

const SUMBER = 'https://www.contoh.go.id/layanan'
const OPTIONS = { validCategories: ['surat-pribadi', 'cpns'], internalHosts: ['beritakonoha.id'] }

/** Kalimat 10 kata; diulang untuk mencapai panjang artikel. */
const KALIMAT = 'Warga dapat mengurus dokumen ini di kantor layanan terdekat setiap hari.'
const paragraf = (kalimat: number) => Array.from({ length: kalimat }, () => KALIMAT).join(' ')

function payload(overrides: Record<string, unknown> = {}, blocks?: unknown[]) {
  return {
    version: 1,
    title: 'Cara Mengurus Dokumen Contoh',
    slug: 'cara-mengurus-dokumen-contoh',
    excerpt: 'Ringkasan singkat cara mengurus dokumen contoh.',
    category: 'surat-pribadi',
    author: 'redaksi',
    tags: ['Layanan Publik'],
    body: {
      version: 3,
      blocks: blocks ?? [
        { type: 'facts', items: [{ label: 'Biaya', value: 'Gratis', highlight: true }], source: { label: 'Situs resmi', url: SUMBER } },
        { type: 'paragraph', text: paragraf(3) },
        { type: 'heading', level: 2, text: 'Syarat' },
        { type: 'list', style: 'bullet', items: ['KTP-el', 'Kartu Keluarga'] },
        { type: 'heading', level: 2, text: 'Langkah' },
        { type: 'paragraph', text: paragraf(55) },
        { type: 'link', url: SUMBER, label: 'Buka layanan resmi' },
        { type: 'paragraph', text: 'Ketentuan bisa berubah, cek sumber resmi dan jangan membayar perantara.' },
      ],
    },
    references: [{ title: 'Layanan resmi', url: SUMBER }],
    seo: { description: 'Cara mengurus dokumen contoh.' },
    ...overrides,
  }
}

const messages = (raw: unknown, opts = {}) => {
  const r = preInsertIssues(raw, { ...OPTIONS, ...opts })
  return r.ok ? [] : r.issues.map((i) => i.message)
}

describe('preInsertIssues', () => {
  it('payload yang patuh lolos dan jumlah katanya dihitung', () => {
    const r = preInsertIssues(payload(), OPTIONS)
    expect(r.ok ? [] : r.issues).toEqual([])
    expect(r.words).toBeGreaterThanOrEqual(600)
  })

  it('galat skema dilaporkan tanpa pemeriksaan lain', () => {
    expect(messages({ version: 1 }).length).toBeGreaterThan(0)
    expect(preInsertIssues({ version: 1 }, OPTIONS).words).toBeNull()
  })

  it('menolak Markdown dan HTML di teks', () => {
    const blocks = payload().body.blocks.slice()
    blocks[1] = { type: 'paragraph', text: `${paragraf(3)} Ini **penting** sekali.` }
    blocks[3] = { type: 'list', style: 'bullet', items: ['[KTP](https://a.go.id)', '<b>KK</b>'] }
    const m = messages(payload({}, blocks))
    expect(m).toContain('teks wajib polos: ada Markdown **tebal**')
    expect(m).toContain('teks wajib polos: ada Markdown [teks](url)')
    expect(m).toContain('teks wajib polos: ada tag HTML')
  })

  it('tanda bintang biasa dan angka tidak dianggap Markdown', () => {
    const blocks = payload().body.blocks.slice()
    blocks[1] = { type: 'paragraph', text: `${paragraf(3)} Hubungi *123# atau 5 * 3 = 15.` }
    expect(messages(payload({}, blocks))).toEqual([])
    blocks[1] = { type: 'paragraph', text: `${paragraf(3)} Ini *miring* sekali.` }
    expect(messages(payload({}, blocks))).toEqual(['teks wajib polos: ada Markdown *miring*'])
  })

  it('facts wajib di indeks 0, Biaya di baris pertama, highlight hanya Biaya/Tenggat', () => {
    const blocks = payload().body.blocks.slice()
    const facts = { type: 'facts', items: [{ label: 'Syarat', value: 'KTP', highlight: true }, { label: 'Biaya', value: 'Gratis' }], source: { label: 'x', url: SUMBER } }
    blocks.splice(0, 1)
    blocks.splice(2, 0, facts)
    const m = messages(payload({}, blocks))
    expect(m).toContain('facts maksimal satu dan hanya di indeks 0')
    expect(m).toContain('highlight hanya Biaya/Tenggat')
    expect(m).toContain('baris Biaya wajib pertama')
  })

  it('URL facts.source dan block link luar wajib di references; tautan internal tidak', () => {
    const blocks = payload().body.blocks.slice()
    blocks.splice(6, 0, { type: 'link', url: 'https://beritakonoha.id/cpns/hub', label: 'Seri' }, { type: 'link', url: 'https://lain.go.id', label: 'Lain' })
    const m = messages(payload({ references: [{ title: 'Lain', url: 'https://x.go.id' }] }, blocks))
    expect(m).toContain('URL facts.source wajib di references')
    expect(m.filter((x) => x.startsWith('URL block link'))).toHaveLength(2) // SUMBER dan lain.go.id, bukan beritakonoha.id
  })

  it('panjang artikel dan minimal dua subjudul level 2', () => {
    const pendek = payload({}, [
      { type: 'paragraph', text: paragraf(2) },
      { type: 'heading', level: 2, text: 'Satu' },
      { type: 'paragraph', text: paragraf(2) },
    ])
    const m = messages(pendek)
    expect(m.some((x) => /^panjang \d+ kata, wajib 600-1200$/.test(x))).toBe(true)
    expect(m).toContain('subjudul level 2 baru 1, minimal 2 (daftar isi aktif)')
    expect(messages(pendek, { length: 'short' }).some((x) => x.includes('wajib 350-700'))).toBe(true)
  })

  it('aturan tag: 1-6, tanpa Urusan populer, tanpa slug dobel', () => {
    expect(messages(payload({ tags: [] }))).toContain('tags 1-6')
    expect(messages(payload({ tags: ['Urusan Populer'] }))).toContain('tag Urusan populer dilarang (kurasi admin; sarankan di agent_note)')
    expect(messages(payload({ tags: ['Layanan Publik', 'layanan-publik'] }))).toEqual(['tag "layanan-publik" dobel']) // dari skema
  })

  it('excerpt beda dari paragraf pembuka, kategori sah, agent_note dibatasi', () => {
    const p = payload({ category: 'resep', excerpt: paragraf(3) })
    const m = messages(p, { agentNote: 'x'.repeat(5_001) })
    expect(m).toContain('excerpt tidak boleh sama dengan paragraf pembuka')
    expect(m).toContain('kategori resep tidak ada di validPostingCategorySlugs')
    expect(m).toContain('agent_note 5001 karakter, maks 5000')
  })
})

describe('caption sosial', () => {
  const CAPTION = 'masih banyak yang ngira bayar pajak motor harus datang ke samsat. padahal lewat aplikasi signal bisa beres dari hp.'
  const withCaption = (threads: string) => payload({ social: { threads } })

  it('opsional: payload tanpa social lolos, caption wajar lolos', () => {
    expect(messages(payload())).toEqual([])
    expect(messages(withCaption(CAPTION))).toEqual([])
  })

  it('requireSocial mewajibkan caption Threads', () => {
    expect(messages(payload(), { requireSocial: true })).toEqual(['caption Threads wajib'])
    expect(messages(withCaption(CAPTION), { requireSocial: true })).toEqual([])
  })

  it('menolak caption terlalu panjang, ber-URL, atau ber-Markdown', () => {
    expect(messages(withCaption('a'.repeat(401)))).toEqual(['caption 401 karakter, maks 400'])
    expect(messages(withCaption(`${CAPTION} https://beritakonoha.id/x`))).toContain('caption tanpa URL (dipasang otomatis saat publish)')
    expect(messages(withCaption(`${CAPTION} **penting**`))).toContain('caption wajib teks polos: ada Markdown **tebal**')
  })

  it('menolak pola klise AI', () => {
    for (const bad of ['Yuk, simak caranya', 'Jangan sampai ketinggalan info ini', 'Tahukah kamu soal pajak?', 'Wajib baca!!', 'Klik link di bawah ini ya', '✅ syarat lengkap']) {
      expect(messages(withCaption(bad)).some((m) => m.startsWith('pola terlarang'))).toBe(true)
    }
  })

  it('skema menolak field social tak dikenal dan caption kosong', () => {
    expect(messages(payload({ social: { x: 'halo' } })).length).toBeGreaterThan(0)
    expect(messages(payload({ social: { threads: '  ' } })).length).toBeGreaterThan(0)
  })
})

describe('countArticleWords', () => {
  it('menghitung paragraph, heading, list, quote, facts; bukan link, caption, embed', () => {
    const words = countArticleWords({
      body: {
        version: 3,
        blocks: [
          { type: 'facts', items: [{ label: 'Biaya', value: 'Rp30.000', note: 'per lembar' }] },
          { type: 'paragraph', text: 'satu dua tiga' },
          { type: 'heading', level: 2, text: 'empat' },
          { type: 'list', style: 'bullet', items: ['lima', 'enam - tujuh'] },
          { type: 'quote', text: 'delapan', cite: 'Pejabat' },
          { type: 'link', url: 'https://a.go.id', label: 'tidak dihitung' },
        ],
      },
    })
    expect(words).toBe(4 + 3 + 1 + 3 + 1) // facts: Biaya Rp30.000 per lembar
  })
})
