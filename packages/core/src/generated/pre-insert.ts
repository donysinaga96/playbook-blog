// Pemeriksaan sebelum hasil AI ditulis ke generated_articles
// (preInsertValidation di spec agent site, mis.
// apps/web/scripts/sites/<kode>/agent-spec.json). Fungsi murni tanpa
// database dan jaringan: cek URL HTTP 200, slug bentrok, dan file gambar di
// storage dijalankan terpisah oleh pemanggil.
//
// Lapisannya:
//  - contractIssues: aturan outputContract spec (lebih ketat dari skema).
//    Contoh payload di spec juga harus lolos (agent-spec.test.ts).
//  - editorialIssues: aturan redaksi yang tidak berlaku untuk contoh pendek
//    di spec (panjang artikel, minimal dua subjudul).
//  - socialIssues: caption sosial (opsional kecuali requireSocial).
//  - preInsertIssues: skema + semuanya + batas kolom agent_note.
import { embedSrc } from '../content/embed'
import { slugify } from '../editor/slug'
import { parseGeneratedPayload, type GeneratedPayload } from './payload'

export interface PreInsertIssue {
  /** Lokasi di payload, mis. `body.blocks.3`; kosong = seluruh payload. */
  path: string
  message: string
}

/** Label baris Intinya yang boleh diberi highlight (spec renderingRules keyfact-first-highlight). */
export const HIGHLIGHT_LABELS = ['Biaya', 'Tenggat'] as const
/** Tag kurasi beranda oleh admin; agent dilarang memakainya. */
export const CURATED_TAG_SLUG = 'urusan-populer'
export const AGENT_NOTE_MAX = 5_000

/** Rentang kata artikel biasa dan artikel pendek (berita singkat, hub/sub-artikel seri). */
export const WORD_RANGE = { standard: [600, 1_200], short: [350, 700] } as const
export type WordRangeKind = keyof typeof WORD_RANGE

