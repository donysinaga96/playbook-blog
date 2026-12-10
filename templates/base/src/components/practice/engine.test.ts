import type { PracticeGuideView, PracticeSetView } from '@framework/template-kit'
import { describe, expect, it } from 'vitest'
import { formatClock, pickLine, prepareAttempt, prepareQuestion, readProgress, saveProgress, scoreAttempt, shuffle } from './engine'

/** Random deterministik (LCG) untuk tes. */
function seeded(seed = 7) {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648
    return s / 2147483648
  }
}

const guide = { name: 'P', role: 'R', character: 'sena', greeting: 'g', briefing: ['b'], correct: ['c1', 'c2'], wrong: ['w'], finishPass: 'p', finishFail: 'f' } satisfies PracticeGuideView

const set: PracticeSetView = {
  key: 'twk',
  code: 'TWK',
  title: 'TWK',
  summary: '',
  scoring: 'right-wrong',
  durationMinutes: 3,
  threshold: { score: 65, max: 150, label: 'ambang' },
  guide,
  questions: [
    { id: 'q1', topic: 'Pancasila', prompt: 'p1', options: ['a', 'b', 'c'], scores: [0, 5, 0], hint: null, explanation: '', source: null },
    { id: 'q2', topic: 'UUD', prompt: 'p2', options: ['a', 'b'], scores: [5, 0], hint: null, explanation: '', source: null },
    { id: 'q3', topic: 'UUD', prompt: 'p3', options: ['a', 'b'], scores: [0, 5], hint: null, explanation: '', source: null },
  ],
}

describe('engine latihan', () => {
  it('shuffle: permutasi tanpa mengubah asal', () => {
    const src = [1, 2, 3, 4, 5]
    const out = shuffle(src, seeded())
    expect(out.sort()).toEqual(src)
    expect(src).toEqual([1, 2, 3, 4, 5])
  })

  it('prepareQuestion: nilai ikut berpindah bersama teks pilihan', () => {
    const q = prepareQuestion(set.questions[0]!, seeded(3))
    expect(q.options.find((o) => o.text === 'b')!.score).toBe(5)
    expect(q.best).toBe(5)
  })

  it('prepareAttempt: semua soal atau hanya id tertentu', () => {
    expect(prepareAttempt(set, null, seeded()).map((q) => q.id).sort()).toEqual(['q1', 'q2', 'q3'])
    expect(prepareAttempt(set, ['q3'], seeded()).map((q) => q.id)).toEqual(['q3'])
  })

  it('scoreAttempt: skor, kosong, topik terlemah dulu, ambang proporsional', () => {
    const qs = prepareAttempt(set, null, seeded())
    const answers = qs.map((q) => (q.id === 'q1' ? q.options.findIndex((o) => o.score === 5) : q.id === 'q2' ? q.options.findIndex((o) => o.score === 0) : null))
    const r = scoreAttempt(set, qs, answers)
    expect(r).toMatchObject({ score: 5, max: 15, percent: 33, best: 1, wrong: 1, empty: 1, thresholdPercent: 43, passed: false })
    expect(r.topics.map((t) => t.topic)).toEqual(['UUD', 'Pancasila'])
    expect(r.missedIds.sort()).toEqual(['q2', 'q3'])
    const all = scoreAttempt(set, qs, qs.map((q) => q.options.findIndex((o) => o.score === 5)))
    expect(all).toMatchObject({ percent: 100, passed: true, missedIds: [] })
  })

  it('set tanpa ambang: passed null', () => {
    const qs = prepareAttempt({ ...set, threshold: null }, null, seeded())
    expect(scoreAttempt({ ...set, threshold: null }, qs, qs.map(() => null))).toMatchObject({ passed: null, thresholdPercent: null, empty: 3 })
  })

  it('pickLine bergilir, formatClock', () => {
    expect([0, 1, 2].map((t) => pickLine(['x', 'y'], t))).toEqual(['x', 'y', 'x'])
    expect(pickLine([], 3)).toBe('')
    expect(formatClock(125)).toBe('02:05')
    expect(formatClock(-4)).toBe('00:00')
  })

  it('progress: tersimpan per set, lima riwayat terakhir, data rusak diabaikan', () => {
    const data = new Map<string, string>()
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
    expect(readProgress('twk', store)).toBeNull()
    for (const p of [40, 80, 60, 70, 50, 90]) saveProgress('twk', p, store)
    expect(readProgress('twk', store)).toEqual({ attempts: 6, best: 90, last: 90, history: [80, 60, 70, 50, 90] })
    data.set('practice:v1:tiu', '{rusak')
    expect(readProgress('tiu', store)).toBeNull()
    expect(saveProgress('x', 50, null)).toMatchObject({ attempts: 1, best: 50 })
  })
})
