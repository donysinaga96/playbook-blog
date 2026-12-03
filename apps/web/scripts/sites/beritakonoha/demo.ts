// Konten contoh Berita Konoha (U4): logo + favicon site, foto sampul untuk
// enam artikel [Contoh] yang sudah terbit, dan satu panduan lengkap (paspor)
// yang memakai semua fitur artikel, plus empat artikel pendek. Bukan bagian
// seed. Dipakai di dev, dan di produksi hanya atas keputusan pemilik proyek
// (29 Nov 2026: dipasang di produksi, docs/desain/u4.md).
//
//   pnpm --filter @framework/web demo --site beritakonoha [--user <email>]   pasang (ulang)
//   pnpm --filter @framework/web demo --site beritakonoha --remove           hapus semuanya
//   produksi: /srv/blog/bin/tools demo --site beritakonoha [--user <email>] [--remove]
//
// --user: pembuat konten (created_by); bawaan superadmin pertama. Folder
// cache unduhan bisa dipindah dengan DEMO_CACHE_DIR (bawaan .data/demo-cache).
//
// Foto diunduh dari Wikimedia Commons (lisensi bebas, kredit + tautan sumber
// disimpan di media.credit / media.source_url) lalu disimpan di
// .data/demo-cache, jadi unduhan hanya terjadi sekali. Logo dan ikon diambil
// dari design-system/berita-konoha/logo/.
//
// Panduan paspor memakai: lembar Intinya (biaya distabilo + sumber resmi),
// paragraf, heading 2/3, daftar bullet dan bernomor (langkah), lima gambar
// berketerangan, kutipan, embed YouTube (kanal resmi Kantor Imigrasi
// Banggai), block tautan, referensi, tag, panduan serupa pilihan redaksi,
// SEO + gambar OG, featured (artikel utama beranda).
//
// Sebelum `pnpm check` hapus dulu (`--remove`): snapshot dan test database
// memakai data seed apa adanya.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { bodySchema, createLocalMediaStorage, extractBodyText } from '@framework/core'
import {
  and,
  articleReferences,
  articleRelated,
  articleRevisions,
  articles,
  articleTags,
  authors,
  categories,
  createDatabase,
  databaseUrlFromEnv,
  eq,
  inArray,
  media,
  sites,
  sql,
  tags,
  users,
} from '@framework/db'
import sharp from 'sharp'
import { writeImageVariants } from '../../../server/utils/image-variants'

const SITE_CODE = 'beritakonoha'
const REPO = join(import.meta.dirname, '../../../../..')
const CACHE = process.env['DEMO_CACHE_DIR']?.trim() || join(REPO, '.data/demo-cache')

// Id tetap (awalan ...e0..) agar skrip bisa diulang dan dihapus bersih.
const ID = {
  article: '01930000-0000-7000-8000-0000000e0001',
  author: '01930000-0000-7000-8000-0000000e0002',
  tagPaspor: '01930000-0000-7000-8000-0000000e0003',
  tagImigrasi: '01930000-0000-7000-8000-0000000e0004',
  tagPopuler: '01930000-0000-7000-8000-0000000e0005',
  logo: '01930000-0000-7000-8000-0000000e0010',
  icon: '01930000-0000-7000-8000-0000000e0011',
}

