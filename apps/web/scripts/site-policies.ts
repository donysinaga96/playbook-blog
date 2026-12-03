// Halaman kebijakan (Pedoman Media Siber, Kebijakan Privasi, Disclaimer) dan
// menu footer berkelompok untuk satu site. Teks bersama ada di sini dengan
// nama site dari database; nilai dan kalimat khusus site dibaca dari
// scripts/sites/<kode>/kebijakan.json.
//
//   pnpm --filter @framework/web site:policies --site <kode>
//   produksi: /srv/blog/bin/tools site:policies --site <kode>
//
// Bisa diulang: halaman yang slug-nya sudah ada tidak ditimpa (suntingan admin
// aman), item menu yang sudah ada dipakai ulang. Semua lewat repository editor,
// jalur yang sama dengan layar admin. Konten asli site, bukan data contoh:
// tidak ada --remove.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { createRepositories, EditorError } from '@framework/core'
import { createDatabase, databaseUrlFromEnv, eq, sites } from '@framework/db'
import { z } from 'zod'

const text = z.string().trim().min(1).max(600)
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)

/** Isi scripts/sites/<kode>/kebijakan.json. Halaman yang tidak disebut tidak dibuat. */
const configSchema = z.strictObject({
  /** Alamat email redaksi untuk hak jawab, koreksi, dan pertanyaan privasi. */
  email: z.email(),
  /** Mis. "30 November 2026"; ditulis "Berlaku sejak ..." di akhir halaman. */
  effectiveDate: text,
  /** Site menampilkan iklan Google AdSense (paragraf cookie iklan di privasi dan disclaimer). */
  googleAds: z.boolean(),
  /** Sebagian tulisan disusun dengan bantuan AI lalu diperiksa redaksi. */
  aiAssisted: z.boolean(),
  pages: z.strictObject({
    mediaGuidelines: z.strictObject({
      /** Paragraf setelah pembuka, mis. status site terhadap Dewan Pers. */
      notes: z.array(text).max(5).default([]),
    }).optional(),
    privacy: z.strictObject({}).optional(),
    disclaimer: z.strictObject({
      /** Deskripsi halaman untuk mesin pencari. */
      description: text,
      /** Butir di awal daftar (mis. "bukan situs resmi pemerintah"). */
      first: z.array(text).max(5).default([]),
      /** Pengganti butir "informasi bersifat umum" bila site butuh kalimat sendiri. */
      general: text.optional(),
      /** Butir di akhir daftar (mis. layanan yang tidak disediakan). */
      last: z.array(text).max(5).default([]),
    }).optional(),
  }),
  footer: z.strictObject({
    /** Kolom footer: grup -> slug halaman, berurutan. Grup menunjuk halaman pertamanya. */
    groups: z.array(z.strictObject({ label: z.string().trim().min(1).max(60), slugs: z.array(slug).min(1).max(10) })).max(6),
    /** Tautan lepas tanpa kolom dikumpulkan di kolom ini (mis. "Sumber resmi"); kosong = dibiarkan. */
    looseLinksLabel: z.string().trim().min(1).max(60).optional(),
  }).optional(),
})
type Config = z.output<typeof configSchema>

type Block = Record<string, unknown>
const p = (value: string): Block => ({ type: 'paragraph', text: value })
const h = (value: string): Block => ({ type: 'heading', level: 2, text: value })
const ul = (...items: string[]): Block => ({ type: 'list', style: 'bullet', items })
const link = (url: string, label: string, description?: string): Block => ({ type: 'link', url, label, ...(description ? { description } : {}) })

interface PolicyPage { slug: string; title: string; description: string; blocks: Block[] }

