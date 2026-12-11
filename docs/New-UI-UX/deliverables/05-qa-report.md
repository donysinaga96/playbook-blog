# 05 — Laporan QA Tahap 7 (mode VERIFY)

- Tanggal: 2026-12-11. Branch `feat/new-ui-ux-redesign`, commit `2ae259c` (M9).
- **Status: PASS** untuk kode di lingkungan lokal. CRITICAL (blocker) 0, MAJOR (mayor) 0, MINOR 11. Prasyarat data M10 dan batasan uji ada di bawah.
- Lingkungan: build produksi lokal, Chromium (Playwright 1.49), Postgres portabel, data contoh sintetis (`blog_m8` untuk civic, `blog_baseline` untuk Dapur/Tekno). VPS/produksi tidak disentuh, kode produksi tidak diubah, tidak ada commit.
- Perubahan pada database lokal: tema `news` untuk beritakonoha disisipkan sementara (`blog_m7`, `blog_m8`) untuk menguji keadaan sebelum aktivasi, lalu dihapus dan `civic` diaktifkan kembali. Semua server dan Postgres sudah dimatikan.

Semua path bukti relatif terhadap `docs/New-UI-UX/deliverables/screenshots/redesigned/`.

## 1. Pemeriksaan otomatis

| Perintah | Hasil |
|---|---|
| `pnpm --filter @framework/web build` | lulus |
| `pnpm test` | 946 lulus, 1 dilewati (76 file lulus, 1 dilewati) |
| `pnpm typecheck` | lulus |
| `pnpm lint` | gagal 4 error, semuanya di `.github/modernize/` (file lokal di luar repo) |
| CSS `gzip -9` | publik 24.253 B (ambang 27.871 B); chunk civic 7.817 B |

Smoke, gate, dan pipeline CI tidak dijalankan ulang.

## 2. Cakupan browser

**Viewport:** 320x568, 360x640, 768x1024, 1280x800 (359 tambahan untuk header).

**Halaman civic (15 x 4 viewport):** beranda; artikel biasa, serius, tanpa maskot, CPNS; rubrik; rubrik CPNS; tag; penulis; arsip; cari berhasil; cari kosong; 404; Tentang; arena. Data mentah: `audit.json`, `interact.json`.

| Pemeriksaan | Hasil |
|---|---|
| Overflow horizontal, teks terpotong, gambar rusak | tidak ada |
| Satu `h1` per halaman | ya |
| Konsol / jaringan | bersih, kecuali status 404 pada halaman 404 itu sendiri |
| axe WCAG 2.2 AA, 15 halaman | hanya `heading-order` (moderate) di tag dan penulis |
| axe: laci menu, arena menu/pengarahan/soal/dialog/hasil | 0 pelanggaran |
| CLS (lokal, tanpa throttle, 360 dan 1280) | 0 (arena 360: 0,0001) |
| Layar pertama beranda | 6 pintu terlihat di 320x568 (bawah 559) dan 360x640 (bawah 538) |
| Tepi atas Intinya | 572 px di 360x640 (batas 640); 604 px di 320x568 |
| Header < 360 | tombol ikon 44x44 berlabel "Cari"/"Menu", wordmark utuh |
| Maskot | A5, A7, A8 (`serious`), cari kosong, 404, Tentang, arena sesuai state; tidak ada di berita/politik; `artikel-cpns` memakai mentor |
| Keyboard | skip link muncul dan melompati header; cincin fokus 3 px pada 40 Tab di beranda, artikel, arena |
| Laci menu | fokus masuk dialog, tidak bocor selama 40 Tab, Esc mengembalikan fokus, tertutup setelah navigasi |
| Cari HP / submenu desktop | fokus ke input, Esc menutup, kirim bekerja |
| Daftar isi artikel | dialog terbuka, Esc mengembalikan fokus ke "Daftar isi" |
| Bagikan / salin | `wa.me` benar; salin mengisi clipboard dan mengumumkan "Tautan tersalin" |
| Navigasi SPA dan tombol kembali | satu `h1`, tanpa galat |
| Reduced motion (beranda, artikel, menu arena) | tidak ada animasi |
| Gerak normal | artikel `cv-mascot-in` 260 ms sekali; loop mentor hanya di arena |
| Tanpa JS (7 halaman) | isi tampil, tanpa overflow, tautan Menu dan form cari bekerja |
| Arena 4 viewport | TWK belajar (A–E, panah), benar/salah, hasil di atas ambang + cap, simulasi, dialog `alertdialog` modal + Esc, hasil di bawah ambang, TKP, SKB tanpa ambang, skor tersimpan setelah muat ulang, `#set-tkp` |
| Tautan internal (crawl 48 URL) | hanya 4 halaman kebijakan yang 404 (data lokal tidak memuatnya, lihat §4) |

**SEO:** title, `lang="id-ID"`, canonical, `noindex` pada cari/404, OG dasar, ikon + manifest + `theme-color`, JSON-LD (`Organization` di beranda, `Article` + `BreadcrumbList` di artikel, `BreadcrumbList` di rubrik) ada. `robots.txt` dan `sitemap.xml` 200.