interface Photo {
  id: string
  /** Judul berkas di Wikimedia Commons. */
  file: string
  key: string
  alt: string
  caption: string
  credit: string
  focal?: [number, number]
  /**
   * Grafik lebar berlatar putih yang isinya tersebar ke samping (mis. tiga
   * benda berjajar): diberi pinggiran putih atas-bawah sampai 16:9, supaya
   * potongan 16:9 di sampul artikel dan kartu utama tidak memotong tepi kiri
   * dan kanan. Titik fokus tidak menolong karena tidak ada satu pusat.
   */
  padTo169?: boolean
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file.replaceAll(' ', '_')}`

const PHOTO = {
  paspor: { id: '01930000-0000-7000-8000-0000000e0020', file: 'Indonesian passport types.png', key: 'paspor-jenis', alt: 'Sampul tiga jenis paspor Indonesia: paspor biasa biru muda, paspor dinas biru tua, dan paspor diplomatik hitam', caption: 'Tiga jenis paspor Indonesia. Warga umum memakai paspor biasa (kiri).', credit: 'Amadhannn / Wikimedia Commons (domain publik)', padTo169: true },
  kantor: { id: '01930000-0000-7000-8000-0000000e0021', file: 'Kantor Imigrasi Jakarta Selatan (2024).jpg', key: 'kantor-imigrasi-jaksel', alt: 'Gedung Kantor Imigrasi Jakarta Selatan dengan fasad kuning dan kaca', caption: 'Kantor Imigrasi Jakarta Selatan. Datang sesuai jadwal yang dipilih di M-Paspor.', credit: 'Medelam / Wikimedia Commons (CC BY-SA 4.0)' },
  loket: { id: '01930000-0000-7000-8000-0000000e0022', file: 'Loket Kantor Imigrasi Musi Rawas.jpg', key: 'loket-imigrasi', alt: 'Petugas di loket pelayanan kantor imigrasi dengan layar nomor antrean B 003', caption: 'Loket pemeriksaan berkas. Nomor antrean dipanggil lewat layar di setiap loket.', credit: 'Mesin Antrian Vorsea / Wikimedia Commons (CC BY-SA 4.0)' },
  ruangTunggu: { id: '01930000-0000-7000-8000-0000000e0023', file: 'Ruang Tunggu Kantor Imigrasi Musi Rawas.jpg', key: 'ruang-tunggu-imigrasi', alt: 'Ruang tunggu kantor imigrasi dengan deretan kursi dan pemohon yang mengantre', caption: 'Ruang tunggu. Datang 30 menit sebelum jadwal supaya tidak terburu-buru.', credit: 'Mesin Antrian Vorsea / Wikimedia Commons (CC BY-SA 4.0)' },
  mesinAntrean: { id: '01930000-0000-7000-8000-0000000e0024', file: 'Mesin Antrian Vorsea Kantor Imigrasi Musi Rawas.jpg', key: 'mesin-antrean-imigrasi', alt: 'Mesin pengambil nomor antrean berwarna biru dengan logo imigrasi', caption: 'Ambil nomor antrean di mesin ini setelah menunjukkan bukti jadwal.', credit: 'Mesin Antrian Vorsea / Wikimedia Commons (CC BY-SA 4.0)', focal: [0.5, 0.45] },
  halamanData: { id: '01930000-0000-7000-8000-0000000e0025', file: 'Indonesian passport data page.jpg', key: 'paspor-halaman-data', alt: 'Contoh halaman data paspor Indonesia bertanda SPECIMEN', caption: 'Contoh halaman data paspor. Periksa ejaan nama dan tanggal lahir sebelum meninggalkan loket.', credit: 'Direktorat Jenderal Imigrasi / Wikimedia Commons (domain publik)' },
  kelurahan: { id: '01930000-0000-7000-8000-0000000e0030', file: 'Kantor Kelurahan Dulalowo Timur.jpg', key: 'kantor-kelurahan', alt: 'Kantor kelurahan berdinding krem dengan papan nama dan tiang bendera', caption: 'Surat keterangan domisili diurus di kantor kelurahan atau desa.', credit: 'FahreziJasin / Wikimedia Commons (CC0)' },
  warung: { id: '01930000-0000-7000-8000-0000000e0031', file: 'Warung Kopi.jpg', key: 'warung', alt: 'Pedagang menyiapkan minuman di warung dengan meja penuh lauk dan sate', caption: 'Usaha mikro seperti warung bisa mendaftar NIB tanpa biaya.', credit: 'Bennylin / Wikimedia Commons (CC BY-SA 4.0)' },
  kemensos: { id: '01930000-0000-7000-8000-0000000e0032', file: 'Gedung Kementerian Sosial RI (29891750540).jpg', key: 'gedung-kemensos', alt: 'Gedung Kementerian Sosial di Jakarta dilihat dari atas', caption: 'Gedung Kementerian Sosial di Jakarta.', credit: 'BxHxTxCx / Wikimedia Commons (CC BY-SA 2.0)' },
  bkn: { id: '01930000-0000-7000-8000-0000000e0033', file: 'Badan Kepegawaian Negara - panoramio.jpg', key: 'gerbang-bkn', alt: 'Gerbang kantor Badan Kepegawaian Negara bertuliskan nama lembaga', caption: 'Kantor Badan Kepegawaian Negara, penyelenggara seleksi CPNS.', credit: 'Akhmad Fauzi / Wikimedia Commons (CC BY 3.0)', focal: [0.45, 0.6] },
  dpr: { id: '01930000-0000-7000-8000-0000000e0034', file: 'MPRDPRBuilding.jpg', key: 'gedung-dpr', alt: 'Gedung Nusantara MPR/DPR dengan atap kubah hijau di Senayan', caption: 'Gedung Nusantara di kompleks parlemen Senayan, Jakarta.', credit: 'Davidelit / Wikimedia Commons (domain publik)', focal: [0.5, 0.4] },
  dprd: { id: '01930000-0000-7000-8000-0000000e0035', file: 'Gedung DPRD NTB.jpg', key: 'gedung-dprd-ntb', alt: 'Gedung DPRD Nusa Tenggara Barat beratap limas dengan halaman rumput', caption: 'Gedung DPRD Provinsi Nusa Tenggara Barat.', credit: 'DPRD NTB / Wikimedia Commons (domain publik)' },
  kompleksDpr: { id: '01930000-0000-7000-8000-0000000e0036', file: 'DPR-MPR building complex.jpg', key: 'kompleks-dpr', alt: 'Kompleks parlemen Senayan dengan Gedung Nusantara berkubah hijau dan gedung perkantoran tinggi', caption: 'Kompleks parlemen di Senayan, Jakarta.', credit: 'Puspita Nasution / Wikimedia Commons (CC BY-SA 4.0)' },
  dprdBogor: { id: '01930000-0000-7000-8000-0000000e0037', file: 'Gedung Dprd Kota Bogor.jpg', key: 'gedung-dprd-bogor', alt: 'Pintu masuk Gedung DPRD Kota Bogor dengan atap lengkung dan lambang kota', caption: 'Gedung DPRD Kota Bogor.', credit: 'Ariefhidayat / Wikimedia Commons (CC BY-SA 4.0)' },
  kelurahanLiluwo: { id: '01930000-0000-7000-8000-0000000e0038', file: 'Kantor Kelurahan Liluwo.jpg', key: 'kantor-kelurahan-liluwo', alt: 'Kantor Kelurahan Liluwo dengan pagar putih, papan nama, dan spanduk layanan', caption: 'Usulan penerima bantuan bisa diajukan lewat kelurahan atau desa.', credit: 'FahreziJasin / Wikimedia Commons (CC0)' },
  bknPusat: { id: '01930000-0000-7000-8000-0000000e0039', file: 'Gedung Kantor Pusat Badan Kepegawaian Negara (BKN, 2021).jpg', key: 'gedung-bkn-pusat', alt: 'Gedung kantor pusat Badan Kepegawaian Negara berlapis kaca biru dengan pohon palem di depannya', caption: 'Kantor pusat Badan Kepegawaian Negara di Jakarta.', credit: 'Badan Kepegawaian Negara / Wikimedia Commons (domain publik)' },
} satisfies Record<string, Photo>
const PHOTOS: Photo[] = Object.values(PHOTO)

/** Artikel pendek tambahan agar strip rubrik di beranda terisi. */
interface ShortArticle {
  id: string
  categorySlug: string
  photo: Photo
  hoursAgo: number
  title: string
  slug: string
  excerpt: string
  blocks: unknown[]
}
const SHORT: ShortArticle[] = [
  {
    id: '01930000-0000-7000-8000-0000000e0101',
    categorySlug: 'politik-nasional',
    photo: PHOTO.kompleksDpr,
    hoursAgo: 26,
    title: '[Contoh] Mengenal Prolegnas, daftar RUU yang akan dibahas DPR',
    slug: 'contoh-mengenal-prolegnas',
    excerpt: 'Tidak semua rancangan undang-undang langsung dibahas. Yang masuk Prolegnas prioritas tahunan punya peluang paling besar disahkan.',
    blocks: [
      { type: 'paragraph', text: 'Program Legislasi Nasional (Prolegnas) adalah daftar rancangan undang-undang (RUU) yang direncanakan untuk dibahas. Daftar ini disusun bersama oleh DPR, pemerintah, dan DPD.' },
      { type: 'heading', level: 2, text: 'Dua jenis daftar' },
      { type: 'list', style: 'bullet', items: ['Prolegnas jangka menengah: rencana untuk lima tahun masa jabatan DPR.', 'Prolegnas prioritas tahunan: RUU yang ditargetkan selesai dibahas tahun itu.'] },
      { type: 'paragraph', text: 'RUU di luar Prolegnas tetap bisa dibahas dalam keadaan tertentu, misalnya untuk menindaklanjuti putusan Mahkamah Konstitusi.' },
      { type: 'paragraph', text: 'Ketentuan bisa berubah. Cek daftar terbaru di situs resmi DPR sebelum mengutip.' },
    ],
  },
  {
    id: '01930000-0000-7000-8000-0000000e0102',
    categorySlug: 'politik-daerah',
    photo: PHOTO.dprdBogor,
    hoursAgo: 30,
    title: '[Contoh] Tiga cara menyampaikan aspirasi warga ke DPRD',
    slug: 'contoh-cara-menyampaikan-aspirasi-ke-dprd',
    excerpt: 'Lewat reses anggota dewan, rapat dengar pendapat, atau surat resmi ke sekretariat DPRD.',
    blocks: [
      { type: 'paragraph', text: 'DPRD mewakili warga di tingkat provinsi, kabupaten, dan kota. Usulan soal jalan rusak, layanan puskesmas, atau aturan daerah bisa disampaikan langsung ke anggotanya.' },
      { type: 'list', style: 'numbered', items: ['Datang ke pertemuan reses, saat anggota DPRD turun ke daerah pemilihannya.', 'Ajukan rapat dengar pendapat lewat sekretariat DPRD, biasanya untuk kelompok warga atau organisasi.', 'Kirim surat resmi ke pimpinan DPRD melalui sekretariat, dengan tembusan ke komisi yang membidangi.'] },
      { type: 'paragraph', text: 'Sertakan data pendukung seperti foto, lokasi, dan jumlah warga terdampak. Usulan yang jelas lebih mudah ditindaklanjuti.' },
    ],
  },
  {
    id: '01930000-0000-7000-8000-0000000e0103',
    categorySlug: 'bantuan-sosial',
    photo: PHOTO.kelurahanLiluwo,
    hoursAgo: 50,
    title: '[Contoh] Belum terdaftar bansos? Begini cara mengajukan usulan',
    slug: 'contoh-cara-mengajukan-usulan-penerima-bansos',
    excerpt: 'Usulan diajukan lewat desa atau kelurahan, lalu diverifikasi sebelum masuk data penerima.',
    blocks: [
      { type: 'facts', items: [{ label: 'Biaya', value: 'Gratis', highlight: true }, { label: 'Daftar', value: 'Kantor desa atau kelurahan' }, { label: 'Bawa', value: 'KTP-el dan Kartu Keluarga' }] },
      { type: 'paragraph', text: 'Warga yang merasa layak menerima bantuan sosial tetapi belum terdaftar bisa mengajukan usulan. Usulan dibahas di musyawarah desa atau kelurahan, lalu diverifikasi oleh dinas sosial setempat.' },
      { type: 'list', style: 'numbered', items: ['Datang ke kantor desa atau kelurahan dengan membawa KTP-el dan Kartu Keluarga.', 'Sampaikan kondisi ekonomi keluarga kepada petugas.', 'Tunggu hasil musyawarah dan verifikasi, lalu cek status di situs Cek Bansos.'] },
      { type: 'paragraph', text: 'Pengusulan tidak dipungut biaya. Laporkan pihak yang meminta uang untuk memasukkan nama ke daftar penerima.' },
    ],
  },
  {
    id: '01930000-0000-7000-8000-0000000e0104',
    categorySlug: 'cpns',
    photo: PHOTO.bknPusat,
    hoursAgo: 74,
    title: '[Contoh] Dokumen yang biasanya diminta saat daftar CPNS',
    slug: 'contoh-dokumen-daftar-cpns',
    excerpt: 'Siapkan hasil pindai berkas sejak pengumuman keluar, supaya tidak terburu-buru saat portal SSCASN dibuka.',
    blocks: [
      { type: 'paragraph', text: 'Syarat tiap instansi bisa berbeda, tetapi beberapa dokumen hampir selalu diminta saat mendaftar lewat portal SSCASN.' },
      { type: 'list', style: 'bullet', items: ['KTP-el.', 'Ijazah dan transkrip nilai asli yang dipindai.', 'Pas foto terbaru sesuai ketentuan instansi.', 'Surat lamaran dan surat pernyataan bila diminta, ditandatangani sesuai format instansi.'] },
      { type: 'paragraph', text: 'Baca pengumuman instansi yang dituju untuk ukuran file dan format yang diminta. Berkas yang tidak sesuai format adalah penyebab umum gugur di seleksi administrasi.' },
    ],
  },
]

/** Sampul artikel [Contoh] yang sudah ada (slug -> foto). */
const COVERS: Record<string, Photo> = {
  'contoh-cara-mengurus-surat-keterangan-domisili': PHOTO.kelurahan,
  'contoh-mengurus-nib-untuk-usaha-mikro-lewat-oss': PHOTO.warung,
  'contoh-cara-cek-penerima-bantuan-sosial-di-situs-kemensos': PHOTO.kemensos,
  'contoh-mengenal-tiga-materi-skd-cpns': PHOTO.bkn,
  'contoh-alur-pembentukan-undang-undang': PHOTO.dpr,
  'contoh-mengenal-fungsi-dprd': PHOTO.dprd,
}
/** Panduan yang masuk "Urusan paling dicari" (tag urusan-populer). */
const POPULAR = ['contoh-cara-mengurus-surat-keterangan-domisili', 'contoh-mengurus-nib-untuk-usaha-mikro-lewat-oss', 'contoh-cara-cek-penerima-bantuan-sosial-di-situs-kemensos']
const MEDIA_IDS = [ID.logo, ID.icon, ...PHOTOS.map((p) => p.id)]
const SHORT_IDS = SHORT.map((a) => a.id)

const body = bodySchema.parse({
  version: 3,
  blocks: [
    {
      type: 'facts',
      items: [
        { label: 'Biaya', value: 'Rp350.000 (paspor biasa 48 halaman)', note: 'Paspor elektronik Rp650.000. Dibayar lewat kode billing, bukan di loket.', highlight: true },
        { label: 'Daftar', value: 'Aplikasi M-Paspor', note: 'Pilih kantor imigrasi dan jadwal datang.' },
        { label: 'Bawa', value: 'KTP-el, Kartu Keluarga, dan akta kelahiran atau ijazah atau buku nikah', note: 'Semua asli. Fotokopi tidak diperlukan bila berkas sudah diunggah.' },
        { label: 'Lama', value: 'Sekitar 4 hari kerja', note: 'Dihitung setelah wawancara dan pembayaran.' },
      ],
      source: { label: 'Direktorat Jenderal Imigrasi', url: 'https://www.imigrasi.go.id' },
    },
    {
      type: 'paragraph',
      text: 'Sejak antrean dipindah ke aplikasi M-Paspor, membuat paspor tidak lagi berarti datang subuh ke kantor imigrasi. Pendaftaran, unggah berkas, dan pembayaran bisa selesai dari HP. Ke kantor imigrasi cukup sekali untuk foto, sidik jari, dan wawancara.',
    },
    {
      type: 'paragraph',
      text: 'Panduan ini untuk paspor baru warga dewasa. Penggantian paspor yang habis masa berlaku memakai alur yang sama, hanya ditambah paspor lama sebagai berkas.',
    },
    { type: 'heading', level: 2, text: 'Siapkan berkas sebelum mendaftar' },
    {
      type: 'list',
      style: 'bullet',
      items: [
        'KTP elektronik yang masih berlaku.',
        'Kartu Keluarga terbaru.',
        'Salah satu: akta kelahiran, ijazah, buku nikah, atau surat baptis yang memuat nama, tempat dan tanggal lahir, serta nama orang tua.',
        'Foto atau hasil pindai berkas di atas, jelas dan tidak terpotong, untuk diunggah ke aplikasi.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Nama di semua berkas harus sama persis. Bila ada beda ejaan, misalnya "Muhamad" di KTP dan "Muhammad" di ijazah, urus perbaikan di Dukcapil lebih dulu supaya permohonan tidak ditolak saat wawancara.',
    },
    { type: 'heading', level: 2, text: 'Langkah daftar lewat M-Paspor' },
    {
      type: 'list',
      style: 'numbered',
      items: [
        'Unduh aplikasi M-Paspor dari Play Store atau App Store, lalu daftar akun dengan email yang aktif.',
        'Pilih Permohonan Paspor Baru, lalu isi data diri sesuai KTP.',
        'Unggah foto KTP, Kartu Keluarga, dan akta kelahiran atau ijazah.',
        'Pilih kantor imigrasi terdekat dan jadwal kedatangan yang masih kosong.',
        'Bayar biaya paspor dengan kode billing lewat bank, kantor pos, atau dompet digital sebelum batas waktu di aplikasi.',
        'Simpan bukti jadwal dan bukti bayar. Keduanya ditunjukkan saat datang.',
      ],
    },
    { type: 'paragraph', text: 'Video singkat dari Kantor Imigrasi Banggai tentang aplikasi M-Paspor:' },
    { type: 'embed', provider: 'youtube', url: 'https://www.youtube.com/watch?v=wm1hekT1Ywo' },
    { type: 'heading', level: 2, text: 'Hari datang ke kantor imigrasi' },
    { type: 'image', mediaId: PHOTO.kantor.id },
    {
      type: 'paragraph',
      text: 'Datang sekitar 30 menit sebelum jam di bukti jadwal. Pakai baju berkerah dan berwarna selain putih, karena foto paspor memakai latar putih.',
    },
    { type: 'heading', level: 3, text: 'Ambil nomor antrean' },
    { type: 'image', mediaId: PHOTO.mesinAntrean.id },
    {
      type: 'paragraph',
      text: 'Tunjukkan bukti jadwal di meja informasi, lalu ambil nomor antrean. Tunggu nomor dipanggil di layar ruang tunggu.',
    },
    { type: 'image', mediaId: PHOTO.ruangTunggu.id },
    { type: 'heading', level: 3, text: 'Pemeriksaan berkas, foto, dan wawancara' },
    { type: 'image', mediaId: PHOTO.loket.id },
    {
      type: 'paragraph',
      text: 'Di loket, petugas mencocokkan berkas asli dengan unggahan, mengambil foto dan sidik jari, lalu bertanya singkat soal tujuan ke luar negeri. Jawab sesuai rencana: wisata, ibadah, kunjungan keluarga, atau sekolah.',
    },
    {
      type: 'quote',
      text: 'Bawa berkas asli dalam satu map. Sebagian besar permohonan yang tertunda bukan karena syaratnya kurang, tetapi karena satu berkas tertinggal di rumah.',
      cite: 'Catatan redaksi Berita Konoha',
    },
    { type: 'heading', level: 2, text: 'Paspor biasa atau elektronik?' },
    {
      type: 'list',
      style: 'bullet',
      items: [
        'Paspor biasa (Rp350.000): cukup untuk sebagian besar perjalanan, termasuk umrah dan wisata ke negara ASEAN.',
        'Paspor elektronik (Rp650.000): memuat cip data, bisa memakai gerbang otomatis di beberapa bandara, dan memudahkan permohonan visa ke beberapa negara.',
        'Masa berlaku keduanya 10 tahun untuk pemohon dewasa.',
      ],
    },
    { type: 'heading', level: 2, text: 'Setelah paspor jadi' },
    { type: 'image', mediaId: PHOTO.halamanData.id },
    {
      type: 'paragraph',
      text: 'Ambil paspor sesuai tanggal di tanda terima. Pengambilan bisa diwakilkan dengan surat kuasa dan KTP pemohon. Sebelum pulang, cek ejaan nama, tanggal lahir, dan tanda tangan di halaman data.',
    },
    {
      type: 'link',
      url: 'https://www.imigrasi.go.id',
      label: 'Situs resmi Direktorat Jenderal Imigrasi',
      description: 'Informasi terbaru soal biaya, jenis paspor, dan alamat kantor imigrasi.',
    },
    {
      type: 'paragraph',
      text: 'Ketentuan bisa berubah. Cek silang biaya dan syarat di situs resmi imigrasi sebelum mendaftar. Seluruh layanan resmi tidak meminta biaya tambahan di luar kode billing.',
    },
  ],
})

const { values } = parseArgs({ options: { remove: { type: 'boolean', default: false }, user: { type: 'string' } } })
const mediaDir = process.env['MEDIA_DIR']?.trim()
if (!mediaDir) {
  console.error('[demo] MEDIA_DIR belum diatur (lihat .env)')
  process.exit(1)
}
const storage = createLocalMediaStorage(mediaDir)
const db = createDatabase({ connectionString: databaseUrlFromEnv(), max: 1, applicationName: 'demo-konoha' })

const UA = { 'User-Agent': 'blog-framework-demo/1.0 (dev content script)' }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Unduh foto Commons (lebar 1600 px) sekali, simpan di cache sebagai JPEG. */
async function commonsJpeg(photo: Photo): Promise<Buffer> {
  const cached = join(CACHE, `${photo.key}.jpg`)
  try {
    return await readFile(cached)
  } catch {
    // belum ada di cache
  }
  const api = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', titles: `File:${photo.file}`, prop: 'imageinfo', iiprop: 'url', iiurlwidth: '1600' })}`
  for (let attempt = 1; ; attempt++) {
    try {
      const info = (await (await fetch(api, { headers: UA })).json()) as { query: { pages: Record<string, { imageinfo?: { thumburl: string }[] }> } }
      const url = Object.values(info.query.pages)[0]?.imageinfo?.[0]?.thumburl
      if (!url) throw new Error(`berkas ${photo.file} tidak ditemukan di Commons`)
      const res = await fetch(url, { headers: UA })
      if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${url}`)
      const jpeg = await sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
      await mkdir(CACHE, { recursive: true })
      await writeFile(cached, jpeg)
      await sleep(2_000) // sopan ke server Commons
      return jpeg
    } catch (error) {
      if (attempt >= 4) throw error
      console.warn(`[demo] unduh ${photo.file} gagal (${String(error)}), coba lagi`)
      await sleep(10_000 * attempt)
    }
  }
}

/** Tambah pinggiran putih atas-bawah sampai rasio 16:9 (hanya bila gambar lebih lebar dari 16:9). */
async function padTo169(jpeg: Buffer): Promise<Buffer> {
  const { width, height } = await sharp(jpeg).metadata()
  if (!width || !height) return jpeg
  const extra = Math.round((width * 9) / 16) - height
  if (extra <= 0) return jpeg
  const top = Math.floor(extra / 2)
  return sharp(jpeg)
    .extend({ top, bottom: extra - top, background: '#ffffff' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer()
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

async function remove(tx: Tx, siteId: string) {
  await tx.update(sites).set({ logoMediaId: null }).where(and(eq(sites.id, siteId), eq(sites.logoMediaId, ID.logo)))
  await tx.update(sites).set({ faviconMediaId: null }).where(and(eq(sites.id, siteId), eq(sites.faviconMediaId, ID.icon)))
  await tx.update(articles).set({ featuredMediaId: null }).where(and(eq(articles.siteId, siteId), inArray(articles.featuredMediaId, MEDIA_IDS)))
  await tx.delete(articleTags).where(and(eq(articleTags.siteId, siteId), inArray(articleTags.tagId, [ID.tagPaspor, ID.tagImigrasi, ID.tagPopuler])))
  await tx.delete(articles).where(inArray(articles.id, [ID.article, ...SHORT_IDS])) // tag, revisi, referensi, panduan serupa ikut terhapus (CASCADE)
  await tx.delete(authors).where(eq(authors.id, ID.author))
  await tx.delete(tags).where(inArray(tags.id, [ID.tagPaspor, ID.tagImigrasi, ID.tagPopuler]))
  await tx.delete(media).where(inArray(media.id, MEDIA_IDS))
}

try {
  const [site] = await db.select({ id: sites.id }).from(sites).where(eq(sites.code, SITE_CODE)).limit(1)
  if (!site) throw new Error(`site ${SITE_CODE} tidak ada di database ini`)
  const SITE = site.id
  const [creator] = values.user
    ? await db.select({ id: users.id }).from(users).where(eq(users.email, values.user.trim().toLowerCase())).limit(1)
    : await db.select({ id: users.id }).from(users).where(eq(users.isSuperadmin, true)).orderBy(users.createdAt).limit(1)
  if (!creator) throw new Error(values.user ? `user ${values.user} tidak ada` : 'belum ada superadmin (pnpm admin:create --superadmin)')
  const ADMIN_USER = creator.id

  // File ditulis di luar transaksi (sharp + unduhan); baris DB sesudahnya.
  const files = new Map<string, { width: number; height: number; size: number; variants: number[] }>()
  if (!values.remove) {
    for (const photo of PHOTOS) {
      const jpeg = photo.padTo169 ? await padTo169(await commonsJpeg(photo)) : await commonsJpeg(photo)
      const meta = await sharp(jpeg).metadata()
      const storageKey = `${SITE_CODE}/demo/${photo.key}.jpg`
      await storage.put(storageKey, new Uint8Array(jpeg))
      const variants = await writeImageVariants(storage, storageKey, new Uint8Array(jpeg), meta.width ?? null)
      files.set(photo.id, { width: meta.width ?? 1600, height: meta.height ?? 900, size: jpeg.length, variants })
      console.log(`[demo] ${storageKey} ${meta.width}x${meta.height}, varian ${variants.join('/')}`)
    }
    for (const [name, id] of [['logo-terang', ID.logo], ['ikon', ID.icon]] as const) {
      const svg = await readFile(join(REPO, `design-system/berita-konoha/logo/${name}.svg`))
      await storage.put(`${SITE_CODE}/brand/${name}.svg`, new Uint8Array(svg))
      const { width, height } = await sharp(svg).metadata()
      files.set(id, { width: width ?? 64, height: height ?? 64, size: svg.length, variants: [] })
    }
  }

  await db.transaction(async (tx) => {
    await remove(tx, SITE)
    if (values.remove) return

    const file = (id: string) => {
      const f = files.get(id)
      if (!f) throw new Error(`file media ${id} belum ditulis`)
      return f
    }
    await tx.insert(media).values([
      { id: ID.logo, siteId: SITE, storageKey: `${SITE_CODE}/brand/logo-terang.svg`, mimeType: 'image/svg+xml', sizeBytes: file(ID.logo).size, width: file(ID.logo).width, height: file(ID.logo).height, altText: 'Berita Konoha' },
      { id: ID.icon, siteId: SITE, storageKey: `${SITE_CODE}/brand/ikon.svg`, mimeType: 'image/svg+xml', sizeBytes: file(ID.icon).size, width: file(ID.icon).width, height: file(ID.icon).height, altText: 'Berita Konoha' },
      ...PHOTOS.map((p) => ({
        id: p.id,
        siteId: SITE,
        storageKey: `${SITE_CODE}/demo/${p.key}.jpg`,
        mimeType: 'image/jpeg',
        sizeBytes: file(p.id).size,
        width: file(p.id).width,
        height: file(p.id).height,
        altText: p.alt,
        caption: p.caption,
        credit: p.credit,
        sourceUrl: commons(p.file),
        variantWidths: file(p.id).variants,
        ...(p.focal ? { focalX: p.focal[0], focalY: p.focal[1] } : {}),
      })),
    ])
    await tx.update(sites).set({ logoMediaId: ID.logo, faviconMediaId: ID.icon }).where(eq(sites.id, SITE))

    // Sampul artikel [Contoh] yang belum punya gambar.
    for (const [slug, photo] of Object.entries(COVERS)) {
      await tx.update(articles).set({ featuredMediaId: photo.id }).where(and(eq(articles.siteId, SITE), eq(articles.slug, slug), sql`${articles.featuredMediaId} is null`))
    }

    const [category] = await tx.select({ id: categories.id }).from(categories).where(and(eq(categories.siteId, SITE), eq(categories.slug, 'surat-pribadi')))
    if (!category) throw new Error('kategori surat-pribadi tidak ada')

    await tx.insert(authors).values({
      id: ID.author,
      siteId: SITE,
      name: 'Tim Layanan Publik',
      slug: 'tim-layanan-publik',
      bio: 'Menulis panduan mengurus dokumen dan layanan pemerintah langkah demi langkah, dicek dengan situs resmi instansi.',
      avatarMediaId: ID.icon,
      links: {},
    })
    await tx.insert(tags).values([
      { id: ID.tagPaspor, siteId: SITE, name: 'Paspor', slug: 'paspor' },
      { id: ID.tagImigrasi, siteId: SITE, name: 'Imigrasi', slug: 'imigrasi' },
      { id: ID.tagPopuler, siteId: SITE, name: 'Urusan populer', slug: 'urusan-populer' },
    ])

    const hour = 60 * 60 * 1000
    const publishedAt = new Date(Date.now() - 3 * hour)
    const article = {
      id: ID.article,
      siteId: SITE,
      categoryId: category.id,
      authorId: ID.author,
      featuredMediaId: PHOTO.paspor.id,
      title: '[Contoh] Cara membuat paspor lewat M-Paspor, dari daftar sampai paspor jadi',
      slug: 'contoh-cara-membuat-paspor-lewat-m-paspor',
      excerpt: 'Daftar dan bayar dari HP, lalu datang sekali ke kantor imigrasi untuk foto dan wawancara. Ini berkas, biaya, dan urutan langkahnya.',
      body,
      bodyText: extractBodyText(body),
      format: 'STANDARD',
      status: 'PUBLISHED',
      isFeatured: true,
      publishedAt,
      seo: {
        title: 'Cara Membuat Paspor Lewat M-Paspor: Syarat, Biaya, Langkah',
        description: 'Panduan membuat paspor baru lewat aplikasi M-Paspor: berkas yang disiapkan, biaya Rp350.000, langkah daftar, dan yang terjadi di kantor imigrasi.',
        og_image_id: PHOTO.paspor.id,
      },
      attributes: {},
      createdBy: ADMIN_USER,
      updatedBy: ADMIN_USER,
      createdAt: publishedAt,
      updatedAt: publishedAt,
    }
    await tx.insert(articles).values(article)
    const tagIds = [ID.tagPaspor, ID.tagImigrasi, ID.tagPopuler]
    await tx.insert(articleTags).values(tagIds.map((tagId, i) => ({ siteId: SITE, articleId: ID.article, tagId, sortOrder: i })))

    const popular = await tx.select({ id: articles.id }).from(articles).where(and(eq(articles.siteId, SITE), inArray(articles.slug, POPULAR)))
    if (popular.length > 0) {
      await tx.insert(articleTags).values(popular.map((a) => ({ siteId: SITE, articleId: a.id, tagId: ID.tagPopuler, sortOrder: 99 })))
      await tx.insert(articleRelated).values(popular.slice(0, 2).map((a, i) => ({ siteId: SITE, articleId: ID.article, relatedArticleId: a.id, position: i + 1 })))
    }

    await tx.insert(articleReferences).values([
      { siteId: SITE, articleId: ID.article, position: 1, title: 'Direktorat Jenderal Imigrasi', url: 'https://www.imigrasi.go.id', publisher: 'Kementerian Imigrasi dan Pemasyarakatan', kind: 'OTHER' },
      { siteId: SITE, articleId: ID.article, position: 2, title: 'M-Paspor di Google Play', url: 'https://play.google.com/store/apps/details?id=id.go.imigrasi.paspor_online', publisher: 'Direktorat Jenderal Imigrasi', kind: 'OTHER' },
      { siteId: SITE, articleId: ID.article, position: 3, title: 'Download aplikasi M-Paspor sekarang! (video)', url: 'https://www.youtube.com/watch?v=wm1hekT1Ywo', publisher: 'Kantor Imigrasi Banggai', kind: 'VIDEO' },
    ])
    await tx.insert(articleRevisions).values({
      siteId: SITE,
      articleId: ID.article,
      revisionNo: 1,
      snapshot: {
        title: article.title, slug: article.slug, excerpt: article.excerpt, body, category_id: article.categoryId,
        author_id: article.authorId, featured_media_id: article.featuredMediaId, format: article.format,
        seo: article.seo, attributes: article.attributes, tag_ids: tagIds,
      },
      changeNote: 'Konten contoh (demo:konoha)',
      createdBy: ADMIN_USER,
    })

    for (const short of SHORT) {
      const [cat] = await tx.select({ id: categories.id }).from(categories).where(and(eq(categories.siteId, SITE), eq(categories.slug, short.categorySlug)))
      if (!cat) throw new Error(`kategori ${short.categorySlug} tidak ada`)
      const shortBody = bodySchema.parse({ version: 3, blocks: short.blocks })
      const at = new Date(Date.now() - short.hoursAgo * hour)
      await tx.insert(articles).values({
        id: short.id, siteId: SITE, categoryId: cat.id, authorId: ID.author, featuredMediaId: short.photo.id,
        title: short.title, slug: short.slug, excerpt: short.excerpt, body: shortBody, bodyText: extractBodyText(shortBody),
        format: 'STANDARD', status: 'PUBLISHED', isFeatured: false, publishedAt: at, seo: {}, attributes: {},
        createdBy: ADMIN_USER, updatedBy: ADMIN_USER, createdAt: at, updatedAt: at,
      })
      await tx.insert(articleRevisions).values({
        siteId: SITE, articleId: short.id, revisionNo: 1,
        snapshot: { title: short.title, slug: short.slug, excerpt: short.excerpt, body: shortBody, category_id: cat.id, author_id: ID.author, featured_media_id: short.photo.id, format: 'STANDARD', seo: {}, attributes: {}, tag_ids: [] },
        changeNote: 'Konten contoh (demo:konoha)', createdBy: ADMIN_USER,
      })
    }
  })
  console.log(values.remove
    ? '[demo] konten contoh Berita Konoha dihapus (file media di MEDIA_DIR dibiarkan)'
    : '[demo] terpasang: http://beritakonoha.localhost:3000/surat-pribadi/contoh-cara-membuat-paspor-lewat-m-paspor')
} finally {
  await db.$client.end()
}
