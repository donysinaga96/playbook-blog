// Latihan soal per site (ADR-014). Dua bagian:
//   konfigurasi  apps/web/scripts/sites/<kode>/practice.json: jenis tes (set),
//                pemandu, ambang batas, jumlah soal per sesi
//   soal         tabel practice_questions; diisi lewat `pnpm practice:import`
//                dari file {site, questions} yang divalidasi di sini
//
// Cara menilai per set:
//   right-wrong  satu pilihan benar (field `answer`, huruf A-E) bernilai
//                pointsCorrect, lainnya 0
//   weighted     setiap pilihan punya nilai (field `scores`, sejajar options)
//
// File ditolak utuh bila ada yang salah bentuk: soal latihan yang kuncinya
// keliru lebih merugikan pembaca daripada halaman tanpa latihan.
import type { PracticeCharacter, PracticePromoView, PracticeQuestionView, PracticeView } from '@framework/template-kit'
import { z } from 'zod'

/** Nama file konfigurasi latihan di folder site. */
export const SITE_PRACTICE_FILE = 'practice.json'

/** viewKey halaman yang menampilkan arena latihan. */
export const PRACTICE_VIEW_KEY = 'practice'

const CHARACTERS = ['bima', 'sena', 'tegar', 'rani'] as const satisfies readonly PracticeCharacter[]
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const
const text = z.string().trim().min(1)

const questionSchema = z.strictObject({
  set: z.string().regex(/^[a-z0-9-]+$/, 'set huruf kecil, angka, tanda hubung'),
  id: z.string().max(80).regex(/^[a-z0-9-]+$/, 'id huruf kecil, angka, tanda hubung'),
  topic: text.max(120),
  prompt: text.max(3000),
  options: z.array(text).min(2).max(5),
  answer: z.enum(LETTERS).optional(),
  scores: z.array(z.number().int().min(1).max(5)).optional(),
  hint: text.nullable().optional(),
  explanation: text.nullable().optional(),
  source: text.nullable().optional(),
  origin: text.nullable().optional(),
})

const guideSchema = z.strictObject({
  name: text,
  role: text,
  character: z.enum(CHARACTERS),
  greeting: text,
  briefing: z.array(text).min(1),
  correct: z.array(text).min(1),
  wrong: z.array(text).min(1),
  finishPass: text,
  finishFail: text,
})

const setSchema = z.strictObject({
  key: z.string().regex(/^[a-z0-9-]+$/, 'key huruf kecil, angka, tanda hubung'),
  code: text.max(8),
  title: text,
  summary: text,
  scoring: z.enum(['right-wrong', 'weighted']),
  pointsCorrect: z.number().int().positive().default(5),
  /** Jumlah soal yang diambil acak untuk satu sesi, dan waktu untuk sesi penuh. */
  sessionSize: z.number().int().positive().max(100),
  durationMinutes: z.number().int().positive().max(180),
  threshold: z.strictObject({ score: z.number().positive(), max: z.number().positive(), label: text }).nullable().default(null),
  guide: guideSchema,
})

const internalHref = z.string().regex(/^\/(?!\/)[^\s]*$/, 'href alamat internal yang diawali satu "/"')

/** Ajakan latihan di halaman lain (beranda): alamat arena internal dan teks dari data site. */
const promoteSchema = z.strictObject({
  href: internalHref,
  label: text.max(120),
  cta: text.max(40),
  eyebrow: text.max(30).optional(),
  /** Artikel mana yang mendapat ajakan: slug rubrik (termasuk induknya) atau tag. */
  categories: z.array(text).default([]),
  tags: z.array(text).default([]),
  /** Slug tag ke key set yang pemandunya ditampilkan; tanpa cocok = set pertama. */
  setByTag: z.record(z.string(), text).default({}),
})

