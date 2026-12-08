// Mengisi tabel practice_questions dari file JSON {site, questions} (ADR-014).
//
//   pnpm practice:import --site <kode>                 soal bawaan (practice-questions.json)
//   pnpm practice:import --site <kode> --file <path>   file lain; "-" = stdin
//   ... --publish                                      langsung tampil (bawaan: DRAFT)
//
// Aman diulang: soal dengan id yang sama diperbarui, bukan digandakan.
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { SITE_PRACTICE_FILE, createPracticeRepository, parsePracticeConfig, parsePracticeQuestions } from '@framework/core'
import { createDatabase, databaseUrlFromEnv, eq, sites } from '@framework/db'

const USAGE = 'Pemakaian: pnpm practice:import --site <kode> [--file <path|->] [--publish]'

function fail(message: string): never {
  console.error(`[soal] ${message}`)
  process.exit(1)
}

const { values } = parseArgs({
  options: { site: { type: 'string' }, file: { type: 'string' }, publish: { type: 'boolean', default: false } },
  strict: true,
})
const code = values.site
if (!code || !/^[a-z0-9-]+$/.test(code)) fail(`--site wajib\n${USAGE}`)

const siteDir = new URL(`./sites/${code}/`, import.meta.url)
const config = parsePracticeConfig(JSON.parse(readFileSync(new URL(SITE_PRACTICE_FILE, siteDir), 'utf8')), code)
// Path relatif dihitung dari folder tempat perintah diketik, bukan apps/web.
const file = values.file === '-' ? 0
  : values.file ? new URL(values.file, `file://${process.env['INIT_CWD'] ?? process.cwd()}/`)
    : new URL('practice-questions.json', siteDir)
const questions = parsePracticeQuestions(JSON.parse(readFileSync(file, 'utf8')), config)

const db = createDatabase({ connectionString: databaseUrlFromEnv(), max: 1, applicationName: 'practice-import' })
try {
  const [site] = await db.select({ id: sites.id }).from(sites).where(eq(sites.code, code)).limit(1)
  if (!site) fail(`site ${code} tidak ada di database`)
  const result = await createPracticeRepository(db).importQuestions(site.id, questions, { publish: values.publish })
  console.log(`[soal] ${code}: ${result.added} ditambahkan, ${result.updated} diperbarui${values.publish ? ', semua PUBLISHED' : ' (soal baru berstatus DRAFT)'}`)
} finally {
  await db.$client.end()
}