**Dapur Nusantara / Kabar Tekno:** `capture.mjs` dijalankan ulang dan dibanding piksel dengan `screenshots/m2`. Beda hanya `dapur artikel.1280` dan `dapur fokus-tag.1280` (perubahan daftar isi M3). Tanpa overflow, gambar rusak, maskot, aset brand, atau manifest.

**Sebelum aktivasi (arena di template `news`):** arena tampil dengan maskot dan papan, tanpa overflow (`news-sebelum-aktivasi-*.png`). Diuji dengan token bawaan `news`, bukan token produksi.

## 3. Temuan

### Blocker
Tidak ada.

### Mayor
Tidak ada.

### Minor

| # | Temuan | Bukti |
|---|---|---|
| m1 | Target sentuh di bawah 44 px (29–32 px) pada breadcrumb, nama penulis, sumber resmi, serta label rubrik/penulis di tag, penulis, arsip. Masih di atas 24 px (AA). | `artikel-biasa.360.png`, `tag.360.png`, `arsip.360.png`, `audit.json` (`small`) |
| m2 | Tag dan penulis loncat `h1` ke `h3` (sudah diketahui, markup base). | `tag.360.png` |
| m3 | Label rubrik di kartu tag/penulis 13 px (spesifikasi: kecil 15 px). | `penulis.360.png` |
| m4 | Spesifikasi §6 meminta tali 2 px dari figur ke tepi papan; di render hanya ada dua garis tanah terpisah dengan celah. | `cari-kosong.360.png`, `404.360.png` |
| m5 | Dialog daftar isi: garis penanda bagian aktif jatuh di antara nomor dan teks. | `daftar-isi.cpns.360.png` |
| m6 | Submenu desktop tetap terbuka saat klik di luar (Esc dan navigasi menutupnya). | `submenu.1280.png`, `interact.json` |
| m7 | Tanpa JS, tombol "Latihan dengan …" dan "Salin tautan" tampil tetapi mati, tanpa pemberitahuan. | `nojs-arena.360.png` |
| m8 | "← Keluar" saat simulasi langsung membuang jawaban tanpa konfirmasi (perilaku sudah ada di `main`). | `arena-simulasi.360.png` |
| m9 | Footer HP 599 px dari layar 640. Keputusan D5.7 belum dikerjakan. | `cari.360.png` |
| m10 | Pemisah breadcrumb "/" di rubrik, "›" di artikel. | `rubrik.360.png`, `artikel-biasa.360.png` |
| m11 | Hasil arena menampilkan dua pembicara (mentor dan Bu Galuh) dengan pesan yang mirip; perlu penilaian Critic. | `arena-hasil-lulus-penuh.360.png`, `arena-hasil-gagal-penuh.360.png` |

## 4. Prasyarat data M10 (bukan temuan kode, belum bisa diverifikasi lokal)

1. Beranda lokal tanpa `<meta name="description">` (Dapur/Tekno punya). Isi deskripsi bawaan site (`settings.seo.defaultDescription`).
2. `og:image` hanya ada pada halaman bergambar; pasang OG bawaan (runbook §22.1 langkah 4).
3. `/p/kontak`, `/p/pedoman-media-siber`, `/p/kebijakan-privasi`, `/p/disclaimer` ditaut footer tetapi 404 di data lokal; pastikan ada di produksi.
4. Penafian footer di data lokal masih "Situs ini bukan situs pemerintah."; `beranda-civic.sql` sudah berisi "BeritaKonoha bukan situs pemerintah.".
5. `site:brand` harus dijalankan bersamaan deploy (arena langsung memakai maskot).

## 5. Batasan

Tidak diuji: HP asli, Safari/Firefox, pembaca layar, zoom teks 200%, 1440 px, LCP (laporan M9 menyebut > 2,5 dtk; tidak diukur ulang), slot iklan, foto dan judul produksi, smoke/gate/CI. Di arena tidak diuji: habis waktu simulasi, "Minta petunjuk", "Tandai ragu-ragu", "Ulangi soal yang belum tepat". Reduced-motion tidak diukur di layar soal/hasil.

## 6. Screenshot kunci untuk Critic

- Beranda: `beranda.360.png`, `beranda.1280.png`, `beranda.320.fold.png`
- Artikel: `artikel-biasa.360.png`, `artikel-serius.360.png`, `artikel-tanpa-maskot.360.png`, `artikel-cpns.360.png`, `artikel-biasa.1280.png`
- Daftar/cari: `rubrik-cpns.360.png`, `tag.360.png`, `cari-kosong.360.png`, `404.360.png`, `tentang.360.png`
- Arena: `arena.360.png`, `arena.1280.png` (gate S12(a)), `arena-salah.360.png`, `arena-hasil-lulus-penuh.360.png`, `arena-hasil-lulus-penuh.1280.png`
- Maskot 48 px (gate S12(b)): `beranda.360.png`
- Sebelum: `../baseline/`; Dapur/Tekno: `../m2/`