/** Teks bersama semua site; `name` = nama site dari database. */
function policyPages(name: string, config: Config): PolicyPage[] {
  const contact = link(`mailto:${config.email}`, config.email, 'Email redaksi')
  const since = p(`Berlaku sejak ${config.effectiveDate}.`)
  const pages: PolicyPage[] = []
  const { mediaGuidelines, privacy, disclaimer } = config.pages

  if (mediaGuidelines) {
    pages.push({
      slug: 'pedoman-media-siber',
      title: 'Pedoman Media Siber',
      description: `Cara ${name} memverifikasi informasi, memuat ralat, dan melayani hak jawab, mengacu pada Pedoman Pemberitaan Media Siber Dewan Pers.`,
      blocks: [
        p(`${name} mengacu pada Pedoman Pemberitaan Media Siber yang disusun Dewan Pers bersama komunitas pers. Halaman ini menjelaskan cara kami menerapkannya.`),
        ...mediaGuidelines.notes.map(p),
        h('Verifikasi dan keberimbangan'),
        ul(
          'Setiap tulisan disusun dari sumber yang dapat dipercaya, terutama situs dan dokumen resmi, lalu diperiksa redaksi sebelum terbit.',
          'Sumber yang dipakai dicantumkan di bagian "Sumber dan referensi" di akhir tulisan.',
          'Informasi yang belum bisa dipastikan tidak kami terbitkan sebagai fakta.',
        ),
        h('Ralat, koreksi, dan hak jawab'),
        ul(
          'Kesalahan fakta kami perbaiki pada tulisan yang sama. Tulisan yang diperbaiki menampilkan waktu "Diperbarui".',
          'Pihak yang dirugikan oleh sebuah tulisan dapat mengajukan hak jawab atau koreksi lewat email redaksi, dengan menyebut judul atau alamat tulisan dan bagian yang dipersoalkan.',
          'Hak jawab dan koreksi kami tanggapi secepatnya dan dimuat pada tulisan yang bersangkutan.',
        ),
        h('Isi buatan pengguna'),
        p(`${name} saat ini tidak menyediakan kolom komentar atau unggahan pembaca, sehingga semua isi di situs ini menjadi tanggung jawab redaksi.`),
        h('Pencabutan tulisan'),
        p('Tulisan yang sudah terbit tidak dicabut karena alasan penyensoran dari pihak luar. Tulisan dapat dicabut bila menyangkut SARA, kesusilaan, masa depan anak, pengalaman traumatik korban, atau pertimbangan khusus lain dari Dewan Pers. Pencabutan disertai alasan yang diumumkan.'),
        h('Kontak redaksi'),
        contact,
        link('https://dewanpers.or.id', 'Dewan Pers', 'Teks lengkap pedoman dan pengaduan pers'),
        since,
      ],
    })
  }

  if (privacy) {
    pages.push({
      slug: 'kebijakan-privasi',
      title: 'Kebijakan Privasi',
      description: `Data apa yang dicatat saat Anda membaca ${name}${config.googleAds ? ', cookie iklan Google, dan cara menolaknya' : ' dan bagaimana data itu dipakai'}.`,
      blocks: [
        p(`Halaman ini menjelaskan data apa yang dicatat saat Anda membaca ${name} dan bagaimana data itu dipakai.`),
        h('Data yang kami catat'),
        ul(
          `${name} tidak meminta pendaftaran dan tidak memasang cookie sendiri untuk pembaca.`,
          'Server mencatat data teknis setiap permintaan (halaman yang dibuka, waktu, dan status respons) untuk menjaga keamanan dan memperbaiki galat. Catatan ini tidak memuat alamat IP Anda.',
          'Bila Anda mengirim email ke redaksi, alamat email dan isi pesan hanya dipakai untuk menanggapi pesan itu.',
        ),
        ...(config.googleAds
          ? [
              h('Iklan dan cookie pihak ketiga'),
              p(`${name} dapat menampilkan iklan dari Google AdSense. Vendor pihak ketiga, termasuk Google, menggunakan cookie untuk menayangkan iklan berdasarkan kunjungan Anda sebelumnya ke situs ini atau situs lain.`),
              p('Cookie iklan memungkinkan Google dan mitranya menayangkan iklan berdasarkan kunjungan Anda ke situs ini dan/atau situs lain di internet. Anda dapat menolak iklan yang dipersonalisasi lewat Setelan Iklan Google, atau menolak cookie vendor pihak ketiga lewat aboutads.info.'),
              link('https://adssettings.google.com', 'Setelan Iklan Google', 'Atur atau matikan iklan yang dipersonalisasi'),
              link('https://www.aboutads.info/choices', 'aboutads.info', 'Tolak cookie iklan dari vendor pihak ketiga'),
              link('https://policies.google.com/technologies/ads', 'Cara Google memakai cookie iklan'),
            ]
          : []),
        h('Video dan tautan ke situs lain'),
        ul(
          'Video YouTube dimuat lewat mode privasi yang ditingkatkan (youtube-nocookie.com). YouTube baru dapat menyimpan data setelah Anda memutar videonya.',
          'Tombol bagikan WhatsApp dan tautan ke situs lain baru mengirim Anda ke layanan itu saat diketuk. Setelah itu berlaku kebijakan privasi layanan tersebut.',
        ),
        h('Anak-anak'),
        p(`${name} tidak dengan sengaja mengumpulkan data pribadi anak.`),
        h('Perubahan dan kontak'),
        p('Kebijakan ini dapat berubah, misalnya bila ada layanan baru di situs ini. Perubahan dimuat di halaman ini.'),
        contact,
        since,
      ],
    })
  }

  if (disclaimer) {
    pages.push({
      slug: 'disclaimer',
      title: 'Disclaimer',
      description: disclaimer.description,
      blocks: [
        ul(
          ...disclaimer.first,
          disclaimer.general ?? 'Informasi di situs ini bersifat umum dan bukan nasihat profesional. Informasi bisa berubah setelah tulisan terbit; pastikan ke sumber resmi sebelum mengambil keputusan.',
          ...(config.aiAssisted ? ['Sebagian tulisan disusun dengan bantuan kecerdasan buatan (AI), lalu diperiksa redaksi sebelum terbit. Sumbernya tetap dicantumkan di akhir tulisan.'] : []),
          `Tautan ke situs lain disediakan untuk memudahkan. Isi situs tersebut di luar tanggung jawab ${name}.`,
          ...(config.googleAds ? ['Iklan yang tampil disediakan pihak ketiga dan bukan rekomendasi redaksi.'] : []),
          ...disclaimer.last,
        ),
        p('Menemukan informasi yang keliru? Kabari redaksi.'),
        contact,
        since,
      ],
    })
  }
  return pages
}

