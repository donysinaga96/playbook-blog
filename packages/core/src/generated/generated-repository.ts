// Repository hasil AI (ADR-010, M5a 5a.2): antrian, pemeriksaan, approve,
// tolak, dan masukan dari API internal agent (otomasi n8n,
// ingestFromAgent/agentContext). Hasil AI selalu masuk sebagai
// READY_TO_PUBLISH; terbit tetap lewat approve admin.
//
//  - review: menjalankan skema payload dan pemeriksaan yang butuh database
//    atau storage. Galat memblokir approve; peringatan hanya ditampilkan.
//  - approve: satu transaksi. Baris hasil AI dikunci (FOR UPDATE), diperiksa
//    ulang, lalu media, tag baru, artikel, dan referensi dibuat lewat aturan
//    yang sama dengan editor (createArticle), dan hasil AI ditandai APPROVED.
//    Klik ganda atau dua admin bersamaan: yang kedua melihat status APPROVED.
//  - reject: alasan wajib, status ARCHIVED.
//  - approve dan reject membawa updatedAt yang dilihat admin: bila agent
//    memperbarui hasil itu sesudahnya, keputusan ditolak (conflict), agar
//    yang terbit selalu versi yang sudah diperiksa.
// Hasil yang sudah diputuskan tidak bisa diubah (trigger generated_articles_guard).
import {
  and,
  articles,
  authors,
  categories,
  count,
  desc,
  eq,
  generatedArticles,
  inArray,
  media,
  siteDomains,
  sites,
  sql,
  tags,
} from '@framework/db'
import { keyFactOf, type Block, type Body } from '../content/blocks'
import { embedSrc } from '../content/embed'
import type { ArticleRecord, EditorRepository, Tx } from '../editor/editor-repository'
import type { ArticleDetail } from '../repositories/content-repository'
import type { MediaRef } from '../repositories/types'
import { conflict, EditorError, invalid, notFound } from '../editor/errors'
import { updatedAtSchema } from '../editor/inputs'
import { isReservedFirstSegment, permalinkFirstToken, slugify } from '../editor/slug'
import { MAX_IMAGE_BYTES, sniffImage } from '../media/image-info'
import { variantKey, variantWidthsFor } from '../media/variants'
import type { MediaStorage } from '../media/local-storage'
import { normalizePaging, toPage, type Page, type RepositoryContext, type SiteId } from '../repositories/types'
import { parseSiteSettings } from '../site/settings'
import type { BriefContext } from './brief'
import { buildRepairPrompt, parseAnswerText } from './import'
import { agentQualityIssues } from './agent-quality'
import { parseGeneratedPayload, type GeneratedImage, type GeneratedPayload, type GeneratedSource, type GeneratedStatus } from './payload'

type Db = RepositoryContext['db'] | Tx

export interface ReviewIssue {
  level: 'error' | 'warning'
  /** Lokasi di payload, mis. "category", "images.0.storageKey". Kosong = keseluruhan. */
  field: string
  message: string
}

export interface GeneratedListItem {
  id: string
  siteId: string
  externalId: string
  status: GeneratedStatus
  /** AGENT = ditulis agent; CHAT/CLAUDE_CODE = jawaban yang ditempel admin (jalur cadangan). */
  source: GeneratedSource
  /** Judul dari payload; null bila payload tidak punya judul berupa teks. */
  title: string | null
  agentNote: string | null
  generatedAt: Date
  reviewedAt: Date | null
  articleId: string | null
  /** Token versi: berubah setiap agent memperbarui hasil ini. */
  updatedAt: Date
}

export interface GeneratedRecord extends GeneratedListItem {
  payload: unknown
  reviewNote: string | null
  reviewedBy: string | null
}

/** Gambar setelah diperiksa: media yang sudah ada di site, atau file baru yang dicatat saat approve. */
export type ResolvedImage =
  | { kind: 'existing'; mediaId: string; image: GeneratedImage }
  | { kind: 'new'; image: GeneratedImage; mimeType: string; sizeBytes: number; width: number; height: number }

export interface ResolvedPlan {
  payload: GeneratedPayload
  categoryId: string
  authorId: string | null
  /** Tag per slug: id yang sudah ada, atau null = dibuat saat approve. */
  tags: { name: string; slug: string; id: string | null }[]
  images: Map<string, ResolvedImage>
}

export interface GeneratedReview {
  record: GeneratedRecord
  issues: ReviewIssue[]
  /** Tidak ada galat dan status masih READY_TO_PUBLISH. */
  canApprove: boolean
  /** Hasil resolusi bila payload lolos skema (dipakai pratinjau); null bila tidak. */
  plan: ResolvedPlan | null
}

export type ApproveMode = 'publish' | 'schedule' | 'draft'

export interface ApproveInput {
  /** updatedAt hasil AI yang ditampilkan saat memutuskan (ISO). Berbeda = agent sudah memperbaruinya -> conflict. */
  expectedUpdatedAt: string
  /** publish = terbit sekarang; schedule = terbit pada publishAt; draft = artikel DRAFT untuk diedit. */
  mode: ApproveMode
  /** ISO 8601 dengan zona waktu; wajib untuk schedule dan harus di masa depan. */
  publishAt?: string
  note?: string
}

