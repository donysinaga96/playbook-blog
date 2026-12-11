# FINAL REPORT — Redesign Total BeritaKonoha.id

- **Branch:** `feat/new-ui-ux-redesign` (commit akhir kode: `4e90175`)
- **Tanggal selesai Tahap 8:** 2026-12-11
- **Status Akhir Critic:** **`APPROVED`** (`07-critic-final-approval.md` — 12/12 LULUS, 0 BLOCKER, 0 MAJOR)
- **Status Rilis:** Kode, aset brand/maskot, skrip migrasi, dan pengujian lokal **SELESAI**; aktivasi produksi di VPS (**M10**) berada di luar cakupan sesi lokal dan menunggu eksekusi pemilik/operator.

---

## 1. Audit Situs Awal (`01-discovery-audit.md`, `01-mascot-brand-audit.md`, `01-baseline-qa.md`)

- **Arsitektur awal:** BeritaKonoha memakai `templates/news` + opsi `ornament: 'ticket'`, berbagi template dengan `dapur-nusantara` (`templates/base` juga dipakai `kabar-tekno`). SSR penuh tanpa navigasi SPA (ADR-007), skema URL baku (ADR-006), font self-host + preload, dan `prefetch` dimatikan.
- **Inventaris rute:** Beranda (`/`), artikel (`/:category/:slug`), kategori (`/category/{slug}`), tag (`/tag/{slug}`), penulis (`/author/{slug}`), arsip (`/archive`), cari (`/search`), halaman statis (`/p/{slug}`), dan arena latihan (`/p/latihan-cpns`).
- **Aset maskot & pemandu awal:** 4 pemandu chibi 3D (Kak Bima, Prof. Sena, Mas Tegar, Mbak Rani) berformat WebP 2 pose (`idle`, `happy`) hanya di `/p/latihan-cpns`. Logo lama berupa karcis "BK" generik (`design-system/berita-konoha/logo/`).
- **Baseline QA (`01-baseline-qa.md`):** Tanpa overflow horizontal, namun ditemukan kesenjangan target sentuh < 44 px, ketiadaan cincin fokus konsisten pada beberapa kontrol, dan keterpisahan visual antara portal berita dan arena latihan.

## 2. Masalah yang Diidentifikasi

1. **Beranda tanpa `<h1>`:** `HomeView.vue` di `base` tidak memiliki `<h1>`; judul pertama adalah `<h2>` kotak cari.
2. **Dua bahasa desain terpisah:** Situs utama bergaya "loket kaku" tanpa ilustrasi/animasi, sedangkan `/p/latihan-cpns` memakai pemandu 3D interaktif tanpa jembatan ke artikel atau rubrik CPNS.
3. **Penemuan konten & jalan buntu:** Pencarian kosong dan 404 tidak menawarkan pintu urusan cepat atau rubrik; halaman 404 menampilkan path mentah `<code>`.
4. **Identitas merek belum khas & belum berwajah:** Belum ada maskot resmi yang mengikat web, favicon, OG image, dan media sosial; drift antara `design-system/berita-konoha/MASTER.md` dengan CSS aktual.
5. **Aksesibilitas & detail UI:** Target sentuh < 44 px di paginasi/subkategori/daftar isi/footer/tag, rotasi otomatis kartu mentor di arena, dan ketidakkonsistenan feedback/dialog arena.

## 3. Arah Produk dan Desain Baru (`FINAL-DESIGN-SPEC.md`)

- **Konsep produk — "Map Warga":** Portal panduan layanan publik Indonesia yang jernih dan terpercaya (sudut pandang warga yang menyiapkan berkas), dipadukan dengan identitas halus desa ninja di pinggiran yang tepat (Akademi, pemandu latihan, dan Tetua Desa **Bu Galuh**) tanpa mengaburkan fakta layanan publik.
- **Penanda khas:** Garis ganda biru tua, stabilo kuning (`#ffc93c`) pada fakta kunci, karcis bertakik untuk langkah bernomor, tab map sebagai `<h1>` kategori, tab stabilo "Urusan cepat", tipografi slab `Zilla Slab 700` di atas `Source Sans 3`, serta glif **Ketupat Anyam**.
- **Anti-AI-slop:** Nol gradien dekoratif, nol glassmorphism, nol pill-button berlebihan, nol kartu SaaS, nol chatbot mengambang, dan nol maskot di rubrik berita/politik.