const { values } = parseArgs({ options: { site: { type: 'string' } } })
const code = values.site?.trim()
if (!code || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(code)) {
  console.error('pemakaian: site:policies --site <kode>   (nilai site di scripts/sites/<kode>/kebijakan.json)')
  process.exit(1)
}
const configPath = join(import.meta.dirname, 'sites', code, 'kebijakan.json')
let config: Config
try {
  config = configSchema.parse(JSON.parse(await readFile(configPath, 'utf8')))
} catch (error) {
  console.error(`[kebijakan] ${configPath}: ${error instanceof z.ZodError ? z.prettifyError(error) : (error as Error).message}`)
  process.exit(1)
}

const db = createDatabase({ connectionString: databaseUrlFromEnv(), max: 1, applicationName: 'site-policies' })
const { editor } = createRepositories(db)
try {
  const [site] = await db.select({ id: sites.id, name: sites.name }).from(sites).where(eq(sites.code, code))
  if (!site) throw new Error(`site ${code} tidak ada`)
  const siteId = site.id
  const pages = policyPages(site.name, config)

  const existing = await editor.listPages(siteId)
  const pageId = new Map(existing.map((pg) => [pg.slug, pg.id]))
  for (const page of pages) {
    if (pageId.has(page.slug)) {
      console.log(`[kebijakan] halaman /${page.slug} sudah ada, tidak diubah`)
      continue
    }
    const created = await editor.createPage(siteId, {
      title: page.title,
      slug: page.slug,
      body: { version: 2, blocks: page.blocks },
      status: 'PUBLISHED',
      seo: { description: page.description },
    })
    pageId.set(created.slug, created.id)
    console.log(`[kebijakan] halaman /${created.slug} dibuat`)
  }

  const groups = config.footer?.groups ?? []
  const items = () => editor.getMenu(siteId, 'footer').then((m) => m.items)
  const fields = (i: Awaited<ReturnType<typeof items>>[number]) => ({
    label: i.label, parentId: i.parentId, type: i.type, targetId: i.targetId, url: i.url,
    openInNewTab: i.openInNewTab, sortOrder: i.sortOrder, isActive: i.isActive,
  })
  const titleOf = (s: string) => pages.find((pg) => pg.slug === s)?.title ?? existing.find((pg) => pg.slug === s)?.title ?? s
  for (const [g, group] of groups.entries()) {
    const firstId = pageId.get(group.slugs[0]!)
    if (!firstId) throw new Error(`halaman ${group.slugs[0]} tidak ada`)
    let parent = (await items()).find((i) => i.parentId === null && i.label === group.label)
    parent ??= await editor.createMenuItem(siteId, 'footer', { label: group.label, type: 'PAGE', targetId: firstId, sortOrder: (g + 1) * 10 })
    for (const [s, pageSlug] of group.slugs.entries()) {
      const targetId = pageId.get(pageSlug)
      if (!targetId) throw new Error(`halaman ${pageSlug} tidak ada`)
      const current = (await items()).find((i) => i.type === 'PAGE' && i.targetId === targetId && i.id !== parent.id)
      if (!current) {
        await editor.createMenuItem(siteId, 'footer', { label: titleOf(pageSlug), parentId: parent.id, type: 'PAGE', targetId, sortOrder: s + 1 })
      } else if (current.parentId !== parent.id || current.sortOrder !== s + 1) {
        await editor.updateMenuItem(siteId, 'footer', current.id, { ...fields(current), parentId: parent.id, sortOrder: s + 1 }, current.updatedAt.toISOString())
      }
    }
  }
  // Tautan lepas tanpa kolom berjudul tampil melayang di desktop; kumpulkan
  // di satu kolom bila site memintanya.
  const looseLabel = config.footer?.looseLinksLabel
  if (looseLabel) {
    const parents = new Set((await items()).filter((i) => i.parentId).map((i) => i.parentId))
    const loose = (await items()).filter((i) => i.parentId === null && !parents.has(i.id) && i.label !== looseLabel)
    if (loose.length > 0) {
      const first = loose[0]!
      let column = (await items()).find((i) => i.parentId === null && i.label === looseLabel)
      column ??= await editor.createMenuItem(siteId, 'footer', { label: looseLabel, type: first.type, targetId: first.targetId, url: first.url, sortOrder: (groups.length + 1) * 10 })
      for (const [n, i] of loose.entries()) {
        await editor.updateMenuItem(siteId, 'footer', i.id, { ...fields(i), parentId: column.id, sortOrder: n + 1 }, i.updatedAt.toISOString())
      }
    }
  }
  for (const i of await items()) console.log(`  ${i.parentId ? '    ' : ''}${i.label} (${i.type})`)
} catch (error) {
  if (error instanceof EditorError) {
    console.error(`[kebijakan] ${error.message}\n  ${error.issues.map((i) => `${i.field}: ${i.message}`).join('\n  ')}`)
    process.exitCode = 1
  } else throw error
} finally {
  await db.$client.end()
}
