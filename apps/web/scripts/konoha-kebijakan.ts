// Halaman kebijakan + menu footer berkelompok untuk Berita Konoha (langkah 4 di
// docs/desain/u3.md). Konten asli site, bukan data contoh: tidak ada --remove.
//
//   pnpm --filter @framework/web konoha:kebijakan
//
// Bisa diulang: halaman yang slug-nya sudah ada tidak ditimpa (suntingan admin
// aman), item menu yang sudah ada dipakai ulang. Semua lewat repository editor,
// jalur yang sama dengan layar admin.
import { createRepositories, EditorError } from '@framework/core'
import { createDatabase, databaseUrlFromEnv, eq, sites } from '@framework/db'

const SITE_CODE = 'beritakonoha'
const EMAIL = 'redaksi@beritakonoha.id'
const BERLAKU = 'Berlaku sejak 30 November 2026.'

type Block = Record<string, unknown>
const p = (text: string): Block => ({ type: 'paragraph', text })
const h = (text: string): Block => ({ type: 'heading', level: 2, text })
const ul = (...items: string[]): Block => ({ type: 'list', style: 'bullet', items })
const link = (url: string, label: string, description?: string): Block => ({ type: 'link', url, label, ...(description ? { description } : {}) })
const contact = link(`mailto:${EMAIL}`, EMAIL, 'Email redaksi')