## 4. Arsitektur Informasi Terbaru

- **URL & SEO:** Seluruh rute publik eksisting dipertahankan tanpa redirect baru (`ADR-006`).
- **Lokasi menu baru (`shortcuts` — "Urusan cepat"):** Terdaftar pada manifest `civic` (`menuLocations`), menampung 6–8 pintu layanan utama termasuk tautan wajib ke `/p/latihan-cpns`. Dipakai di beranda, cari kosong, 404, laci menu, dan footer desktop (disembunyikan di footer HP `< 1000 px` sesuai keputusan D5.7).
- **Leksikon bersih:** Istilah anime/fiksi tidak dipakai di konten warga; "Akademi" hanya menjadi eyebrow arena latihan, dan gelar Bu Galuh ("Tetua Desa · tokoh fiksi") dibatasi di halaman Tentang & arena.
- **Jembatan arena ↔ artikel:** Data `practice.promote` memunculkan kartu ajakan latihan di rubrik `cpns` dan di "Langkah berikutnya" pada artikel bertag `skd`/`twk`/`tiu`/`tkp`/`skb` (menaut ke `#set-<key>`), serta `practice.reading` menyiapkan tautan "Pelajari lagi" dari arena ke artikel.

## 5. Dokumentasi Design System (`design-system/berita-konoha/MASTER.md`)

- **Token L1 (`site_themes`):** `color.primary: #0e2f56`, `color.surface: #ffffff`, `color.text: #0f172a`, `color.accent: #ffc93c`, `font.heading: Zilla Slab`, `font.body: Source Sans 3`, `weight.heading: 700`, `radius.card: 2px`.
- **Token L2 (`templates/civic/src/styles/tokens.css`):** `--cv-paper` (`#fff7e4` / `color-mix`), `--cv-board` (`#fff0c8` / `color-mix`), `--cv-ink-soft`, skala huruf cair `--cv-t-display` hingga `--cv-t-small` (minimum 15 px UI/meta, 18–19 px isi), skala spasi `--cv-s-1..9`, tap target `--cv-tap: 2.75rem` (44 px), dan kurva gerak `--cv-dur-*` (menjadi `0ms` pada `prefers-reduced-motion`).
- **Dokumentasi disinkronkan:** `design-system/berita-konoha/MASTER.md` dan `design-system/berita-konoha/pages/latihan-cpns.md` diperbarui agar sesuai implementasi `civic` final.

## 6. Konsep Maskot Final

- **Pilihan disetujui (Hard Gate P1):** **Konsep A — Bu Galuh** (*Tetua Desa · Penjaga Gulungan*), karakter perempuan ±48 tahun yang berwibawa, sabar, dan tegas soal fakta, namun sesekali bernada kering/jenaka tipis di 404.
- **Orisinalitas IP & desain visual:** Vektor bervolume dengan palet navy + emas merek, sanggul rendah di sisi kiri penonton dengan dua helai uban alami dari garis rambut depan (tanpa streak pelipis), dan tabung gulungan bambu bersabuk gesper Ketupat Anyam di punggung. 100% bebas pelat ikat kepala logam, tanda dahi, spiral, maupun simbol anime berhak cipta.
- **Tangga ikon web:** 16–32 px memakai **glif Ketupat Anyam** (`favicon.v1.svg`, `favicon-16.v1.png`, `favicon-32.v1.png`); ≥ 48 px memakai **ikon wajah Bu Galuh** (`icon-180.v1.png`, `icon-192.v1.png`, `icon-512.v1.png`, `icon-maskable-512.v1.png`). Wordmark `BeritaKonoha.id` memakai path Zilla Slab 700 dalam dua varian warna tetap (`wordmark-ink.v1.svg`, `wordmark-light.v1.svg`).

## 7. Sistem Kepribadian dan Ekspresi Maskot

