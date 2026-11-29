// Brief untuk pembuat konten AI (docs/usulan-agent-cadangan.md): aturan
// redaksi, konteks site, dan skema jawaban. Dipakai jalur cadangan tanpa
// Claude API (Mode A: prompt disalin ke Claude Chat / Claude Code, jawabannya
// ditempel kembali di admin). Aturan dan skemanya sama dengan agent contoh
// (examples/agent-minimal/src/generate.ts); ubah keduanya bersamaan.
//
// Jawaban AI sengaja lebih sempit dari payload v1: tanpa gambar dan embed
// (keduanya butuh file di storage atau URL yang dikenali provider), heading
// hanya level 2-3, referensi wajib. outputToPayload() mengubahnya ke payload v1.
import { z } from 'zod'
import { BODY_VERSION } from '../content/blocks'
import { GENERATED_PAYLOAD_VERSION, REFERENCE_KINDS, type GeneratedPayload } from './payload'

// Aturan yang sama dengan skema payload (regex URL sama dengan CHECK database).
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const HTTP_URL = /^https?:\/\/\S+$/
const LINK_URL = /^(https?:\/\/\S+|mailto:[^\s@]+@[^\s@]+)$/
const text = (max: number) => z.string().trim().min(1).max(max)

const answerBlockSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('paragraph'), text: text(20_000).describe('Teks polos, bukan HTML atau Markdown') }),
  z.strictObject({ type: z.literal('heading'), level: z.union([z.literal(2), z.literal(3)]), text: text(1_000) }),
  z.strictObject({ type: z.literal('quote'), text: text(20_000), cite: text(1_000).optional().describe('Siapa yang dikutip') }),
  z.strictObject({ type: z.literal('list'), style: z.enum(['bullet', 'numbered']), items: z.array(text(1_000)).min(1).max(50) }),
  z.strictObject({
    type: z.literal('link'),
    url: z.string().regex(LINK_URL, 'http(s) atau mailto, huruf kecil, tanpa spasi').max(2_048),
    label: text(200),
    description: text(500).optional(),
  }).describe('Tautan ke layanan resmi, mis. portal pendaftaran'),
  z.strictObject({
    type: z.literal('facts'),
    items: z.array(z.strictObject({
      label: text(40).describe('Label pendek: Biaya, Daftar, Bawa, Lama, Tenggat, Syarat usia, ...'),
      value: text(300).describe('Isi singkat dari sumber, mis. "Rp30.000" atau "Gratis"'),
      note: text(300).optional().describe('Keterangan tambahan, mis. "dibayar di loket atau lewat bank"'),
      highlight: z.boolean().optional().describe('true untuk biaya atau tenggat'),
    })).min(1).max(12),
    source: z.strictObject({
      label: text(200),
      url: z.string().regex(HTTP_URL, 'URL harus diawali http:// atau https:// (huruf kecil) tanpa spasi').max(2_048),
    }).optional().describe('Situs resmi tempat pembaca bisa mengecek isi lembar ini'),
  }).describe('Lembar "Intinya" di awal panduan: ringkasan biaya, cara daftar, berkas, lama proses'),
])

/** Skema jawaban AI; kategori dibatasi ke slug kategori aktif site. */
export function briefAnswerSchema(categorySlugs: readonly [string, ...string[]]) {
  return z.strictObject({
    title: text(300),
    slug: z.string().max(120).regex(SLUG, 'slug hanya huruf kecil, angka, dan tanda hubung').describe('Dari judul, ringkas'),
    excerpt: text(1_000).describe('Ringkasan 1-2 kalimat'),
    category: z.enum(categorySlugs),
    tags: z.array(text(60)).max(6).describe('Pakai tag yang sudah ada bila cocok'),
    blocks: z.array(answerBlockSchema).min(3).max(200),
    references: z.array(z.strictObject({
      title: text(300),
      url: z.string().regex(HTTP_URL, 'URL harus diawali http:// atau https:// (huruf kecil) tanpa spasi').max(2_048),
      publisher: text(200).optional(),
      kind: z.enum(REFERENCE_KINDS),
    })).min(1).max(100).describe('SEMUA sumber yang dipakai untuk menulis isi'),
    seoDescription: text(320),
    agentNote: text(2_000).describe('Untuk redaksi: sumber yang dicek, klaim yang masih diragukan, hal yang perlu diverifikasi manusia'),
  })
}

export type BriefAnswer = z.output<ReturnType<typeof briefAnswerSchema>>

