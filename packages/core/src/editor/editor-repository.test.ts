// Repository tulis admin terhadap database dev (dilewati tanpa DATABASE_URL).
//
// Test ini MENULIS, sementara file test lain membaca data seed secara
// paralel. Karena itu semua tulisan terjadi di site uji sendiri (status
// ARCHIVED: tidak ditemukan resolver dan tidak muncul di daftar site admin),
// yang dibuat di beforeAll dan dihapus di afterAll beserta seluruh isinya
// (CASCADE). Site seed dapur-nusantara hanya dibaca, sebagai "site lain".
import { articles, authors, categories, createDatabase, eq, media, menus, sites, tags } from '@framework/db'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createRepositories } from '../repositories'
import { EditorError } from './errors'

// Site lain (seed, hanya dibaca).
const OTHER = '01930000-0000-7000-8000-000000000102'
const OTHER_CATEGORY = '01930000-0000-7000-8000-000000000413'
const OTHER_MEDIA = '01930000-0000-7000-8000-000000000212'
const OTHER_TAG = '01930000-0000-7000-8000-000000000511'
const USER = '01930000-0000-7000-8000-000000000001'

const run = `t${process.pid}x${Date.now().toString(36)}`
const randomUUIDish = () => '01930000-0000-7000-8000-00000000ffff'
const body = (text = 'Isi artikel uji.') => ({ version: 1, blocks: [{ type: 'paragraph', text }, { type: 'heading', level: 2, text: 'Bagian' }] })

/** EditorError dengan jenis tertentu (dan, bila diberi, field tertentu). */
async function rejects(promise: Promise<unknown>, kind: EditorError['kind'], field?: string) {
  const error = await promise.then(() => null, (e: unknown) => e)
  expect(error, 'seharusnya gagal').toBeInstanceOf(EditorError)
  const e = error as EditorError
  expect(e.kind).toBe(kind)
  if (field) expect(e.issues.map((i) => i.field)).toContain(field)
}

