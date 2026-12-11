// Data contoh realistis untuk screenshot beranda civic (M5), HANYA untuk database
// dev lokal sekali pakai (site `beritakonoha` di basis data uji). Jangan dijalankan
// di produksi. Pemakaian:
//   node make-fixtures.mjs <dir-media> <berkas-sql>
// Menulis gambar sampul sintetis (gradasi warna, tanpa teks) ke <dir-media>/beritakonoha/2026/12/
// dan SQL yang mengisi kategori, tag, penulis, artikel (lembar Intinya berstabilo), dan media.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const require = createRequire(new URL('../../../../../apps/web/package.json', import.meta.url))
const sharp = require('sharp')
const [mediaDir, sqlFile] = process.argv.slice(2).map((p) => resolve(p))
/** Site uji harus sudah ada (kode beritakonoha, dibuat dengan `site:create --template civic`). */
const SITE = "(SELECT id FROM sites WHERE code = 'beritakonoha')"
const q = (s) => `'${String(s).replaceAll("'", "''")}'`

const categories = [
  ['berita', 'Berita', null], ['politik-nasional', 'Politik Nasional', 'berita'], ['politik-daerah', 'Politik Daerah', 'berita'],
  ['panduan-layanan', 'Panduan Layanan', null], ['surat-pribadi', 'Dokumen & Surat Pribadi', 'panduan-layanan'], ['perizinan', 'Perizinan', 'panduan-layanan'],
  ['bantuan-sosial', 'Bantuan Sosial', null], ['cpns', 'Info CPNS', null],
]