/** JSON Schema jawaban, untuk ditulis di prompt (Mode A) atau `claude -p --json-schema` (Mode B). */
export function briefAnswerJsonSchema(categorySlugs: readonly [string, ...string[]]): Record<string, unknown> {
  return z.toJSONSchema(briefAnswerSchema(categorySlugs), { io: 'input' }) as Record<string, unknown>
}

/** Data site yang ikut dikirim ke AI. */
export interface BriefContext {
  site: { code: string; name: string }
  /** Kategori ACTIVE; hanya ini yang lolos approval. */
  categories: { slug: string; name: string; parentSlug: string | null }[]
  /** Penulis ACTIVE. */
  authors: { slug: string; name: string }[]
  tags: string[]
  /** Judul artikel dan hasil AI terbaru, agar topik tidak diulang. */
  recentTitles: string[]
  /** Alasan penolakan hasil AI terakhir, sebagai bahan perbaikan. */
  rejections: string[]
}

export interface BriefOptions {
  /** Arahan topik dari redaksi; kosong = AI memilih sendiri. */
  topic?: string | null
  /** Batasi ke satu slug kategori. */
  category?: string | null
  now: Date
}

const RULES = `Anda penulis dan editor untuk sebuah situs berita/panduan berbahasa Indonesia.
Pembaca Anda masyarakat umum: tulis dalam bahasa Indonesia baku yang jelas dan mudah diikuti.

Cara kerja:
1. Riset dengan pencarian web dan buka halamannya. Utamakan sumber resmi (situs pemerintah .go.id, lembaga terkait) dan media yang kredibel. Baca halamannya, jangan hanya cuplikan hasil pencarian.
2. Tulis hanya fakta yang ada di sumber. Jangan mengarang angka, tanggal, nama, kutipan, atau prosedur. Bila sumber berbeda pendapat atau informasinya mungkin sudah usang, katakan di artikel dan catat di agentNote.
3. Struktur: paragraf pembuka yang langsung menjawab inti topik, lalu bagian-bagian dengan heading level 2 (level 3 untuk subbagian). Gunakan list untuk langkah atau syarat. Panjang wajar 600-1.200 kata. Judul artikel tidak diulang sebagai heading.
4. Setiap sumber yang Anda pakai masuk ke references, sesuai urutan kemunculannya. Untuk layanan resmi yang perlu dibuka pembaca (mis. portal pendaftaran), tambahkan block link.
5. Untuk panduan (cara mengurus atau mendaftar sesuatu), block PERTAMA adalah facts ("Intinya"): baris Biaya, Daftar (di mana/bagaimana), Bawa (berkas), Lama (lama proses), dan baris lain yang penting bagi pembaca, plus source ke situs resmi. Isi hanya yang tertulis di sumber; bila sumber tidak menyebut biaya atau lama proses, hilangkan barisnya (jangan menebak) dan catat di agentNote. Tandai biaya atau tenggat dengan highlight. Untuk berita biasa, facts tidak perlu.
6. Sebelum mengirim, tinjau draf Anda sendiri: apakah setiap klaim didukung sumber, apakah kategori tepat, apakah ada informasi yang bisa menyesatkan pembaca. Perbaiki dulu bila perlu.`

/** Kategori yang boleh dipakai untuk brief ini; kosong = galat di pemanggil. */
export function briefCategories(ctx: BriefContext, options: Pick<BriefOptions, 'category'>): BriefContext['categories'] {
  return options.category ? ctx.categories.filter((c) => c.slug === options.category) : ctx.categories
}

/** Bagian brief yang berisi data site dan arahan topik. */
export function briefMessage(ctx: BriefContext, options: BriefOptions): string {
  const categories = briefCategories(ctx, options)
  const lines = [
    `Situs: ${ctx.site.name}. Tanggal hari ini: ${options.now.toISOString().slice(0, 10)}.`,
    options.topic?.trim()
      ? `Topik dari redaksi: ${options.topic.trim()}`
      : 'Pilih sendiri satu topik yang bermanfaat dan masih relevan bagi pembaca situs ini.',
    '',
    'Kategori yang boleh dipakai (slug: nama):',
    ...categories.map((c) => `- ${c.slug}: ${c.name}${c.parentSlug ? ` (sub dari ${c.parentSlug})` : ''}`),
  ]
  if (ctx.tags.length) lines.push('', `Tag yang sudah ada: ${ctx.tags.join(', ')}`)
  if (ctx.recentTitles.length) {
    lines.push('', 'Judul yang sudah pernah dibuat (jangan diulang):', ...ctx.recentTitles.map((t) => `- ${t}`))
  }
  if (ctx.rejections.length) {
    lines.push('', 'Alasan redaksi menolak hasil sebelumnya (hindari kesalahan yang sama):', ...ctx.rejections.map((r) => `- ${r}`))
  }
  return lines.join('\n')
}

