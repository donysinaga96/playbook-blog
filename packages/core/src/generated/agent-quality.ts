// Aturan mutu deterministik untuk hasil AI yang masuk lewat API internal
// agent (otomasi n8n, docs/otomasi-n8n/arsitektur-dan-desain.md bagian 4.3).
// Dijalankan setelah payload lolos skema v1 dan sebelum pemeriksaan database.
//
// Aturan ini lebih ketat dari skema payload dan dari pemeriksaan approval:
// skema hanya memeriksa bentuk, sedangkan aturan ini menolak hasil yang
// bentuknya sah tetapi jelas belum layak ditinjau (tanpa sumber, sisa Markdown
// atau HTML di teks polos, tanpa subjudul untuk daftar isi). Jalur manual
// salin-tempel tidak memakainya, karena admin memeriksa hasil itu sendiri.
import type { GeneratedPayload, PayloadIssue } from './payload'

/** Minimal subjudul level 2/3 agar daftar isi dan sticky rail aktif. */
export const AGENT_MIN_SECTION_HEADINGS = 2

/** Sisa sintaks Markdown atau tag HTML di teks yang dirender sebagai teks polos. */
const MARKUP_PATTERNS: [RegExp, string][] = [
  [/\*\*|__/, 'tebal Markdown (** atau __)'],
  [/(^|\n)\s{0,3}#{1,6}\s/, 'heading Markdown (#)'],
  [/\[[^\]\n]+\]\([^)\s]+\)/, 'tautan Markdown [teks](url)'],
  [/<\/?[a-z][a-z0-9-]*(\s[^<>]*)?\/?>/i, 'tag HTML'],
]

function markupIn(text: string): string | null {
  for (const [pattern, label] of MARKUP_PATTERNS) if (pattern.test(text)) return label
  return null
}

/** Teks polos di payload beserta lokasinya. */
function plainTexts(payload: GeneratedPayload): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = []
  const add = (path: string, text: string | undefined) => {
    if (text) out.push({ path, text })
  }
  add('title', payload.title)
  add('excerpt', payload.excerpt)
  add('seo.title', payload.seo.title)
  add('seo.description', payload.seo.description)
  payload.body.blocks.forEach((block, i) => {
    const at = `body.blocks.${i}`
    switch (block.type) {
      case 'paragraph':
      case 'heading':
        add(`${at}.text`, block.text)
        break
      case 'quote':
        add(`${at}.text`, block.text)
        add(`${at}.cite`, block.cite)
        break
      case 'list':
        block.items.forEach((item, j) => add(`${at}.items.${j}`, item))
        break
      case 'link':
        add(`${at}.label`, block.label)
        add(`${at}.description`, block.description)
        break
      case 'image':
        add(`${at}.caption`, block.caption)
        break
      case 'facts':
        add(`${at}.title`, block.title)
        block.items.forEach((item, j) => {
          add(`${at}.items.${j}.label`, item.label)
          add(`${at}.items.${j}.value`, item.value)
          add(`${at}.items.${j}.note`, item.note)
        })
        add(`${at}.source.label`, block.source?.label)
        break
      case 'embed':
        break
    }
  })
  return out
}

/**
 * Masalah mutu payload dari agent; kosong = lolos. Semua masalah adalah
 * galat (hasil tidak disimpan), agar agent memperbaikinya sebelum masuk antrian.
 */
export function agentQualityIssues(payload: GeneratedPayload): PayloadIssue[] {
  const issues: PayloadIssue[] = []
  const add = (path: string, message: string) => issues.push({ path, message })

  if (payload.references.length === 0) add('references', 'minimal 1 referensi wajib dicantumkan')

  for (const { path, text } of plainTexts(payload)) {
    const found = markupIn(text)
    if (found) add(path, `teks polos memuat ${found}; tulis tanpa Markdown/HTML`)
  }

  const sections = payload.body.blocks.filter((b) => b.type === 'heading' && (b.level === 2 || b.level === 3)).length
  if (sections < AGENT_MIN_SECTION_HEADINGS) {
    add('body.blocks', `minimal ${AGENT_MIN_SECTION_HEADINGS} subjudul heading level 2/3 (ada ${sections})`)
  }

  const referenceUrls = new Set(payload.references.map((r) => r.url))
  payload.body.blocks.forEach((block, i) => {
    if (block.type === 'facts') {
      if (i !== 0) add(`body.blocks.${i}`, 'block facts hanya boleh menjadi block pertama')
      if (block.source && !referenceUrls.has(block.source.url)) {
        add(`body.blocks.${i}.source.url`, 'URL sumber lembar Intinya wajib tercantum di references')
      }
    }
    if (block.type === 'link' && /^https?:\/\//.test(block.url) && !referenceUrls.has(block.url)) {
      add(`body.blocks.${i}.url`, 'URL block link wajib tercantum di references')
    }
  })
  return issues
}
