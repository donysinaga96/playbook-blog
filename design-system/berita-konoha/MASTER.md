# Berita Konoha — Design System (MASTER)

Sumber kebenaran tampilan Berita Konoha (`templateKey: civic`, mewarisi `templates/base` per [ADR-015](../../docs/adr/015-template-civic.md)). Halaman yang punya aturan sendiri ditulis di `pages/<halaman>.md` dan menimpa aturan di sini.

- Disusun ulang pada Redesign Fase 2 (11 Des 2026) berdasarkan [FINAL-DESIGN-SPEC.md](../../docs/New-UI-UX/deliverables/FINAL-DESIGN-SPEC.md) dan disetujui Critic di [07-critic-final-approval.md](../../docs/New-UI-UX/deliverables/07-critic-final-approval.md).
- Ringkasan implementasi dan laporan akhir: [FINAL-REPORT.md](../../docs/New-UI-UX/deliverables/FINAL-REPORT.md).

## Pembaca dan tugas

- Lebih dari 80% pembaca membuka situs dari HP Android kelas menengah ke bawah dengan kuota terbatas. Desain dibuat **mobile-first**; desktop (`≥ 1000 px`) adalah pengembangan tata letak dua/tiga kolom.
- Pembaca datang dengan satu urusan ("cara daftar bansos", "syarat SKCK", "latihan CPNS"). Halaman harus menjawab cepat, menyorot biaya/kanal/syarat resmi, menyediakan "Urusan cepat", dan menawarkan langkah berikutnya yang nyata.

## Gaya dan identitas ("Map Warga")

Sudut pandang desain adalah **map berkas warga yang rapi** — bukan kop dinas dan bukan template SaaS generik:

- **Penanda visual khas:** garis ganda biru tua (`3 px + celah 3 px + 1 px`), stabilo kuning (`#ffc93c`) pada fakta kunci di kotak *Intinya*, **karcis antrean bertakik** untuk langkah bernomor, **tab map** sebagai `<h1>` halaman kategori, tab stabilo untuk "Urusan cepat", serta kontainer/kartu bersudut tajam (`0–2 px`, tanpa *pill* maupun gradien dekoratif).
- **Merek & Maskot ([ADR-016](../../docs/adr/016-aset-maskot.md)):**
  - **16–32 px (favicon):** glif **Ketupat Anyam** biru tua + kuning emas.
  - **≥ 48 px (ikon aplikasi & avatar) serta sapaan web:** maskot resmi **Bu Galuh** (*Tetua Desa · tokoh fiksi*, konsep A — sanggul samping dengan dua helai uban alami + tabung gulungan bambu bersabuk Ketupat Anyam; 100% bebas elemen IP anime).
  - **Wordmark header/footer:** `BeritaKonoha.id` Zilla Slab 700 dalam dua varian warna tetap (`wordmark-ink.v1.svg` dan `wordmark-light.v1.svg`) dimuat lewat `<img>`.
  - **7 state web bust (`apps/web/scripts/sites/beritakonoha/brand.json`):** `welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`, `idle`. Dipasang terbatas di papan tugas `.cv-board` pada beranda (`idle`), akhir artikel panduan (`teaching`/`serious`), cari kosong (`confused`), 404 (`surprised`), Tentang (`idle`), dan menu arena (`welcoming`). Tidak tampil di rubrik berita/politik (`noMascotCategories`) maupun layar hasil arena.

## Warna (token L1 + L2 `--cv-*`)

Token L1 di `site_themes` dan turunannya di `templates/civic/src/styles/tokens.css`:

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--color-primary` / `--cv-primary` | `#0e2f56` | Kop/tab map, garis ganda, footer, tombol utama, fokus terang |
| `--color-surface` / `--cv-sheet` | `#ffffff` | Latar utama dan teks panjang |
| `--color-text` / `--cv-ink` | `#0f172a` | Teks isi dan judul |
| `--color-accent` / `--cv-mark` | `#ffc93c` | Stabilo fakta kunci, karcis langkah, pita kiri Urusan cepat, garis atas Akademi |
| `--cv-ink-soft` | `color-mix(in srgb, var(--color-text) 75%, var(--color-surface))` (`#4b515f`) | Meta tanggal, nama pembicara papan, label kecil (≥ 4,5:1) |
| `--cv-paper` | `color-mix(in srgb, var(--color-accent) 14%, var(--color-surface))` (`#fff7e4`) | Pembuka beranda, laci menu, panel cari, sumber Intinya, kartu latihan |
| `--cv-board` | `color-mix(in srgb, var(--color-accent) 28%, var(--color-surface))` (`#fff0c8`) | Papan tugas `.cv-board` dan host arena |
| `--cv-hairline` / `--cv-control` | 16% / 62% teks di atas latar | Garis pemisah ledger & batas tombol/input |
| `--cv-good` / `--cv-bad` / `--cv-warn` | `#166534` / `#a61b1b` / `#7c4a03` | Status saja (lulus ambang, belum mencapai, peringatan) |

Aturan warna:
- Teks panjang selalu di atas `--cv-sheet` (`#ffffff`). Kuning `--cv-mark` tidak pernah dipakai sebagai warna teks di atas latar terang.
- Warna status tidak menjadi satu-satunya pembawa arti (selalu disertai teks).