describe.skipIf(!process.env['DATABASE_URL'])('repository editor (database dev, role blog_app)', () => {
  const db = createDatabase({ connectionString: process.env['DATABASE_URL'] ?? '', max: 2, applicationName: 'vitest-editor' })
  const repos = createRepositories(db)
  const editor = repos.editor
  let SITE = ''
  let CAT_SUMATERA = ''
  let CAT_RESEP = ''
  let AUTHOR = ''
  let MEDIA = ''
  let TAG = ''

  beforeAll(async () => {
    const [site] = await db.insert(sites).values({ code: `uji-${run}`, name: `Site uji ${run}`, status: 'ARCHIVED' }).returning({ id: sites.id })
    if (!site) throw new Error('site uji gagal dibuat')
    SITE = site.id
    const [daerah] = await db.insert(categories).values({ siteId: SITE, name: 'Kuliner Daerah', slug: 'kuliner-daerah' }).returning({ id: categories.id })
    const cats = await db.insert(categories).values([
      { siteId: SITE, name: 'Sumatera', slug: 'sumatera', parentId: daerah?.id ?? null },
      { siteId: SITE, name: 'Resep', slug: 'resep' },
    ]).returning({ id: categories.id, slug: categories.slug })
    CAT_SUMATERA = cats.find((c) => c.slug === 'sumatera')?.id ?? ''
    CAT_RESEP = cats.find((c) => c.slug === 'resep')?.id ?? ''
    AUTHOR = (await db.insert(authors).values({ siteId: SITE, name: 'Redaksi Uji', slug: 'redaksi' }).returning({ id: authors.id }))[0]?.id ?? ''
    MEDIA = (await db.insert(media).values({ siteId: SITE, storageKey: `uji-${run}/foto.webp`, mimeType: 'image/webp', sizeBytes: 1000, width: 10, height: 10 }).returning({ id: media.id }))[0]?.id ?? ''
    TAG = (await db.insert(tags).values({ siteId: SITE, name: 'Pedas', slug: 'pedas' }).returning({ id: tags.id }))[0]?.id ?? ''
    await db.insert(menus).values({ siteId: SITE, location: 'footer', name: 'Menu bawah' })
  })

  afterAll(async () => {
    if (SITE) await db.delete(sites).where(eq(sites.id, SITE))
    await db.$client.end()
  })

  const article = (overrides: Record<string, unknown> = {}) => ({
    title: `Uji ${run}`,
    body: body(),
    categoryId: CAT_SUMATERA,
    authorId: AUTHOR,
    featuredMediaId: MEDIA,
    tagIds: [TAG],
    ...overrides,
  })

  describe('artikel', () => {
    it('buat draf: slug dari judul (unik per site), body_text, revisi 1, belum publik', async () => {
      const a = await editor.createArticle(SITE, article(), USER)
      const b = await editor.createArticle(SITE, article(), USER)
      expect(a.slug).toBe(`uji-${run}`)
      expect(b.slug).toBe(`uji-${run}-2`)
      expect(a).toMatchObject({ status: 'DRAFT', version: 1, publishedAt: null, publicPath: null, tagIds: [TAG] })
      const [row] = await db.select({ bodyText: articles.bodyText }).from(articles).where(eq(articles.id, a.id))
      expect(row?.bodyText).toBe('Isi artikel uji. Bagian')
      expect(await editor.listRevisions(SITE, a.id)).toMatchObject([{ revisionNo: 1, changeNote: 'Dibuat', createdBy: USER }])
      const list = await editor.listArticles(SITE, { q: run, status: 'DRAFT' })
      expect(list.items.map((i) => i.id)).toEqual(expect.arrayContaining([a.id, b.id]))
      expect(list.items[0]).toMatchObject({ category: { id: CAT_SUMATERA, name: 'Sumatera' }, author: { name: 'Redaksi Uji' } })
    })

    it('input tidak valid ditolak dengan field yang jelas', async () => {
      await rejects(editor.createArticle(SITE, article({ title: '' }), USER), 'invalid', 'title')
      await rejects(editor.createArticle(SITE, article({ body: { version: 1, blocks: [{ type: 'carousel' }] } }), USER), 'invalid', 'body.blocks.0.type')
      await rejects(editor.createArticle(SITE, article({ slug: 'Bukan Slug' }), USER), 'invalid', 'slug')
      await rejects(editor.createArticle(SITE, article({ seo: { robots: 'index' } }), USER), 'invalid', 'seo.robots')
      await rejects(editor.createArticle(SITE, article({ extra: 1 }), USER), 'invalid')
      // Slug dipakai artikel lain di site yang sama; slug sama di site lain boleh.
      await editor.createArticle(SITE, article({ slug: `dipakai-${run}` }), USER)
      await rejects(editor.createArticle(SITE, article({ slug: `dipakai-${run}` }), USER), 'invalid', 'slug')
      expect((await editor.createArticle(SITE, article({ slug: 'rendang-padang-empuk' }), USER)).slug).toBe('rendang-padang-empuk')
    })

    it('isolasi site: referensi dan artikel site lain tidak bisa dipakai atau disentuh', async () => {
      await rejects(editor.createArticle(SITE, article({ categoryId: OTHER_CATEGORY }), USER), 'invalid', 'categoryId')
      await rejects(editor.createArticle(SITE, article({ featuredMediaId: OTHER_MEDIA }), USER), 'invalid', 'featuredMediaId')
      await rejects(editor.createArticle(SITE, article({ tagIds: [OTHER_TAG] }), USER), 'invalid', 'tagIds')
      await rejects(editor.createArticle(SITE, article({ body: { version: 1, blocks: [{ type: 'image', mediaId: OTHER_MEDIA }] } }), USER), 'invalid', 'body')
      await rejects(editor.createArticle(SITE, article({ seo: { og_image_id: OTHER_MEDIA } }), USER), 'invalid', 'seo.og_image_id')

      const own = await editor.createArticle(SITE, article({ slug: `milik-uji-${run}` }), USER)
      await rejects(editor.getArticle(OTHER, own.id), 'not-found')
      await rejects(editor.updateArticle(OTHER, own.id, article({ categoryId: OTHER_CATEGORY }), 1, USER), 'not-found')
      await rejects(editor.archiveArticle(OTHER, own.id, 1, USER), 'not-found')
      expect((await editor.listArticles(OTHER, { q: run })).items).toEqual([])
      await rejects(editor.getArticle(SITE, 'bukan-uuid'), 'not-found')
    })

    it('ubah: versi naik + revisi baru; versi lama -> conflict', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `versi-${run}` }), USER)
      const b = await editor.updateArticle(SITE, a.id, article({ slug: a.slug, title: 'Judul baru', tagIds: [] }), 1, USER, 'Ganti judul')
      expect(b).toMatchObject({ version: 2, title: 'Judul baru', tagIds: [] })
      await rejects(editor.updateArticle(SITE, a.id, article({ slug: a.slug }), 1, USER), 'conflict')
      expect((await editor.listRevisions(SITE, a.id)).map((r) => [r.revisionNo, r.changeNote])).toEqual([[2, 'Ganti judul'], [1, 'Dibuat']])
    })

    it('panduan serupa pilihan redaksi: urutan disimpan, tidak dikirim = dipertahankan, [] = dikosongkan, masuk revisi', async () => {
      const t1 = await editor.createArticle(SITE, article({ slug: `saran-1-${run}` }), USER)
      const t2 = await editor.createArticle(SITE, article({ slug: `saran-2-${run}` }), USER)
      const a = await editor.createArticle(SITE, article({ slug: `bersaran-${run}`, relatedIds: [t2.id, t1.id] }), USER)
      expect(a.relatedIds).toEqual([t2.id, t1.id])

      const kept = await editor.updateArticle(SITE, a.id, article({ slug: a.slug, title: 'Tanpa relatedIds' }), 1, USER)
      expect(kept.relatedIds).toEqual([t2.id, t1.id])
      const reordered = await editor.updateArticle(SITE, a.id, article({ slug: a.slug, relatedIds: [t1.id] }), 2, USER)
      expect(reordered.relatedIds).toEqual([t1.id])
      const cleared = await editor.updateArticle(SITE, a.id, article({ slug: a.slug, relatedIds: [] }), 3, USER)
      expect(cleared.relatedIds).toEqual([])

      const snapshots = await db.query.articleRevisions.findMany({ where: { articleId: a.id }, orderBy: { revisionNo: 'asc' } })
      expect(snapshots.map((r) => (r.snapshot as { related_ids: string[] }).related_ids)).toEqual([[t2.id, t1.id], [t2.id, t1.id], [t1.id], []])

      // Artikel yang dihapus hilang dari pilihan (ON DELETE CASCADE).
      await editor.updateArticle(SITE, a.id, article({ slug: a.slug, relatedIds: [t1.id, t2.id] }), 4, USER)
      await db.delete(articles).where(eq(articles.id, t1.id))
      expect((await editor.getArticle(SITE, a.id)).relatedIds).toEqual([t2.id])
    })

    it('panduan serupa: artikel site lain, diri sendiri, dobel, atau lebih dari 4 ditolak', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `tolak-saran-${run}` }), USER)
      const others = await Promise.all([1, 2, 3, 4].map((n) => editor.createArticle(SITE, article({ slug: `lain-${n}-${run}` }), USER)))
      await rejects(editor.createArticle(SITE, article({ relatedIds: ['01930000-0000-7000-8000-000000000611'] }), USER), 'invalid', 'relatedIds')
      await rejects(editor.updateArticle(SITE, a.id, article({ slug: a.slug, relatedIds: [a.id] }), 1, USER), 'invalid', 'relatedIds')
      await rejects(editor.updateArticle(SITE, a.id, article({ slug: a.slug, relatedIds: [others[0]!.id, others[0]!.id] }), 1, USER), 'invalid', 'relatedIds')
      await rejects(editor.updateArticle(SITE, a.id, article({ slug: a.slug, relatedIds: [...others.map((o) => o.id), randomUUIDish()] }), 1, USER), 'invalid', 'relatedIds')
      // Gagal = tidak ada yang tersimpan; versi tetap 1.
      expect(await editor.getArticle(SITE, a.id)).toMatchObject({ version: 1, relatedIds: [] })
    })

    it('terbit, lalu slug berubah: redirect 301 dari URL lama, rantai diratakan, path yang terisi lagi dibebaskan', async () => {
      const s1 = `terbit-${run}`
      const s2 = `terbit-baru-${run}`
      const s3 = `terbit-final-${run}`
      const published = { status: 'PUBLISHED', publishedAt: '2026-01-05T03:00:00Z' }
      const a = await editor.createArticle(SITE, article({ slug: s1, ...published }), USER)
      expect(a.publicPath).toBe(`/sumatera/${s1}`)
      expect(await repos.content.getPublishedArticle(SITE, s1)).not.toBeNull()

      const b = await editor.updateArticle(SITE, a.id, article({ slug: s2, ...published }), 1, USER)
      expect(b.publicPath).toBe(`/sumatera/${s2}`)
      expect(await repos.content.findRedirect(SITE, `/sumatera/${s1}`)).toEqual({ toPath: `/sumatera/${s2}`, statusCode: 301 })

      // Kategori ikut berubah: URL berubah, rantai s1 -> s2 menjadi s1 -> s3.
      await editor.updateArticle(SITE, a.id, article({ slug: s3, categoryId: CAT_RESEP, ...published }), 2, USER)
      expect(await repos.content.findRedirect(SITE, `/sumatera/${s1}`)).toEqual({ toPath: `/resep/${s3}`, statusCode: 301 })
      expect(await repos.content.findRedirect(SITE, `/sumatera/${s2}`)).toEqual({ toPath: `/resep/${s3}`, statusCode: 301 })

      // Kembali ke URL pertama: redirect dari URL itu dihapus (kini berisi artikel lagi).
      await editor.updateArticle(SITE, a.id, article({ slug: s1, ...published }), 3, USER)
      expect(await repos.content.findRedirect(SITE, `/sumatera/${s1}`)).toBeNull()
      expect(await repos.content.findRedirect(SITE, `/resep/${s3}`)).toEqual({ toPath: `/sumatera/${s1}`, statusCode: 301 })
    })

    it('draf yang ganti slug tidak membuat redirect; terjadwal belum publik', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `draf-${run}` }), USER)
      await editor.updateArticle(SITE, a.id, article({ slug: `draf-lain-${run}` }), 1, USER)
      expect(await repos.content.findRedirect(SITE, `/sumatera/draf-${run}`)).toBeNull()

      const future = await editor.createArticle(SITE, article({ slug: `jadwal-${run}`, status: 'PUBLISHED', publishedAt: '2099-01-01T00:00:00Z' }), USER)
      expect(future.publicPath).toBeNull()
      expect(await repos.content.getPublishedArticle(SITE, `jadwal-${run}`)).toBeNull()
    })

    it('PUBLISHED tanpa tanggal = sekarang; arsip menyembunyikan dan mencatat revisi', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `arsip-${run}`, status: 'PUBLISHED' }), USER)
      expect(a.publishedAt).toBeInstanceOf(Date)
      expect(a.publicPath).toBe(`/sumatera/arsip-${run}`)
      const archived = await editor.archiveArticle(SITE, a.id, 1, USER)
      expect(archived).toMatchObject({ status: 'ARCHIVED', version: 2, publicPath: null })
      expect(await repos.content.getPublishedArticle(SITE, `arsip-${run}`)).toBeNull()
      expect((await editor.listRevisions(SITE, a.id))[0]).toMatchObject({ revisionNo: 2, changeNote: 'Diarsipkan' })
    })
  })

  describe('perbaikan code review 4.1', () => {
    it('tanggal terbit: tidak dikirim = dipertahankan, null = dikosongkan, PUBLISHED + null = sekarang', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `tanggal-${run}`, status: 'PUBLISHED', publishedAt: '2099-01-01T00:00:00Z' }), USER)
      const kept = await editor.updateArticle(SITE, a.id, article({ slug: a.slug, status: 'DRAFT' }), 1, USER)
      expect(kept.publishedAt?.toISOString()).toBe('2099-01-01T00:00:00.000Z')
      const cleared = await editor.updateArticle(SITE, a.id, article({ slug: a.slug, status: 'DRAFT', publishedAt: null }), 2, USER)
      expect(cleared.publishedAt).toBeNull()
      const now = await editor.updateArticle(SITE, a.id, article({ slug: a.slug, status: 'PUBLISHED', publishedAt: null }), 3, USER)
      expect(now.publicPath).toBe(`/sumatera/tanggal-${run}`)
    })

    it('arsip tidak memvalidasi ulang isi lama (seo longgar tetap bisa diarsipkan)', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `longgar-${run}`, status: 'PUBLISHED' }), USER)
      await db.update(articles).set({ seo: { title: 'Lama', keyLama: true } }).where(eq(articles.id, a.id))
      expect((await editor.archiveArticle(SITE, a.id, 1, USER)).status).toBe('ARCHIVED')
    })

    it('dua simpan bersamaan dengan slug sama: satu berhasil, yang lain galat field slug (bukan error database)', async () => {
      const results = await Promise.allSettled([0, 1, 2].map(() => editor.createArticle(SITE, article({ slug: `balapan-${run}` }), USER)))
      expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
      for (const r of results.filter((x): x is PromiseRejectedResult => x.status === 'rejected')) {
        expect(r.reason).toBeInstanceOf(EditorError)
        expect((r.reason as EditorError).issues.map((i) => i.field)).toEqual(['slug'])
      }
    })

    it('media berdasarkan id: hanya milik site, id tidak valid diabaikan', async () => {
      expect((await editor.listMedia(SITE, { ids: [MEDIA] })).items.map((m) => m.id)).toEqual([MEDIA])
      expect((await editor.listMedia(SITE, { ids: [OTHER_MEDIA, 'bukan-uuid'] })).items).toEqual([])
      expect((await editor.listMedia(SITE, { ids: [] })).items).toEqual([])
    })

    it('gambar OG halaman dari site lain dilaporkan di seo.og_image_id', async () => {
      await rejects(editor.createPage(SITE, { title: 'x', body: body(), seo: { og_image_id: OTHER_MEDIA } }), 'invalid', 'seo.og_image_id')
    })
  })

  describe('tema', () => {
    const theme = (templateKey: string, primary = '#112233') => ({ templateKey, templateVersion: '1.1.0', tokens: { color: { primary } }, options: {}, layouts: { home: [] } })

    it('simpan + aktifkan; ganti template menonaktifkan yang lama; token kedaluwarsa = conflict', async () => {
      const a = await editor.saveTheme(SITE, theme('magazine'), null)
      expect(a).toMatchObject({ templateKey: 'magazine', templateVersion: '1.1.0', isActive: true, layouts: { home: [] } })
      await rejects(editor.saveTheme(SITE, theme('magazine'), null), 'conflict')

      const b = await editor.saveTheme(SITE, theme('news'), null)
      expect(b.isActive).toBe(true)
      const all = await editor.listThemes(SITE)
      expect(all.map((t) => [t.templateKey, t.isActive])).toEqual([['news', true], ['magazine', false]])

      // Kembali ke magazine dengan token yang benar: config lama dipertahankan, lalu diganti.
      const magazine = all.find((t) => t.templateKey === 'magazine')
      const c = await editor.saveTheme(SITE, theme('magazine', '#445566'), magazine?.updatedAt.toISOString() ?? null)
      expect(c).toMatchObject({ isActive: true, tokens: { color: { primary: '#445566' } } })
      await rejects(editor.saveTheme(SITE, theme('magazine'), magazine?.updatedAt.toISOString() ?? null), 'conflict')
      expect((await editor.listThemes(SITE)).filter((t) => t.isActive).map((t) => t.templateKey)).toEqual(['magazine'])
      expect(await editor.listThemes(OTHER)).not.toEqual([])
      expect((await editor.listThemes(OTHER)).some((t) => t.tokens['color'] && (t.tokens['color'] as Record<string, unknown>)['primary'] === '#445566')).toBe(false)
    })
  })

  describe('media', () => {
    const file = (name: string) => ({ storageKey: `uji-${run}/2026/11/${name}.png`, mimeType: 'image/png', sizeBytes: 1234, width: 800, height: 600 })

    it('varian: lebar dicatat saat dibuat, bisa diisi belakangan, ikut dikembalikan saat hapus', async () => {
      const m = await editor.createMedia(SITE, { ...file('varian'), variantWidths: [320, 640] }, { altText: 'Varian' }, USER)
      expect(m.variantWidths).toEqual([320, 640])
      const plain = await editor.createMedia(SITE, file('tanpa-varian'), { altText: 'Asli' }, USER)
      expect(plain.variantWidths).toEqual([])
      await editor.setMediaVariants(SITE, plain.id, [320, 640])
      const [after] = (await editor.listMedia(SITE, { ids: [plain.id] })).items
      expect(after?.variantWidths).toEqual([320, 640])
      expect(await editor.deleteMedia(SITE, m.id, m.updatedAt.toISOString())).toEqual({ storageKey: m.storageKey, variantWidths: [320, 640] })
    })

    it('catat, ubah keterangan, pemakaian menghalangi hapus, lalu hapus', async () => {
      const m = await editor.createMedia(SITE, file('a'), { altText: ' Rendang di piring ', caption: '' }, USER)
      expect(m).toMatchObject({ altText: 'Rendang di piring', caption: null, focalX: 0.5, width: 800 })
      await rejects(editor.createMedia(SITE, file('b'), { altText: '' }, USER), 'invalid', 'altText')
      await expect(editor.createMedia(SITE, { ...file('c'), storageKey: 'dapur-nusantara/2026/11/c.png' }, { altText: 'x' }, USER)).rejects.toThrow(/bukan milik site/)

      const u = await editor.updateMedia(SITE, m.id, { altText: 'Rendang', credit: 'Foto: Uji', sourceUrl: 'http://contoh.test/foto', focalX: 0.3, focalY: 0.7 }, m.updatedAt.toISOString())
      expect(u).toMatchObject({ credit: 'Foto: Uji', sourceUrl: 'http://contoh.test/foto', focalX: 0.3, focalY: 0.7 })
      await rejects(editor.updateMedia(SITE, m.id, { altText: 'x', sourceUrl: 'javascript:alert(1)' }, u.updatedAt.toISOString()), 'invalid', 'sourceUrl')
      await rejects(editor.updateMedia(SITE, m.id, { altText: 'x' }, m.updatedAt.toISOString()), 'conflict')
      await rejects(editor.updateMedia(OTHER, m.id, { altText: 'x' }, u.updatedAt.toISOString()), 'not-found')

      // Dipakai sebagai gambar utama, di block gambar, dan sebagai gambar OG.
      const a = await editor.createArticle(SITE, article({ slug: `pakai-media-${run}`, featuredMediaId: null, body: { version: 1, blocks: [{ type: 'image', mediaId: m.id }] }, seo: { og_image_id: m.id } }), USER)
      expect(await editor.mediaUsage(SITE, m.id)).toEqual([`artikel "${a.title}"`])
      await rejects(editor.deleteMedia(SITE, m.id, u.updatedAt.toISOString()), 'invalid')

      await editor.archiveArticle(SITE, a.id, 1, USER) // arsip tetap memakai media
      await db.delete(articles).where(eq(articles.id, a.id))
      expect(await editor.mediaUsage(SITE, m.id)).toEqual([])
      expect(await editor.deleteMedia(SITE, m.id, u.updatedAt.toISOString())).toEqual({ storageKey: file('a').storageKey, variantWidths: [] })
      expect((await editor.listMedia(SITE, { ids: [m.id] })).items).toEqual([])
    })

    it('hapus menunggu simpan yang sedang memakai media, lalu menolak (code review M4)', async () => {
      const m = await editor.createMedia(SITE, file('race'), { altText: 'Balapan' }, USER)
      const a = await editor.createArticle(SITE, article({ slug: `hapus-media-${run}`, featuredMediaId: null }), USER)
      let deleting: Promise<unknown> | null = null
      // Tiru transaksi simpan: kunci media (seperti ensureOwned), hapus mulai
      // dan harus menunggu, baru kemudian artikel memakai media itu.
      await db.transaction(async (tx) => {
        await tx.select({ id: media.id }).from(media).where(eq(media.id, m.id)).for('share')
        deleting = editor.deleteMedia(SITE, m.id, m.updatedAt.toISOString()).then(() => null, (e: unknown) => e)
        await new Promise((resolve) => setTimeout(resolve, 300))
        await tx.update(articles).set({ featuredMediaId: m.id }).where(eq(articles.id, a.id))
      })
      const error = await deleting
      expect(error).toBeInstanceOf(EditorError)
      expect((error as unknown as EditorError).kind).toBe('invalid')
      await db.delete(articles).where(eq(articles.id, a.id))
      await editor.deleteMedia(SITE, m.id, m.updatedAt.toISOString())
    })
  })

  describe('halaman', () => {
    it('buat, ubah slug halaman terbit -> redirect; updatedAt lama -> conflict', async () => {
      const p = await editor.createPage(SITE, { title: `Halaman ${run}`, slug: `hal-${run}`, body: body(), status: 'PUBLISHED' })
      const q = await editor.updatePage(SITE, p.id, { title: p.title, slug: `hal-baru-${run}`, body: body('Ubah'), status: 'PUBLISHED' }, p.updatedAt.toISOString())
      expect(q.slug).toBe(`hal-baru-${run}`)
      expect(await repos.content.findRedirect(SITE, `/p/hal-${run}`)).toEqual({ toPath: `/p/hal-baru-${run}`, statusCode: 301 })
      await rejects(editor.updatePage(SITE, p.id, { title: 'x', body: body(), status: 'DRAFT' }, p.updatedAt.toISOString()), 'conflict')
      await rejects(editor.updatePage(OTHER, p.id, { title: 'x', body: body() }, q.updatedAt.toISOString()), 'not-found')
    })
  })

  describe('kategori', () => {
    it('induk bertingkat, siklus ditolak, slug cadangan ditolak, ganti slug -> redirect', async () => {
      const parent = await editor.createCategory(SITE, { name: `Induk ${run}` })
      const child = await editor.createCategory(SITE, { name: 'Anak', slug: `anak-${run}`, parentId: parent.id })
      expect(child.parentId).toBe(parent.id)
      await rejects(editor.updateCategory(SITE, parent.id, { name: parent.name, parentId: child.id }, parent.updatedAt.toISOString()), 'invalid', 'parentId')
      await rejects(editor.createCategory(SITE, { name: 'Admin', slug: 'admin' }), 'invalid', 'slug')
      await rejects(editor.createCategory(SITE, { name: 'X', parentId: OTHER_CATEGORY }), 'invalid', 'parentId')
      // Nama "Admin" tanpa slug: slug cadangan dilewati, jadi admin-2.
      expect((await editor.createCategory(SITE, { name: 'Admin' })).slug).toBe('admin-2')

      const renamed = await editor.updateCategory(SITE, parent.id, { name: parent.name, slug: `induk-baru-${run}` }, parent.updatedAt.toISOString())
      expect(await repos.content.findRedirect(SITE, `/category/${parent.slug}`)).toEqual({ toPath: `/category/induk-baru-${run}`, statusCode: 301 })
      const hidden = await editor.updateCategory(SITE, parent.id, { name: parent.name, slug: renamed.slug }, renamed.updatedAt.toISOString(), 'HIDDEN')
      expect(hidden.status).toBe('HIDDEN')
    })
  })

  describe('tag', () => {
    it('buat, ubah, hapus dengan token updatedAt', async () => {
      const t = await editor.createTag(SITE, { name: `Tag ${run}` })
      const u = await editor.updateTag(SITE, t.id, { name: 'Tag ganti', slug: `tag-ganti-${run}` }, t.updatedAt.toISOString())
      await rejects(editor.deleteTag(SITE, t.id, t.updatedAt.toISOString()), 'conflict')
      await rejects(editor.deleteTag(OTHER, t.id, u.updatedAt.toISOString()), 'not-found')
      await editor.deleteTag(SITE, t.id, u.updatedAt.toISOString())
      expect((await editor.listTags(SITE)).some((x) => x.id === t.id)).toBe(false)
    })
  })

  describe('menu', () => {
    it('ensureMenu membuat baris menu sekali saja', async () => {
      const location = 'shortcuts'
      await editor.ensureMenu(SITE, location, 'Urusan cepat')
      const first = await editor.getMenu(SITE, location)
      await editor.ensureMenu(SITE, location, 'Nama lain')
      expect(await editor.getMenu(SITE, location)).toEqual(first)
      expect(first).toMatchObject({ location, name: 'Urusan cepat', items: [] })
    })

    it('item menu: target milik site, induk di menu yang sama, tanpa siklus', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `menu-${run}` }), USER)
      const item = await editor.createMenuItem(SITE, 'footer', { label: `${run} artikel`, type: 'ARTICLE', targetId: a.id })
      const sub = await editor.createMenuItem(SITE, 'footer', { label: `${run} sub`, type: 'URL', url: 'https://contoh.id', parentId: item.id })
      expect((await editor.getMenu(SITE, 'footer')).items.map((i) => i.id)).toEqual(expect.arrayContaining([item.id, sub.id]))

      await rejects(editor.createMenuItem(SITE, 'footer', { label: `${run} x`, type: 'CATEGORY', targetId: OTHER_CATEGORY }), 'invalid', 'targetId')
      await rejects(editor.createMenuItem(SITE, 'footer', { label: `${run} x`, type: 'URL', url: 'javascript:alert(1)' }), 'invalid', 'url')
      await rejects(editor.createMenuItem(SITE, 'footer', { label: `${run} x`, type: 'ROUTE', url: '//evil.test' }), 'invalid', 'url')
      await rejects(editor.updateMenuItem(SITE, 'footer', item.id, { label: item.label, type: 'ARTICLE', targetId: a.id, parentId: sub.id }, item.updatedAt.toISOString()), 'invalid', 'parentId')
      await rejects(editor.createMenuItem(SITE, 'tidak-ada', { label: 'x', type: 'ROUTE', url: '/' }), 'not-found')
      await rejects(editor.deleteMenuItem(OTHER, 'footer', item.id, item.updatedAt.toISOString()), 'not-found')

      const renamed = await editor.updateMenuItem(SITE, 'footer', item.id, { label: `${run} ganti`, type: 'ARTICLE', targetId: a.id }, item.updatedAt.toISOString())
      expect(renamed.label).toBe(`${run} ganti`)
      await editor.deleteMenuItem(SITE, 'footer', item.id, renamed.updatedAt.toISOString())
      // Sub-item ikut terhapus (CASCADE).
      expect((await editor.getMenu(SITE, 'footer')).items.some((i) => i.id === sub.id)).toBe(false)
    })
  })

  describe('pengaturan site', () => {
    it('ubah nama, tagline, logo, favicon, SEO bawaan; permalink dan key lain dipertahankan', async () => {
      await db.update(sites).set({ settings: { permalink: '/:year/:slug', social: { x: 'https://x.com/uji' } } }).where(eq(sites.id, SITE))
      const before = await editor.getSiteSettings(SITE)
      expect(before).toMatchObject({ tagline: null, logoMediaId: null, permalink: '/:year/:slug' })
      const after = await editor.updateSiteSettings(SITE, {
        name: ' Site Uji Baru ', tagline: 'Tagline uji', logoMediaId: MEDIA, faviconMediaId: MEDIA,
        seo: { titleTemplate: '%s · Uji', defaultDescription: 'Deskripsi bawaan', defaultOgImageId: MEDIA },
      }, before.updatedAt.toISOString())
      expect(after).toMatchObject({ name: 'Site Uji Baru', tagline: 'Tagline uji', logoMediaId: MEDIA, faviconMediaId: MEDIA, permalink: '/:year/:slug' })
      expect(after.seo).toEqual({ titleTemplate: '%s · Uji', defaultDescription: 'Deskripsi bawaan', defaultOgImageId: MEDIA })
      const [row] = await db.select({ settings: sites.settings }).from(sites).where(eq(sites.id, SITE))
      expect(row?.settings).toMatchObject({ permalink: '/:year/:slug', social: { x: 'https://x.com/uji' } })

      // Dikosongkan: key dibuang, bukan null.
      const cleared = await editor.updateSiteSettings(SITE, { name: 'Site Uji', tagline: '', logoMediaId: null, faviconMediaId: null, seo: {} }, after.updatedAt.toISOString())
      expect(cleared).toMatchObject({ tagline: null, logoMediaId: null, seo: { titleTemplate: null, defaultDescription: null, defaultOgImageId: null } })
      const [row2] = await db.select({ settings: sites.settings }).from(sites).where(eq(sites.id, SITE))
      expect(row2?.settings).not.toHaveProperty('tagline')
      await rejects(editor.updateSiteSettings(SITE, { name: 'x', seo: {} }, after.updatedAt.toISOString()), 'conflict')
    })

    it('iklan AdSense: disimpan, slot kosong dibuang, tidak dikirim = dipertahankan, ID penerbit kosong = iklan mati', async () => {
      const base = { name: 'Site Uji', seo: {} }
      let current = await editor.getSiteSettings(SITE)
      expect(current.ads).toEqual({ adsenseClient: null, slots: { 'in-article': null, 'home-feed': null, listing: null } })
      current = await editor.updateSiteSettings(SITE, {
        ...base, ads: { adsenseClient: 'ca-pub-1234567890123456', slots: { 'in-article': '1234567890', 'home-feed': null, listing: null } },
      }, current.updatedAt.toISOString())
      expect(current.ads).toEqual({ adsenseClient: 'ca-pub-1234567890123456', slots: { 'in-article': '1234567890', 'home-feed': null, listing: null } })
      const [row] = await db.select({ settings: sites.settings }).from(sites).where(eq(sites.id, SITE))
      expect((row?.settings as { ads: unknown }).ads).toEqual({ adsense: { client: 'ca-pub-1234567890123456', slots: { 'in-article': '1234567890' } } })

      current = await editor.updateSiteSettings(SITE, { ...base, tagline: 'Tanpa ads di body' }, current.updatedAt.toISOString())
      expect(current.ads.adsenseClient).toBe('ca-pub-1234567890123456')

      await rejects(editor.updateSiteSettings(SITE, { ...base, ads: { adsenseClient: 'pub-1', slots: {} } }, current.updatedAt.toISOString()), 'invalid', 'ads.adsenseClient')
      await rejects(editor.updateSiteSettings(SITE, { ...base, ads: { adsenseClient: 'ca-pub-1234567890123456', slots: { listing: 'abc' } } }, current.updatedAt.toISOString()), 'invalid', 'ads.slots.listing')

      current = await editor.updateSiteSettings(SITE, { ...base, ads: { adsenseClient: null, slots: { 'in-article': '1234567890' } } }, current.updatedAt.toISOString())
      expect(current.ads).toEqual({ adsenseClient: null, slots: { 'in-article': null, 'home-feed': null, listing: null } })
    })

    it('kosakata tampilan: disimpan, dikosongkan = kembali ke bawaan, tidak dikirim = dipertahankan', async () => {
      const base = { name: 'Site Uji', seo: {} }
      let current = await editor.getSiteSettings(SITE)
      expect(current.labels).toEqual({ search: null, searchPlaceholder: null, archive: null, archiveHint: null })
      expect(current.labelDefaults).toMatchObject({ search: 'Cari artikel', archive: 'Indeks artikel' })
      current = await editor.updateSiteSettings(SITE, {
        ...base, labels: { search: ' Cari resep ', searchPlaceholder: 'Contoh: rendang', archive: '', archiveHint: null },
      }, current.updatedAt.toISOString())
      expect(current.labels).toEqual({ search: 'Cari resep', searchPlaceholder: 'Contoh: rendang', archive: null, archiveHint: null })
      const [row] = await db.select({ settings: sites.settings }).from(sites).where(eq(sites.id, SITE))
      expect((row?.settings as { labels: unknown }).labels).toEqual({ search: 'Cari resep', searchPlaceholder: 'Contoh: rendang' })

      current = await editor.updateSiteSettings(SITE, { ...base, tagline: 'Tanpa labels di body' }, current.updatedAt.toISOString())
      expect(current.labels.search).toBe('Cari resep')

      await rejects(editor.updateSiteSettings(SITE, { ...base, labels: { search: 'x'.repeat(61) } }, current.updatedAt.toISOString()), 'invalid', 'labels.search')

      const reset = await editor.updateSiteSettings(SITE, { ...base, labels: { search: null, searchPlaceholder: null, archive: null, archiveHint: null } }, current.updatedAt.toISOString())
      expect(reset.labels.search).toBeNull()
      const [row2] = await db.select({ settings: sites.settings }).from(sites).where(eq(sites.id, SITE))
      expect(row2?.settings).not.toHaveProperty('labels')
    })

    it('kotak cari: hintTag harus tag milik site, dikosongkan = key dibuang, tidak dikirim = dipertahankan', async () => {
      const base = { name: 'Site Uji', seo: {} }
      let current = await editor.getSiteSettings(SITE)
      expect(current.search).toEqual({ hintTag: null })
      await rejects(editor.updateSiteSettings(SITE, { ...base, search: { hintTag: 'tidak-ada' } }, current.updatedAt.toISOString()), 'invalid', 'search.hintTag')
      await rejects(editor.updateSiteSettings(SITE, { ...base, search: { hintTag: 'Bukan Slug' } }, current.updatedAt.toISOString()), 'invalid', 'search.hintTag')

      current = await editor.updateSiteSettings(SITE, { ...base, search: { hintTag: ' pedas ' } }, current.updatedAt.toISOString())
      expect(current.search).toEqual({ hintTag: 'pedas' })
      current = await editor.updateSiteSettings(SITE, { ...base, tagline: 'Tanpa search di body' }, current.updatedAt.toISOString())
      expect(current.search.hintTag).toBe('pedas')

      current = await editor.updateSiteSettings(SITE, { ...base, search: { hintTag: '' } }, current.updatedAt.toISOString())
      expect(current.search.hintTag).toBeNull()
      const [row] = await db.select({ settings: sites.settings }).from(sites).where(eq(sites.id, SITE))
      expect(row?.settings).not.toHaveProperty('search')
    })

    it.each([
      ['logo milik site lain', { logoMediaId: OTHER_MEDIA }, 'logoMediaId'],
      ['favicon milik site lain', { faviconMediaId: OTHER_MEDIA }, 'faviconMediaId'],
      ['template judul tanpa %s', { seo: { titleTemplate: 'Judul tetap' } }, 'seo.titleTemplate'],
      ['nama kosong', { name: ' ' }, 'name'],
      ['key tak dikenal (permalink)', { permalink: '/:slug' }, ''],
    ])('ditolak: %s', async (_name, override, field) => {
      const current = await editor.getSiteSettings(SITE)
      await rejects(editor.updateSiteSettings(SITE, { name: 'Site Uji', seo: {}, ...override }, current.updatedAt.toISOString()), 'invalid', field)
    })

    it('site lain: tidak ditemukan', async () => {
      await rejects(editor.updateSiteSettings(randomUUIDish(), { name: 'x', seo: {} }, new Date().toISOString()), 'not-found')
    })
  })

  describe('referensi artikel (ADR-010)', () => {
    const refs = [
      { title: 'Sumber utama', url: 'https://contoh.test/a', publisher: 'Contoh' },
      { title: 'Video', url: 'http://contoh.test/v', kind: 'VIDEO' },
    ]

    it('tersimpan berurutan, diganti saat simpan, ikut di revisi dan arsip', async () => {
      const a = await editor.createArticle(SITE, article({ slug: `ref-${run}`, references: refs }), USER)
      expect(a.references).toEqual([
        { title: 'Sumber utama', url: 'https://contoh.test/a', publisher: 'Contoh', kind: 'ARTICLE' },
        { title: 'Video', url: 'http://contoh.test/v', kind: 'VIDEO' },
      ])
      const b = await editor.updateArticle(SITE, a.id, article({ slug: `ref-${run}`, references: [refs[1]] }), a.version, USER)
      expect(b.references.map((r) => r.url)).toEqual(['http://contoh.test/v'])
      const c = await editor.updateArticle(SITE, a.id, article({ slug: `ref-${run}` }), b.version, USER)
      expect(c.references).toEqual([])
      const archived = await editor.archiveArticle(SITE, a.id, c.version, USER)
      expect(archived.references).toEqual([])
    })

    it.each([
      ['URL dobel', [refs[0], { ...refs[0], title: 'Lagi' }], 'references.1.url'],
      ['URL javascript:', [{ title: 'x', url: 'javascript:alert(1)' }], 'references.0.url'],
      ['judul kosong', [{ title: ' ', url: 'https://contoh.test/x' }], 'references.0.title'],
      ['jenis tidak dikenal', [{ title: 'x', url: 'https://contoh.test/x', kind: 'PODCAST' }], 'references.0.kind'],
    ])('ditolak: %s', async (_name, references, field) => {
      await rejects(editor.createArticle(SITE, article({ references }), USER), 'invalid', field)
    })
  })
})