// [slug, kategori, judul, ringkasan, [label, nilai] | null, unggulan, populer, gambar, hari-lalu, hue]
const articles = [
  ['cara-membuat-skck-online', 'surat-pribadi', 'Cara Membuat SKCK Baru Secara Online, dari Daftar sampai Ambil di Polres', 'Isi data lewat aplikasi, pilih jadwal kedatangan, lalu ambil SKCK dengan membawa dokumen asli. Berikut urutannya.', ['Biaya', 'Rp30.000'], true, true, true, 0, 210],
  ['mengganti-ktp-elektronik-rusak', 'surat-pribadi', 'Syarat Mengganti KTP Elektronik yang Rusak atau Hilang', 'KTP rusak dan hilang diurus dengan syarat yang berbeda. Siapkan dokumen ini sebelum datang ke kantor kependudukan.', ['Biaya', 'Gratis'], false, true, true, 1, 160],
  ['daftar-paspor-online-m-paspor', 'surat-pribadi', 'Daftar Paspor Online lewat Aplikasi M-Paspor: Langkah dan Dokumen', 'Pilih kantor imigrasi, unggah dokumen, dan bayar PNBP sebelum datang untuk wawancara dan foto.', ['Biaya', 'Rp350.000'], false, true, false, 2, 30],
  ['mengaktifkan-kembali-bpjs-kesehatan', 'panduan-layanan', 'Cara Mengaktifkan Kembali BPJS Kesehatan yang Menunggak', 'Kepesertaan bisa aktif kembali setelah tunggakan dilunasi. Cek status lewat aplikasi atau kantor cabang.', ['Cek status', 'Aplikasi Mobile JKN'], false, true, true, 3, 90],
  ['kartu-keluarga-baru-setelah-menikah', 'surat-pribadi', 'Mengurus Kartu Keluarga Baru setelah Menikah', 'Pasangan yang baru menikah perlu memisahkan KK. Dokumen dibawa ke dinas kependudukan setempat.', ['Biaya', 'Gratis'], false, true, false, 4, 260],
  ['nib-usaha-mikro-oss', 'perizinan', 'Mengurus Nomor Induk Berusaha (NIB) untuk Usaha Mikro lewat OSS', 'Pelaku usaha mikro dapat mendaftar NIB tanpa biaya. Siapkan NIK dan data usaha sebelum mulai.', ['Biaya', 'Gratis'], false, false, false, 5, 40],
  ['cek-penerima-pkh-bpnt', 'bantuan-sosial', 'Cara Cek Penerima PKH dan BPNT di Situs Resmi Kemensos', 'Masukkan wilayah dan nama sesuai KTP. Hasil pengecekan menunjukkan status penerima bantuan.', ['Biaya', 'Gratis'], false, false, true, 0, 15],
  ['bansos-tidak-cair-sanggah', 'bantuan-sosial', 'Bansos Tidak Cair? Penyebab Umum dan Cara Mengajukan Sanggahan', 'Data tidak cocok atau belum masuk DTSEN adalah penyebab yang paling sering. Ajukan sanggahan lewat kanal resmi.', ['Ajukan', 'Dinas sosial setempat'], false, false, false, 1, 340],
  ['waspada-penipuan-bansos', 'bantuan-sosial', 'Waspada Penipuan Pendaftaran Bansos Lewat Tautan Palsu', 'Pendaftaran bantuan tidak dipungut biaya dan tidak lewat tautan pesan berantai. Periksa kanal resmi.', null, false, false, true, 2, 350],
  ['syarat-terdaftar-dtsen', 'bantuan-sosial', 'Syarat Terdaftar di DTSEN agar Bisa Menerima Bantuan', 'Data keluarga harus tercatat dan mutakhir. Ketahui cara mengusulkan atau memperbarui data lewat desa.', null, false, false, false, 4, 20],
  ['perbedaan-pkh-bpnt-pip', 'bantuan-sosial', 'Perbedaan PKH, BPNT, dan PIP: Siapa Berhak dan Berapa Nilainya', 'Tiga program bantuan sering tertukar. Tabel ringkas ini membandingkan sasaran dan bentuk bantuannya.', null, false, false, false, 6, 200],
  ['jadwal-seleksi-cpns-2026', 'cpns', 'Jadwal Seleksi CPNS 2026: Tahap Pendaftaran sampai Pengumuman', 'Ikuti pengumuman di portal resmi. Catat tahap, batas unggah dokumen, dan jadwal ujian berbasis komputer.', ['Portal', 'sscasn.bkn.go.id'], false, false, false, 0, 270],
  ['dokumen-pendaftaran-cpns', 'cpns', 'Dokumen Pendaftaran CPNS yang Wajib Disiapkan Sebelum Portal Dibuka', 'Pindai ijazah, transkrip, KTP, dan pasfoto sesuai ukuran. Salah format sering membuat berkas ditolak.', null, false, false, true, 3, 120],
  ['membaca-passing-grade-skd', 'cpns', 'Cara Membaca Ambang Batas SKD CPNS dan Menghitung Skor Latihan', 'Ambang batas berbeda di tiap tes. Latihan membandingkan skor secara proporsional, bukan sebagai ramalan kelulusan.', null, false, false, false, 5, 60],
  ['strategi-belajar-tkp', 'cpns', 'Strategi Belajar Tes Karakteristik Pribadi (TKP) dalam Dua Minggu', 'TKP menilai sikap, bukan benar atau salah. Pelajari pola jawaban dan latihan membaca situasi.', null, false, false, false, 7, 300],
  ['dprd-bahas-anggaran-adminduk', 'politik-daerah', 'DPRD Bahas Anggaran Layanan Dokumen Kependudukan 2027', 'Komisi membahas tambahan anggaran layanan jemput bola untuk warga lanjut usia dan penyandang disabilitas.', null, false, false, false, 0, 330],
  ['layanan-keliling-adminduk-diperpanjang', 'politik-daerah', 'Layanan Keliling Adminduk Diperpanjang sampai Akhir Tahun', 'Warga kecamatan terpencil masih bisa mengurus KTP dan KK tanpa ke ibu kota kabupaten.', null, false, false, true, 1, 80],
  ['penyaluran-bansos-libur-akhir-tahun', 'politik-nasional', 'Pemerintah Pastikan Penyaluran Bansos Tetap Berjalan saat Libur Akhir Tahun', 'Kementerian menyebut jadwal penyaluran tidak bergeser, dengan penyesuaian di sejumlah kantor pos.', null, false, false, false, 1, 220],
  ['revisi-aturan-layanan-publik', 'politik-nasional', 'DPR dan Pemerintah Sepakati Revisi Aturan Standar Layanan Publik', 'Revisi memuat batas waktu layanan dan kanal pengaduan yang seragam di seluruh instansi.', null, false, false, false, 2, 10],
  ['pemkab-luncurkan-kanal-aduan', 'politik-daerah', 'Pemkab Luncurkan Kanal Aduan Layanan Satu Pintu', 'Warga dapat menyampaikan keluhan layanan lewat satu nomor dan satu formulir daring.', null, false, false, false, 3, 190],
  ['aturan-baru-pelayanan-pajak-kendaraan', 'politik-nasional', 'Aturan Baru Pelayanan Pajak Kendaraan Mulai Berlaku di Seluruh Daerah', 'Pembayaran lewat aplikasi kini diakui di semua daerah. Cek ketentuan di samsat setempat.', null, false, false, false, 4, 130],
]

