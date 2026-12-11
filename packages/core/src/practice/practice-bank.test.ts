// Latihan soal (ADR-014): skema menolak kunci yang tidak masuk akal, dan file
// nyata setiap site (practice.json + practice-questions.json) harus lolos.
// Gagal di sini = perbaiki filenya, bukan melonggarkan skema.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SITE_PRACTICE_FILE, buildArticlePracticePromo, buildPracticePromo, buildPracticeView, parsePracticeConfig, parsePracticeQuestions, type PracticeQuestionInput, type PracticeQuestionRow } from './practice-bank'

const SITES_DIR = fileURLToPath(new URL('../../../../apps/web/scripts/sites/', import.meta.url))

const guide = {
  name: 'Pemandu',
  role: 'Pemandu uji',
  character: 'sena',
  greeting: 'Halo',
  briefing: ['Aturan'],
  correct: ['Benar'],
  wrong: ['Salah'],
  finishPass: 'Lulus',
  finishFail: 'Belum',
}

function config(sets: unknown[]) {
  return { version: '1.0.0', site: { code: 'uji' }, title: 'Latihan', intro: 'Pengantar', sets }
}

const setA = { key: 'a', code: 'A', title: 'Set A', summary: 'Ringkas', scoring: 'right-wrong', sessionSize: 2, durationMinutes: 4, guide }
const setB = { ...setA, key: 'b', code: 'B', scoring: 'weighted', threshold: { score: 3, max: 5, label: 'Ambang' } }
const qa = { set: 'a', id: 'a-1', topic: 'Hitung', prompt: '1 + 1 = ...', options: ['1', '2', '3'], answer: 'B', explanation: '1 + 1 = 2' }
const qb = { set: 'b', id: 'b-1', topic: 'Sikap', prompt: 'Sikap Anda ...', options: ['x', 'y', 'z'], scores: [1, 5, 3] }

function message(run: () => unknown): string {
  try {
    run()
    return ''
  } catch (error) {
    return (error as Error).message
  }
}
const configIssues = (raw: unknown) => message(() => parsePracticeConfig(raw, 'uji'))
const questionIssues = (...questions: unknown[]) =>
  message(() => parsePracticeQuestions({ site: { code: 'uji' }, questions }, parsePracticeConfig(config([setA, setB]), 'uji')))

const row = (q: Partial<PracticeQuestionInput> & { id: string, options: string[] }): PracticeQuestionRow => ({
  ref: q.id,
  topic: 'T',
  prompt: 'P',
  options: q.options,
  answer: q.answer ?? null,
  scores: q.scores ?? null,
  hint: null,
  explanation: null,
  source: null,
})

describe('konfigurasi latihan', () => {
  it('menolak set ganda, ambang di atas maksimal, karakter tak dikenal, site lain, field asing', () => {
    expect(configIssues(config([setA, setB]))).toBe('')
    expect(configIssues(config([setA, { ...setB, key: 'a' }]))).toContain('key set "a" ganda')
    expect(configIssues(config([{ ...setB, threshold: { score: 9, max: 5, label: 'x' } }]))).toContain('ambang batas melebihi')
    expect(configIssues(config([{ ...setA, guide: { ...guide, character: 'naga' } }]))).toContain('character')
    expect(() => parsePracticeConfig(config([setA]), 'lain')).toThrow('untuk site uji, bukan lain')
    expect(configIssues({ ...config([setA]), extra: true })).toContain('extra')
  })
})

describe('ajakan latihan di artikel', () => {
  const promote = { href: '/p/latihan', label: 'Uji', cta: 'Mulai', categories: ['ujian'], tags: ['tag-b'], setByTag: { 'tag-b': setB.key } }
  const parsed = parsePracticeConfig({ ...config([setA, setB]), promote }, 'uji')

  it('hanya rubrik atau tag terdaftar; set menurut tag, selain itu yang pertama', () => {
    expect(buildArticlePracticePromo(parsed, ['lain'], ['lain'])).toBeNull()
    expect(buildArticlePracticePromo(parsed, ['ujian'], [])?.sets.map((s) => s.key)).toEqual([setA.key])
    expect(buildArticlePracticePromo(parsed, [], ['tag-b'])?.sets.map((s) => s.key)).toEqual([setB.key])
    expect(buildArticlePracticePromo(parsePracticeConfig(config([setA]), 'uji'), ['ujian'], [])).toBeNull()
  })

  it('set yang cocok lewat tag menjadi sasaran #set-<key>; selain itu alamat arena polos', () => {
    expect(buildArticlePracticePromo(parsed, [], ['tag-b'])?.href).toBe(`/p/latihan#set-${setB.key}`)
    expect(buildArticlePracticePromo(parsed, ['ujian'], [])?.href).toBe('/p/latihan')
  })

  it('bahan bacaan hanya menerima alamat internal', () => {
    expect(() => parsePracticeConfig({ ...config([setA]), reading: [{ label: 'x', href: 'https://contoh.id/a' }] }, 'uji')).toThrow('href alamat internal')
    expect(parsePracticeConfig({ ...config([setA]), reading: [{ label: 'x', href: '/a/b' }] }, 'uji').reading).toHaveLength(1)
  })
})

