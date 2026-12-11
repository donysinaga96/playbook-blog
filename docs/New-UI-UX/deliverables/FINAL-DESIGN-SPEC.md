# FINAL DESIGN SPEC — Redesign BeritaKonoha.id

- **Status:** TERKUNCI untuk Hard Gate · menunggu persetujuan pemilik proyek (Tahap 5)
- **Disusun:** Orkestrator (Opus), 2026-12-11, branch `feat/new-ui-ux-redesign`
- **Sign-off Critic:** `04-critic-signoff.md` — `APPROVED_WITH_CONDITIONS` (S1–S14). Semua syarat ditulis di dokumen ini; peta pemenuhannya ada di §13.
- **Pelaksana:** hanya `redesign-frontend-engineer` (Sonnet, medium), urut milestone di `IMPLEMENTATION-ROADMAP.md`, dan **tidak sebelum** pemilik menyetujui §2.

---

## 0. Cara membaca dokumen ini (aturan sumber kanonik — S1)

**Urutan prioritas bila ada beda:** (1) dokumen ini → (2) `04-orchestrator-decisions.md` → (3) sumber kanonik per topik di bawah → (4) bagian lain proposal (hanya penjelasan/latar).

| Topik | Sumber kanonik | Catatan |
|---|---|---|
| Penempatan, ukuran, state, gerak maskot | `02-ux-ia-proposal.md` **Lampiran §A** (A.0 + A.1) | Dengan amandemen §9.6 dokumen ini (A1, A5, A18) |
| Leksikon (istilah dipakai/tidak) | `02-ux-ia-proposal.md` **Lampiran §B** | Dengan amandemen §4.4 (gelar = "Tetua Desa") |
| Dampak multi-site per perubahan | `02-ux-ia-proposal.md` **Lampiran §C** | Visual §7 hanya untuk kolom "berkas perkiraan" |
| IA, blueprint halaman, SEO, A11y | `02-ux-ia-proposal.md` §2–§14 | Dengan amandemen §7 dokumen ini |
| Token, komponen, layout visual, motion | `02-visual-motion-proposal.md` R2 §2–§6 | Dengan amandemen §5–§8 dokumen ini |
| Karakter (bentuk, palet, larangan, IP) | `02-mascot-brand-proposal.md` R2/R2.1 §2–§5, §7.1, §7.3, §10.2–§10.5 | Dengan amandemen §9 |
| Aset karakter | `mascot/r2/*.svg` (master) | Ekspor per §9.5 |