/** Artikel sintetis dari hasil AI untuk dirender pembangun halaman publik (pratinjau). */
export interface GeneratedPreview {
  article: ArticleDetail
  /** Media untuk gambar di artikel itu; file baru memakai id sementara. */
  media: MediaRef[]
}

export interface ApproveResult {
  article: ArticleRecord
  generated: GeneratedRecord
}

/** Jawaban AI yang ditempel admin (jalur cadangan Mode A). */
export interface ImportAnswerInput {
  /** Jawaban apa adanya (boleh dengan pagar ```json dan kalimat lain). */
  text: string
  source: 'CHAT' | 'CLAUDE_CODE'
  /** Slug penulis ACTIVE; null/kosong = tanpa byline. */
  author?: string | null
  /** true = hanya periksa, tidak menyimpan. */
  dryRun?: boolean
}

export interface ImportAnswerResult {
  /** Lolos pemeriksaan (dan tersimpan bila bukan dryRun). */
  ok: boolean
  /** Galat memblokir; peringatan hanya ditampilkan. */
  issues: ReviewIssue[]
  /** Judul dari jawaban bila lolos skema. */
  title: string | null
  /** Hasil yang tersimpan (null untuk dryRun atau bila gagal). */
  record: GeneratedRecord | null
  /** Prompt untuk ditempel ke percakapan yang sama bila ada galat. */
  repairPrompt: string | null
}

/** Hasil AI dari API internal agent (otomasi n8n). */
export interface AgentIngestInput {
  /** Kunci idempotensi per site (1-200 karakter); kiriman ulang = hasil yang sama. */
  externalId: string
  /** Payload v1 apa adanya; divalidasi di sini. */
  payload: unknown
  agentNote?: string | null
  /** true = hanya periksa, tidak menyimpan. */
  dryRun?: boolean
}

export interface AgentIngestResult {
  /** Hasil yang tersimpan (atau yang sudah ada untuk externalId itu); null untuk dryRun. */
  record: GeneratedRecord | null
  /** true = externalId sudah pernah dikirim; tidak ada yang diubah. */
  duplicate: boolean
  /** Peringatan pemeriksaan approval (galat selalu dilempar sebagai invalid/conflict). */
  warnings: ReviewIssue[]
}

/** Konteks site untuk workflow agent: briefContext + slug terbaru + domain primary. */
export interface AgentContext extends BriefContext {
  primaryDomain: string | null
  recentSlugs: string[]
}

/** Penyimpanan yang dibaca saat memeriksa gambar. null = storage belum diatur di server. */
export type ImageReader = Pick<MediaStorage, 'read' | 'size'> | null

const EXTENSION_MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }
const NOTE_MAX = 1_000
const AGENT_NOTE_MAX = 5_000
const EXTERNAL_ID_MAX = 200

const recordColumns = {
  id: generatedArticles.id,
  siteId: generatedArticles.siteId,
  externalId: generatedArticles.externalId,
  status: generatedArticles.status,
  source: generatedArticles.source,
  title: sql<string | null>`CASE WHEN jsonb_typeof(${generatedArticles.payload}->'title') = 'string' THEN ${generatedArticles.payload}->>'title' END`,
  agentNote: generatedArticles.agentNote,
  generatedAt: generatedArticles.generatedAt,
  reviewedAt: generatedArticles.reviewedAt,
  articleId: generatedArticles.articleId,
  updatedAt: generatedArticles.updatedAt,
}

