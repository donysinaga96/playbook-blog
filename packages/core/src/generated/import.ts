// Mengurai jawaban AI yang ditempel admin (Mode A, docs/usulan-agent-cadangan.md).
//
// Jawaban dari Claude Chat / Claude Code sering dibungkus pagar ```json, atau
// diberi kalimat pembuka dan penutup. Yang diambil hanya objek JSON-nya.
// Dua bentuk diterima:
//  - jawaban brief (briefAnswerSchema), bentuk yang diminta prompt Mode A;
//  - payload v1 lengkap (ada field "version"), mis. dari agent lain.
import { editorErrorMap } from '../editor/errors'
import { answerToPayload, briefAnswerSchema } from './brief'
import { parseGeneratedPayload, type GeneratedPayload, type PayloadIssue } from './payload'

/** Batas panjang teks yang ditempel (payload besar sekalipun jauh di bawah ini). */
export const ANSWER_MAX_CHARS = 400_000

export type AnswerParseResult =
  | { ok: true; payload: GeneratedPayload; agentNote: string | null; form: 'answer' | 'payload' }
  | { ok: false; issues: PayloadIssue[] }

/**
 * Ambil teks objek JSON dari jawaban: isi blok ```json (atau ``` polos) yang
 * diawali `{`, atau dari `{` pertama sampai `}` terakhir. null = tidak ada objek.
 */
export function extractJsonText(raw: string): string | null {
  const fences = [...raw.matchAll(/```[a-zA-Z]*[^\S\n]*\n([\s\S]*?)\n[^\S\n]*```/g)]
  for (const fence of fences) {
    const body = (fence[1] ?? '').trim()
    if (body.startsWith('{')) return body
  }
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  return start >= 0 && end > start ? raw.slice(start, end + 1) : null
}

/** Jawaban teks -> payload v1 tervalidasi. Tidak melempar. */
export function parseAnswerText(raw: string, options: { categorySlugs: readonly string[]; author: string | null }): AnswerParseResult {
  const fail = (message: string, path = ''): AnswerParseResult => ({ ok: false, issues: [{ path, message }] })
  if (!raw.trim()) return fail('jawaban kosong')
  if (raw.length > ANSWER_MAX_CHARS) return fail(`jawaban lebih dari ${ANSWER_MAX_CHARS.toLocaleString('id-ID')} karakter`)
  const jsonText = extractJsonText(raw)
  if (!jsonText) return fail('tidak ada objek JSON di jawaban')
  let data: unknown
  try {
    data = JSON.parse(jsonText)
  } catch (error) {
    return fail(`JSON tidak sah: ${(error as Error).message}`)
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return fail('jawaban harus berupa satu objek JSON')

  // Payload v1 lengkap: dipakai apa adanya.
  if ('version' in data) {
    const parsed = parseGeneratedPayload(data)
    return parsed.ok ? { ok: true, payload: parsed.payload, agentNote: null, form: 'payload' } : parsed
  }

  const [first, ...rest] = options.categorySlugs
  if (first === undefined) return fail('site belum punya kategori aktif', 'category')
  const answer = briefAnswerSchema([first, ...rest]).safeParse(data, { error: editorErrorMap })
  if (!answer.success) {
    return { ok: false, issues: answer.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) }
  }
  // Pemeriksaan payload tetap dijalankan (tag dobel, URL referensi dobel, ...).
  const parsed = parseGeneratedPayload(answerToPayload(answer.data, options.author))
  return parsed.ok ? { ok: true, payload: parsed.payload, agentNote: answer.data.agentNote, form: 'answer' } : parsed
}

/** Prompt untuk ditempel ke percakapan yang sama agar AI memperbaiki jawabannya. */
export function buildRepairPrompt(issues: { field?: string; path?: string; message: string }[]): string {
  return [
    'Jawaban JSON Anda belum bisa diterima. Masalahnya:',
    '',
    ...issues.map((i) => {
      const where = i.field ?? i.path ?? ''
      return `- ${where ? `${where}: ` : ''}${i.message}`
    }),
    '',
    'Perbaiki semua masalah di atas tanpa mengubah bagian lain yang sudah benar. Bila slug sudah dipakai, buat slug lain yang tetap sesuai judul.',
    'Balas HANYA dengan satu blok kode ```json berisi objek JSON lengkap yang sudah diperbaiki, dengan format yang sama seperti sebelumnya.',
  ].join('\n')
}
