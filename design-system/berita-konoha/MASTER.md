# Berita Konoha — Design System (MASTER)

Sumber kebenaran tampilan Berita Konoha. Halaman yang punya aturan sendiri ditulis di `pages/<halaman>.md` dan menimpa aturan di sini.

- Disusun 29 Nov 2026 dengan skill **ui-ux-pro-max** ([nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), 155 ribu bintang, MIT).
- Profil yang dipakai dari data skill: *Government/Public Service* (#13), *Government Portal / Civic Services* (#177), dan *News/Media Platform* (#66). Pasangan huruf yang dipakai: *Corporate Trust* (#16). Aturan UX diambil dari `quick-reference.md`.
- Arah yang dipilih pemilik proyek: **A "Loket"** ([docs/desain/u2.md](../../docs/desain/u2.md)).
- **Revisi U4 (29 Nov 2026):** identitas "karcis antrean" (logo, warna sorotan, Plus Jakarta Sans), tampilan blog yang lebih bergambar, dan perbaikan dari review UI/UX. Rincian dan alasannya: [docs/desain/u4.md](../../docs/desain/u4.md). Bagian di bawah sudah memuat revisi ini.
- Implementasi: [docs/desain/u3.md](../../docs/desain/u3.md). Mockup: [docs/desain/u2/mockup/a2-beranda.html](../../docs/desain/u2/mockup/a2-beranda.html) dan [a2-artikel.html](../../docs/desain/u2/mockup/a2-artikel.html).

## Pembaca dan tugas

- Lebih dari 80% pembaca membuka situs dari HP, kebanyakan Android kelas menengah ke bawah dengan kuota terbatas. Desain dibuat **mobile-first**; desktop adalah pengembangan dari tampilan HP.
- Pembaca datang dengan satu urusan ("cara daftar bansos", "syarat SKCK"). Halaman harus menjawab cepat, menyebut biaya dan sumber resmi, lalu menawarkan 1–2 panduan serupa bila halaman ini bukan yang dicari.

## Gaya

*Accessible & Ethical + Minimalism*, datar. Yang **dihindari** (anti-pattern dari profil Government): hiasan, kontras rendah, efek gerak, gradien, bayangan dekoratif, dan ikon yang tidak membawa informasi.

**Satu ciri khas (U4): karcis antrean.** Bentuk karcis kuning bertakik setengah lingkaran di kiri-kanan dipakai di logo, dan hanya untuk angka yang memang urutan: nomor langkah dan peringkat "Urusan paling dicari". Jangan dipakai sebagai hiasan di tempat lain. Foto selebar layar di HP hanya untuk artikel utama (hero) dan gambar di dalam artikel.

Logo: [logo/logo-terang.svg](logo/logo-terang.svg) (untuk latar biru tua), [logo/logo-gelap.svg](logo/logo-gelap.svg) (latar putih), [logo/ikon.svg](logo/ikon.svg) (favicon, avatar). Huruf logo sudah diubah menjadi path, jadi tidak bergantung font di perangkat.

## Warna (token semantik)

Rasio kontras dihitung terhadap latar tempat token dipakai. Target teks isi WCAG AAA (≥ 7:1).

| Token | Nilai | Dipakai untuk | Kontras |
|---|---|---|---|
| `--c-bg` (token `surface`) | `#ffffff` | Latar halaman dan **semua teks panjang** | — |
| `--c-text` (token `text`) | `#0f172a` | Teks isi, judul | 17,9:1 |
| `--c-muted` | teks 75% + latar (≈ `#4b5262`) | Tanggal, keterangan foto, label kecil | ≈ 7,9:1 di putih, ≈ 7:1 di `--c-band` |
| `--c-primary` (token `primary`) | `#0e2f56` | Header, pita cari, footer, tautan | 13,6:1 |
| `--c-on-primary` | `#ffffff` | Teks di atas `--c-primary` | 13,6:1 |
| `--c-band` | primer 7% + putih | Pita UI pendek (kotak panduan serupa, block tautan, sumber Intinya). **Tidak** untuk paragraf | — |
| `--c-mark` (token `accent`) | `#ffc93c` | Karcis (logo, langkah, peringkat), stabilo biaya, tombol Cari di pita | teks 11,6:1 |
| `--c-line` | `#cbd5e1` | Garis pemisah dekoratif | — |
| `--c-control` | `#64748b` | Batas input dan tombol sekunder (non-teks, ≥ 3:1) | 4,8:1 |
| `--c-share` | `#166534` | Tombol WhatsApp | teks 7,1:1 |
| `--c-focus` | primer di putih / `#fcd34d` di header / sorotan di pita cari dan footer | Cincin fokus 3 px | ≥ 7,9:1 |

Aturan latar:

- **Teks panjang selalu di atas putih.** Warna latar hanya untuk blok pendek (header, pita cari, kolom label tabel Intinya).
- Tidak ada teks abu-abu di atas abu-abu. Bila teks redup harus berada di `--c-band`, rasionya 6,9:1 (AA); hindari untuk paragraf.
- Warna tidak menjadi satu-satunya pembawa arti: "Gratis" dan biaya selalu tertulis, bukan hanya diwarnai.
- Tanpa mode gelap untuk sekarang. Bila nanti ditambah, rancang bersamaan dan uji kontras terpisah.

## Huruf

| Peran | Huruf | Ukuran HP / desktop | Tinggi baris |
|---|---|---|---|
| Judul artikel (h1) | Plus Jakarta Sans 800 | 28 / 42 px | 1,15 |
| Subjudul (h2) | Plus Jakarta Sans 800 | 24 px | 1,25 |
| Judul kartu, judul blok | Plus Jakarta Sans 800 | 17 / 21 px | 1,3 |
| Teks isi | Source Sans 3 400 | **18 px** / 19 px | 1,65 |
| Teks kecil (tanggal, caption) | Source Sans 3 400 | 15 px (minimum) | 1,5 |
| Label tebal | Source Sans 3 700 | sama dengan konteks | — |

- U4: judul memakai **Plus Jakarta Sans** (buatan Tokotype, foundry Indonesia, untuk identitas kota Jakarta) menggantikan Lexend. Hanya bobot 800 (±12 KB) yang diunduh. Bobot 800 bawaannya berspasi kata sempit, jadi judul diberi `word-spacing: 0.06em`.
- Hanya dua font yang di-preload: Plus Jakarta Sans 800 dan Source Sans 3 400.
- Judul section `text-wrap: balance`; judul kartu dan h1 `text-wrap: pretty` (balance memendekkan baris dan membuat kartu lebih tinggi).
- Lebar baca 35–60 karakter di HP dan maksimal 70 karakter di desktop (kolom 680 px).
- Tidak ada teks di bawah 15 px. Tidak ada huruf kapital semua untuk label.
- URL dan kata panjang memakai `overflow-wrap: anywhere` (aturan `long-token-wrapping`).

## Jarak dan tata letak

- Skala jarak 4/8: 4, 8, 12, 16, 24, 32, 48. Gutter HP 16 px.
- Titik henti: 600 px (tablet kecil), 1000 px (desktop). Kontainer maksimal 1200 px; kolom artikel 680 px.
- **Tanpa scroll ke samping di 320 px.** Uji di 320, 360, 768, dan 1280 px.
- Isi utama tampil lebih dulu di HP. Kolom samping desktop (urusan populer, iklan) turun ke bawah atau disembunyikan di HP.

## Interaksi

- Target sentuh minimal **44 × 44 px**, jarak antartarget ≥ 8 px. Tautan di daftar dibuat satu baris penuh yang bisa diketuk.
- **Tanpa ikon di navigasi.** Semua tombol berupa teks ("Cari", "Menu", "WhatsApp", "Salin tautan"). Ikon hanya dipakai bila membawa informasi dan selalu disertai teks.
- Cincin fokus 3 px selalu terlihat; tidak ada `outline: none` tanpa pengganti.
- Tanpa animasi, kecuali buka/tutup menu (≤ 200 ms, dimatikan bila `prefers-reduced-motion`).
- `touch-action: manipulation` pada tombol.

## Gambar dan kinerja

- Setiap gambar punya `width`/`height` atau `aspect-ratio` (CLS < 0,1).
- `srcset` + `sizes` dengan varian 320/640/960/1600 px WebP, dibuat saat upload. Hero `eager` + `fetchpriority=high`; sisanya `lazy`.
- Slot iklan berukuran tetap (336×280 di HP, 300×600/300×250 di desktop) dan selalu berlabel "Iklan".

## Komponen khas

1. **Header ringkas** (56 px): logo, tombol teks Cari dan Menu. Di bawahnya baris rubrik yang bisa digeser (HP, tepi kanan memudar sebagai tanda), sebaris penuh di desktop.
2. **Lembar Intinya**: tabel bergaya formulir (Biaya, Daftar, Bawa, Lama, Sumber resmi); biaya diberi stabilo. Di HP label pindah ke atas isi agar isi memakai lebar penuh.
3. **Panduan serupa** (`RelatedGuides`): **1–2 tautan** ke panduan yang mirip dengan halaman yang sedang dibuka, ditaruh tepat setelah paragraf pembuka dengan judul "Mungkin ini yang Anda cari". Isinya dari backend (pilihan redaksi dulu, lalu otomatis dari tag, rubrik, dan kemiripan judul). Sisa saran tampil sebagai "Baca juga" di akhir artikel.
4. **Langkah bernomor**: angka adalah isi (urutan langkah), ditaruh di karcis sorotan.
5. **Tombol bagikan**: WhatsApp dan Salin tautan, keduanya teks; tampil setelah Intinya dan lagi di akhir artikel.
6. **Pita cari** di puncak beranda: warna primer menyambung header, tombol Cari warna sorotan.
7. **Kartu daftar** (opsi tema `cards.image = thumb`): judul di kiri, gambar persegi 96 px di kanan; HP hanya mengunduh varian 320 px. Ringkasan dan penulis hanya di kartu utama.

## Checklist sebelum rilis

Status 29 Nov 2026 (U3 lokal, build produksi; lihat docs/desain/u3.md). Revisi U4 diperiksa ulang di dev server (docs/desain/u4.md); build produksi dan perangkat nyata belum.

- [x] Kontras teks ≥ 7:1 untuk isi, ≥ 4,5:1 untuk semua teks lain; batas kontrol ≥ 3:1 (dengan token di atas; di produksi berlaku setelah token tema diisi)
- [x] Tidak ada scroll ke samping di 320 px; kata panjang terpotong rapi
- [x] Target sentuh ≥ 44 px untuk tombol dan daftar; tautan kecil (rubrik, penulis, sumber) ≥ 24 px; fokus terlihat; *skip link* ada
- [x] Teks isi 18 px di HP, lebar baca ≤ 60 karakter
- [x] Tidak ada ikon tanpa teks; tidak ada gradien atau bayangan dekoratif (bayangan hanya pada laci menu yang menutupi isi)
- [x] Gambar punya dimensi dan varian srcset; LCP gambar hero `eager`; font utama di-preload