export function createGeneratedRepository(ctx: RepositoryContext, editor: EditorRepository) {
  const { db } = ctx

  async function loadRecord(tx: Db, siteId: SiteId, id: string, lock = false): Promise<GeneratedRecord> {
    if (!UUID.test(id)) throw notFound('Hasil AI')
    const query = tx
      .select({ ...recordColumns, payload: generatedArticles.payload, reviewNote: generatedArticles.reviewNote, reviewedBy: generatedArticles.reviewedBy })
      .from(generatedArticles)
      .where(and(eq(generatedArticles.siteId, siteId), eq(generatedArticles.id, id)))
      .limit(1)
    const [row] = await (lock ? query.for('update') : query)
    if (!row) throw notFound('Hasil AI')
    return { ...row, status: row.status as GeneratedStatus, source: row.source as GeneratedSource }
  }

  /** Pemeriksaan yang butuh database dan storage; payload sudah lolos skema. */
  async function resolvePlan(tx: Db, siteId: SiteId, payload: GeneratedPayload, storage: ImageReader, ownArticleId: string | null = null): Promise<{ issues: ReviewIssue[]; plan: ResolvedPlan | null }> {
    const issues: ReviewIssue[] = []
    const error = (field: string, message: string) => issues.push({ level: 'error', field, message })
    const warning = (field: string, message: string) => issues.push({ level: 'warning', field, message })

    const [site] = await tx.select({ code: sites.code, settings: sites.settings }).from(sites).where(eq(sites.id, siteId)).limit(1)
    if (!site) throw notFound('Site')

    // Kategori: wajib ada dan aktif. Tidak dibuat otomatis (memengaruhi menu dan URL).
    const [category] = await tx.select({ id: categories.id, status: categories.status }).from(categories)
      .where(and(eq(categories.siteId, siteId), eq(categories.slug, payload.category))).limit(1)
    if (!category) error('category', `kategori "${payload.category}" tidak ada di site ini`)
    else if (category.status !== 'ACTIVE') error('category', `kategori "${payload.category}" tidak aktif`)

    let authorId: string | null = null
    if (payload.author) {
      const [author] = await tx.select({ id: authors.id, status: authors.status }).from(authors)
        .where(and(eq(authors.siteId, siteId), eq(authors.slug, payload.author))).limit(1)
      if (!author) error('author', `penulis "${payload.author}" tidak ada di site ini`)
      else if (author.status !== 'ACTIVE') error('author', `penulis "${payload.author}" tidak aktif`)
      else authorId = author.id
    }

    // Tag: yang belum ada dibuat saat approve (peringatan).
    const wanted = payload.tags.map((name) => ({ name, slug: slugify(name) }))
    const existing = wanted.length
      ? await tx.select({ id: tags.id, slug: tags.slug }).from(tags).where(and(eq(tags.siteId, siteId), inArray(tags.slug, wanted.map((t) => t.slug))))
      : []
    const tagIds = new Map(existing.map((t) => [t.slug, t.id]))
    const resolvedTags = wanted.map((t) => ({ ...t, id: tagIds.get(t.slug) ?? null }))
    const newTags = resolvedTags.filter((t) => !t.id).map((t) => t.name)
    if (newTags.length) warning('tags', `tag baru akan dibuat: ${newTags.join(', ')}`)

    // Slug yang diminta: belum dipakai artikel site ini dan bukan route sistem.
    // Redirect lama dengan path yang sama tidak masalah: konten menang atas redirect.
    if (payload.slug) {
      const [taken] = await tx.select({ id: articles.id }).from(articles).where(and(eq(articles.siteId, siteId), eq(articles.slug, payload.slug))).limit(1)
      // Hasil yang sudah disetujui: slug itu dipakai artikel hasil approve-nya sendiri.
      if (taken && taken.id !== ownArticleId) error('slug', `slug "${payload.slug}" sudah dipakai artikel lain`)
      const settings = parseSiteSettings(site.settings)
      if (permalinkFirstToken(settings.permalink) === ':slug' && isReservedFirstSegment(payload.slug)) error('slug', `"${payload.slug}" dipakai route sistem`)
    }

    // Gambar: diawali kode site; sudah tercatat di site ini = dipakai ulang;
    // tercatat di site lain = galat; belum tercatat = file harus ada dan gambar sah.
    const images = new Map<string, ResolvedImage>()
    const keys = payload.images.map((i) => i.storageKey)
    const known = keys.length
      ? await tx.select({ id: media.id, siteId: media.siteId, storageKey: media.storageKey }).from(media).where(inArray(media.storageKey, keys))
      : []
    const knownByKey = new Map(known.map((m) => [m.storageKey, m]))
    for (const [i, image] of payload.images.entries()) {
      const field = `images.${i}.storageKey`
      if (!image.storageKey.startsWith(`${site.code}/`)) {
        error(field, `storageKey harus diawali "${site.code}/"`)
        continue
      }
      if (!image.credit && !image.sourceUrl) warning(`images.${i}`, `gambar "${image.key}" tanpa kredit atau sourceUrl`)
      const row = knownByKey.get(image.storageKey)
      if (row) {
        if (row.siteId !== siteId) error(field, 'file ini sudah tercatat sebagai media site lain')
        else images.set(image.key, { kind: 'existing', mediaId: row.id, image })
        continue
      }
      if (!storage) {
        error(field, 'storage media belum diatur di server (MEDIA_DIR)')
        continue
      }
      const size = await storage.size(image.storageKey)
      if (size !== null && size > MAX_IMAGE_BYTES) {
        error(field, `file lebih dari ${MAX_IMAGE_BYTES / 1024 / 1024} MB`)
        continue
      }
      const bytes = size === null ? null : await storage.read(image.storageKey)
      if (!bytes) {
        error(field, `file ${image.storageKey} tidak ada di storage`)
        continue
      }
      const info = sniffImage(bytes)
      if (!info) {
        error(field, 'file bukan gambar JPEG, PNG, atau WebP yang sah')
        continue
      }
      const extension = image.storageKey.split('.').pop()?.toLowerCase() ?? ''
      if (EXTENSION_MIME[extension] !== info.mimeType) {
        error(field, `ekstensi .${extension} tidak sesuai isi file (${info.mimeType})`)
        continue
      }
      images.set(image.key, { kind: 'new', image, mimeType: info.mimeType, sizeBytes: bytes.length, width: info.width, height: info.height })
    }

    // Embed: provider harus bisa membangun alamat pemutar dari URL-nya.
    const referenceUrls = new Set(payload.references.map((r) => r.url))
    for (const [i, block] of payload.body.blocks.entries()) {
      if (block.type !== 'embed') continue
      if (!embedSrc(block.provider, block.url)) error(`body.blocks.${i}.url`, `URL ${block.provider} tidak dikenali: ${block.url}`)
      else if (!referenceUrls.has(block.url)) warning(`body.blocks.${i}.url`, 'video tidak tercantum di referensi (tautan ke sumbernya tetap tampil)')
    }
    if (payload.references.length === 0) warning('references', 'tidak ada referensi sama sekali')

    const hasError = issues.some((i) => i.level === 'error')
    return {
      issues,
      plan: hasError || !category ? null : { payload, categoryId: category.id, authorId, tags: resolvedTags, images },
    }
  }

  async function reviewIn(tx: Db, record: GeneratedRecord, storage: ImageReader): Promise<GeneratedReview> {
    const issues: ReviewIssue[] = []
    if (record.status !== 'READY_TO_PUBLISH') {
      issues.push({ level: 'error', field: '', message: `hasil AI ini sudah diputuskan (${record.status})` })
    }
    const parsed = parseGeneratedPayload(record.payload)
    if (!parsed.ok) {
      issues.push(...parsed.issues.map((i) => ({ level: 'error' as const, field: i.path, message: i.message })))
      return { record, issues, canApprove: false, plan: null }
    }
    const resolved = await resolvePlan(tx, record.siteId, parsed.payload, storage)
    issues.push(...resolved.issues)
    const canApprove = !issues.some((i) => i.level === 'error')
    return { record, issues, canApprove, plan: canApprove ? resolved.plan : null }
  }

  /** Keputusan harus atas versi yang dilihat admin, bukan versi yang baru ditulis agent. */
  function checkToken(record: GeneratedRecord, token: string) {
    const parsed = updatedAtSchema.safeParse(token)
    if (!parsed.success) throw invalid([{ field: 'expectedUpdatedAt', message: 'token versi hasil AI wajib (updatedAt)' }])
    if (record.updatedAt.getTime() !== new Date(parsed.data).getTime()) {
      throw new EditorError('conflict', 'Hasil AI ini baru saja diperbarui agent; muat ulang dan periksa lagi sebelum memutuskan')
    }
  }

  function parseNote(raw: string | undefined, required: boolean): string | null {
    const note = raw?.trim() ?? ''
    if (required && !note) throw invalid([{ field: 'note', message: 'alasan wajib diisi' }])
    if (note.length > NOTE_MAX) throw invalid([{ field: 'note', message: `Maksimal ${NOTE_MAX} karakter` }])
    return note || null
  }

  /** Status dan tanggal artikel dari pilihan approval. */
  function publication(input: ApproveInput): { status: 'PUBLISHED' | 'DRAFT'; publishedAt: string | null } {
    if (input.mode === 'draft') return { status: 'DRAFT', publishedAt: null }
    if (input.mode === 'publish') return { status: 'PUBLISHED', publishedAt: null } // null = sekarang
    if (input.mode !== 'schedule') throw invalid([{ field: 'mode', message: 'pilihan approval tidak dikenal' }])
    const at = input.publishAt ? new Date(input.publishAt) : null
    if (!at || Number.isNaN(at.getTime()) || !/[zZ]|[+-]\d\d:?\d\d$/.test(input.publishAt ?? '')) {
      throw invalid([{ field: 'publishAt', message: 'tanggal terbit wajib diisi (ISO 8601 dengan zona waktu)' }])
    }
    if (at <= ctx.now()) throw invalid([{ field: 'publishAt', message: 'tanggal terbit harus di masa depan' }])
    return { status: 'PUBLISHED', publishedAt: at.toISOString() }
  }

  /** Block payload -> block body (versi sama dengan payload): gambar menunjuk media yang baru dicatat atau dipakai ulang. */
  function toBody(payload: GeneratedPayload, mediaIds: Map<string, string>): Body {
    return {
      version: payload.body.version,
      blocks: payload.body.blocks.map((block): Block => {
        if (block.type !== 'image') return block
        const mediaId = mediaIds.get(block.image)
        if (!mediaId) throw new Error(`gambar ${block.image} belum punya media`)
        return block.caption ? { type: 'image', mediaId, caption: block.caption } : { type: 'image', mediaId }
      }),
    }
  }

  /** Artikel sintetis dari plan yang lolos pemeriksaan; id sementara untuk yang belum ada di database. */
  async function previewOf(siteId: SiteId, plan: ResolvedPlan): Promise<GeneratedPreview> {
    const { payload } = plan
    const [category] = await db.select({ id: categories.id, name: categories.name, slug: categories.slug, parentId: categories.parentId })
      .from(categories).where(and(eq(categories.siteId, siteId), eq(categories.id, plan.categoryId))).limit(1)
    if (!category) throw notFound('Kategori')
    const [parent] = category.parentId
      ? await db.select({ id: categories.id, name: categories.name, slug: categories.slug }).from(categories)
        .where(and(eq(categories.siteId, siteId), eq(categories.id, category.parentId))).limit(1)
      : []
    const [author] = plan.authorId
      ? await db.select({ id: authors.id, name: authors.name, slug: authors.slug }).from(authors)
        .where(and(eq(authors.siteId, siteId), eq(authors.id, plan.authorId))).limit(1)
      : []

    const existingIds = [...plan.images.values()].flatMap((i) => (i.kind === 'existing' ? [i.mediaId] : []))
    const existing = existingIds.length
      ? await db.select({
        id: media.id, storageKey: media.storageKey, mimeType: media.mimeType, width: media.width, height: media.height,
        altText: media.altText, caption: media.caption, credit: media.credit, sourceUrl: media.sourceUrl, focalX: media.focalX, focalY: media.focalY,
        variantWidths: media.variantWidths,
      }).from(media).where(and(eq(media.siteId, siteId), inArray(media.id, existingIds)))
      : []
    const mediaRefs: MediaRef[] = [...existing]
    const mediaIds = new Map<string, string>()
    for (const [key, resolved] of plan.images) {
      if (resolved.kind === 'existing') {
        mediaIds.set(key, resolved.mediaId)
        continue
      }
      const { image } = resolved
      const ref: MediaRef = {
        id: crypto.randomUUID(), storageKey: image.storageKey, mimeType: resolved.mimeType, width: resolved.width, height: resolved.height,
        altText: image.altText, caption: image.caption ?? null, credit: image.credit ?? null, sourceUrl: image.sourceUrl ?? null, focalX: image.focalX ?? 0.5, focalY: image.focalY ?? 0.5,
        variantWidths: [],
      }
      mediaRefs.push(ref)
      mediaIds.set(key, ref.id)
    }

    const now = ctx.now()
    return {
      article: {
        id: crypto.randomUUID(),
        title: payload.title,
        slug: payload.slug ?? (slugify(payload.title) || 'tanpa-judul'),
        excerpt: payload.excerpt ?? null,
        format: payload.format,
        isFeatured: false,
        publishedAt: now,
        updatedAt: now,
        keyFact: keyFactOf(payload.body.blocks),
        category: { id: category.id, name: category.name, slug: category.slug },
        categoryParent: parent ?? null,
        author: author ?? null,
        featuredMedia: payload.cover ? (mediaRefs.find((m) => m.id === mediaIds.get(payload.cover as string)) ?? null) : null,
        tags: plan.tags.map((t) => ({ id: t.id ?? crypto.randomUUID(), name: t.name, slug: t.slug })),
        attributes: {},
        body: toBody(payload, mediaIds),
        bodyIssues: [],
        seo: payload.seo,
        references: payload.references.map((r) => ({ title: r.title, url: r.url, publisher: r.publisher ?? null, kind: r.kind })),
      },
      media: mediaRefs,
    }
  }

  /**
   * Varian srcset yang sudah ada di storage untuk file baru (mis. diunggah
   * lewat API media agent), urut naik; berhenti di lebar pertama yang tidak
   * ada, sama dengan cara varian ditulis. Kosong = halaman memakai file asli.
   */
  async function existingVariants(storage: ImageReader, storageKey: string, width: number): Promise<number[]> {
    if (!storage) return []
    const found: number[] = []
    for (const w of variantWidthsFor(width)) {
      if ((await storage.size(variantKey(storageKey, w))) === null) break
      found.push(w)
    }
    return found
  }

  async function findByExternalId(siteId: SiteId, externalId: string): Promise<GeneratedRecord | null> {
    const [row] = await db.select({ id: generatedArticles.id }).from(generatedArticles)
      .where(and(eq(generatedArticles.siteId, siteId), eq(generatedArticles.externalId, externalId))).limit(1)
    return row ? loadRecord(db, siteId, row.id) : null
  }

  const api = {
    /** Antrian lintas site milik user, terbaru dulu. siteIds kosong = daftar kosong. */
    async list(siteIds: SiteId[], query: { status?: GeneratedStatus; page?: number; pageSize?: number } = {}): Promise<Page<GeneratedListItem>> {
      const paging = normalizePaging({ page: query.page, pageSize: query.pageSize ?? 20 })
      if (siteIds.length === 0) return toPage([], 0, paging.page, paging.pageSize)
      const where = and(inArray(generatedArticles.siteId, siteIds), eq(generatedArticles.status, query.status ?? 'READY_TO_PUBLISH'))
      const [total] = await db.select({ n: count() }).from(generatedArticles).where(where)
      const rows = await db.select(recordColumns).from(generatedArticles).where(where)
        .orderBy(desc(generatedArticles.generatedAt), desc(generatedArticles.id)).limit(paging.pageSize).offset(paging.offset)
      return toPage(rows.map((r) => ({ ...r, status: r.status as GeneratedStatus, source: r.source as GeneratedSource })), total?.n ?? 0, paging.page, paging.pageSize)
    },

    /** Jumlah yang menunggu keputusan per site (untuk navigasi admin). */
    async countReady(siteIds: SiteId[]): Promise<Record<string, number>> {
      if (siteIds.length === 0) return {}
      const rows = await db.select({ siteId: generatedArticles.siteId, n: count() }).from(generatedArticles)
        .where(and(inArray(generatedArticles.siteId, siteIds), eq(generatedArticles.status, 'READY_TO_PUBLISH')))
        .groupBy(generatedArticles.siteId)
      return Object.fromEntries(rows.map((r) => [r.siteId, r.n]))
    },

    async get(siteId: SiteId, id: string): Promise<GeneratedRecord> {
      return loadRecord(db, siteId, id)
    },

    /** Pemeriksaan untuk layar approval. Tidak mengubah apa pun. */
    async review(siteId: SiteId, id: string, storage: ImageReader): Promise<GeneratedReview> {
      return reviewIn(db, await loadRecord(db, siteId, id), storage)
    },

    /** Pemeriksaan + artikel sintetis untuk pratinjau (null bila masih ada galat). */
    async preview(siteId: SiteId, id: string, storage: ImageReader): Promise<{ review: GeneratedReview; preview: GeneratedPreview | null }> {
      const review = await reviewIn(db, await loadRecord(db, siteId, id), storage)
      // Hasil yang sudah diputuskan tetap bisa dipratinjau bila payload-nya sah.
      const plan = review.plan ?? (await (async () => {
        const parsed = parseGeneratedPayload(review.record.payload)
        return parsed.ok ? (await resolvePlan(db, siteId, parsed.payload, storage, review.record.articleId)).plan : null
      })())
      return { review, preview: plan ? await previewOf(siteId, plan) : null }
    },

    /** Pindahkan hasil AI ke tabel konten dalam satu transaksi. Galat pemeriksaan = invalid. */
    async approve(siteId: SiteId, id: string, input: ApproveInput, userId: string | null, storage: ImageReader): Promise<ApproveResult> {
      const note = parseNote(input.note, false)
      const { status, publishedAt } = publication(input)
      return db.transaction(async (tx) => {
        const record = await loadRecord(tx, siteId, id, true)
        if (record.status !== 'READY_TO_PUBLISH') throw conflict('Hasil AI')
        checkToken(record, input.expectedUpdatedAt)
        const review = await reviewIn(tx, record, storage)
        if (!review.canApprove || !review.plan) {
          throw invalid(review.issues.filter((i) => i.level === 'error').map((i) => ({ field: i.field, message: i.message })))
        }
        const { payload, images } = review.plan

        // Media: catat file baru; yang sudah ada dipakai ulang.
        const mediaIds = new Map<string, string>()
        for (const [key, resolved] of images) {
          if (resolved.kind === 'existing') {
            mediaIds.set(key, resolved.mediaId)
            continue
          }
          const { image } = resolved
          const [row] = await tx.insert(media).values({
            siteId, storageKey: image.storageKey, mimeType: resolved.mimeType, sizeBytes: resolved.sizeBytes,
            width: resolved.width, height: resolved.height, altText: image.altText, caption: image.caption ?? null,
            credit: image.credit ?? null, sourceUrl: image.sourceUrl ?? null,
            focalX: image.focalX ?? 0.5, focalY: image.focalY ?? 0.5, createdBy: userId,
            variantWidths: await existingVariants(storage, image.storageKey, resolved.width),
          }).onConflictDoNothing().returning({ id: media.id })
          if (!row) throw invalid([{ field: 'images', message: `file ${image.storageKey} baru saja dicatat di tempat lain; periksa lagi` }])
          mediaIds.set(key, row.id)
        }

        // Tag baru, lalu id semua tag sesuai urutan payload.
        const missing = review.plan.tags.filter((t) => !t.id)
        if (missing.length) await tx.insert(tags).values(missing.map((t) => ({ siteId, name: t.name, slug: t.slug }))).onConflictDoNothing()
        const tagRows = review.plan.tags.length
          ? await tx.select({ id: tags.id, slug: tags.slug }).from(tags).where(and(eq(tags.siteId, siteId), inArray(tags.slug, review.plan.tags.map((t) => t.slug))))
          : []
        const tagBySlug = new Map(tagRows.map((t) => [t.slug, t.id]))

        const article = await editor.tx.createArticle(tx, siteId, {
          title: payload.title,
          slug: payload.slug,
          excerpt: payload.excerpt ?? null,
          body: toBody(payload, mediaIds),
          categoryId: review.plan.categoryId,
          authorId: review.plan.authorId,
          featuredMediaId: payload.cover ? (mediaIds.get(payload.cover) ?? null) : null,
          format: payload.format,
          status,
          isFeatured: false,
          publishedAt,
          tagIds: review.plan.tags.map((t) => tagBySlug.get(t.slug)).filter((v): v is string => Boolean(v)),
          seo: payload.seo,
          attributes: {},
          references: payload.references,
        }, userId, `Dari hasil AI ${record.externalId}`)

        await tx.update(generatedArticles)
          .set({ status: 'APPROVED', reviewedBy: userId, reviewedAt: sql`now()`, reviewNote: note, articleId: article.id })
          .where(and(eq(generatedArticles.siteId, siteId), eq(generatedArticles.id, record.id)))
        return { article, generated: await loadRecord(tx, siteId, record.id) }
      })
    },

    /** Data site untuk brief AI: kategori/penulis aktif, tag, judul terbaru, alasan penolakan. */
    async briefContext(siteId: SiteId): Promise<BriefContext> {
      const [site] = await db.select({ code: sites.code, name: sites.name }).from(sites).where(eq(sites.id, siteId)).limit(1)
      if (!site) throw notFound('Site')
      const parent = sql<string | null>`(SELECT p.slug FROM categories p WHERE p.id = ${categories.parentId})`
      const [cats, auths, tagRows, recentArticles, recentGenerated, rejected] = await Promise.all([
        db.select({ slug: categories.slug, name: categories.name, parentSlug: parent }).from(categories)
          .where(and(eq(categories.siteId, siteId), eq(categories.status, 'ACTIVE'))).orderBy(categories.name),
        db.select({ slug: authors.slug, name: authors.name }).from(authors)
          .where(and(eq(authors.siteId, siteId), eq(authors.status, 'ACTIVE'))).orderBy(authors.name),
        db.select({ name: tags.name }).from(tags).where(eq(tags.siteId, siteId)).orderBy(tags.name).limit(200),
        db.select({ title: articles.title }).from(articles).where(eq(articles.siteId, siteId)).orderBy(desc(articles.createdAt)).limit(30),
        db.select({ title: recordColumns.title }).from(generatedArticles).where(eq(generatedArticles.siteId, siteId)).orderBy(desc(generatedArticles.generatedAt)).limit(30),
        db.select({ note: generatedArticles.reviewNote }).from(generatedArticles)
          .where(and(eq(generatedArticles.siteId, siteId), eq(generatedArticles.status, 'ARCHIVED'))).orderBy(desc(generatedArticles.reviewedAt)).limit(20),
      ])
      return {
        site,
        categories: cats,
        authors: auths,
        tags: tagRows.map((t) => t.name),
        recentTitles: [...new Set([...recentArticles, ...recentGenerated].flatMap((r) => (r.title ? [r.title] : [])))],
        rejections: [...new Set(rejected.flatMap((r) => (r.note ? [r.note] : [])))],
      }
    },

    /**
     * Jawaban AI yang ditempel admin -> hasil AI di antrian (status READY_TO_PUBLISH,
     * jadi tetap butuh approve). Jawaban yang tidak lolos skema atau pemeriksaan
     * approval tidak disimpan; galatnya dikembalikan bersama prompt perbaikan.
     * Menempel ulang jawaban dengan slug yang sama di hari yang sama memperbarui
     * hasil yang masih menunggu, tidak membuat baris baru.
     */
    async importAnswer(siteId: SiteId, input: ImportAnswerInput, storage: ImageReader): Promise<ImportAnswerResult> {
      if (input.source !== 'CHAT' && input.source !== 'CLAUDE_CODE') throw invalid([{ field: 'source', message: 'asal jawaban harus CHAT atau CLAUDE_CODE' }])
      if (typeof input.text !== 'string') throw invalid([{ field: 'text', message: 'jawaban wajib diisi' }])
      const brief = await api.briefContext(siteId)
      const author = input.author?.trim() || null
      if (author && !brief.authors.some((a) => a.slug === author)) throw invalid([{ field: 'author', message: `penulis "${author}" tidak aktif di site ini` }])

      const failed = (issues: ReviewIssue[], title: string | null = null): ImportAnswerResult => ({
        ok: false, issues, title, record: null, repairPrompt: buildRepairPrompt(issues.filter((i) => i.level === 'error')),
      })
      const parsed = parseAnswerText(input.text, { categorySlugs: brief.categories.map((c) => c.slug), author })
      if (!parsed.ok) return failed(parsed.issues.map((i) => ({ level: 'error', field: i.path, message: i.message })))
      const { payload } = parsed
      const resolved = await resolvePlan(db, siteId, payload, storage)
      if (resolved.issues.some((i) => i.level === 'error')) return failed(resolved.issues, payload.title)
      if (input.dryRun) return { ok: true, issues: resolved.issues, title: payload.title, record: null, repairPrompt: null }

      const label = input.source === 'CHAT' ? 'Claude Chat' : 'Claude Code'
      const agentNote = [parsed.agentNote, `Dibuat lewat ${label} (salin-tempel manual dari dashboard).`].filter(Boolean).join('\n\n').slice(0, 5_000)
      const slug = payload.slug ?? (slugify(payload.title) || 'tanpa-judul')
      const now = ctx.now()
      const day = now.toISOString().slice(0, 10).replaceAll('-', '')
      const baseId = `${input.source === 'CHAT' ? 'chat' : 'claude-code'}-${day}-${slug}`.slice(0, 180)
      const upsert = (externalId: string) => db.insert(generatedArticles)
        .values({ siteId, externalId, payload, agentNote, source: input.source })
        .onConflictDoUpdate({
          target: [generatedArticles.siteId, generatedArticles.externalId],
          set: { payload, agentNote, source: input.source, generatedAt: sql`now()` },
          setWhere: eq(generatedArticles.status, 'READY_TO_PUBLISH'),
        })
        .returning({ id: generatedArticles.id })
      // external_id itu sudah diputuskan (mis. ditolak): simpan sebagai hasil baru.
      let [row] = await upsert(baseId)
      if (!row) [row] = await upsert(`${baseId}-${now.getTime().toString(36)}`)
      if (!row) throw new Error('hasil AI gagal disimpan')
      return { ok: true, issues: resolved.issues, title: payload.title, record: await loadRecord(db, siteId, row.id), repairPrompt: null }
    },

    /** briefContext + slug terbaru dan domain primary, untuk workflow agent (GET .../context). */
    async agentContext(siteId: SiteId): Promise<AgentContext> {
      const [brief, slugs, [domain]] = await Promise.all([
        api.briefContext(siteId),
        db.select({ slug: articles.slug }).from(articles).where(eq(articles.siteId, siteId)).orderBy(desc(articles.createdAt)).limit(30),
        db.select({ domain: siteDomains.domain }).from(siteDomains).where(and(eq(siteDomains.siteId, siteId), eq(siteDomains.isPrimary, true))).limit(1),
      ])
      return { ...brief, primaryDomain: domain?.domain ?? null, recentSlugs: slugs.map((r) => r.slug) }
    },

    /**
     * Hasil AI dari API internal agent (otomasi n8n) -> Antrian terbit
     * (READY_TO_PUBLISH, source N8N). Urutan:
     *  1. externalId yang sudah ada = kiriman ulang (retry): kembalikan hasil
     *     itu apa adanya (duplicate), apa pun statusnya. Tidak ada yang diubah,
     *     jadi hasil yang sudah ditinjau admin tidak pernah tertimpa.
     *  2. Skema payload v1 + aturan mutu agent -> invalid (422) bila gagal.
     *  3. Pemeriksaan approval (kategori, penulis, gambar, slug): slug yang
     *     sudah dipakai artikel = conflict (409) agar agent bisa mengganti
     *     slug; galat lain = invalid (422). Peringatan dikembalikan.
     */
    async ingestFromAgent(siteId: SiteId, input: AgentIngestInput, storage: ImageReader): Promise<AgentIngestResult> {
      const externalId = typeof input.externalId === 'string' ? input.externalId.trim() : ''
      if (!externalId || externalId.length > EXTERNAL_ID_MAX) {
        throw invalid([{ field: 'externalId', message: `externalId wajib, 1-${EXTERNAL_ID_MAX} karakter` }])
      }
      if (input.agentNote !== undefined && input.agentNote !== null && typeof input.agentNote !== 'string') {
        throw invalid([{ field: 'agentNote', message: 'agentNote harus teks' }])
      }
      const agentNote = input.agentNote?.trim() || null
      if (agentNote && agentNote.length > AGENT_NOTE_MAX) throw invalid([{ field: 'agentNote', message: `Maksimal ${AGENT_NOTE_MAX} karakter` }])

      const existing = await findByExternalId(siteId, externalId)
      if (existing) return { record: existing, duplicate: true, warnings: [] }

      const parsed = parseGeneratedPayload(input.payload)
      if (!parsed.ok) throw invalid(parsed.issues.map((i) => ({ field: prefixed(i.path), message: i.message })))
      const quality = agentQualityIssues(parsed.payload)
      if (quality.length) throw invalid(quality.map((i) => ({ field: prefixed(i.path), message: i.message })))

      const resolved = await resolvePlan(db, siteId, parsed.payload, storage)
      const errors = resolved.issues.filter((i) => i.level === 'error')
      const slugTaken = errors.find((i) => i.field === 'slug' && i.message.includes('sudah dipakai'))
      if (slugTaken) throw new EditorError('conflict', 'Slug sudah dipakai', [{ field: 'payload.slug', message: slugTaken.message }])
      if (errors.length) throw invalid(errors.map((i) => ({ field: prefixed(i.field), message: i.message })))
      const warnings = resolved.issues.filter((i) => i.level === 'warning')
      if (input.dryRun) return { record: null, duplicate: false, warnings }

      const [row] = await db.insert(generatedArticles)
        .values({ siteId, externalId, payload: parsed.payload, agentNote, source: 'N8N' })
        .onConflictDoNothing({ target: [generatedArticles.siteId, generatedArticles.externalId] })
        .returning({ id: generatedArticles.id })
      // Dua kiriman bersamaan dengan externalId sama: yang kalah melihat milik pemenang.
      if (!row) {
        const winner = await findByExternalId(siteId, externalId)
        if (!winner) throw new Error('hasil AI gagal disimpan')
        return { record: winner, duplicate: true, warnings: [] }
      }
      return { record: await loadRecord(db, siteId, row.id), duplicate: false, warnings }
    },

    /** Tolak: alasan wajib, status ARCHIVED. Hasil yang sudah diputuskan = conflict. */
    async reject(siteId: SiteId, id: string, rawNote: string, expectedUpdatedAt: string, userId: string | null): Promise<GeneratedRecord> {
      const note = parseNote(rawNote, true)
      return db.transaction(async (tx) => {
        const record = await loadRecord(tx, siteId, id, true)
        if (record.status !== 'READY_TO_PUBLISH') throw conflict('Hasil AI')
        checkToken(record, expectedUpdatedAt)
        await tx.update(generatedArticles)
          .set({ status: 'ARCHIVED', reviewedBy: userId, reviewedAt: sql`now()`, reviewNote: note })
          .where(and(eq(generatedArticles.siteId, siteId), eq(generatedArticles.id, record.id)))
        return loadRecord(tx, siteId, record.id)
      })
    },
  }
  return api
}

/** Lokasi galat payload relatif ke body request API agent ({ payload: ... }). */
function prefixed(path: string): string {
  return path ? `payload.${path}` : 'payload'
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type GeneratedRepository = ReturnType<typeof createGeneratedRepository>