- **10 ekspresi master; 7 state aktif web (`brand.json`):** `welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`, `idle` (masing-masing SVG bust 512×512 dengan viewBox dan titik jangkar identik, 2,6–2,9 KB gzip per file).
- **Pagar redaksional (*Personality Bible*):** Kalimat maksimal 120 karakter, bersumber dari `brand.json`, tanpa sapaan berbasis waktu ("selamat pagi/malam") demi cache CDN, tanpa klaim "situs resmi", dan selalu menunjuk elemen nyata di halaman. Di rubrik serius (`bantuan-sosial`), nada sepenuhnya informatif tanpa humor (`serious`).

## 8. Strategi Penempatan dan Interaksi Maskot

- **Penempatan aktif:**
  - **Beranda (`home`):** Sapaan di papan tugas `.cv-board` setelah Urusan cepat — memakai state `idle` (48 px di `< 1000 px` per Gate S12(b)/M4, 120 px di desktop).
  - **Artikel (`articleNext` / `articleSerious`):** Di blok "Langkah berikutnya" di akhir artikel panduan (`teaching`, atau `serious` untuk `bantuan-sosial`). Tidak tampil di artikel berita/politik (`noMascotCategories`), tidak tampil bila terlalu dekat slot iklan, dan digantikan pemandu latihan jika artikel memuat ajakan latihan.
  - **Cari kosong (`searchEmpty`) & 404 (`notFound`):** `confused` dan `surprised` dengan `loading="eager"`, garis tanah menerus menyatu dengan papan `.cv-board`.
  - **Tentang (`/p/tentang-kami`, `about`):** Potret `idle` dengan keterangan `"Tetua Desa · tokoh fiksi"`.
  - **Arena menu (`arenaMenu`):** `welcoming` (72/120 px) di dalam papan tugas krem di band Akademi, terpisah secara bidang dan skala dari 4 mentor 3D (D5.8/M1: layar hasil hanya menampilkan mentor agar satu suara dan bebas benturan vektor–3D).
- **Ketahanan:** Tanpa `chrome.mascot` → nol DOM & nol request gambar; jika state bust tidak tersedia → tampil papan teks saja tanpa mengganti state lain.

## 9. Halaman yang Diredesign (`templates/civic`)

1. **Kerangka (`CivicLayout`, `CivicHeader`, `MenuDrawer`, `CivicFooter`):** Kop putih dengan glif + wordmark gambar berwarna tetap, tombol ikon 44×44 di `< 400 px` dan tombol teks di `≥ 400 px` (M3), kotak cari terbuka di desktop (`≥ 1000 px`), baris rubrik horizontal bergulir + submenu `<details>` yang menutup saat klik di luar (QA m6), laci modal `<dialog>`, serta footer biru tua bergaris ganda tanpa "Urusan cepat" di HP (M2/D5.7).
2. **Beranda (`HomeView.vue`):** Pembuka kertas krem (`<h1>` nama site kecil + garis ganda + dek Zilla + kotak cari + tab stabilo "Urusan cepat" + sapaan maskot), sorotan lead, panduan pilihan, band latihan (`PracticeCallout`), ledger terbaru bertanggal, rubrik berpasangan, dan tautan arsip.
3. **Artikel (`ArticleView.vue`):** Urutan mobile-first (Intinya bergaris ganda & stabilo di atas lipatan, karcis langkah bernomor, daftar isi inline > 6 item di `<details>`, bilah bagian lengket 44 px + progres baca + dialog TOC tanpa benturan nomor pada penanda aktif, satu tombol Bagikan + Salin tautan `role="status"`, blok "Langkah berikutnya", serta rel meta & rail daftar isi di desktop).
4. **Kategori, Cari, 404, Tag/Penulis/Arsip (`CategoryView`, `SearchView`, `NotFoundView`, `listing.css`):** Tab map sebagai `<h1>` kategori, kartu ajakan latihan di kategori terkait, ledger seragam, paginasi "Halaman X dari Y" di HP, halaman cari kosong dan 404 ber-papan maskot + Urusan cepat + daftar rubrik.
5. **Arena Latihan (`templates/base/src/components/practice/PracticeArena.vue` + `arena.css`):** Satu `<h1>` per tahap, band Akademi menempel langsung di bawah header (n2), kartu ujian berperforasi ber-id `#set-<key>`, briefing berfakta, bilah pemandu 48 px, peta nomor `<details>`, dialog konfirmasi `alertdialog`, satu `aria-live`, hasil skor ber-cap "Latihan" sejajar status di 360 px (n5) dan satu pembicara mentor (M1).