**Bagian yang BATAL dan tidak boleh disalin ke kode** (sisa versi lama yang bertabrakan):
- `02-visual-motion-proposal.md`: §4.10 kontrak `head`/`onDark`/`title: "Kepala Desa"` dan tabel ukuran `--mascot-*`; §6.3 tabel koreografi maskot; §5.4 "bust varian di-latar-gelap … mentor di garis yang sama"; §2.5 lubang lontar, rusuk daun, simpul glif 12 px, dan nama "Lontar"; §4.9 sumber teks footer `settings.labels`; §0 dan §2.1 kata "Kepala Desa"; M13 "12 px".
- `03-cross-review-creative.md` §3 (tabel ukuran maskot).
- `02-mascot-brand-proposal.md`: §8.2 daftar pra-muat, §8.3 (badan penuh di barisan mentor), §9 (tabel penempatan), §10.1 baris OG badan penuh, §1 klaim "D1.13 dipenuhi", §2.2 angka "2,47–2,56 kepala", §7.2 microcopy #1, #2, #7, §8.1 durasi `celebrating` ≤ 900 ms, §3.6 brief 3D lama.
- `02-ux-ia-proposal.md`: §9 baris "Pencarian kosong, 404: di atas/samping teks"; §10.2 baris "Beranda h1: Nama site (opsi `home.intro`)"; semua anjuran "tombol teks dulu" di < 360 px (R2-6, §2.2, §13 #3); §B.2 baris "Kepala Desa".
- **Seluruh sebutan "Lontar (Tugas)" di `02-visual-motion-proposal.md`** (§2.3, §5.0, §5.1, §5.4, §5.5, §8, tabel ornamen, dll.) dibaca sebagai **papan tugas `.cv-board`** (§6). **Semua ukuran maskot di Visual §5** (mis. "bust 96 + lontar" di hasil arena) tunduk pada UX §A + §9.6 dokumen ini.

---

## 1. Arah produk

**Satu kalimat:** BeritaKonoha adalah *map berkas warga yang rapi* — panduan urusan publik Indonesia yang jernih dan bisa dipercaya — dengan dunia desa ninja yang hidup di pinggiran yang tepat (Akademi, sapaan, halaman buntu), dipimpin seorang Tetua Desa orisinal yang juga menjadi wajah merek di web dan media sosial.

**Konsep visual "Map Warga"** (Visual R2 §0–§2): sudut pandang warga yang menyiapkan berkas, bukan instansi yang mengesahkan. Lembar putih, angka penting distabilo, langkah bernomor seperti karcis antrean, rubrik dipisah tab map, garis ganda memisahkan kepala dari isi.

**Dikenali tanpa logo lewat:** garis ganda biru tua · stabilo kuning pada fakta kunci · karcis bertakik untuk langkah · tab map kategori · tab stabilo "Urusan cepat" · judul slab Zilla di atas isi sans · glif Ketupat Anyam · Tetua Desa dengan tabung gulungan bambu (konsep A).

**Yang tidak dilakukan:** tidak ada kartu bergaya SaaS, pill, gradien, glassmorphism, ungu, segel/stempel otomatis, kop dinas, rotasi otomatis, animasi di atas lipatan, chatbot mengambang, atau maskot di berita serius.

---

## 2. Keputusan yang meminta persetujuan pemilik (Hard Gate)

> **DISETUJUI pemilik 2026-12-11: semua default P1–P10** (`04-orchestrator-decisions.md` Ronde 4). Perbaikan D2.13 tetap wajib sebelum aset Bu Galuh dikunci.

Dokumen ini ditulis dengan **default** di kolom kanan. Pemilik cukup menyetujui atau mengganti.

| # | Keputusan | Default di spesifikasi ini |
|---|---|---|
| P1 | **Maskot resmi** (§9): A Bu Galuh / B Bu Asih / C Bu Ratri | **A · Bu Galuh** (rekomendasi Mascot, Critic, Orkestrator) |
| P2 | Huruf judul Zilla Slab 700 (huruf merek Mozilla, lisensi OFL) | **Zilla Slab 700**; cadangan Plus Jakarta Sans 800 |
| P3 | Teks dek beranda | **"Urusan warga, dijelaskan sampai tuntas."** (2 baris; versi UX 3 baris tidak muat anggaran — `specimen/dek-360.png`) |
| P4 | Label menu "Info CPNS", "Bansos" (baris HP), "Dokumen & Surat Pribadi" | **Tidak berubah** (label sekarang) |
| P5 | Hapus "Beranda" dari baris rubrik HP | **Tidak** (urutan menu 5fce44d tetap) |
| P6 | Hapus strip "Panduan Layanan" dari beranda | **Ya** (sudah terwakili Urusan cepat + Panduan pilihan + menu) |
| P7 | Perbaikan bersama di `templates/base` yang **mengubah tampilan Dapur Nusantara/Kabar Tekno**: (a) target sentuh 44 px (paginasi, subkategori, daftar isi, footer, tag — UX C-9); (b) cincin fokus 3 px global, terlihat saat navigasi Tab (C-9); (c) 404 tanpa baris path mentah `<code>` panjang (C-15) | **Ya**, dengan screenshot diff ketiganya ditunjukkan ke pemilik sebelum merge |
| P8 | MR opt-in untuk site lain: h1 tersembunyi di beranda base; saran di 404/cari kosong base | **Tidak di Fase 2** (MR terpisah bila disetujui kemudian) |
| P9 | Pencarian longgar (prefiks + OR) — mengubah hasil cari semua site | **Tidak di Fase 2** |
| P10 | Guard `tests/multisite-names.test.ts` (merah sejak commit 9a4049f karena `.claude/agents/redesign-*.md`) | **Kecualikan `.claude/` dan `docs/` dari pemindaian** (Milestone 0) |

---

## 3. Arsitektur teknis (mengikat)

| # | Aturan | Asal |
|---|---|---|
| T1 | Markup khas redesign hidup di **template baru `templates/civic`** yang mewarisi `templates/base` (ADR-005/008). Hanya BeritaKonoha memakainya. `templates/news` tidak disentuh. | D1.1 |
| T2 | Override di civic: layout + view `home`, `article`, `category`, `search`, `not-found`. View `page` (termasuk arena Latihan CPNS) **tidak** di-override; arena tetap di base, ditata ulang lewat CSS civic. | D2.4 |
| T3 | Perubahan di `templates/base` (dan core) **hanya** baris UX §C yang kolom lokasinya menyebut base/core, yaitu persis: **C-2** (h1 base hanya bila P8 disetujui — default tidak), **C-8** (laci: dua `<nav>` berlabel beda), **C-9** (fokus 3 px, reduced-motion global, target 44 — P7), **C-13** (h2 visually-hidden di kategori base), **C-15** (404 `homeHref`, tanpa path `<code>` — P7), **C-5** (`menuLocations` dari manifest template aktif per request + admin menu — D3.1), **C-22** (link ikon/apple-touch/manifest/theme-color + route `manifest.webmanifest`, hanya bila site punya `brand.json`), **C-23** (JSON-LD `Organization`/`BreadcrumbList`, hanya site ber-`brand.json`), aditif `PracticeView.reading` + ringkasan `practice` (C-18 sebagian; `SearchView.total` & `CategoryView.featured` = [N]), **C-20** (`ChromeView.mascot` + komponen gambar maskot generik `<img>`), **C-21** (arena di `PracticeArena` base: h1 tunggal, hapus rotasi, briefing, bilah pemandu 48, peta nomor, alertdialog, `aria-live`, perbaikan mood mentor, **slot host maskot**), plus ekspor aditif komponen base dan definisi section `practice-callout` (komponen hanya di civic). Baris §C lain = civic saja. **Kelas `cv-*` dilarang di markup base**; base hanya memakai kelas netral (mis. `.practice__host`), tampilan papan/host diberikan CSS civic. | D1.1, D2.4, D2.5, Critic V2 |
| T4 | Tidak ada bendera opsi baru di base. Token khusus hidup di manifest civic (L2 `--cv-*`). Tidak ada key baru di `baseTokenSchema`. | D1.4, B5 |
| T5 | Teks khusus Konoha lewat opsi `copy.*` manifest civic (`copy.homeDek`, `copy.disclaimer`, dst.). | D2.7 |
| T6 | Satu sumber data maskot: `ChromeView.mascot` (diisi pipeline server/middleware dari `brand.json` per site — jalur B, D3.3; ADR 016; `null` untuk site lain → tanpa DOM, tanpa request). `apps/web` tidak membaca opsi template. Tanpa `@view-transition`. | D1.2 |
| T7 | Aset maskot = file statis per state di media site, dimuat `<img>`. Nol `v-html`, nol seni karakter di kode bersama. | D1.3 |
| T8 | Delta CSS yang terunduh Dapur Nusantara **≤ 4 KB gzip**; bila lebih, CSS dipisah per template. | D2.9 |
| T9 | Pindah BeritaKonoha `news` → `civic` = langkah produksi terpisah (`site_themes.template_key`), rollback = kembali ke `news`. | D2.15 |
| T10 | **Milestone 0 wajib hijau sebelum commit apa pun ke `templates/base` atau registrasi `civic`** (§12, S8). | D1.19, S8 |

**Kontrak data maskot (menggantikan Visual §4.10):**
```ts
// ChromeView.mascot — null untuk site tanpa maskot
mascot: {
  name: string                                  // "Bu Galuh"
  lore: string | null                           // "Tetua Desa · tokoh fiksi" — hanya dipakai di arena & Tentang
  bust: Partial<Record<MascotWebState, ImageView>>
  lines: Partial<Record<MascotPlacement, string>> // ≤ 120 karakter, ditinjau redaksi
  seriousCategories: string[]                   // slug → placement `articleSerious`, state `serious` (A8)
  noMascotCategories: string[]                  // slug → tanpa maskot (A10)
} | null
type MascotWebState = 'welcoming'|'teaching'|'serious'|'confused'|'surprised'|'celebrating'|'idle'
type MascotPlacement = 'home'|'articleNext'|'articleSerious'|'searchEmpty'|'notFound'|'about'|'arenaMenu'|'arenaPass'|'arenaBelow'
```
- Template hanya mengenal `state` dan `placement`, tidak mengenal nama tokoh.
- `articleNext` (A7, `teaching`) boleh hangat; `articleSerious` (A8, `serious`) **selalu tanpa humor**.
- Bila state yang dibutuhkan **tidak ada** di `bust`, atau `lines[placement]` kosong → slot dirender sebagai papan/teks **tanpa tokoh** (UX L3) atau dilewati; **tidak pernah** diganti state lain.
- `ImageView` maskot wajib membawa `width`/`height` (CLS 0).

---

## 4. Arsitektur informasi final

### 4.1 URL & struktur
URL publik **tidak berubah** dan tidak ada redirect baru (UX §2.1, §10.1). Rute cari tetap `/search`.

### 4.2 Navigasi
Mengikuti UX §2.2 dengan default P4/P5 (label & urutan menu tetap). Header:
- **≥ 360 px:** glif 32 + wordmark "BeritaKonoha.id" Zilla 700 22 px + tombol teks 44 px "Cari", "Menu" (terbukti muat, `specimen/lockup-360.png`).
- **< 360 px:** glif 32 + wordmark 22 px + **tombol ikon 44 px** berlabel aksesibel (`aria-label="Cari"` / `"Menu"`) dengan **padding header 8 px, jarak glif–wordmark 6 px, jarak antar-tombol 4 px** (D2.16, S9). Terbukti muat di 320 dan 359 px tanpa terpotong (`specimen/header-320.png`: wordmark 163 px dalam ruang 208 px; tinggi header 59 px termasuk garis ganda). Tombol teks di < 360 px dilarang (render 320 memotong ".id").
- **≥ 1000 px:** glif 40 + wordmark Zilla 700 28 px.
- Baris rubrik HP 44 px, gulir horizontal dengan penanda tepi (UX §2.2). Desktop: kotak cari terbuka di header.
- Header **kop putih** dengan garis ganda di bawah (Visual §4.2). Tanpa tanggal di header (D2.8).

### 4.3 Lokasi menu `shortcuts` — "Urusan cepat"
Lokasi menu baru di **manifest civic** (UX C-5, K9). 6–8 tautan, tanpa nomor/peringkat (D1.7). Dipakai di beranda, cari kosong, 404, laci menu, footer. Item "Latihan CPNS" wajib ada (jembatan minimum ke arena).

### 4.4 Leksikon
Kanonik = UX Lampiran §B, dengan satu amandemen: **gelar lore = "Tetua Desa"**, status *Terbatas* (hanya arena + Tentang, selalu disertai "tokoh fiksi"); "Kepala Desa" = *Tidak dipakai*. "Hokage", "Shinobi", "Akademi Ninja", "Misi", "Arsip Desa", "Lontar" = tidak tampil ke pembaca. "Akademi" hanya sebagai eyebrow di band latihan.

### 4.5 Jembatan arena ↔ artikel CPNS
UX §7 (data `practice.promote`/`practice.reading` di `apps/web/scripts/sites/beritakonoha/practice.json`; kode bersama tidak menyebut "cpns").

---

## 5. Design System

### 5.1 Token
**Kanonik:** Visual R2 §3.1–§3.7 (blok CSS `templates/civic/src/styles.css`), dengan amandemen:
- `--cv-lontar` → **`--cv-board`** (nilai sama ≈ `#fff0c8`); `--cv-rib` **dihapus**. Kelas `.cv-lontar` → **`.cv-board`**; hapus `radial-gradient` lubang dan dua garis rusuk; sudut potong serong 6 px dipertahankan (S11).
- Tidak ada palet gelap (Visual §3.4 dihapus).
- Dua hue merek saja: biru tua `#0e2f56` + kuning `#ffc93c`. Ungu = 0. Warna status hanya untuk status.

### 5.2 Ringkasan nilai L1 (site_themes BeritaKonoha di template civic)
`color.primary #0e2f56` · `color.surface #ffffff` · `color.text #0f172a` · `color.accent #ffc93c` · `font.heading Zilla Slab` · `font.body Source Sans 3` · `weight.heading 700` · `radius.card 2px`.

### 5.3 Tipografi
Zilla Slab 700 (judul, dek, skor) + Source Sans 3 400/700 (isi/UI). Skala `--cv-t-*` Visual §3.5: h1 28 → 46 px, isi 18 → 19 px, UI 17 px, kecil 15 px. Sentence case; tanpa label kapital semua; `tabular-nums` untuk angka. Preload Zilla 700 + SS3 400 (41,8 KB) — QA mengukur LCP 360; bila memburuk, preload hanya SS3 + Zilla `swap` + `size-adjust` (m14). Zilla masuk `FONTS` base secara aditif (site lain tidak mengunduhnya).

### 5.4 Ruang, grid, bentuk
Visual §3.6: spasi basis 4; breakpoint xs 320 · sm 360 · md 600 · lg 1000 · xl 1280 (kontainer 1200, 12 kolom); radius 0/2 px, `50%` hanya cap hasil latihan & avatar penulis; **tanpa pill**; garis ganda di 4 tempat; perforasi di 2 tempat (slot iklan, kartu ujian); elevasi hanya untuk laci, daftar isi HP, dialog arena; tanpa `backdrop-filter`.

### 5.5 Kontras
Tabel Visual §3.3 (semua teks ≥ 4,5:1, mayoritas AAA). Kuning tidak pernah menjadi teks di latar terang. QA mengukur ulang di render nyata.

---

## 6. Komponen

Kanonik Visual R2 §4.1–§4.9, dengan amandemen:

| Komponen | Amandemen |
|---|---|
| Ledger (§4.4) | Thumb < 400 px = **72 px** (m6). Baris tanpa gambar tidak memesan kolom gambar (UX §3.3). |
| Blok beranda (§4.5) | Tidak menampilkan skor `localStorage` (m3). Gambar hero `lazy` kecuali hero section pertama (m5). |
| Artikel (§4.6) | Daftar isi HP = `<dialog>` dari atas (m4). Tidak ada aksi di dalam Intinya (K14). Block `note`, checklist interaktif, tanda "Dicek redaksi" = **[N]**. |
| Footer (§4.9) | Baris tetap "BeritaKonoha bukan situs pemerintah." dari **`copy.disclaimer`** (m2). Glif 32/40 menggantikan karcis "BK". |
| Wadah ucapan (§2.5) | **Papan tugas** `.cv-board` (S11): bilah terang `--cv-board`, sudut potong serong 6 px, tali 2 px biru tua dari figur ke tepi kiri papan, tanpa lubang, tanpa rusuk, tanpa simpul glif (m11), tanpa aksara/simbol keagamaan, statis. Isi: baris nama (15 px tebal `--cv-ink-soft`) + ucapan 17 px. Konteks tertutup: beranda (sapaan), cari kosong, 404, arena (menu + hasil). Tidak pernah di artikel. |
| Maskot `MascotFigure` | `<figure aria-hidden="true">` + `<img alt="">` dengan `width`/`height` eksplisit, `loading="lazy"` (kecuali 404 & cari kosong), `decoding="async"`, `fetchpriority="low"`; duduk di garis tanah 2 px. Hanya aset `bust` (§9.5). Tanpa varian `head`/`onDark`, tanpa perilaku `saveData`. |
| Cap hasil latihan (§4.8) | Satu-satunya cap di situs. Lingkaran bergaris ganda Ø88/112 berisi **satu kata "Latihan"** (teks HTML, ≥ 15 px), **tanpa glif ketupat** (S14, Mascot §2.1). Label lengkap "Di atas ambang latihan (proporsional)" tampil sebagai teks biasa ≥ 15 px di samping skor dan diumumkan `aria-live`. Tidak pernah di luar arena, medsos, atau artikel. |
| Wadah ucapan di arena | Varian papan **tanpa tali**: bust dan ucapan di satu papan (§7.4). |

---

## 7. Spesifikasi halaman

### 7.1 Beranda (S10, K1)
Struktur & ketahanan section: **UX §3.2–§3.4** (7 section: search-box + Urusan cepat, hero, Panduan pilihan redaksi, practice-callout, Terbaru, pasangan rubrik Bantuan Sosial (lengkap) + Berita (ringkas)), dengan **pembuka hierarki Visual**:

- `<h1>` = nama site "Berita Konoha", SS3 700 15 px `--cv-ink-soft` (kecil, sebagai label terbitan) → garis ganda 7 px → **dek `<p>`** Zilla 700 `--cv-t-dek` (24 px di 360, 40 px di 1280) dari `copy.homeDek` (P3). Nama tidak diulang dalam ukuran besar.
- Hitungan layar pertama 360×640 (satu-satunya hitungan berlaku):

| Elemen | px |
|---|---|
| Header (tombol 44 + padding 10 × 2) + garis ganda 7 | 71 |
| Baris rubrik HP | 44 |
| Jarak atas | 16 |
| h1 kecil 20 + 6 + garis ganda 7 + 10 | 43 |
| Dek Zilla 24 px × 2 baris | 55 |
| Jarak 16 + h2 "Mau mengurus apa hari ini?" 24 + 8 | 48 |
| Kotak cari | 52 |
| Jarak 12 + label "Urusan cepat" 20 | 32 |
| Urusan cepat 3 baris × 52 + 2 × 8 | 172 |
| **Total** | **±533** |

  Wajib: h1 + cari + **≥ 4 pintu** di atas lipatan; target 6 (muat dengan sisa ±107 px). QA mengukur di 360×640 dan 320×568.
- Sapaan maskot (A5) **setelah** Urusan cepat.
- Desktop 1280: blueprint Visual §5.1 (dek besar di kolom kiri, sapaan maskot B 120 di kolom kanan pembuka).

### 7.2 Artikel
UX §4 (urutan HP, batas layar pertama ≤ 640 px sampai tepi atas Intinya, artikel berita tanpa Intinya) + Visual §5.2 (kolom baca 690, kolom pinggir meta/bagikan di desktop, bilah bagian 44 px satu spesifikasi, progres baca terikat gulir). Maskot hanya A7/A8/A9 (§9.6). Tanpa maskot di berita/politik/bencana/duka/kriminal.

### 7.3 Kategori, tag, penulis, arsip
UX §5 + Visual §5.3 (tab map sebagai h1, filter/subkategori, ledger, paginasi). Tanpa maskot (kecuali kartu ajakan latihan di kategori CPNS, A13).

### 7.4 Latihan CPNS (arena) — S3, K6, K7
Fungsi ADR-014 **utuh** (tahap, mode, skor TKP berbobot, ambang proporsional, A–E/panah, retry, `localStorage practice:v1:`). IA & a11y: UX §6. Tampilan: Visual §4.8/§5.4 **dengan amandemen pemisahan maskot–mentor**:
- Band Akademi biru tua full-bleed dipertahankan (eyebrow "Akademi · Latihan", h1, deskripsi).
- **Host maskot** = bust `welcoming` **B 72 (360) / B 120 (1280)**. **Seluruh bidang bust berada di dalam papan tugas terang** (garis tanah 2 px di dalam papan), di sisi kiri band; teks sambutan di papan yang sama. **Tanpa tali di arena** (figur dan ucapan sudah satu papan). **Tidak ada piksel bust di atas biru tua**, sehingga aset `onDark` tidak diperlukan. Markup: slot netral `.practice__host` di `PracticeArena` base; tampilan papan dari CSS civic (T3).
- **Barisan 4 mentor** di bidang terpisah (di bawah host di 360; kolom kanan di 1280), mentor 56/96 px, tanpa rotasi otomatis. Maskot dan mentor **tidak pernah** berdiri di garis tanah yang sama dengan skala yang sama. Badan penuh maskot **tidak dipakai** di Fase 2.
- Kartu ujian (stub mentor | perforasi | isi), bilah pemandu 48 px di HP, pilihan A–E 44–56 px, lembar hasil bergaris ganda.
- Hasil ≥ ambang: bust `celebrating` B 72/120 + cap "Latihan"; < ambang: bust `teaching` B 72/120 + kalimat dorongan tanpa menghakimi. Bust hasil juga duduk di dalam papan terang. Mentor memakai pemetaan mood yang diperbaiki **secara parsial** (D3.4): saat salah/berpikir pose `happy` tidak dipakai, postur/efek lebih tegas, umpan balik teks jelas; wajah WebP beku tetap tersenyum tipis (render ulang mentor = [N]).
- Jembatan: "Bahan bacaan" (UX §7).

### 7.5 Pencarian, pencarian kosong, 404, statis
UX §8 + Visual §5.5. Cari berhasil: tanpa maskot (angka total hasil = [N], D3.1). **Cari kosong:** kotak cari terisi, saran Urusan cepat + rubrik, bust `confused` B 96/144 + papan tugas. **404:** tanpa path mentah, kotak cari, Urusan cepat, bust `surprised` B 96/144 + papan tugas. Halaman Tentang memuat potret `idle` + "tokoh fiksi maskot BeritaKonoha" + "BeritaKonoha bukan situs pemerintah". Kebijakan/Pedoman/Disclaimer/Kontak/galat 500: tanpa maskot.

---

## 8. Interaksi & motion

Kanonik Visual R2 §6.1, §6.2, §6.4, §6.6 (katalog M1–M10, M13, M15–M18, M21; ≤ 2,5 KB gzip JS non-arena; tanpa pustaka animasi; tabel reduced-motion wajib). Amandemen:
- **M13 maskot masuk** = UX A.0 #6: sekali, geser **8 px** + opacity, ≤ 260 ms, hanya bila slot di bawah lipatan, CSS `animation-timeline: view()` (tanpa dukungan → statis), 0 ms saat reduced-motion.
- **Gerak maskot di arena** = UX A20/A21: ≤ 260 ms, ganti state = ganti `src` (M15), tanpa putaran/konfeti/loncat/kedip (m10).
- Tidak ada animasi di atas lipatan, tidak ada loop di luar arena, tidak ada rotasi sorotan mentor, tidak ada view transition.
- Interaksi unggulan Fase 2: tab stabilo & ledger yang merespons sentuhan (M5), progres baca + daftar isi aktif (M8, M9), salin tautan dengan umpan balik teks (M10), umpan balik jawaban benar/salah berlabel (M16, M17), lembar hasil latihan dengan cap (M18), maskot kontekstual per state.

---

## 9. Maskot resmi & sistem identitas

### 9.1 Tiga konsep (pemilik memilih — P1)
Render: `mascot/r2/render/` (bust, 10 ekspresi, ikon 16–512, siluet, komposit mentor). Skor Critic dari render (`04-critic-signoff.md` §3):

| | **A · Bu Galuh** | B · Bu Asih | C · Bu Ratri |
|---|---|---|---|
| Lore | Tetua Desa · Penjaga Gulungan (±48 th) | Tetua Desa · Ibu Pengayom (±55) | Tetua Desa · Mantan Penjaga Gerbang (±44) |
| Watak | Tegas soal fakta, sabar soal orang, humor kering | Sabar, menenangkan, hangat | Lugas, menyemangati, spontan |
| Penanda ninja orisinal | Tabung gulungan bambu di punggung + tali bergesper Ketupat Anyam | Pelindung lengan kain + tongkat bambu berkepala ketupat; berkerudung | Selubung leher diturunkan + kepang beruban |
| Siluet | Sanggul samping + batang diagonal ("S") | Kubah lonceng (terkuat) | Kepang + cincin selubung |
| Skor Critic (8 kriteria) | **30/40 · lulus** | 28/40 · lulus batas | 24/40 · **gagal ambang** |
| Catatan | Paling setia pada palet merek; 48 px terbaca | Siluet terkuat; biaya tata kelola (simbol keagamaan × konten politik/jenaka) | Wajah terbaca licik/antagonis; paling dekat trope Kakashi |
| Status | **Rekomendasi** | Pilihan sah dengan syarat S13 | Butuh perbaikan terarah + cek ulang Critic sebelum lock |

**Rekomendasi Orkestrator: A · Bu Galuh.** Alasan skalabilitas: (1) di 16–32 px semua konsep memakai glif Ketupat Anyam yang sama, jadi favicon tidak bergantung pada pilihan; (2) di 48–512 px wajah A paling setia pada biru tua + kuning sehingga avatar medsos langsung tersambung ke situs; (3) siluet asimetris sanggul + tabung tetap dikenali di crop lingkaran 180 px; (4) rentang nada paling lebar (tegas di bansos, jenaka tipis di 404) tanpa beban tata kelola B.

**Bila pemilik memilih B:** kebijakan tata kelola Mascot §4.3 (tanpa varian tanpa kerudung, mode jenaka terbatas, tanpa stiker/meme bebas, kehati-hatian konten musiman dan politik) disalin ke dokumen ini dan ke Pedoman sebelum implementasi.
**Bila pemilik memilih C:** perbaikan terarah dulu (lunakkan alis & sudut mata, idle tersenyum simetris, gambar ulang lengan bersilang, selubung tidak pernah dinaikkan), lalu Critic memeriksa ulang C saja sebelum lock.

### 9.2 Spesifikasi karakter (konsep A; pola sama untuk B/C)
Kanonik Mascot R2.1 §2–§3, dengan:
- **Proporsi terukur ±2,9 kepala** (badan penuh; diukur Critic di render) — angka "2,47–2,56" batal (S5). D1.13 diamandemen oleh D2.14 dengan syarat S3.
- Gaya: vektor datar bervolume, garis warna lokal, 2 tingkat bayangan; tangan mitten (selaras mentor). Kontur luar boleh tetap gelap; keselarasan dengan mentor dicapai lewat palet, tangan, bingkai, dan **pemisahan penempatan** (S3), bukan proporsi.
- Larangan IP (Mascot §2.2 + §3.5): tanpa ikat kepala/pelat dahi, tanda dahi, pirang, kuncir dua, haori hijau, rompi berkantong gulungan, topi kerucut, aksara Jepang, simbol daun/spiral; tabung tidak dibesarkan menjadi senjata/alat pemanggil; rambut tetap gelap dominan (tidak beruban penuh).
- **Brief 3D turunan (masa depan, m12/S6), sisi ditulis relatif penonton sesuai render `a-galuh-bust.png`:** "…dark hair swept back with a side part, **a low side bun on the viewer's left (her right)**, **two tapered silver strands rooted at the front hairline beside the part, combed back and fading into dark hair before the side of the head; plain dark bun with a diagonal navy tie (no silver on the bun, nothing at the temples)** (no streaks at the temples); **bamboo scroll tube carried diagonally on the back, its capped end rising toward the viewer's upper right**…" — sisa brief Mascot §3.6 tetap. Arah cahaya untuk turunan 3D: kiri atas (selaras mentor, m13); aset vektor sekarang tidak diubah.
- Nama tokoh dicek di PDKI (kelas 9/16/41) sebelum avatar medsos diganti (S6).

### 9.3 Personality bible
Mascot R2 §7.1 (dua mode: otoritatif vs hangat), §7.3 (pagar interaksi). Aturan wajib (S7):
- Coret microcopy §7.2 #1, #2, #7.
- **Tanpa jam** (tidak ada "selamat pagi/malam" — cache CDN), **tanpa janji percakapan** ("nanti saya tunjukkan…"), **tanpa maskot di galat 500/loading**.
- Kalimat ≤ 120 karakter, dari data site, ditinjau redaksi, tanpa syarat/angka/tanggal pemerintahan, dan menunjuk elemen nyata di halaman.
- Sapaan beranda memakai versi UX §9. Tidak pernah memakai kata "resmi" tentang BeritaKonoha.

### 9.4 Sistem state
10 state digambar (`*-ekspresi.svg`). **Web Fase 2 memakai 7:** `welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`, `idle`. `happy`, `thinking`, `disappointed` untuk medsos/stiker saja (mentor tetap memakai `disappointed` lewat pemetaan `sad`).

### 9.5 Daftar aset Fase 2 — tertutup (S4)
| Aset | Isi | Anggaran |
|---|---|---|
| `bust-{state}.svg` × 7 | Diekspor dari master `*-ekspresi.svg`/`*-bust.svg`; **viewBox & titik jangkar identik** antar-state; tanpa latar panel, tanpa label | ≤ 8 KB gzip per file (fallback WebP 2× ≤ 20 KB) |
| `glyph.svg` | Ketupat Anyam di ubin biru tua | ±1 KB |
| Ikon wajah PNG | 48, 180 (apple-touch), 192, 512, maskable 512 | dari `*-icon.svg` |
| Favicon | `favicon.svg` (glif) + `favicon-16.png`, `favicon-32.png` / `.ico` | dari `glyph.svg` |
| OG default 1200×630 | Kertas, garis ganda, glif + wordmark, bust `welcoming` di kanan, tanpa teks kecil, tanpa cap (m8) | ≤ 300 KB |
| Wordmark | "BeritaKonoha.id" **Zilla Slab 700**, dikonversi ke path dari font, tanpa modifikasi huruf (m1) | SVG |

Ekspor **dirender dan diperiksa Orkestrator** sebelum slot maskot di-merge. Sebelum itu slot memakai fallback teks tanpa tokoh (UX L3), **bukan placeholder**. Tidak ada aset badan penuh, `head`, atau `onDark` di Fase 2.

### 9.6 Penempatan
Kanonik **UX Lampiran §A** (A1–A21 + A.0), dengan amandemen:
- **A1 header:** glif **32 (< 1000 px) / 40 (≥ 1000 px)**; wordmark Zilla 700 **22 px / 28 px**. Ukuran sah G di A.0 #2 ditambah 32 (sudah ada) — G 28 tidak dipakai di header.
- **A5 beranda:** B 48 (360) / B 120 (1280), state `welcoming`; bila Gate S12(b) menunjukkan mata tertutup terbaca "mengantuk" di 48 px → pakai `idle`.
- **A18 arena menu:** B 72 (360) / B 120 (1280) di papan tugas, bidang terpisah dari barisan mentor (§7.4). Baris F 160 **dihapus** (S3).
- Maksimal 1 maskot utama per halaman non-arena; tidak pernah melayang/menempel; tidak bisa ditutup karena tidak menutupi apa pun (A.0 #7).

### 9.7 Lambang & tangga ikon (S14, D1.12)
- **16–32 px = glif Ketupat Anyam** (satu bentuk, lolos grayscale — `glyph-SHEET.png`). **≥ 48 px = wajah** dalam ubin biru tua + cakram kuning.
- Aturan glif: tidak pernah di dahi tokoh; selalu berjanur + beranyam + kuning; tidak pernah belah ketupat polos ungu/violet; tidak dipakai sebagai hiasan Lebaran atau tombol "AI"; tidak dijadikan cap/segel.
- Lockup header (m1, m9): **glif 32 + "BeritaKonoha.id" Zilla 700 22 px** (< 1000 px) / **glif 40 + wordmark 28 px** (≥ 1000 px) di kop putih (biru tua + ".id" abu) dan versi biru tua (putih + ".id" kuning). Header desktop juga memakai glif, bukan wajah.

### 9.8 Kit media sosial
Struktur Mascot §10.4 + Visual §2.4: avatar = ikon wajah 512 (crop lingkaran aman); kartu fakta 1080×1350 (kertas, garis ganda, judul Zilla, satu angka berstabilo, sumber resmi sebagai teks, maskot ≤ 30% bidang, **tanpa cap/lencana**); carousel panduan (karcis per langkah); papan tugas hanya di konten Akademi; intro/outro video dengan garis ganda + glif. Do & Don't: Mascot §10.5.

---

## 10. SEO & aksesibilitas

**SEO** (UX §10): URL tetap; satu h1 per halaman (beranda kini punya h1); canonical, meta, JSON-LD dipertahankan dan ditambah `Organization` + `BreadcrumbList` (bukan `SearchAction`); `og:image` default dari bust `welcoming` (§9.5) diisi lewat `defaultOgImageId`; `<link rel="icon">` SVG + PNG 16/32, `apple-touch-icon` 180, `manifest.webmanifest` 192/512/maskable; title beranda tetap `nama – tagline` (dek tidak memakai tagline).

**A11y — WCAG 2.2 AA** (UX §11): reflow 320 tanpa overflow horizontal; target sentuh 44 px; cincin fokus 3 px global (kuning di latar biru tua); skip link; `prefers-reduced-motion` (Visual §6.6); `aria-live` untuk jawaban, skor, salin tautan, hasil cari; makna tidak hanya lewat warna; maskot `aria-hidden` + `alt=""` dengan nama & kalimat sebagai teks nyata; dialog konfirmasi arena memindahkan fokus.

**Performa:** CLS 0 dari maskot; maskot tidak pernah LCP; JS non-arena ≤ 2,5 KB gzip; delta CSS Dapur ≤ 4 KB gzip (T8); LCP 360 tidak memburuk.

---

## 11. Kontradiksi yang diputus (S2)

| # | Topik | Putusan |
|---|---|---|
| K1 | Pembuka beranda | h1 kecil (nama site) + dek Zilla besar; hitungan §7.1 |
| K2 | Header < 360 | Tombol ikon 44 px (D2.16) |
| K3 | Gelar lore | "Tetua Desa" (terbatas) |
| K4 | State per konteks | UX §A: 404 `surprised`, cari kosong `confused`, hasil ≥ ambang `celebrating`, < ambang `teaching`, menu arena `welcoming`; pra-muat `celebrating` + `teaching` saat soal dimulai |
| K5 | Wadah ucapan | Papan tugas `.cv-board`, tanpa nama "lontar" |
| K6 | Kontrak aset | Hanya `bust` per state; tanpa `head`/`onDark`; host arena di papan terang |
| K7 | Badan penuh di samping mentor | Dibatalkan untuk Fase 2 |
| K8 | Microcopy | Coret #1, #2, #7; sapaan versi UX §9 |
| K9 | Matriks multi-site | UX §C kanonik (`shortcuts` di manifest civic; h1 base = MR opt-in P8) |
| K10 | Proporsi | ±2,9 kepala (terukur) |
| m1 | Wordmark | Glif 32 + "BeritaKonoha.id" Zilla 700 22 px (< 1000) / glif 40 + 28 px (≥ 1000), huruf tidak dimodifikasi |
| m2 | Teks footer | `copy.disclaimer` |
| m3 | Skor di band beranda | Tidak ditampilkan |
| m4 | Daftar isi HP | `<dialog>` dari atas |
| m5 | Gambar hero | `eager` hanya bila hero section pertama |
| m6 | Thumb ledger < 400 | 72 px |
| m7 | Target 44 di base | D2.5 / P7 |
| m8 | OG default | Bust `welcoming` |
| m9 | Header desktop | Glif saja |
| m10 | Gerak maskot arena | ≤ 260 ms, ganti `src` |
| m11 | Simpul glif 12 px | Dihapus |
| m12 | Brief 3D | §9.2 |
| m13 | Arah cahaya 3D | Kiri atas (turunan saja) |
| m14 | Preload font | Visual default; fallback bila LCP memburuk |

---

## 12. Gerbang implementasi & verifikasi

**Diff tampilan site lain yang diizinkan (P7):** hanya target 44 px, cincin fokus 3 px (C-9), dan baris path 404 (C-15). Diff lain pada Dapur Nusantara/Kabar Tekno = regresi.

**Milestone 0 (S8, wajib sebelum commit ke `templates/base` / registrasi civic):**
(a) guard `multisite-names` hijau (P10); (b) suite DB dijalankan di lingkungan yang tersedia (container/CI), atau ditulis eksplisit suite mana yang menjadi gerbang bila DB tidak ada; (c) baseline screenshot Dapur Nusantara + Kabar Tekno 360/1280 termasuk status fokus, paginasi, tag, footer; (d) baseline CSS gzip yang diunduh Dapur; (e) rekonsiliasi `site_themes` produksi vs `agent-spec.json`; (f) ADR `templates/civic` + ADR jalur aset maskot (`ChromeView.mascot` + `<img>` per state). Kriteria keluar: (a)–(f) hijau/terarsip.

**Gate LIVE_AUDIT Tahap 7 khusus maskot (S12):** (a) render arena menu 360/1280 dengan host + mentor — bila host masih terbaca "stiker", host kembali ke teks tanpa tokoh (tidak menahan rilis); (b) `welcoming` di 48 px — bila terbaca mengantuk, sapaan beranda memakai `idle`.

**Gerbang rilis QA:** UX §14.1 (overflow 320/360, 1 h1, CLS 0, LCP, target 44, fokus, reduced-motion, console/network bersih, Dapur tanpa diff selain P7, arena fungsi utuh, tidak ada `<img>` maskot di site lain).

---

## 13. Peta pemenuhan syarat Critic

| Syarat | Dipenuhi di |
|---|---|
| S1 sumber kanonik | §0 |
| S2 kontradiksi | §11 |
| S3 pemisahan maskot–mentor | §7.4, §9.2, §9.6 |
| S4 daftar aset tertutup | §9.5 |
| S5 proporsi terukur | §9.2 |
| S6 brief 3D + PDKI | §9.2 |
| S7 microcopy | §9.3 |
| S8 Milestone 0 | §12 + roadmap |
| S9 header | §4.2, §9.7 |
| S10 pembuka beranda | §7.1 |
| S11 papan tugas | §6, §5.1 |
| S12 gate LIVE_AUDIT | §12 |
| S13 bila B/C | §9.1 |
| S14 aturan glif & cap | §6, §9.7 |

---

## 14. Di luar Fase 2 ([N] — usulan lanjutan)

Render ulang 4 mentor (ikat kepala tanpa pelat logam); maskot badan penuh di web; turunan 3D maskot; block `note` & checklist interaktif; tanda "Dicek redaksi" bertanggal; pencarian longgar (P9); perbaikan bersama base opt-in (P8); "Urusan paling dicari" berbasis data nyata; peringatan section kosong di admin; mode gelap.