describe('ajakan latihan (promote)', () => {
  const promote = { href: '/p/latihan', label: 'Uji pemahamanmu', cta: 'Mulai latihan' }

  it('tanpa promote = null; dengan promote = ringkasan set tanpa soal', () => {
    expect(buildPracticePromo(parsePracticeConfig(config([setA]), 'uji'))).toBeNull()
    const promo = buildPracticePromo(parsePracticeConfig({ ...config([setA, setB]), promote }, 'uji'))
    expect(promo).toEqual({
      ...promote,
      sets: [setA, setB].map((s) => ({ key: s.key, code: s.code, title: s.title, guide: { name: guide.name, character: guide.character } })),
    })
  })

  it('menolak alamat luar atau relatif-protokol', () => {
    for (const href of ['https://contoh.id/x', '//contoh.id', 'latihan', '/ada spasi']) {
      expect(configIssues({ ...config([setA]), promote: { ...promote, href } }), href).toContain('promote.href')
    }
  })
})

describe('file soal', () => {
  it('menolak kunci yang tidak cocok dengan cara menilai set', () => {
    expect(questionIssues(qa, qb)).toBe('')
    expect(questionIssues({ ...qa, answer: 'E' })).toContain('jawaban E tidak ada di pilihan')
    expect(questionIssues({ ...qb, scores: [5, 5, 1] })).toContain('tidak ada nilai ganda')
    expect(questionIssues({ ...qb, scores: [1, 5] })).toContain('scores harus sejajar options')
    expect(questionIssues({ ...qa, scores: [1, 2, 3] })).toContain('set right-wrong')
    expect(questionIssues({ ...qb, answer: 'A' })).toContain('set weighted')
    expect(questionIssues(qa, { ...qb, id: 'a-1' })).toContain('id soal ganda')
    expect(questionIssues({ ...qa, options: ['1', '1', '3'] })).toContain('pilihan jawaban ganda')
    expect(questionIssues({ ...qa, set: 'z' })).toContain('tidak ada di konfigurasi')
  })
})

describe('buildPracticeView', () => {
  const parsed = parsePracticeConfig(config([setA, setB]), 'uji')

  it('kunci huruf menjadi nilai per pilihan; set tanpa soal disembunyikan', () => {
    const view = buildPracticeView(parsed, new Map([['a', [row(qa as PracticeQuestionInput)]]]))
    expect(view!.sets.map((s) => s.key)).toEqual(['a'])
    expect(view!.sets[0]!.questions[0]).toMatchObject({ id: 'a-1', scores: [0, 5, 0], explanation: null })
    // 1 dari 2 soal per sesi: waktunya separuh.
    expect(view!.sets[0]!.durationMinutes).toBe(2)
  })

  it('membatasi ke satu sesi, melewati baris dengan kunci keliru, null bila kosong', () => {
    const rows = [row({ id: 'b-0', options: ['x', 'y'] }), row(qb as PracticeQuestionInput), row({ id: 'b-2', options: ['x', 'y'], scores: [1, 5] })]
    expect(buildPracticeView(parsed, new Map([['b', rows]]))!.sets[0]!.questions.map((q) => q.id)).toEqual(['b-1'])
    expect(buildPracticeView(parsed, new Map())).toBeNull()
  })
})

describe('file nyata per site', () => {
  const sites = readdirSync(SITES_DIR).filter((code) => existsSync(`${SITES_DIR}${code}/${SITE_PRACTICE_FILE}`))
  const json = (path: string): unknown => JSON.parse(readFileSync(`${SITES_DIR}${path}`, 'utf8'))

  it('minimal satu site punya latihan', () => {
    expect(sites).not.toEqual([])
  })

  for (const code of sites) {
    it(`${code}: konfigurasi dan soal bawaan lolos, tiap soal punya satu pilihan terbaik`, () => {
      const real = parsePracticeConfig(json(`${code}/${SITE_PRACTICE_FILE}`), code)
      const questions = parsePracticeQuestions(json(`${code}/practice-questions.json`), real)
      for (const set of real.sets) {
        const own = questions.filter((q) => q.set === set.key)
        expect(own.length, set.key).toBeGreaterThanOrEqual(5)
        if (set.scoring === 'weighted') for (const q of own) expect([...q.scores!].sort(), q.id).toEqual([1, 2, 3, 4, 5])
      }
    })
  }
})
