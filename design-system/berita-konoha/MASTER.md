# Berita Konoha — Design System (MASTER)

Sumber kebenaran tampilan Berita Konoha. Halaman yang punya aturan sendiri ditulis di `pages/<halaman>.md` dan menimpa aturan di sini.

- Disusun 29 Nov 2026 dengan skill **ui-ux-pro-max** ([nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), 155 ribu bintang, MIT).
- Profil yang dipakai dari data skill: *Government/Public Service* (#13), *Government Portal / Civic Services* (#177), dan *News/Media Platform* (#66). Pasangan huruf yang dipakai: *Corporate Trust* (#16). Aturan UX diambil dari `quick-reference.md`.
- Arah yang dipilih pemilik proyek: **A "Loket"** ([docs/desain/u2.md](../../docs/desain/u2.md)).
- Implementasi: [docs/desain/u3.md](../../docs/desain/u3.md). Mockup: [docs/desain/u2/mockup/a2-beranda.html](../../docs/desain/u2/mockup/a2-beranda.html) dan [a2-artikel.html](../../docs/desain/u2/mockup/a2-artikel.html).

## Pembaca dan tugas

- Lebih dari 80% pembaca membuka situs dari HP, kebanyakan Android kelas menengah ke bawah dengan kuota terbatas. Desain dibuat **mobile-first**; desktop adalah pengembangan dari tampilan HP.
- Pembaca datang dengan satu urusan ("cara daftar bansos", "syarat SKCK"). Halaman harus menjawab cepat, menyebut biaya dan sumber resmi, lalu menawarkan 1–2 panduan serupa bila halaman ini bukan yang dicari.

## Gaya

*Accessible & Ethical + Minimalism*, datar. Yang **dihindari** (anti-pattern dari profil Government): hiasan, kontras rendah, efek gerak, gradien, bayangan dekoratif, dan ikon yang tidak membawa informasi.

## Warna (token semantik)

Rasio kontras dihitung terhadap latar tempat token dipakai. Target teks isi WCAG AAA (≥ 7:1).

| Token | Nilai | Dipakai untuk | Kontras |
|---|---|---|---|
| `--c-bg` | `#ffffff` | Latar halaman dan **semua teks panjang** | — |
| `--c-text` | `#0f172a` | Teks isi, judul | 17,9:1 |
| `--c-muted` | `#475569` | Tanggal, keterangan foto, label kecil | 7,6:1 di putih |
| `--c-primary` | `#123a6b` | Header, tautan, judul blok | 11,4:1 |
| `--c-on-primary` | `#ffffff` | Teks di atas `--c-primary` | 11,4:1 |
| `--c-band` | `#f1f5f9` | Pita UI pendek (kolom label Intinya, pita cari). **Tidak** untuk paragraf | — |
| `--c-mark` | `#fde68a` | Stabilo angka penting (biaya) | teks 14,3:1 |
| `--c-line` | `#cbd5e1` | Garis pemisah dekoratif | — |
| `--c-control` | `#64748b` | Batas input dan tombol sekunder (non-teks, ≥ 3:1) | 4,8:1 |
| `--c-share` | `#166534` | Tombol WhatsApp | teks 7,1:1 |
| `--c-focus` | `#123a6b` di putih / `#fcd34d` di header | Cincin fokus 3 px | ≥ 7,9:1 |

Aturan latar:

- **Teks panjang selalu di atas putih.** Warna latar hanya untuk blok pendek (header, pita cari, kolom label tabel Intinya).
- Tidak ada teks abu-abu di atas abu-abu. Bila teks redup harus berada di `--c-band`, rasionya 6,9:1 (AA); hindari untuk paragraf.
- Warna tidak menjadi satu-satunya pembawa arti: "Gratis" dan biaya selalu tertulis, bukan hanya diwarnai.
- Tanpa mode gelap untuk sekarang. Bila nanti ditambah, rancang bersamaan dan uji kontras terpisah.

## Huruf

| Peran | Huruf | Ukuran HP / desktop | Tinggi baris |
|---|---|---|---|
| Judul artikel (h1) | Lexend 600 | 28 / 38 px | 1,25 |
| Subjudul (h2) | Lexend 600 | 22 / 26 px | 1,3 |
| Judul kartu, judul blok | Lexend 600 | 18 / 20 px | 1,35 |
| Teks isi | Source Sans 3 400 | **18 px** / 19 px | 1,65 |
| Teks kecil (tanggal, caption) | Source Sans 3 400 | 15 px (minimum) | 1,5 |
| Label tebal | Source Sans 3 700 | sama dengan konteks | — |

- Lexend dirancang untuk kemudahan membaca. Hanya satu bobot (600, 14,8 KB) yang diunduh.
- Hanya dua font yang di-preload: Lexend 600 dan Source Sans 3 400.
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

1. **Header ringkas** (56 px): nama situs, tombol teks Cari dan Menu. Di desktop, rubrik utama tampil sebaris.
2. **Lembar Intinya**: tabel dua kolom bergaya formulir (Biaya, Daftar, Bawa, Lama, Sumber resmi); biaya diberi stabilo.
3. **Panduan serupa** (`RelatedGuides`): **1–2 tautan** ke panduan yang mirip dengan halaman yang sedang dibuka, ditaruh tepat setelah paragraf pembuka dengan judul "Mungkin ini yang Anda cari". Isinya dari backend (pilihan redaksi dulu, lalu otomatis dari tag, rubrik, dan kemiripan judul). Sisa saran tampil sebagai "Baca juga" di akhir artikel.
4. **Langkah bernomor**: angka adalah isi (urutan langkah), bukan hiasan.
5. **Tombol bagikan**: WhatsApp dan Salin tautan, keduanya teks.

## Checklist sebelum rilis

Status 29 Nov 2026 (lokal, build produksi; lihat docs/desain/u3.md):

- [x] Kontras teks ≥ 7:1 untuk isi, ≥ 4,5:1 untuk semua teks lain; batas kontrol ≥ 3:1 (dengan token di atas; di produksi berlaku setelah token tema diisi)
- [x] Tidak ada scroll ke samping di 320 px; kata panjang terpotong rapi
- [x] Target sentuh ≥ 44 px untuk tombol dan daftar; tautan kecil (rubrik, penulis, sumber) ≥ 24 px; fokus terlihat; *skip link* ada
- [x] Teks isi 18 px di HP, lebar baca ≤ 60 karakter
- [x] Tidak ada ikon tanpa teks; tidak ada gradien atau bayangan dekoratif (bayangan hanya pada laci menu yang menutupi isi)
- [x] Gambar punya dimensi dan varian srcset; LCP gambar hero `eager`; font utama di-preload