const configSchema = z.strictObject({
  $comment: z.string().optional(),
  version: text,
  site: z.strictObject({ code: text }),
  title: text,
  intro: text,
  facts: z.array(z.strictObject({ label: text, value: text })).default([]),
  source: z.strictObject({ label: text, url: z.url({ protocol: /^https$/ }) }).nullable().default(null),
  promote: promoteSchema.optional(),
  /** Bahan bacaan di arena; hanya alamat artikel yang sudah terbit. */
  reading: z.array(z.strictObject({ label: text.max(120), href: internalHref })).max(6).default([]),
  sets: z.array(setSchema).min(1),
}).superRefine((config, ctx) => {
  const setKeys = new Set<string>()
  config.sets.forEach((set, s) => {
    if (setKeys.has(set.key)) ctx.addIssue({ code: 'custom', path: ['sets', s, 'key'], message: `key set "${set.key}" ganda` })
    setKeys.add(set.key)
    if (set.threshold && set.threshold.score > set.threshold.max) {
      ctx.addIssue({ code: 'custom', path: ['sets', s, 'threshold'], message: 'ambang batas melebihi nilai maksimal' })
    }
  })
})

export type PracticeConfig = z.infer<typeof configSchema>
export type PracticeQuestionInput = z.infer<typeof questionSchema>

/** Soal sebagaimana tersimpan di tabel practice_questions. */
export interface PracticeQuestionRow {
  ref: string
  topic: string
  prompt: string
  options: unknown
  answer: string | null
  scores: number[] | null
  hint: string | null
  explanation: string | null
  source: string | null
}

function fail(what: string, siteCode: string, error: z.ZodError): never {
  const issues = error.issues.map((i) => `${i.path.join('.') || '(akar)'}: ${i.message}`).join('; ')
  throw new Error(`${what} site ${siteCode} tidak sah: ${issues}`)
}

/** Konfigurasi mentah -> sah. Galat bila bentuknya salah atau milik site lain. */
export function parsePracticeConfig(raw: unknown, siteCode: string): PracticeConfig {
  const parsed = configSchema.safeParse(raw)
  if (!parsed.success) fail('konfigurasi latihan', siteCode, parsed.error)
  if (parsed.data.site.code !== siteCode) throw new Error(`konfigurasi latihan untuk site ${parsed.data.site.code}, bukan ${siteCode}`)
  return parsed.data
}

/** File impor {site, questions} -> daftar soal yang cocok dengan konfigurasi site. */
export function parsePracticeQuestions(raw: unknown, config: PracticeConfig): PracticeQuestionInput[] {
  const scoring = new Map(config.sets.map((s) => [s.key, s.scoring]))
  const schema = z.strictObject({
    $comment: z.string().optional(),
    site: z.strictObject({ code: z.literal(config.site.code) }),
    questions: z.array(questionSchema).min(1),
  }).superRefine((file, ctx) => {
    const ids = new Set<string>()
    file.questions.forEach((q, i) => {
      const path = ['questions', i]
      const issue = (field: string, message: string) => ctx.addIssue({ code: 'custom', path: [...path, field], message: `${q.id}: ${message}` })
      if (ids.has(q.id)) issue('id', 'id soal ganda')
      ids.add(q.id)
      if (new Set(q.options).size !== q.options.length) issue('options', 'pilihan jawaban ganda')
      const kind = scoring.get(q.set)
      if (!kind) issue('set', `set "${q.set}" tidak ada di konfigurasi`)
      else if (kind === 'right-wrong') {
        if (!q.answer || q.scores) issue('answer', 'set right-wrong: isi answer (A-E), tanpa scores')
        else if (LETTERS.indexOf(q.answer) >= q.options.length) issue('answer', `jawaban ${q.answer} tidak ada di pilihan`)
      } else if (!q.scores || q.answer) {
        issue('scores', 'set weighted: isi scores, tanpa answer')
      } else if (q.scores.length !== q.options.length || new Set(q.scores).size !== q.scores.length) {
        // Nilai unik: setiap pilihan punya tingkat kepantasan yang berbeda.
        issue('scores', 'scores harus sejajar options dan tidak ada nilai ganda')
      }
    })
  })
  const parsed = schema.safeParse(raw)
  if (!parsed.success) fail('file soal', config.site.code, parsed.error)
  return parsed.data.questions
}

