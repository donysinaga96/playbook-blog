# ADR-014: Arena latihan soal: halaman `viewKey: practice`, soal di database, pemandu beranimasi di template base

Status: Diterima (8 Des 2026)

## Konteks

Pemilik proyek meminta halaman Latihan CPNS Berita Konoha (`/p/latihan-cpns`)
menjadi interaktif: pembaca berlatih soal SKD (TWK, TIU, TKP) dan SKB, ditemani
pemandu animasi (animated pedagogical agent) yang berbeda untuk setiap jenis
tes. Batasan dari kode yang sudah ada:

- Halaman statis (`pages`) berisi block body yang dirender `BlockRenderer`;
  tidak ada block interaktif. Halaman sudah punya kolom `view_key` untuk varian
  tampilan, bisa diubah dari form admin.
- View model dibangun di Nitro, bukan di Vue (ADR-007). Template hanya merender.
- Semua template memakai komponen base (ADR-005); nama bersama harus netral,
  bukan nama satu site (audit multi-site 3 Des 2026).
- Data khusus satu site yang dibaca kode disimpan sebagai file di
  `apps/web/scripts/sites/<kode>/` (preseden: `agent-spec.json`, D1).

## Keputusan

1. **Varian halaman, bukan block baru.** Page dengan `viewKey = 'practice'`
   mendapat `PageView.practice` (opsional) dan dirender `PracticeArena` di
   template base, di atas block body halaman (block tetap untuk materi dan
   sumber resmi). Admin mengaktifkannya dengan mengisi Varian tampilan
   `practice` di form halaman.
2. **Soal di tabel `practice_questions`** (migration 0009), per site, berstatus
   `DRAFT` / `PUBLISHED` / `ARCHIVED`; hanya `PUBLISHED` yang tampil. Kunci:
   `answer` (huruf) atau `scores` (nilai 1-5 per pilihan, untuk TKP), tepat
   salah satu. Konfigurasi tetap di file
   `apps/web/scripts/sites/<kode>/practice.json` (jenis tes, pemandu, ambang
   batas, jumlah soal per sesi), di-bundle lewat `nitro.serverAssets`. Soal
   masuk lewat `pnpm practice:import` (di VPS: `tools practice:import`), yang
   memvalidasi file utuh dan aman diulang menurut id soal.
3. **Pemandu di base.** Empat karakter ninja chibi orisinal bergaya 3D
   (`bima`, `sena`, `tegar`, `rani`: WebP transparan dua pose dibungkus SVG;
   sampai 10 Des 2026 hewan SVG `komodo`, `owl`, `orangutan`, `anoa`) dengan ekspresi (`idle`, `wave`, `happy`, `sad`,
   `think`) dan mulut bicara selama balon ucapan diketik. Nama, peran, dan
   kalimat pemandu berasal dari bank soal, jadi site lain bisa memakai karakter
   yang sama dengan nama dan nada sendiri. Animasi CSS, mati bila
   `prefers-reduced-motion`; kalimat utuh diumumkan sekali lewat `aria-live`.
4. **Satu sesi acak dikirim bersama view model.** Server mengambil acak
   `sessionSize` soal per jenis tes (SKD mengikuti ujian asli: 30/35/45),
   tanpa API tambahan; HTML halaman sekitar 120 KB sebelum kompresi. Sesi baru
   muncul saat halaman dimuat ulang (setelah TTL cache publik). Pengacakan
   urutan, waktu, dan skor hidup di browser; skor di `localStorage`.
5. **Penilaian latihan proporsional.** Set lebih pendek dari ujian asli, jadi
   ambang batas resmi (mis. TWK 65/150) dibandingkan dalam persen dan selalu
   diberi label "proporsional".

## Alternatif yang ditolak

- **Block body baru `quiz`** (body versi 4): soal bisa disunting dari editor
  admin, tetapi butuh perubahan skema body, editor, kontrak agent, dan
  migrasi tampilan untuk fitur yang hanya dipakai satu halaman. Bisa dipilih
  nanti bila bank soal perlu dikelola non-programmer.
- **Semua soal dalam file JSON** (rancangan pertama, 8 Des 2026): cukup untuk
  50 soal, ditinggalkan hari itu juga atas permintaan pemilik proyek, karena
  soal dari Drive membuat banknya ratusan.
- **API publik per set**: payload awal lebih kecil, tetapi butuh route publik
  baru; belum sepadan.
- **Gambar/animasi pihak ketiga (Lottie, GIF)**: aset tambahan dan lisensi;
  SVG + CSS cukup ringan untuk HP kelas menengah ke bawah.

## Konsekuensi

- Mengubah soal tidak perlu deploy (impor atau SQL). Belum ada layar admin
  untuk meninjau, menyunting, atau menerbitkan soal.
- Soal dari sumber pihak ketiga tidak di-commit (`*.local.json` diabaikan Git
  dan Docker) dan diimpor sebagai `DRAFT` di produksi sampai hak pakai dan
  kuncinya diperiksa.
- Halaman `practice` adalah satu-satunya halaman publik yang beranimasi;
  pengecualian aturan "tanpa animasi" Berita Konoha dicatat di
  [design-system/berita-konoha/pages/latihan-cpns.md](../../design-system/berita-konoha/pages/latihan-cpns.md).
- Fakta di soal TWK/SKB dan ketentuan SKD (jumlah soal, ambang batas) bisa
  berubah setiap tahun; soal bawaan mencantumkan dasar hukumnya (soal impor
  tidak), dan perlu ditinjau saat ketentuan CPNS baru terbit.
- Nilai pilihan TKP adalah perkiraan (redaksi atau sumber impor), bukan kunci
  resmi BKN, dan ditulis begitu di ringkasan set.
