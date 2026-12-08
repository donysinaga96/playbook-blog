// Soal latihan di tabel practice_questions (ADR-014).
import { and, eq, practiceQuestions, sql, type Database } from '@framework/db'
import type { PracticeConfig, PracticeQuestionInput, PracticeQuestionRow } from './practice-bank'

const BATCH = 200

export interface PracticeImportResult {
  added: number
  updated: number
}

export function createPracticeRepository(db: Database) {
  return {
    /** Soal PUBLISHED acak untuk setiap set, sebanyak satu sesi. */
    async sample(siteId: string, config: PracticeConfig): Promise<Map<string, PracticeQuestionRow[]>> {
      const entries = await Promise.all(config.sets.map(async (set) => {
        const rows = await db
          .select({
            ref: practiceQuestions.ref,
            topic: practiceQuestions.topic,
            prompt: practiceQuestions.prompt,
            options: practiceQuestions.options,
            answer: practiceQuestions.answer,
            scores: practiceQuestions.scores,
            hint: practiceQuestions.hint,
            explanation: practiceQuestions.explanation,
            source: practiceQuestions.source,
          })
          .from(practiceQuestions)
          .where(and(eq(practiceQuestions.siteId, siteId), eq(practiceQuestions.setKey, set.key), eq(practiceQuestions.status, 'PUBLISHED')))
          .orderBy(sql`random()`)
          .limit(set.sessionSize)
        return [set.key, rows] as const
      }))
      return new Map(entries)
    },

    /**
     * Tambah atau perbarui soal menurut (site, id). Soal baru berstatus DRAFT;
     * status soal lama dipertahankan, kecuali `publish`.
     */
    async importQuestions(siteId: string, questions: PracticeQuestionInput[], options: { publish?: boolean } = {}): Promise<PracticeImportResult> {
      const result: PracticeImportResult = { added: 0, updated: 0 }
      await db.transaction(async (tx) => {
        for (let start = 0; start < questions.length; start += BATCH) {
          const rows = await tx
            .insert(practiceQuestions)
            .values(questions.slice(start, start + BATCH).map((q) => ({
              siteId,
              setKey: q.set,
              ref: q.id,
              topic: q.topic,
              prompt: q.prompt,
              options: q.options,
              answer: q.answer ?? null,
              scores: q.scores ?? null,
              hint: q.hint ?? null,
              explanation: q.explanation ?? null,
              source: q.source ?? null,
              origin: q.origin ?? null,
              status: options.publish ? 'PUBLISHED' : 'DRAFT',
            })))
            .onConflictDoUpdate({
              target: [practiceQuestions.siteId, practiceQuestions.ref],
              set: {
                setKey: sql`excluded.set_key`,
                topic: sql`excluded.topic`,
                prompt: sql`excluded.prompt`,
                options: sql`excluded.options`,
                answer: sql`excluded.answer`,
                scores: sql`excluded.scores`,
                hint: sql`excluded.hint`,
                explanation: sql`excluded.explanation`,
                source: sql`excluded.source`,
                origin: sql`excluded.origin`,
                ...(options.publish ? { status: sql`excluded.status` } : {}),
              },
            })
            // xmax = 0 hanya pada baris yang baru disisipkan.
            .returning({ inserted: sql<boolean>`(xmax = 0)` })
          for (const row of rows) result[row.inserted ? 'added' : 'updated'] += 1
        }
      })
      return result
    },
  }
}