## 10. Interaksi dan Animasi Baru

- **Tab stabilo & kontrol:** Efek tekan mikro dan ekspansi bilah stabilo kiri saat hover (`--cv-dur-micro`).
- **Navigasi baca artikel:** Bilah bagian lengket dengan progres baca berbasis CSS `animation-timeline: scroll(root)` dan dialog `<dialog>` daftar isi dengan manajemen fokus (`Esc` mengembalikan fokus).
- **Salin tautan:** Umpan balik langsung via `role="status"` ("Tautan tersalin").
- **Masuk maskot di artikel:** `IntersectionObserver` sekali jalan (`cv-mascot-in` 260 ms, geser 8 px + opacity) hanya ketika berada di bawah lipatan (D5.6).
- **Reduced motion & tanpa JS:** Seluruh animasi/durasi dinonaktifkan pada `prefers-reduced-motion: reduce`; pencarian (`<details>`), daftar isi inline, navigasi rubrik, dan fallback tautan `#menu-situs` tetap berfungsi tanpa JS.

## 11. Perubahan Arsitektur Teknis

- **Template terisolasi (`ADR-015`):** `templates/civic` mewarisi `templates/base` dengan seluruh selector diawali `.tpl-civic`; `templates/news` dan `templates/magazine` tidak terdampak selain perbaikan aksesibilitas bersama P7 yang disetujui di `templates/base`.
- **Pipeline brand per site (`ADR-016`):** Skema ketat `site-brand-config.ts`, `nitro.serverAssets` memuat `apps/web/scripts/sites/<kode>/brand.json`, middleware mengisi `ChromeView.mascot` dan `ChromeView.brand`, route `/manifest.webmanifest` menjawab 404 untuk site tanpa `brand.json`, serta CLI `pnpm mascot:export` dan `pnpm site:brand` (plus entri `deploy/tools.sh`).
- **Preload font selektif (`apps/web/app/templates.ts`, `PublicPage.vue`, `templates/base/src/fonts.ts`):** Parameter opsional `includeHeading` dan kebijakan `fontPreloadPolicy` per template sehingga fallback m14 hanya berlaku untuk `civic` tanpa memengaruhi template lain.
- **Lokasi menu dinamis (`menuLocations`):** Manifest template mendeklarasikan lokasi menu tambahan (`shortcuts`) yang terbaca di admin menu per request.

## 12. Pertimbangan SEO

- **Hierarki heading:** Beranda kini memiliki satu `<h1>`; seluruh 15 halaman civic terverifikasi tepat satu `<h1>`.
- **Metadata & JSON-LD:** `apps/web/server/utils/site-structured-data.ts` menambahkan `Organization` di beranda, `BreadcrumbList` di artikel & rubrik, dan `publisher.logo` di `Article` khusus untuk site ber-`brand.json`.
- **Ikon & Manifest:** Favicon SVG + PNG 16/32, `apple-touch-icon` 180, `manifest.webmanifest` (192/512/maskable), dan `theme-color` `#0e2f56` hanya dipancarkan untuk site ber-`brand.json`. `noindex` tetap pada `/search` dan 404; `robots.txt` dan `sitemap.xml` tetap 200.

## 13. Pertimbangan Performa