const PAGES = [
  {
    slug: 'pedoman-media-siber',
    title: 'Pedoman Media Siber',
    description: 'Cara Berita Konoha memverifikasi informasi, memuat ralat, dan melayani hak jawab, mengacu pada Pedoman Pemberitaan Media Siber Dewan Pers.',
    blocks: [
      p('Berita Konoha mengacu pada Pedoman Pemberitaan Media Siber yang disusun Dewan Pers bersama komunitas pers. Halaman ini menjelaskan cara kami menerapkannya.'),
      p('Berita Konoha adalah portal informasi independen dan belum terverifikasi sebagai perusahaan pers oleh Dewan Pers.'),
      h('Verifikasi dan keberimbangan'),
      ul(
        'Setiap tulisan disusun dari sumber yang dapat dipercaya, terutama situs dan dokumen resmi instansi, lalu diperiksa redaksi sebelum terbit.',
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
      p('Berita Konoha saat ini tidak menyediakan kolom komentar atau unggahan pembaca, sehingga semua isi di situs ini menjadi tanggung jawab redaksi.'),
      h('Pencabutan tulisan'),
      p('Tulisan yang sudah terbit tidak dicabut karena alasan penyensoran dari pihak luar. Tulisan dapat dicabut bila menyangkut SARA, kesusilaan, masa depan anak, pengalaman traumatik korban, atau pertimbangan khusus lain dari Dewan Pers. Pencabutan disertai alasan yang diumumkan.'),
      h('Kontak redaksi'),
      contact,
      link('https://dewanpers.or.id', 'Dewan Pers', 'Teks lengkap pedoman dan pengaduan pers'),
      p(BERLAKU),
    ],
  },
  {
    slug: 'kebijakan-privasi',
    title: 'Kebijakan Privasi',
    description: 'Data apa yang dicatat saat Anda membaca Berita Konoha, cookie iklan Google, dan cara menolaknya.',
    blocks: [
      p('Halaman ini menjelaskan data apa yang dicatat saat Anda membaca Berita Konoha dan bagaimana data itu dipakai.'),
      h('Data yang kami catat'),
      ul(
        'Berita Konoha tidak meminta pendaftaran dan tidak memasang cookie sendiri untuk pembaca.',
        'Server mencatat data teknis setiap permintaan (halaman yang dibuka, waktu, dan status respons) untuk menjaga keamanan dan memperbaiki galat. Catatan ini tidak memuat alamat IP Anda.',
        'Bila Anda mengirim email ke redaksi, alamat email dan isi pesan hanya dipakai untuk menanggapi pesan itu.',
      ),
      h('Iklan dan cookie pihak ketiga'),
      p('Berita Konoha dapat menampilkan iklan dari Google AdSense. Vendor pihak ketiga, termasuk Google, menggunakan cookie untuk menayangkan iklan berdasarkan kunjungan Anda sebelumnya ke situs ini atau situs lain.'),
      p('Cookie iklan memungkinkan Google dan mitranya menayangkan iklan berdasarkan kunjungan Anda ke situs ini dan/atau situs lain di internet. Anda dapat menolak iklan yang dipersonalisasi lewat Setelan Iklan Google, atau menolak cookie vendor pihak ketiga lewat aboutads.info.'),
      link('https://adssettings.google.com', 'Setelan Iklan Google', 'Atur atau matikan iklan yang dipersonalisasi'),
      link('https://www.aboutads.info/choices', 'aboutads.info', 'Tolak cookie iklan dari vendor pihak ketiga'),
      link('https://policies.google.com/technologies/ads', 'Cara Google memakai cookie iklan'),
      h('Video dan tautan ke situs lain'),
      ul(
        'Video YouTube dimuat lewat mode privasi yang ditingkatkan (youtube-nocookie.com). YouTube baru dapat menyimpan data setelah Anda memutar videonya.',
        'Tombol bagikan WhatsApp dan tautan ke situs lain baru mengirim Anda ke layanan itu saat diketuk. Setelah itu berlaku kebijakan privasi layanan tersebut.',
      ),
      h('Anak-anak'),
      p('Berita Konoha tidak dengan sengaja mengumpulkan data pribadi anak.'),
      h('Perubahan dan kontak'),
      p('Kebijakan ini dapat berubah, misalnya bila ada layanan baru di situs ini. Perubahan dimuat di halaman ini.'),
      contact,
      p(BERLAKU),
    ],
  },
  {
    slug: 'disclaimer',
    title: 'Disclaimer',
    description: 'Berita Konoha bukan situs resmi pemerintah. Informasi bersifat umum; pastikan selalu ke sumber resmi.',
    blocks: [
      ul(
        'Berita Konoha bukan situs resmi pemerintah dan tidak berafiliasi dengan instansi, partai, atau calon mana pun.',
        'Informasi di situs ini bersifat umum dan bukan nasihat hukum. Aturan, biaya, dan jadwal pemerintah bisa berubah setelah tulisan terbit. Pastikan selalu ke situs atau kantor resmi instansi terkait sebelum mengurus sesuatu.',
        'Sebagian tulisan disusun dengan bantuan kecerdasan buatan (AI), lalu diperiksa redaksi sebelum terbit. Sumbernya tetap dicantumkan di akhir tulisan.',
        'Tautan ke situs lain disediakan untuk memudahkan. Isi situs tersebut di luar tanggung jawab Berita Konoha.',
        'Iklan yang tampil disediakan pihak ketiga dan bukan rekomendasi redaksi.',
        'Berita Konoha tidak melayani pengurusan dokumen, pendaftaran bantuan sosial, atau seleksi CPNS, dan tidak pernah meminta biaya, data pribadi, PIN, atau kode OTP.',
      ),
      p('Menemukan informasi yang keliru? Kabari redaksi.'),
      contact,
      p(BERLAKU),
    ],
  },
]

/** Kolom footer: grup -> slug halaman, berurutan. Grup menunjuk halaman pertamanya. */
const GROUPS = [
  { label: 'Redaksi', slugs: ['tentang-kami', 'kontak'] },
  { label: 'Kebijakan', slugs: ['pedoman-media-siber', 'kebijakan-privasi', 'disclaimer'] },
]

const db = createDatabase({ connectionString: databaseUrlFromEnv(), max: 1, applicationName: 'konoha-kebijakan' })
const { editor } = createRepositories(db)
try {
  const [site] = await db.select({ id: sites.id }).from(sites).where(eq(sites.code, SITE_CODE))
  if (!site) throw new Error(`site ${SITE_CODE} tidak ada`)
  const siteId = site.id

  const existing = await editor.listPages(siteId)
  const pageId = new Map(existing.map((pg) => [pg.slug, pg.id]))
  for (const page of PAGES) {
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

  const items = () => editor.getMenu(siteId, 'footer').then((m) => m.items)
  const fields = (i: Awaited<ReturnType<typeof items>>[number]) => ({
    label: i.label, parentId: i.parentId, type: i.type, targetId: i.targetId, url: i.url,
    openInNewTab: i.openInNewTab, sortOrder: i.sortOrder, isActive: i.isActive,
  })
  for (const [g, group] of GROUPS.entries()) {
    const firstId = pageId.get(group.slugs[0]!)
    if (!firstId) throw new Error(`halaman ${group.slugs[0]} tidak ada`)
    let parent = (await items()).find((i) => i.parentId === null && i.label === group.label)
    parent ??= await editor.createMenuItem(siteId, 'footer', { label: group.label, type: 'PAGE', targetId: firstId, sortOrder: (g + 1) * 10 })
    for (const [s, slug] of group.slugs.entries()) {
      const targetId = pageId.get(slug)
      if (!targetId) throw new Error(`halaman ${slug} tidak ada`)
      const current = (await items()).find((i) => i.type === 'PAGE' && i.targetId === targetId && i.id !== parent.id)
      if (!current) {
        await editor.createMenuItem(siteId, 'footer', { label: PAGES.find((pg) => pg.slug === slug)?.title ?? slug, parentId: parent.id, type: 'PAGE', targetId, sortOrder: s + 1 })
      } else if (current.parentId !== parent.id || current.sortOrder !== s + 1) {
        await editor.updateMenuItem(siteId, 'footer', current.id, { ...fields(current), parentId: parent.id, sortOrder: s + 1 }, current.updatedAt.toISOString())
      }
    }
  }
  // Tautan lepas (mis. SSCASN BKN) tanpa kolom berjudul tampil melayang di
  // desktop; kumpulkan di kolom "Sumber resmi".
  const parents = new Set((await items()).filter((i) => i.parentId).map((i) => i.parentId))
  const loose = (await items()).filter((i) => i.parentId === null && !parents.has(i.id) && i.label !== 'Sumber resmi')
  if (loose.length > 0) {
    const first = loose[0]!
    let official = (await items()).find((i) => i.parentId === null && i.label === 'Sumber resmi')
    official ??= await editor.createMenuItem(siteId, 'footer', { label: 'Sumber resmi', type: first.type, targetId: first.targetId, url: first.url, sortOrder: (GROUPS.length + 1) * 10 })
    for (const [n, i] of loose.entries()) {
      await editor.updateMenuItem(siteId, 'footer', i.id, { ...fields(i), parentId: official.id, sortOrder: n + 1 }, i.updatedAt.toISOString())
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