/** Baris tabel -> soal tampil; null bila kuncinya tidak cocok dengan cara menilai set. */
function toQuestionView(row: PracticeQuestionRow, set: PracticeConfig['sets'][number]): PracticeQuestionView | null {
  const options = row.options
  if (!Array.isArray(options) || !options.every((o) => typeof o === 'string')) return null
  const scores = set.scoring === 'weighted'
    ? row.scores
    : row.answer && options.map((_, i) => (LETTERS[i] === row.answer ? set.pointsCorrect : 0))
  if (!scores || scores.length !== options.length) return null
  return {
    id: row.ref,
    topic: row.topic,
    prompt: row.prompt,
    options,
    scores,
    hint: row.hint,
    explanation: row.explanation,
    source: row.source,
  }
}

/**
 * Konfigurasi + soal terpilih per set -> view model. Set tanpa soal tidak
 * ditampilkan; waktu dipendekkan sebanding bila soalnya kurang dari satu sesi.
 * null bila tidak ada satu set pun yang punya soal.
 */
export function buildPracticeView(config: PracticeConfig, rows: ReadonlyMap<string, PracticeQuestionRow[]>): PracticeView | null {
  const sets = config.sets.flatMap((set) => {
    const questions = (rows.get(set.key) ?? []).slice(0, set.sessionSize).flatMap((row) => toQuestionView(row, set) ?? [])
    if (questions.length === 0) return []
    return [{
      key: set.key,
      code: set.code,
      title: set.title,
      summary: set.summary,
      scoring: set.scoring,
      durationMinutes: Math.max(1, Math.round((set.durationMinutes * questions.length) / set.sessionSize)),
      threshold: set.threshold,
      guide: set.guide,
      questions,
    }]
  })
  if (sets.length === 0) return null
  return {
    title: config.title,
    intro: config.intro,
    facts: config.facts,
    source: config.source,
    sets,
    ...(config.reading.length ? { reading: config.reading } : {}),
  }
}

/**
 * Ringkasan untuk ajakan latihan di beranda: tanpa soal, jadi tanpa kueri DB.
 * null bila konfigurasi tidak punya `promote`.
 */
export function buildPracticePromo(config: PracticeConfig): PracticePromoView | null {
  const { promote } = config
  if (!promote) return null
  return {
    href: promote.href,
    label: promote.label,
    cta: promote.cta,
    ...(promote.eyebrow ? { eyebrow: promote.eyebrow } : {}),
    sets: config.sets.map((set) => ({ key: set.key, code: set.code, title: set.title, guide: { name: set.guide.name, character: set.guide.character } })),
  }
}

/**
 * Ajakan latihan di akhir artikel: hanya bila rubrik atau tag artikel
 * didaftarkan di `promote`; berisi satu set (menurut tag, selain itu yang pertama).
 * Set yang dipilih lewat tag juga menjadi sasaran tautan (`#set-<key>`).
 */
export function buildArticlePracticePromo(config: PracticeConfig, categorySlugs: string[], tagSlugs: string[]): PracticePromoView | null {
  const { promote } = config
  const promo = buildPracticePromo(config)
  if (!promote || !promo) return null
  const matches = categorySlugs.some((slug) => promote.categories.includes(slug)) || tagSlugs.some((slug) => promote.tags.includes(slug))
  if (!matches) return null
  const key = tagSlugs.map((slug) => promote.setByTag[slug]).find((value) => value !== undefined)
  const set = promo.sets.find((candidate) => candidate.key === key) ?? promo.sets[0]
  const href = set && set.key === key ? `${promo.href.replace(/#.*$/, '')}#set-${set.key}` : promo.href
  return { ...promo, href, sets: set ? [set] : [] }
}