/** Contoh jawaban kecil di prompt; kategori diganti dengan kategori pertama site. */
function exampleAnswer(category: string) {
  return {
    title: 'Cara Mengurus Surat Keterangan Domisili',
    slug: 'cara-mengurus-surat-keterangan-domisili',
    excerpt: 'Syarat dan langkah mengurus surat keterangan domisili di kelurahan.',
    category,
    tags: ['Administrasi Kependudukan'],
    blocks: [
      {
        type: 'facts',
        items: [
          { label: 'Biaya', value: 'Gratis', highlight: true },
          { label: 'Daftar', value: 'Kantor kelurahan sesuai alamat KTP' },
          { label: 'Bawa', value: 'KTP asli dan Kartu Keluarga' },
        ],
        source: { label: 'Layanan online kelurahan', url: 'https://contoh.go.id/layanan' },
      },
      { type: 'paragraph', text: 'Surat keterangan domisili ...' },
      { type: 'heading', level: 2, text: 'Syarat' },
      { type: 'list', style: 'bullet', items: ['KTP asli', 'Kartu Keluarga'] },
      { type: 'link', url: 'https://contoh.go.id/layanan', label: 'Layanan online kelurahan' },
    ],
    references: [{ title: 'Layanan Surat Domisili', url: 'https://contoh.go.id/layanan', publisher: 'Pemerintah Kota Contoh', kind: 'ARTICLE' }],
    seoDescription: 'Syarat dan langkah mengurus surat keterangan domisili di kelurahan.',
    agentNote: 'Dua sumber resmi dicek. Biaya layanan tidak disebut di sumber.',
  }
}

/**
 * Prompt lengkap untuk disalin ke Claude Chat atau Claude Code (Mode A).
 * Jawabannya satu objek JSON sesuai briefAnswerSchema.
 */
export function buildChatPrompt(ctx: BriefContext, options: BriefOptions): string {
  const categories = briefCategories(ctx, options)
  const slugs = categories.map((c) => c.slug)
  if (!slugs.length) throw new Error('tidak ada kategori aktif untuk brief ini')
  const schema = briefAnswerJsonSchema(slugs as [string, ...string[]])
  return [
    `# Tugas: tulis satu artikel untuk situs ${ctx.site.name}`,
    '',
    RULES,
    '7. Jangan pernah mengarang URL. Cantumkan hanya halaman yang benar-benar Anda buka. Bila Anda tidak bisa mengakses web, berhenti dan katakan itu, jangan menulis dari ingatan.',
    '',
    '## Data situs',
    '',
    briefMessage(ctx, options),
    '',
    '## Format jawaban',
    '',
    'Balas HANYA dengan satu blok kode ```json berisi satu objek JSON sesuai skema di bawah. Tanpa teks lain di luar blok itu.',
    '- `blocks`: isi artikel berurutan. Jenis block: facts (Intinya, untuk panduan), paragraph, heading (level 2 atau 3), quote, list, link. Teks polos, bukan HTML atau Markdown.',
    '- `category`: salah satu slug kategori di atas.',
    '- `references`: semua sumber yang dipakai, `kind` salah satu ARTICLE, VIDEO, IMAGE, OTHER.',
    '- `agentNote`: catatan untuk redaksi (sumber yang dicek, klaim yang masih diragukan).',
    '- Jangan menambah field lain (mis. gambar, status, tanggal terbit).',
    '',
    'Contoh bentuk (isi hanya ilustrasi):',
    '',
    '```json',
    JSON.stringify(exampleAnswer(slugs[0] as string), null, 2),
    '```',
    '',
    'JSON Schema:',
    '',
    '```json',
    JSON.stringify(schema),
    '```',
  ].join('\n')
}

/** Jawaban AI -> payload v1 (sama dengan pemetaan agent contoh). */
export function answerToPayload(answer: BriefAnswer, author: string | null): GeneratedPayload {
  return {
    version: GENERATED_PAYLOAD_VERSION,
    title: answer.title,
    slug: answer.slug,
    excerpt: answer.excerpt,
    category: answer.category,
    ...(author ? { author } : {}),
    tags: answer.tags,
    format: 'STANDARD',
    images: [],
    body: { version: BODY_VERSION, blocks: answer.blocks },
    references: answer.references,
    seo: { description: answer.seoDescription },
  }
}