## Huruf

| Peran | Huruf | Ukuran HP → desktop (`--cv-t-*`) | Tinggi baris |
|---|---|---|---|
| Dek pembuka beranda | Zilla Slab 700 | `24 → 40 px` (`--cv-t-dek`) | `1,15` |
| Judul halaman (`h1`) | Zilla Slab 700 | `28 → 46 px` (`--cv-t-h1`) | `1,15–1,2` |
| Subjudul (`h2`) | Zilla Slab 700 | `24 → 30 px` (`--cv-t-h2`) | `1,2` |
| Judul kecil / kartu (`h3`) | Zilla Slab 700 | `20 → 22 px` (`--cv-t-h3`) | `1,25` |
| Teks isi artikel | Source Sans 3 400 | `18 → 19 px` (`--cv-t-body`) | `1,65` |
| UI & tombol | Source Sans 3 700 | `17 px` (`--cv-t-ui`) | `1,25–1,3` |
| Meta & label kecil | Source Sans 3 400/700 | `15 px` (`--cv-t-small`, minimum) | `1,3–1,5` |

- **Kebijakan preload (fallback m14):** Untuk menjaga LCP 360 px pada jaringan 4G lemah, `civic` hanya mem-preload `Source Sans 3 400` (`15,7 KB`); `Zilla Slab 700` dimuat dengan `font-display: swap` disertai metrik fallback `@font-face` (`Zilla Slab Fallback` & `Source Sans 3 Fallback` ber-`size-adjust`) agar CLS tetap ~0.
- `text-wrap: balance` pada `h1`–`h3` dan dek; `tabular-nums` pada angka skor/waktu; `overflow-wrap: anywhere` pada kata/URL panjang.

## Jarak, breakpoint, dan tata letak

- Skala spasi `--cv-s-1..9`: `4, 8, 12, 16, 24, 32, 48, 64, 96 px`. Gutter HP `16 px`, tablet `20 px`, desktop `24 px`. Kontainer maks `1200 px`, kolom baca `42.5rem` (`680 px`).
- Breakpoint: `320 px` (xs), `360 px` (sm), `400 px` (tombol teks header), `600 px` (md), `1000 px` (lg / desktop 2–3 kolom).
- **Tanpa overflow horizontal** dari `320 px` ke atas.

## Interaksi dan aksesibilitas (WCAG 2.2 AA)

- Target sentuh minimum `--cv-tap` = **`44 × 44 px`** untuk kontrol interaktif (daftar isi memakai `44 px` pada `@media (pointer: coarse)`).
- **Header responsif:** `< 400 px` memakai tombol ikon 44×44 dengan label aksesibel `"Cari"` / `"Menu"`; `≥ 400 px` memakai tombol teks; `≥ 1000 px` membuka kolom cari di header dan submenu rubrik `<details>` (tutup otomatis lewat `Esc` atau klik di luar).
- Cincin fokus `3 px` `:focus-visible` global (kuning `--cv-mark` di atas latar biru tua); *skip link* ke `#isi`.
- **Gerak terukur:** Animasi masuk maskot di artikel hanya berjalan sekali (`260 ms`) melalui `IntersectionObserver` bila slot berada di bawah lipatan; progres baca di bilah bagian memakai `animation-timeline: scroll(root)`. Pada `prefers-reduced-motion: reduce`, seluruh durasi gerak (`--cv-dur-*`) diset `0ms`.
- Penuh SSR tanpa navigasi klien (`ADR-007`); panel cari (`<details>`), daftar isi inline, dan tautan menu footer `#menu-situs` tetap bekerja tanpa JavaScript.

## Komponen dan struktur utama

Spesifikasi komponen bersama tetap terdokumentasi di [design-system/komponen.md](../komponen.md). Komponen khusus `templates/civic`:

- **Beranda (`HomeView.vue`):** Pembuka kertas krem (`<h1>` nama site kecil + garis ganda + dek Zilla + kotak cari + "Urusan cepat" dari menu `shortcuts` + sapaan `Bu Galuh` `idle`), sorotan, panduan pilihan, band latihan (`PracticeCallout`), ledger terbaru bertanggal, rubrik berpasangan, dan arsip.
- **Artikel (`ArticleView.vue`):** Urutan mobile-first (*Intinya* bergaris ganda di atas lipatan → gambar → daftar isi inline > 6 bagian di `<details>` → isi berkarcis langkah → "Langkah berikutnya" dengan sumber resmi, ajakan latihan/maskot, & kotak cari), bilah bagian lengket `44 px` + dialog TOC, serta rel meta & daftar isi di desktop.
- **Kategori, Cari, 404 (`CategoryView`, `SearchView`, `NotFoundView`):** Tab map `<h1>`, ledger seragam, paginasi "Halaman X dari Y" di HP, dan papan maskot + "Urusan cepat" + rubrik pada cari kosong dan 404.
- **Footer (`CivicFooter.vue`):** Latar biru tua bergaris ganda, menu footer, penafian `copy.disclaimer` (`"BeritaKonoha bukan situs pemerintah."`), dan hak cipta. Blok "Urusan cepat" tampil di desktop (`≥ 1000 px`) dan disembunyikan di HP (`< 1000 px`) agar tinggi footer HP ringkas.
