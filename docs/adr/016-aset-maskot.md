# ADR-016: Aset maskot: data brand per site, `ChromeView.mascot`, satu `<img>` per state

- Status: Diterima (11 Des 2026; keputusan D1.2, D1.3, D3.3, D3.11 dan persetujuan Hard Gate redesign)
- Tanggal: 2026-12-11

## Konteks

Satu site ingin tampil dengan maskot dalam beberapa ekspresi. Kode bersama tidak boleh memuat seni
karakter atau nama tokoh, dan site lain tidak boleh menerima DOM atau request tambahan. Upload admin
menolak SVG (`packages/core/src/media/image-info.ts`) karena SVG bisa memuat script.

## Keputusan

1. Kontrak data: `ChromeView.mascot` (opsional, aditif) berisi nama, lore, `bust` per state
   (`ImageView` dengan `width`/`height`), kalimat per penempatan, dan daftar kategori serius/tanpa
   maskot. Bentuk lengkap: FINAL-DESIGN-SPEC §3. `null` = tanpa DOM dan tanpa request.
2. **Sumber data (jalur B):** file `brand.json` di `apps/web/scripts/sites/<kode>/`, dimuat sebagai
   `serverAssets` seperti `practice.json`, ditempel ke view model oleh middleware server. Tidak ada
   skema settings, migration, atau baris tabel `media` baru.
3. File gambar statis ada di storage media di bawah awalan kode site, disalin oleh skrip yang
   dijalankan di server (idempotent). Satu file per state, nama berversi (`.v1`) karena cache media
   `max-age=86400`.
4. Template merender `<img alt="">` generik; hanya mengenal `state` dan `placement`. State atau
   kalimat yang tidak tersedia: papan teks tanpa tokoh atau slot dilewati, tidak pernah diganti state
   lain. Tanpa `v-html`.
5. Tujuh state web: `welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`,
   `idle`. File diekspor dari master dengan viewBox identik, tanpa latar panel dan label, paling
   besar 8 KB gzip per file, dan dirender untuk diperiksa sebelum slot dipakai.
6. SVG hanya masuk lewat skrip server, bukan upload admin. Route media sudah mengirim
   `nosniff` dan CSP `sandbox`.

## Alternatif yang ditolak

- `settings.mascot` di core ditambah baris `media` (jalur A): migrasi data produksi dan perubahan
  core, sementara media itu tidak terlindungi dari hapus di perpustakaan media.
- Maskot sebagai opsi tema atau komponen SVG inline di `templates/`: nama dan seni satu site masuk
  kode bersama.
- Mengizinkan SVG di upload admin: membuka risiko script untuk semua site.

## Konsekuensi

- Mengganti gambar atau kalimat butuh commit dan deploy, sama seperti `practice.json`; tidak ada UI admin.
- Rollback = hapus `brand.json` (data) atau ganti template.
- File brand di storage harus ikut disalin saat storage dipindah.

## Implementasi (M4, 11 Des 2026)

- Skema `brand.json` (versi 1, kunci tak dikenal ditolak) dan pembentuk view: `apps/web/server/utils/site-brand-config.ts`; pemuatan dan penempelan ke `chrome.mascot`/`chrome.brand`: `site-brand.ts`; route `/manifest.webmanifest` hanya menjawab untuk site ber-`brand.json` (lainnya 404 seperti sebelumnya).
- `<head>` (ikon SVG, PNG 16/32, apple-touch 180, manifest, theme-color) hanya dipancarkan bila `chrome.brand` ada.
- Ekspor: `pnpm mascot:export --site <kode>` (sumber di `brand/export.json`); `--check` memastikan SVG di repo sama dengan hasil ekspor master. Penyalinan ke media site: `tools site:brand --site <kode>` (idempotent, tidak menyentuh database).
- Gambar tanpa `width`/`height` dianggap tidak ada; state yang tidak ada tidak pernah diganti state lain (`templates/base/src/mascot.ts`).
