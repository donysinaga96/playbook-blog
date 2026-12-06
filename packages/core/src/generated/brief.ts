// Brief untuk pembuat konten AI (docs/usulan-agent-cadangan.md): aturan
// umum, arahan redaksi site, konteks site, dan skema jawaban. Dipakai jalur
// cadangan tanpa Claude API (Mode A: prompt disalin ke Claude Chat / Claude
// Code, jawabannya ditempel kembali di admin).
//
// Dua lapis aturan (audit multi-site D1):
//  - GENERAL_RULES: berlaku untuk semua site, netral terhadap jenis site
//    (riset, kejujuran, struktur, sumber, block). Agent contoh
//    (examples/agent-minimal/src/generate.ts) memuat teks yang sama; test
//    brief.test.ts menjaganya.
//  - Arahan redaksi per site: spec agent site (site-spec.ts), sumber yang sama
//    dengan agent luar. Site tanpa spec hanya mendapat aturan umum.
//
// Jawaban AI sengaja lebih sempit dari payload v1: tanpa gambar dan embed
// (keduanya butuh file di storage atau URL yang dikenali provider), heading
// hanya level 2-3, referensi wajib. outputToPayload() mengubahnya ke payload v1.
import { z } from 'zod'
import { BODY_VERSION } from '../content/blocks'
import { GENERATED_PAYLOAD_VERSION, REFERENCE_KINDS, type GeneratedPayload } from './payload'
import { specCategoryMismatch, type SiteAgentSpec } from './site-spec'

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
  }).describe('Tautan yang perlu dibuka pembaca, mis. halaman resmi atau formulir'),
  z.strictObject({
    type: z.literal('facts'),
    items: z.array(z.strictObject({
      label: text(40).describe('Label pendek, mis. Biaya, Jadwal, Syarat, Waktu'),
      value: text(300).describe('Isi singkat dari sumber, mis. "Rp30.000" atau "Gratis"'),
      note: text(300).optional().describe('Keterangan tambahan'),
      highlight: z.boolean().optional().describe('true untuk baris terpenting, mis. biaya atau tenggat'),
    })).min(1).max(12),
    source: z.strictObject({
      label: text(200),
      url: z.string().regex(HTTP_URL, 'URL harus diawali http:// atau https:// (huruf kecil) tanpa spasi').max(2_048),
    }).optional().describe('Halaman tempat pembaca bisa mengecek isi lembar ini'),
  }).describe('Lembar ringkas fakta kunci di awal artikel (judul bawaan "Intinya")'),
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
  /** Arahan redaksi site (spec agent); tidak ada = hanya aturan umum. */
  spec?: SiteAgentSpec | null
}

export interface BriefOptions {
  /** Arahan topik dari redaksi; kosong = AI memilih sendiri. */
  topic?: string | null
  /** Batasi ke satu slug kategori. */
  category?: string | null
  now: Date
}

/**
 * Aturan umum pembuat konten AI untuk semua site, netral terhadap jenis site.
 * Hal khusus satu site (jenis situs, pembaca, kategori, bentuk artikel, kapan
 * lembar Intinya wajib) masuk lewat spec agent site, bukan ke sini.
 * Agent contoh memuat teks yang sama persis (dijaga brief.test.ts).
 */
export const GENERAL_RULES = `Anda penulis dan editor artikel berbahasa Indonesia. Jenis situs, pembaca, dan gaya ditentukan oleh arahan redaksi situs bila ada. Tanpa arahan, tulis untuk masyarakat umum dalam bahasa Indonesia baku yang jelas dan mudah diikuti.

Cara kerja:
1. Riset dengan pencarian web dan buka halamannya. Utamakan sumber primer (situs resmi lembaga, instansi, atau pihak yang dibahas) dan media yang kredibel. Baca halamannya, jangan hanya cuplikan hasil pencarian.
2. Tulis hanya fakta yang ada di sumber. Jangan mengarang angka, tanggal, nama, kutipan, atau prosedur. Bila sumber berbeda pendapat atau informasinya mungkin sudah usang, katakan di artikel dan catat di agentNote.
3. Struktur: paragraf pembuka yang langsung menjawab inti topik, lalu bagian-bagian dengan heading level 2 (level 3 untuk subbagian). Gunakan list untuk langkah atau daftar. Panjang wajar 600-1.200 kata. Judul artikel tidak diulang sebagai heading.
4. Setiap sumber yang Anda pakai masuk ke references, sesuai urutan kemunculannya. Untuk halaman yang perlu dibuka pembaca (mis. layanan resmi atau formulir), tambahkan block link.
5. Block facts adalah lembar ringkas fakta kunci (judul bawaan "Intinya") dan hanya boleh menjadi block pertama. Pakai bila pembaca perlu melihat fakta kunci sekilas (mis. biaya, jadwal, syarat); arahan redaksi situs menentukan kapan facts wajib atau tidak dipakai. Isi hanya yang tertulis di sumber: baris yang tidak disebut sumber dihilangkan (jangan menebak) dan dicatat di agentNote. Tandai baris terpenting (mis. biaya atau tenggat) dengan highlight.
6. Sebelum mengirim, tinjau draf Anda sendiri: apakah setiap klaim didukung sumber, apakah kategori tepat, apakah ada informasi yang bisa menyesatkan pembaca, apakah arahan redaksi situs dipatuhi. Perbaiki dulu bila perlu.`

