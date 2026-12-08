// Logika arena latihan (ADR-014), tanpa Vue agar mudah dites: urutan soal
// dan pilihan diacak per percobaan, penilaian per topik, ambang batas
// proporsional, dan catatan skor di localStorage perangkat pembaca.
import type { PracticeQuestionView, PracticeSetView } from '@framework/template-kit'

export type Random = () => number

/** Ekspresi pemandu (GuideCharacter). */
export type GuideMood = 'idle' | 'wave' | 'happy' | 'sad' | 'think'

export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const

/** Fisher-Yates; tidak mengubah array asal. */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

/** Satu soal dalam satu percobaan: pilihan sudah diacak, nilai ikut berpindah. */
export interface AttemptQuestion {
  id: string
  topic: string
  prompt: string
  options: { text: string, score: number }[]
  hint: string | null
  explanation: string | null
  source: string | null
  best: number
}

export function prepareQuestion(q: PracticeQuestionView, random: Random = Math.random): AttemptQuestion {
  const options = shuffle(q.options.map((text, i) => ({ text, score: q.scores[i] ?? 0 })), random)
  return {
    id: q.id,
    topic: q.topic,
    prompt: q.prompt,
    options,
    hint: q.hint,
    explanation: q.explanation,
    source: q.source,
    best: Math.max(...options.map((o) => o.score)),
  }
}

/** Soal set (atau sebagian, mis. hanya yang salah) dalam urutan acak. */
export function prepareAttempt(set: PracticeSetView, onlyIds: readonly string[] | null = null, random: Random = Math.random): AttemptQuestion[] {
  const pool = onlyIds ? set.questions.filter((q) => onlyIds.includes(q.id)) : set.questions
  return shuffle(pool, random).map((q) => prepareQuestion(q, random))
}

export interface TopicResult {
  topic: string
  score: number
  max: number
  count: number
  /** Soal dengan nilai tertinggi (benar, atau nilai 5 untuk TKP). */
  best: number
}

export interface AttemptResult {
  score: number
  max: number
  /** 0-100, dibulatkan. */
  percent: number
  best: number
  wrong: number
  empty: number
  topics: TopicResult[]
  /** Ambang batas resmi dalam persen (proporsional); null = set tanpa ambang. */
  thresholdPercent: number | null
  passed: boolean | null
  /** id soal yang belum bernilai tertinggi (untuk "ulangi yang salah"). */
  missedIds: string[]
}

/** answers[i] = indeks pilihan untuk questions[i], null = kosong. */
export function scoreAttempt(set: PracticeSetView, questions: readonly AttemptQuestion[], answers: readonly (number | null)[]): AttemptResult {
  let score = 0
  let max = 0
  let best = 0
  let wrong = 0
  let empty = 0
  const missedIds: string[] = []
  const topics = new Map<string, TopicResult>()
  questions.forEach((q, i) => {
    const choice = answers[i]
    const got = choice === null || choice === undefined ? 0 : (q.options[choice]?.score ?? 0)
    const topic = topics.get(q.topic) ?? { topic: q.topic, score: 0, max: 0, count: 0, best: 0 }
    topic.score += got
    topic.max += q.best
    topic.count += 1
    score += got
    max += q.best
    if (choice === null || choice === undefined) empty++
    else if (got === q.best) best++
    else wrong++
    if (got === q.best) topic.best++
    else missedIds.push(q.id)
    topics.set(q.topic, topic)
  })
  const percent = max ? Math.round((score / max) * 100) : 0
  const thresholdPercent = set.threshold ? Math.round((set.threshold.score / set.threshold.max) * 100) : null
  return {
    score,
    max,
    percent,
    best,
    wrong,
    empty,
    topics: [...topics.values()].sort((a, b) => a.score / a.max - b.score / b.max),
    thresholdPercent,
    // Dibandingkan dengan pecahan asli, bukan persen yang dibulatkan.
    passed: set.threshold ? score / (max || 1) >= set.threshold.score / set.threshold.max : null,
    missedIds,
  }
}

/** Kalimat pemandu yang berganti-ganti tanpa acak (stabil untuk SSR dan tes). */
export function pickLine(lines: readonly string[], turn: number): string {
  return lines.length ? lines[((turn % lines.length) + lines.length) % lines.length]! : ''
}

/** 125 -> "02:05". */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/* ---------- Catatan skor di perangkat ---------------------------------- */

export interface SetProgress {
  attempts: number
  best: number
  last: number
  /** Persen lima percobaan terakhir, terlama dulu. */
  history: number[]
}

const STORAGE_PREFIX = 'practice:v1:'

interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function storage(): StorageLike | null {
  try {
    return (globalThis as { localStorage?: StorageLike }).localStorage ?? null
  } catch {
    // Safari mode privat / cookie diblokir: localStorage melempar galat.
    return null
  }
}

export function readProgress(setKey: string, store: StorageLike | null = storage()): SetProgress | null {
  try {
    const raw = store?.getItem(STORAGE_PREFIX + setKey)
    if (!raw) return null
    const value = JSON.parse(raw) as Partial<SetProgress>
    if (typeof value.attempts !== 'number' || typeof value.best !== 'number' || typeof value.last !== 'number') return null
    return { attempts: value.attempts, best: value.best, last: value.last, history: Array.isArray(value.history) ? value.history.filter((n) => typeof n === 'number').slice(-5) : [] }
  } catch {
    return null
  }
}

export function saveProgress(setKey: string, percent: number, store: StorageLike | null = storage()): SetProgress {
  const prev = readProgress(setKey, store)
  const next: SetProgress = {
    attempts: (prev?.attempts ?? 0) + 1,
    best: Math.max(prev?.best ?? 0, percent),
    last: percent,
    history: [...(prev?.history ?? []), percent].slice(-5),
  }
  try {
    store?.setItem(STORAGE_PREFIX + setKey, JSON.stringify(next))
  } catch {
    // Kuota penuh: skor tetap tampil, hanya tidak tersimpan.
  }
  return next
}
