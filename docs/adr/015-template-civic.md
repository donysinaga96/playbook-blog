# ADR-015: Template `civic`: override layout dan lima view di atas `base`

- Status: Diterima (11 Des 2026; keputusan D2.4, D3.1, D3.11 dan persetujuan Hard Gate redesign)
- Tanggal: 2026-12-11

## Konteks

Redesign portal panduan membutuhkan kerangka halaman yang berbeda secara struktur (header, laci,
footer, beranda, artikel, kategori, cari, 404). Token, CSS, dan opsi tidak cukup. Template `news`
juga dipakai site lain, dan ADR-005 §2 menetapkan override komponen sebagai pengecualian yang wajib
dicatat dengan ADR. Rincian: `docs/New-UI-UX/deliverables/FINAL-DESIGN-SPEC.md` §3 dan
`IMPLEMENTATION-ROADMAP.md`.

## Keputusan

1. Paket baru `templates/civic` (`@framework/template-civic`, key `civic`) mewarisi `base`.
   `templates/news` dan `templates/magazine` tidak diubah.
2. **Amandemen ADR-005 §2:** `civic` meng-override layout dan view `home`, `article`, `category`,
   `search`, `not-found`. View `page` (termasuk arena latihan), `tag`, `author`, `archive` tetap
   milik `base` dan hanya ditata lewat CSS.
3. View `civic` menyusun komponen `base` (`BlockRenderer`, `BreadcrumbNav`, `ArticleReferences`,
   `PaginationNav`, `AdSlot`, `SmartImage`, `PracticeArena`); yang di-fork hanya kerangka. Test
   kontrak memakai fixture yang sama dengan `base` agar tidak ada konten yang hilang.
4. `templates/base` hanya mendapat `exports` aditif dan perbaikan yang terdaftar di spesifikasi T3
   (C-5, C-8, C-9, C-13, C-15, C-18 sebagian, C-20, C-21, C-22, C-23). C-22 dan C-23 hanya aktif
   untuk site yang punya data brand. Diff tampilan site lain yang diizinkan hanya target sentuh
   44 px, cincin fokus 3 px, dan baris path 404. Tidak ada bendera opsi atau key token baru di base;
   kelas `cv-*` dilarang di markup base.
5. **Amandemen ADR-008:** tipe section baru `practice-callout` didefinisikan di `base`
   (manifest server), komponennya hanya ada di `civic`. Template tanpa komponennya melewati section itu.
6. Lokasi menu `shortcuts` dideklarasikan di manifest `civic`; server memuat lokasi menu menurut
   manifest template aktif per request.
7. CSS `civic` diimpor di komponen layout (dimuat async), bukan di `index.ts`, karena semua template
   diimpor oleh aplikasi. Gerbang: tambahan CSS yang diunduh site non-civic paling banyak 4 KB gzip.
   Terukur di M1 (build produksi, CSS civic dummy 15,6 KB gzip): CSS publik tetap 23.775 B
   gzip (selisih 0). Bawaan Nuxt menyisipkan CSS komponen itu ke HTML tiap halaman civic,
   jadi `features.inlineStyles` di `apps/web/nuxt.config.ts` dimatikan khusus
   `templates/civic/`; halaman civic memakai `<link>` terpisah yang ter-cache.
8. Semua selector berawalan `.tpl-civic`. Kode di `templates/` dan `apps/web/app/` tetap netral:
   tanpa nama site atau kosakata portal; teks khusus site lewat opsi `copy.*` dan data site.
9. Aktivasi per site (`site_themes`, baris `civic`) terpisah dari deploy; rollback = aktifkan baris
   template sebelumnya.

## Alternatif yang ditolak

- Edisi `civic` sebagai opsi di `templates/news` atau bendera di `base`: perubahan menyebar ke
  site lain.
- Mengubah `templates/news` langsung: merusak site yang memakainya.
- CSS `civic` statis di `index.ts`: ikut terunduh semua site.
- `@view-transition`: aturan global yang tidak bisa dibatasi per template.

## Konsekuensi

- Perbaikan di view `base` yang di-fork tidak otomatis sampai ke `civic`; test kontrak menjaga isinya.
- Tipe `practice-callout` terlihat di admin layout semua site.
- Template baru harus didaftarkan di `apps/web/app/templates.ts` dan
  `apps/web/server/utils/templates.ts`.