/**
 * Arahan redaksi site untuk prompt: bagian spec yang ditujukan ke LLM, plus
 * cara menyelaraskannya dengan format jawaban jalur ini. null = site tanpa spec.
 */
export function siteGuidanceText(spec: SiteAgentSpec | null | undefined, answerFormat: string): string | null {
  if (!spec) return null
  return [
    `Arahan khusus situs ini (spec agent versi ${spec.version}), berbentuk JSON. Arahan ini lebih ketat dari aturan umum di atas dan berlaku untuk isi: topik, kategori, bentuk artikel, gaya, dan aturan block.`,
    `Bila arahan menyebut field atau langkah yang tidak ada di ${answerFormat} (mis. gambar, cover, embed, author, format, version, atau menulis ke database), abaikan bagian itu: jalur ini hanya menerima field di ${answerFormat}. Bila arahan mewajibkan isi yang butuh field itu (mis. bentuk artikel video atau galeri), pilih bentuk lain.`,
    '',
    '```json',
    JSON.stringify(spec.guidance, null, 1),
    '```',
  ].join('\n')
}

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

/**
 * Contoh jawaban kecil di prompt, hanya untuk bentuk JSON; topiknya sengaja
 * netral (bukan jenis site tertentu). Kategori = kategori pertama site.
 */
function exampleAnswer(category: string) {
  return {
    title: 'Cara Mencadangkan Data Ponsel',
    slug: 'cara-mencadangkan-data-ponsel',
    excerpt: 'Langkah mencadangkan foto, kontak, dan pesan sebelum ganti ponsel.',
    category,
    tags: ['Ponsel'],
    blocks: [
      {
        type: 'facts',
        items: [
          { label: 'Biaya', value: 'Gratis untuk penyimpanan bawaan', highlight: true },
          { label: 'Waktu', value: 'Bergantung pada ukuran data' },
        ],
        source: { label: 'Panduan resmi produsen', url: 'https://contoh.com/bantuan/cadangan' },
      },
      { type: 'paragraph', text: 'Cadangan data ...' },
      { type: 'heading', level: 2, text: 'Langkah' },
      { type: 'list', style: 'numbered', items: ['Buka Setelan', 'Pilih Cadangan'] },
      { type: 'link', url: 'https://contoh.com/bantuan/cadangan', label: 'Panduan resmi produsen' },
    ],
    references: [{ title: 'Mencadangkan data', url: 'https://contoh.com/bantuan/cadangan', publisher: 'Contoh Produsen', kind: 'ARTICLE' }],
    seoDescription: 'Langkah mencadangkan foto, kontak, dan pesan sebelum ganti ponsel.',
    agentNote: 'Panduan resmi produsen dicek. Batas kapasitas gratis tidak disebut di sumber.',
  }
}

/** Galat bila brief tidak boleh dibuat (spec site basi); null = boleh. */
export function briefBlocker(ctx: BriefContext): string | null {
  return ctx.spec ? specCategoryMismatch(ctx.spec, ctx.categories.map((c) => c.slug)) : null
}

/**
 * Prompt lengkap untuk disalin ke Claude Chat atau Claude Code (Mode A).
 * Jawabannya satu objek JSON sesuai briefAnswerSchema.
 */
export function buildChatPrompt(ctx: BriefContext, options: BriefOptions): string {
  const categories = briefCategories(ctx, options)
  const slugs = categories.map((c) => c.slug)
  if (!slugs.length) throw new Error('tidak ada kategori aktif untuk brief ini')
  const blocker = briefBlocker(ctx)
  if (blocker) throw new Error(blocker)
  const schema = briefAnswerJsonSchema(slugs as [string, ...string[]])
  const guidance = siteGuidanceText(ctx.spec, 'bagian Format jawaban')
  return [
    `# Tugas: tulis satu artikel untuk situs ${ctx.site.name}`,
    '',
    GENERAL_RULES,
    '7. Jangan pernah mengarang URL. Cantumkan hanya halaman yang benar-benar Anda buka. Bila Anda tidak bisa mengakses web, berhenti dan katakan itu, jangan menulis dari ingatan.',
    ...(guidance ? ['', '## Arahan redaksi situs', '', guidance] : []),
    '',
    '## Data situs',
    '',
    briefMessage(ctx, options),
    '',
    '## Format jawaban',
    '',
    'Balas HANYA dengan satu blok kode ```json berisi satu objek JSON sesuai skema di bawah. Tanpa teks lain di luar blok itu.',
    '- `blocks`: isi artikel berurutan. Jenis block: facts (lembar ringkas, hanya sebagai block pertama), paragraph, heading (level 2 atau 3), quote, list, link. Teks polos, bukan HTML atau Markdown.',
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
