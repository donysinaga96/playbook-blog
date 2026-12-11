# Komponen bersama template

Spesifikasi komponen di `templates/base` yang dipakai **semua site**. Identitas satu site (warna, huruf, hiasan, kosakata) tidak ditulis di sini, tetapi di `design-system/<site>/MASTER.md`, lalu dipasang lewat token tema, opsi tema, dan kosakata site (`/admin/<site>/settings`).

Dipindah dari `MASTER.md` site pertama (bagian "Komponen khas" serta "Gambar dan kinerja"; lihat riwayat git berkas ini) pada 3 Des 2026, saat audit multi-site ([docs/audit/multisite.md](../docs/audit/multisite.md)). Nomor komponen dipertahankan karena dirujuk komentar di kode.

## Aturan

- Teks tampilan netral untuk jenis site apa pun. Kata yang bergantung pada jenis site (label dan contoh kotak cari, judul indeks) berasal dari kosakata site, bukan ditulis di komponen.
- Warna hanya dari token: `--color-primary`, `--color-surface`, `--color-text`, `--color-accent`, plus pasangan `--color-<nama>-contrast` (hitam atau putih, otomatis menurut kontras) untuk teks atau garis di atas warna itu. Komponen tidak mengandaikan sebuah warna terang atau gelap.
- Bobot judul dari token `weight.heading` (600/700/800). Setiap font yang bisa dipilih memuat bobot 400, 600, 700, dan 800, kecuali Zilla Slab (tanpa 800, memakai 700).
- Hiasan khas sebuah identitas (mis. karcis bertakik di template news) adalah opsi tema, bawaannya mati.

## Komponen

1. **Header ringkas** (opsi `header.style = compact`, 56 px): nama atau logo site, tombol teks Cari dan Menu. Di bawahnya baris rubrik yang bisa digeser (HP, tepi kanan memudar sebagai tanda), sebaris penuh di desktop. Label kotak cari dari kosakata site.
2. **Lembar Intinya** (block `facts`): tabel bergaya formulir dengan baris yang diisi penulis (mis. Biaya, Daftar, Bawa, Lama) dan sumber resmi; nilai penting diberi stabilo warna sorotan. Di HP label pindah ke atas isi agar isi memakai lebar penuh.
3. **Artikel terkait** (`RelatedGuides`): **1–2 tautan** ke artikel yang mirip dengan halaman yang sedang dibuka, ditaruh tepat setelah paragraf pembuka dengan judul "Mungkin ini yang Anda cari". Isinya dari backend (pilihan redaksi dulu, lalu otomatis dari tag, rubrik, dan kemiripan judul). Sisa saran tampil sebagai "Baca juga" di akhir artikel.
4. **Langkah bernomor**: daftar bernomor di isi artikel; angka adalah isi (urutan langkah), ditaruh di kotak warna sorotan oleh template yang menghiasnya.
5. **Tombol bagikan**: WhatsApp dan Salin tautan, keduanya teks; tampil setelah Intinya dan lagi di akhir artikel.
6. **Kotak cari beranda** (section `search-box`): judul bawaan = label cari site; template boleh memberinya pita warna primer.
7. **Kartu daftar** (opsi `cards.image = thumb`): judul di kiri, gambar persegi 96 px di kanan; HP hanya mengunduh varian 320 px. Ringkasan dan penulis hanya di kartu utama.

## Gambar dan kinerja

- Setiap gambar punya `width`/`height` atau `aspect-ratio` (CLS < 0,1).
- `srcset` + `sizes` dengan varian 320/640/960/1600 px WebP, dibuat saat upload. Hero `eager` + `fetchpriority=high`; sisanya `lazy`.
- Slot iklan berukuran tetap (336×280 di HP, 300×600/300×250 di desktop) dan selalu berlabel "Iklan".
- Font judul dan isi tema aktif di-preload (subset latin, bobot yang dipakai).