- **Anggaran CSS:** CSS publik bersama terukur **116.012 B / 24.253 B gzip** (di bawah batas 27.871 B); CSS `civic` terpisah di chunk `CivicLayout` (**46.572 B / 8.213 B gzip**), tidak diunduh Dapur Nusantara maupun Kabar Tekno.
- **Pengukuran LCP & CLS 360 px (4G lambat 1,6 Mbps / 150 ms RTT, CPU 4×, median 5 muat dingin):**
  - **Preload m14 diterapkan:** Karena pengukuran awal (preload 57,4 KB) lebih lambat > 5% dibanding `main` (`news`), diterapkan fallback m14 (preload hanya `Source Sans 3 400` = **15.696 B** + `Zilla Slab` `font-display: swap` + `@font-face size-adjust`).
  - **Hasil perbandingan `main` vs `civic` pasca-m14:**
    - **Beranda:** `main` 2938 ms (CLS 0,0028, puncak 0,3573) → `civic` **3111 ms** (+5,89% / +173 ms), CLS **0**.
    - **Artikel:** `main` 3024 ms (CLS 0) → `civic` **3084 ms** (+1,98% / +60 ms), CLS **0**.
    - **Arena:** `main` 3172 ms (CLS 0,3779) → `civic` **3116 ms** (-1,77% / -56 ms), CLS **0,0012**.
  - **Transparansi pengukuran:** Selisih +173 ms pada beranda di preview Nitro lokal dipengaruhi ketiadaan kompresi gzip HTTP pada server Nitro lokal (`CivicLayout.css` mengirim +46 KB mentah di jalur render-blocking, sedangkan di produksi di balik Caddy hanya 8,2 KB gzip).

## 14. Screenshot Halaman Redesign

Tersimpan di `docs/New-UI-UX/deliverables/screenshots/redesigned/` (serta baseline di `screenshots/baseline/` dan perbandingan Dapur/Tekno di `screenshots/m2-sebelum-sesudah.png`). Halaman kunci pasca-perbaikan Tahap 8:
- Beranda: `beranda.{360,375,390,412,768,1280}.fold.png` dan `beranda.{360,768,1280}.png`
- Artikel: `artikel-biasa.{360,375,390,412,1280}.fold.png`, `artikel-biasa.{360,1280}.png`, `daftar-isi.cpns.360.png`
- Rubrik, cari, 404: `rubrik-cpns.360.png`, `cari-kosong.360.png`, `404.360.png`, `404.1280.fold.png`, `submenu.1280.png`
- Arena: `arena.360.fold.png`, `arena.1280.png`, `arena-hasil-lulus-penuh.{360,1280}.png`, `arena-hasil-gagal-penuh.{360,1280}.png`, `arena-hasil-skb.{360,1280}.png`

## 15. Hasil Pengujian QA (`05-qa-report.md` & Verifikasi Tahap 8)

- **Suite otomatis (setelah edit terakhir):**
  - `pnpm test`: **76 file / 947 tes lulus**, 1 dilewati (`tests/ci-guard.test.ts`).
  - `pnpm typecheck`: lulus (`tsc`, `vue-tsc`, `nuxt typecheck`).
  - `pnpm eslint templates tests apps packages`: bersih (0 error).
  - `pnpm --filter @framework/web build`, `smoke` (`503` tanpa DB & `200` multi-host `tekno.localhost=magazine, kuliner.localhost=news, konoha.localhost=civic`), `gate` paralel (240 request, 32 paralel): seluruhnya lulus.
- **Browser & A11y (Tahap 7 + cek ulang Tahap 8):**
  - 0 overflow horizontal di `320/360/375/390/412/768/1280`; 0 gambar rusak pada direktori media QA; 0 galat konsol/jaringan (selain status 404 pada rute 404).
  - axe WCAG 2.2 AA (Tahap 7): 0 pelanggaran serious/critical di 15 halaman civic + laci + dialog + seluruh alur arena; fokus keyboard 3 px dan reduced-motion terverifikasi.
  - Multi-site Dapur Nusantara & Kabar Tekno: nol kebocoran DOM/CSS/asset maskot atau brand; `/manifest.webmanifest` tetap 404 pada site non-brand.

## 16. Penilaian Design Critic (`07-critic-final-approval.md`)