// Sintaks yang tidak dirender template (teks polos): Markdown dan tag HTML.
const MARKUP: { pattern: RegExp; what: string }[] = [
  { pattern: /\*\*[^*\n]+\*\*/, what: 'Markdown **tebal**' },
  { pattern: /(^|[\s(])\*[^*\s](?:[^*\n]*[^*\s])?\*(?=$|[\s).,;:!?])/, what: 'Markdown *miring*' },
  { pattern: /\[[^\]\n]+\]\([^)\s]+\)/, what: 'Markdown [teks](url)' },
  { pattern: /^#{1,6}\s/m, what: 'Markdown # judul' },
  { pattern: /`[^`\n]+`/, what: 'Markdown `kode`' },
  { pattern: /<\/?[a-zA-Z][^>]*>/, what: 'tag HTML' },
]

/** Semua teks yang tampil di halaman, beserta lokasinya. */
function visibleTexts(p: GeneratedPayload): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [{ path: 'title', text: p.title }]
  if (p.excerpt) out.push({ path: 'excerpt', text: p.excerpt })
  if (p.seo.title) out.push({ path: 'seo.title', text: p.seo.title })
  if (p.seo.description) out.push({ path: 'seo.description', text: p.seo.description })
  p.images.forEach((img, i) => {
    out.push({ path: `images.${i}.altText`, text: img.altText })
    if (img.caption) out.push({ path: `images.${i}.caption`, text: img.caption })
  })
  p.body.blocks.forEach((b, i) => {
    const at = `body.blocks.${i}`
    switch (b.type) {
      case 'paragraph':
      case 'heading':
        out.push({ path: at, text: b.text })
        break
      case 'quote':
        out.push({ path: at, text: b.text })
        if (b.cite) out.push({ path: `${at}.cite`, text: b.cite })
        break
      case 'list':
        b.items.forEach((item, j) => out.push({ path: `${at}.items.${j}`, text: item }))
        break
      case 'link':
        out.push({ path: `${at}.label`, text: b.label })
        if (b.description) out.push({ path: `${at}.description`, text: b.description })
        break
      case 'facts':
        b.items.forEach((item, j) => {
          out.push({ path: `${at}.items.${j}`, text: `${item.label} ${item.value}` })
          if (item.note) out.push({ path: `${at}.items.${j}.note`, text: item.note })
        })
        break
      case 'image':
        if (b.caption) out.push({ path: `${at}.caption`, text: b.caption })
        break
      case 'embed':
        break
    }
  })
  return out
}

/**
 * Jumlah kata artikel menurut spec (writingRules.language): teks paragraph,
 * heading, list, quote, dan facts (label, isi, keterangan).
 */
export function countArticleWords(p: Pick<GeneratedPayload, 'body'>): number {
  const texts = p.body.blocks.flatMap((b) => {
    switch (b.type) {
      case 'paragraph':
      case 'heading':
      case 'quote':
        return [b.text]
      case 'list':
        return b.items
      case 'facts':
        return b.items.flatMap((item) => [item.label, item.value, item.note ?? ''])
      default:
        return []
    }
  })
  return texts
    .join(' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

/** Batas teks caption Threads tanpa URL (platform 500; sisanya untuk URL yang dipasang worker). */
export const THREADS_CAPTION_MAX = 400

// Pola "bau AI" yang dilarang docs/social-auto-post/gaya-penulisan-caption.md.
const CAPTION_BANNED: { pattern: RegExp; what: string }[] = [
  { pattern: /\byuk,?\s+(simak|baca|cek|intip)/i, what: '"Yuk, simak/baca..."' },
  { pattern: /jangan sampai (ketinggalan|terlewat|salah)/i, what: '"Jangan sampai ketinggalan"' },
  { pattern: /\btahukah kamu\b/i, what: '"Tahukah kamu?"' },
  { pattern: /\bdi era digital\b/i, what: '"Di era digital..."' },
  { pattern: /\bmau tahu caranya\b/i, what: '"Mau tahu caranya?"' },
  { pattern: /\bkabar gembira\b/i, what: '"Kabar gembira"' },
  { pattern: /\bsemoga bermanfaat\b/i, what: '"Semoga bermanfaat"' },
  { pattern: /(klik|baca selengkapnya).{0,30}(link|tautan)/i, what: 'ajakan klik tautan' },
  { pattern: /(!!|\?!|!\?)/, what: 'tanda baca berlebihan' },
  { pattern: /^\s*(\p{Extended_Pictographic}\uFE0F?)\s/mu, what: 'poin berawalan emoji' },
]

/** Aturan caption sosial: panjang, teks polos, tanpa URL, tanpa frasa klise. Kosong = patuh. */
export function socialIssues(p: GeneratedPayload, options: { required?: boolean } = {}): PreInsertIssue[] {
  const issues: PreInsertIssue[] = []
  const threads = p.social?.threads
  if (!threads) {
    if (options.required) issues.push({ path: 'social.threads', message: 'caption Threads wajib' })
    return issues
  }
  const at = 'social.threads'
  if (threads.length > THREADS_CAPTION_MAX) issues.push({ path: at, message: `caption ${threads.length} karakter, maks ${THREADS_CAPTION_MAX}` })
  if (/https?:\/\/|www\./i.test(threads)) issues.push({ path: at, message: 'caption tanpa URL (dipasang otomatis saat publish)' })
  const markup = MARKUP.find((m) => m.pattern.test(threads))
  if (markup) issues.push({ path: at, message: `caption wajib teks polos: ada ${markup.what}` })
  for (const { pattern, what } of CAPTION_BANNED) {
    if (pattern.test(threads)) issues.push({ path: at, message: `pola terlarang di caption: ${what}` })
  }
  return issues
}

export interface ContractOptions {
  /** validPostingCategorySlugs dari spec site. */
  validCategories: readonly string[]
}

/** Aturan outputContract spec agent site yang bisa dicek tanpa database; kosong = patuh. */
export function contractIssues(p: GeneratedPayload, options: ContractOptions): PreInsertIssue[] {
  const issues: PreInsertIssue[] = []
  const blocks = p.body.blocks
  const refUrls = new Set(p.references.map((r) => r.url))
  const check = (ok: boolean, message: string, path = '') => {
    if (!ok) issues.push({ path, message })
  }

  check(Boolean(p.slug) && (p.slug?.length ?? 0) <= 120, 'slug wajib, maks 120', 'slug')
  check(Boolean(p.excerpt), 'excerpt wajib', 'excerpt')
  check(Boolean(p.author), 'author wajib', 'author')
  check(options.validCategories.includes(p.category), `kategori ${p.category} tidak ada di validPostingCategorySlugs`, 'category')
  check(p.tags.length >= 1 && p.tags.length <= 6, 'tags 1-6', 'tags')
  check(p.tags.every((t) => t.length <= 60), 'nama tag maks 60', 'tags')
  const tagSlugs = p.tags.map(slugify)
  check(!tagSlugs.includes(CURATED_TAG_SLUG), 'tag Urusan populer dilarang (kurasi admin; sarankan di agent_note)', 'tags')
  check(tagSlugs.every(Boolean), 'nama tag tanpa huruf/angka tidak sah', 'tags')
  check(new Set(tagSlugs).size === tagSlugs.length, 'dua tag dengan slug sama', 'tags')
  check(p.body.version === 3, 'body.version wajib 3', 'body.version')
  check(blocks.length >= 3 && blocks.length <= 200, 'blocks 3-200', 'body.blocks')
  check(p.references.length >= 1, 'references minimal 1', 'references')
  check(refUrls.size === p.references.length, 'URL references wajib unik', 'references')
  check(Boolean(p.seo.description), 'seo.description wajib', 'seo.description')
  p.images.forEach((img, i) => check(Boolean(img.credit || img.sourceUrl), 'gambar wajib credit atau sourceUrl', `images.${i}`))

  const factsAt = blocks.flatMap((b, i) => (b.type === 'facts' ? [i] : []))
  check(factsAt.length <= 1 && (factsAt[0] ?? 0) === 0, 'facts maksimal satu dan hanya di indeks 0', 'body.blocks')
  const lead = factsAt.length ? 1 : 0
  check(blocks[lead]?.type === 'paragraph', 'block pertama setelah facts wajib paragraph', `body.blocks.${lead}`)
  check(blocks.length > lead + 1, 'wajib ada block lain setelah paragraf pembuka', 'body.blocks')
  const firstParagraph = blocks[lead]
  if (firstParagraph?.type === 'paragraph') {
    check(firstParagraph.text.trim() !== p.excerpt?.trim(), 'excerpt tidak boleh sama dengan paragraf pembuka', 'excerpt')
  }

  blocks.forEach((b, i) => {
    const at = `body.blocks.${i}`
    if (b.type === 'heading') {
      check(b.level === 2 || b.level === 3, 'heading wajib level 2 atau 3', at)
      check(b.text.trim().toLowerCase() !== p.title.trim().toLowerCase(), 'heading tidak boleh mengulang judul artikel', at)
    }
    if (b.type === 'list') check(b.items.length <= 50, 'list maks 50 item', at)
    if (b.type === 'quote') check(Boolean(b.cite), 'quote wajib cite', at)
    if (b.type === 'embed') {
      check(b.provider === 'youtube' || b.provider === 'vimeo', 'embed hanya youtube/vimeo', at)
      check(embedSrc(b.provider, b.url) !== null, 'URL embed tidak dikenali', at)
      check(refUrls.has(b.url), 'URL embed wajib di references', at)
    }
    if (b.type === 'facts') {
      check(b.title === undefined, 'title facts wajib kosong (Intinya)', at)
      b.items.forEach((item, j) => {
        if (item.highlight) check((HIGHLIGHT_LABELS as readonly string[]).includes(item.label), 'highlight hanya Biaya/Tenggat', `${at}.items.${j}`)
      })
      const biaya = b.items.findIndex((item) => item.label === 'Biaya')
      check(biaya <= 0, 'baris Biaya wajib pertama', at)
      if (b.source) check(refUrls.has(b.source.url), 'URL facts.source wajib di references', at)
    }
  })

  for (const { path, text } of visibleTexts(p)) {
    const hit = MARKUP.find((m) => m.pattern.test(text))
    if (hit) issues.push({ path, message: `teks wajib polos: ada ${hit.what}` })
  }
  return issues
}

export interface EditorialOptions {
  /** `short` untuk berita singkat, hub seri, dan sub-artikel seri. Bawaan `standard`. */
  length?: WordRangeKind
  /** Host site sendiri (mis. situs.example): tautan internal seri tidak wajib masuk references. */
  internalHosts?: readonly string[]
}

/** Aturan redaksi untuk artikel sungguhan (bukan contoh pendek di spec). */
export function editorialIssues(p: GeneratedPayload, options: EditorialOptions = {}): PreInsertIssue[] {
  const issues: PreInsertIssue[] = []
  const [min, max] = WORD_RANGE[options.length ?? 'standard']
  const words = countArticleWords(p)
  if (words < min || words > max) issues.push({ path: 'body', message: `panjang ${words} kata, wajib ${min}-${max}` })
  const h2 = p.body.blocks.filter((b) => b.type === 'heading' && b.level === 2).length
  if (h2 < 2) issues.push({ path: 'body', message: `subjudul level 2 baru ${h2}, minimal 2 (daftar isi aktif)` })
  // docs/panduan-generate-artikel.md: URL block link (sumber luar) juga dicantumkan di references.
  const refUrls = new Set(p.references.map((r) => r.url))
  const internal = new Set(options.internalHosts ?? [])
  p.body.blocks.forEach((b, i) => {
    if (b.type !== 'link' || !/^https?:/.test(b.url) || refUrls.has(b.url)) return
    if (internal.has(new URL(b.url).hostname)) return
    issues.push({ path: `body.blocks.${i}`, message: 'URL block link (sumber luar) wajib ada di references' })
  })
  return issues
}

export interface PreInsertOptions extends ContractOptions, EditorialOptions {
  agentNote?: string | null
  /** Wajibkan caption sosial (dipakai setelah langkah caption di skill tulis-artikel). */
  requireSocial?: boolean
}

export type PreInsertResult = { ok: true; payload: GeneratedPayload; words: number } | { ok: false; issues: PreInsertIssue[]; words: number | null }

/** Semua pemeriksaan tanpa jaringan sebelum INSERT. Satu galat = jangan INSERT. */
export function preInsertIssues(raw: unknown, options: PreInsertOptions): PreInsertResult {
  const parsed = parseGeneratedPayload(raw)
  if (!parsed.ok) {
    return { ok: false, words: null, issues: parsed.issues.map((i) => ({ path: i.path, message: i.message })) }
  }
  const issues = [
    ...contractIssues(parsed.payload, options),
    ...editorialIssues(parsed.payload, options),
    ...socialIssues(parsed.payload, { required: options.requireSocial }),
  ]
  const note = options.agentNote ?? ''
  if (note.length > AGENT_NOTE_MAX) issues.push({ path: 'agent_note', message: `agent_note ${note.length} karakter, maks ${AGENT_NOTE_MAX}` })
  const words = countArticleWords(parsed.payload)
  return issues.length ? { ok: false, issues, words } : { ok: true, payload: parsed.payload, words }
}
