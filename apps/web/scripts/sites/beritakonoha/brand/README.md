# Aset brand (jalur ADR-016)

- `wordmark.v1.svg`: teks "BeritaKonoha.id" dalam Zilla Slab 700 yang diubah menjadi path (satu kali jalan, kerning aktif, `fill="currentColor"`). Dibuat dengan opentype.js dari `zilla-slab-latin-700-normal.woff` (paket `@fontsource/zilla-slab` 5.3.0). opentype.js dipasang di direktori sementara di luar repo dan bukan dependensi proyek.
- `zilla-slab-OFL.txt`: lisensi SIL Open Font License 1.1 milik Zilla Slab (Mozilla Foundation). OFL mengizinkan penggunaan dan penyematan huruf, termasuk bentuk path, selama teks lisensi ikut disertakan; huruf tidak dijual sendiri.
- Nama berkas berversi (`.v1`) karena cache media 24 jam tanpa `immutable`.
- `brand.json` (satu tingkat di atas): data maskot, ikon, dan warna merek. Kalimat maskot adalah usulan yang harus ditinjau redaksi sebelum aktivasi (maks. 120 karakter, tanpa jam, tanpa janji percakapan, tanpa syarat atau angka pemerintahan).
- `bust-*.v1.svg`, `glyph.v1.svg`, `favicon.v1.svg`, `icon-*.v1.png`, `favicon-*.v1.png`, `og-default.v1.png`: dihasilkan `apps/web/scripts/mascot-export.ts` dari master `docs/New-UI-UX/deliverables/mascot/r2/`. Jangan disunting tangan; ubah master lalu jalankan ulang skrip dan naikkan versi nama berkas bila gambar berubah. `og-default.v1.png` tidak dirujuk `brand.json`: diunggah pemilik lewat admin lalu dipilih sebagai gambar OG bawaan.
- Berkas ini disalin ke media site oleh `site:brand` (aksi M10, di server); tidak ada yang ditulis ke database.
- `wordmark-ink.v1.svg` (kop putih: tinta + ".id" abu) dan `wordmark-light.v1.svg` (latar gelap: putih + ".id" kuning): varian berwarna tetap untuk `<img>`, dihasilkan `mascot:export` dari `wordmark.v1.svg` (pemisah akhiran dan warna di `export.json` -> `wordmarkVariants`) dan dirujuk `brand.json` -> `wordmark`.