- **Tahap 4 Sign-off:** `APPROVED_WITH_CONDITIONS` (S1–S14, seluruhnya dipenuhi di `FINAL-DESIGN-SPEC.md`).
- **Tahap 7 Live Audit:** `NEEDS_REFINEMENT` (0 BLOCKER, 5 MAJOR: M1–M5, 9 MINOR; skor 10 LULUS, 2 LEMAH).
- **Tahap 8 Final Approval:** **`APPROVED`** — M1–M5 serta opsional `n1, n2, n3, n5, n6` dan `m5, m6` selesai diverifikasi pada screenshot & pengukuran ulang. Skor akhir 12-poin: **12 LULUS · 0 LEMAH · 0 GAGAL**.

## 17. Keterbatasan yang Diketahui (Transparansi)

1. **Lingkungan produksi / VPS belum disentuh:** Seluruh uji browser memakai build produksi lokal dengan Postgres portabel dan data contoh sintetis (sampul gradasi, konten statis contoh). Perangkat HP fisik, Safari/Firefox, pembaca layar nyata, zoom 200%, iklan AdSense nyata, dan Google Rich Results Test belum diuji.
2. **Item minor non-blocking tersisa:** `n4` (ruang kosong kuadran kanan atas hero & bawah papan 404 di 1280 px), `n7` (ritme meta & label 13 px di `tag`/`penulis`), `n8` (target sentuh tautan sekunder 29–32 px, tetap ≥ 24 px WCAG AA), QA `m2` (`h1→h3` di `tag`/`penulis` markup base), QA `m7` (tombol mati tanpa JS di arena), QA `m8` (keluar simulasi tanpa konfirmasi), serta kosmetik akhir breadcrumb artikel HP (`›` setelah induk terakhir ketika `li:last-child` disembunyikan `base.css`).
3. **Prasyarat M10 sebelum/saat aktivasi di VPS (`IMPLEMENTATION-ROADMAP.md` §22.1 & `05-qa-report.md` §4):**
   - Persetujuan pemilik atas diff P7 (`screenshots/m2-sebelum-sesudah.png`) dan peninjauan redaksi atas kalimat di `brand.json`/`practice.json`.
   - Eksekusi `site:brand --site beritakonoha`, unggah OG default (`og-default.v1.png`), isi `settings.seo.defaultDescription`, pastikan halaman kebijakan (`/p/kontak`, `/p/pedoman-media-siber`, `/p/kebijakan-privasi`, `/p/disclaimer`, `/p/tentang-kami`) ada di produksi, jalankan `beranda-civic.sql`, aktifkan `civic` di `site_themes`, isi menu `shortcuts` (termasuk "Latihan CPNS"), isi `practice.reading` di `practice.json` dengan slug artikel terbit, cek artikel produksi untuk duplikasi dek/paragraf 1 (`n9`), serta ukur ulang LCP 360 beranda di balik gzip Caddy produksi.

## 18. Rekomendasi Peningkatan Lanjutan (Pasca-Fase 2)

1. **Rilis & verifikasi M10:** Jalankan runbook `IMPLEMENTATION-ROADMAP.md` §22.1 secara bertahap di VPS, lakukan verifikasi Rich Results Test, dan ukur LCP 360 nyata dengan HTTP/2 + gzip/zstd Caddy aktif.
2. **Penyempurnaan minor UI:** Rapikan komposisi kolom kanan desktop (`n4`), selaraskan meta kartu `tag`/`penulis` (`n7`), hapus `›` trailing di breadcrumb artikel HP ketika judul akhir disembunyikan, dan pertimbangkan opt-in perbaikan `h1→h2` di listing `base`.
3. **Evolusi maskot & aset editorial v2:** Jika di masa depan ingin menyelaraskan gaya visual Bu Galuh menjadi 3D soft-matte vinyl agar satu medium dengan 4 mentor (termasuk mengganti pelat ikat kepala bintang 4 mentor sesuai D0.1) dan meninjau pembaruan ikon/OG, rujuk brief 3D di `FINAL-DESIGN-SPEC.md` §9.2 dan cek PDKI sebelum mengganti avatar media sosial.
4. **Pencarian & konten:** Pertimbangkan peningkatan pencarian prefiks/typo (P9) dan `h1` beranda opt-in untuk template `base` (P8) dalam MR terpisah setelah deploy `civic` stabil.