mkdirSync(join(mediaDir, 'beritakonoha/2026/12'), { recursive: true })
const media = []
for (const a of articles) {
  if (!a[7]) continue
  const [slug, , , , , , , , , hue] = a
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 45% 62%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360} 55% 38%)"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/><circle cx="1180" cy="330" r="210" fill="rgb(255 255 255 / .16)"/><rect x="180" y="520" width="760" height="40" rx="6" fill="rgb(255 255 255 / .22)"/><rect x="180" y="600" width="520" height="40" rx="6" fill="rgb(255 255 255 / .16)"/></svg>`
  const key = `beritakonoha/2026/12/${slug}.webp`
  const data = await sharp(Buffer.from(svg)).webp({ quality: 70 }).toBuffer()
  writeFileSync(join(mediaDir, key), data)
  media.push({ slug, key, size: data.length })
}

const sql = []
sql.push('-- Dihasilkan make-fixtures.mjs. HANYA database dev lokal sekali pakai.')
sql.push('BEGIN;')
sql.push(`INSERT INTO authors (site_id, name, slug) VALUES (${SITE}, 'Redaksi Berita Konoha', 'redaksi-berita-konoha') ON CONFLICT DO NOTHING;`)
for (const [slug, name, parent] of categories) {
  sql.push(`INSERT INTO categories (site_id, parent_id, name, slug, sort_order) VALUES (${SITE}, ${parent ? `(SELECT id FROM categories WHERE site_id = ${SITE} AND slug = ${q(parent)})` : 'NULL'}, ${q(name)}, ${q(slug)}, ${categories.findIndex((c) => c[0] === slug)}) ON CONFLICT DO NOTHING;`)
}
sql.push(`INSERT INTO tags (site_id, name, slug) VALUES (${SITE}, 'Urusan populer', 'urusan-populer') ON CONFLICT DO NOTHING;`)
for (const m of media) {
  sql.push(`INSERT INTO media (site_id, storage_key, mime_type, size_bytes, width, height, alt_text) VALUES (${SITE}, ${q(m.key)}, 'image/webp', ${m.size}, 1600, 900, ${q(`Gambar sampul contoh: ${m.slug}`)}) ON CONFLICT DO NOTHING;`)
}
for (const [slug, cat, title, excerpt, fact, featured, popular, image, days] of articles) {
  const blocks = []
  if (fact) blocks.push({ type: 'facts', title: 'Intinya', items: [{ label: fact[0], value: fact[1], highlight: true }, { label: 'Lama', value: 'Satu hari kerja' }], source: { label: 'Situs resmi instansi', url: 'https://www.indonesia.go.id' } })
  blocks.push({ type: 'paragraph', text: excerpt }, { type: 'heading', level: 2, text: 'Langkah mengurus' }, { type: 'list', style: 'numbered', items: ['Siapkan dokumen asli dan fotokopi.', 'Daftar lewat kanal resmi.', 'Datang sesuai jadwal.'] })
  const body = JSON.stringify({ version: 3, blocks })
  sql.push(`INSERT INTO articles (site_id, category_id, author_id, featured_media_id, title, slug, excerpt, body, body_text, status, is_featured, published_at)
SELECT ${SITE}, c.id, (SELECT id FROM authors WHERE site_id = ${SITE} AND slug = 'redaksi-berita-konoha'),
  ${image ? `(SELECT id FROM media WHERE storage_key = ${q(`beritakonoha/2026/12/${slug}.webp`)})` : 'NULL'},
  ${q(title)}, ${q(slug)}, ${q(excerpt)}, ${q(body)}::jsonb, ${q(excerpt)}, 'PUBLISHED', ${featured}, now() - interval '${days} days' - interval '${articles.findIndex((x) => x[0] === slug)} hours'
FROM categories c WHERE c.site_id = ${SITE} AND c.slug = ${q(cat)} ON CONFLICT DO NOTHING;`)
  if (popular) sql.push(`INSERT INTO article_tags (site_id, article_id, tag_id) SELECT ${SITE}, a.id, t.id FROM articles a, tags t WHERE a.site_id = ${SITE} AND a.slug = ${q(slug)} AND t.site_id = ${SITE} AND t.slug = 'urusan-populer' ON CONFLICT DO NOTHING;`)
}
sql.push('COMMIT;')
writeFileSync(sqlFile, `${sql.join('\n')}\n`)
console.log(`${articles.length} artikel, ${media.length} gambar, SQL di ${sqlFile}`)
