# 02 — Proposal UX, IA, SEO & Aksesibilitas (Tahap 2–3, **Revisi R2**)

- Agent: `redesign-ux-architect`. R1 = mode `PROPOSAL` (independen). **R2 = mode `CROSS_REVIEW`** (Tahap 4B, setelah membaca proposal Visual/Motion dan Maskot, `03-critic-review-r1.md`, dan `04-orchestrator-decisions.md` Ronde 1).
- Tanggal: 2026-12-11 · Branch: `feat/new-ui-ux-redesign`
- Input: `01-discovery-audit.md`, `01-mascot-brand-audit.md`, `01-baseline-qa.md` (+ Addendum produksi, 17 screenshot `screenshots/baseline/`, `_metrics.json`), `04-orchestrator-decisions.md` Ronde 0 + Ronde 1 (D0.1–D1.19). Kritik saya atas proposal rekan ada di `03-cross-review-ux.md`.
- Status: usulan. Semua keputusan tunduk pada Orkestrator dan persetujuan pemilik proyek (Hard Gate). Dokumen ini tidak mengubah kode.
- Label prioritas: **[W]** wajib Fase implementasi pertama · **[S]** sebaiknya (fase yang sama bila kapasitas cukup) · **[N]** nanti (dicatat, bukan Fase 2). **[P]** = butuh keputusan pemilik proyek.

---

## Revisi R2 — perubahan dari R1

Menutup `03-critic-review-r1.md` §5.2 (UX #1–#6), bagian UX di B5/B6, dan menyelaraskan dengan D1.1–D1.19.

| # | Perubahan | Menutup | Bagian |
|---|---|---|---|
| R2-1 | Beranda: tiga *category-strip* beruntun dihapus. Strip Panduan Layanan dibuang karena sudah terwakili oleh Urusan cepat dan Panduan pilihan. Bantuan Sosial + Berita dirender `templates/civic` sebagai **rubrik berpasangan** (dua pola berbeda). Totalnya 7 section | §5.2 #1, §3.4 | §3.2 |
| R2-2 | **Momen merek 360 ≤ 64 px**: lockup glif di header (0 px tambahan), ditambah h1 nama site berhuruf display satu baris + garis ganda. Hitungan layar pertama diulang: h1, kotak cari, dan 6 pintu urusan muat dalam 640 px | §5.2 #2 | §3.2 |
| R2-3 | h1 beranda = nama site, dan **teks dek `<p>` ditulis**. Opsi tema `home.intro` **dihapus** (K5). h1 Konoha datang dari `HomeView` civic; h1 tersembunyi untuk site lain menjadi MR base terpisah (opt-in) | §5.2 #4, D1.16, K5/K6 | §3.2, §C |
| R2-4 | **§B Leksikon tunggal** menggantikan tabel kosakata §2.5. Shinobi, "jalan ninja", "Arsip", dan "Misi" tidak dipakai. "Kepala Desa" dibatasi ke arena/Tentang | §5.2 #3, D1.16, K12 | §2.5, §B |
| R2-5 | Bilah bagian artikel: **satu spesifikasi**, tinggi total 44 px (= area sentuh). Daftar isi dibuka lewat `<dialog>` dari atas, bukan lembar bawah | §5.2 #5 | §4.1 |
| R2-6 | Header 320: hitungan teks Creative (280 px) menjadi jalur utama, tombol ikon 44 px menjadi cadangan. Wordmark tidak disembunyikan sebelum cadangan ikon dicoba. QA memutuskan dari render. Tanggal **tidak** tampil di header | §5.2 #6 | §2.2 |
| R2-7 | **§A Tabel tunggal penempatan maskot** (halaman × konteks × 360/1280 × state × aset × gerak × boleh ditutup). Ukuran mengikuti tangga D1.12. Aset berupa file statis per state (D1.3). Web hanya butuh **7 state** | B6, D1.15, K2/K3/K9/K13 | §9, §A |
| R2-8 | **§C Matriks dampak multi-site** `templates/base` vs `templates/civic` (D1.1) dari sudut IA/markup, termasuk temuan kode baru: `sections` hanya boleh di base, `menuLocations` bisa ditimpa template turunan, `settings.labels` hanya 4 kunci, dan CSS semua template terbundel ke semua site | B5, D1.1, D1.4 | §12, §C |
| R2-9 | Selaras D1.x: maskot lewat `ChromeView.mascot` + `<img>` statis, tanpa opsi tema `mascot` dan tanpa tombol tutup (D1.2, D1.3, D1.14). "Catatan Redaksi" [N] ditandatangani tim nyata (D1.11). "Dicek redaksi · tanggal" berupa teks [N] (D1.5). Footer memuat "bukan situs pemerintah" [W] (D1.5). Tidak ada aksi di dalam Intinya (D1.8). Urusan cepat tanpa nomor (D1.7). Tangga ikon dua jalur (D1.12) | D1.x | §4, §8, §9, §10.4 |
| R2-10 | Koreksi fakta R1: `chrome` dan `options` **sudah** di-*provide* oleh `TemplateLayout.vue:21-22`, jadi QuickLinks tidak butuh field VM baru. Lokasi `shortcuts` cukup di manifest civic (`manifest.ts:153` mewarisi lalu menimpa `menuLocations`), sehingga test base tidak berubah | — | §2.3 |
| R2-11 | Tambahan dari cross-review: `fetchpriority=high` untuk hero hanya bila hero adalah section pertama. Stabilo hanya untuk angka kunci. Arena host bust 72/120, dan badan penuh hanya bila asetnya lulus. Bilah pemandu arena dinaikkan ke 48 px | `03-cross-review-ux.md` | §3.2, §6.2, §A |

---

## 0. Ringkasan keputusan

1. **Arah produk: "jawab dulu, ajak kemudian."** Setiap halaman pertama-tama menjawab tugas warga (cari, baca syarat, latihan) dalam bahasa lugas. Semesta Konoha dan maskot hadir di *momen jeda* (sambutan beranda, akhir artikel, arena, pencarian kosong, 404), tidak pernah di jalur kritis membaca.
2. **IA tetap datar dan URL tidak berubah.** Tidak ada URL publik baru yang wajib; tidak ada redirect yang dibutuhkan. Perbaikan IA dilakukan lewat label menu (data), lokasi menu baru `shortcuts` (data per site), section beranda, dan blok penghubung yang digerakkan data `practice.json`.
3. **Tiga mekanisme baru yang aman multi-site** (R2: semuanya hidup di `templates/civic` atau di data site, sesuai D1.1, jadi Dapur Nusantara tidak berubah; rincian di §C):
   - Lokasi menu `shortcuts` ("pintu urusan") di manifest `templates/civic`, dipakai beranda, pencarian kosong, 404, laci, dan footer.
   - `practice.promote` + `practice.reading` di `practice.json` sebagai jembatan arena ↔ artikel CPNS, tanpa kata "cpns" di kode bersama.
   - h1 beranda = nama site, dirender terlihat oleh `HomeView` civic. ~~Opsi `home.intro`~~ dihapus di R2 (K5). h1 tersembunyi untuk site lain menjadi MR base terpisah (opt-in, §C).
4. **Temuan baru dari screenshot produksi** (melengkapi audit Tahap 1):
   - Susunan beranda produksi **berbeda** dari `agent-spec.json:95-105`: tidak ada hero, tidak ada "Urusan paling dicari", tidak ada strip Panduan layanan dan CPNS; strip "Politik" hanya berisi 1 artikel. Section yang datanya kosong hilang diam-diam, dan section yang datanya tipis tampil setengah kosong (`beranda.mobile360.png`, `beranda.desktop.png`).
   - Di desktop, strip "Bantuan sosial" menyisakan **±350 px ruang putih kosong** karena artikel utama strip tidak bergambar, tetapi kolom gambarnya tetap dipesan (`beranda.desktop.png`, tengah-bawah).
   - Pintu masuk arena dari beranda: **nol**. Artikel PKH di 360 px tingginya 9.202 px; di desktop daftar isi menempel di kanan, tetapi di HP hanya `<details>` tertutup (`artikel.mobile360.png`, `artikel.desktop.png`).
   - Header 320 px: tombol Cari dan Menu turun menjadi dua baris; baris rubrik terpotong "Panduan…" (`beranda.mobile320.png`).
5. **Koreksi rekomendasi Tahap 1:** `WebSite` + `SearchAction` **tidak** lagi diprioritaskan. Google menghentikan *sitelinks search box* sejak akhir 2024, dan `/search` memang di-`Disallow`. `WebSite` tetap dipasang (nama situs), `Organization` + `BreadcrumbList` lebih bernilai.

---

## 1. Prinsip yang mengikat seluruh proposal

| # | Prinsip | Turunan praktis |
|---|---|---|
| P1 | **Tugas warga di atas brand** | Label navigasi, judul kategori, h1 artikel, tombol aksi kritis, dan lembar Intinya selalu memakai Bahasa Indonesia lugas. Kosakata Konoha hanya lapisan sekunder (§3.4). |
| P2 | **Satu layar, satu jawaban** | Pada 360×640, layar pertama artikel memuat judul dan awal Intinya; layar pertama beranda memuat h1, kotak cari, dan minimal 3 pintu urusan. |
| P3 | **Maskot membawa informasi atau diam** | Maskot tidak pernah menjadi hiasan, tidak melayang (*floating*), tidak menutupi teks, dan tidak muncul di layar pertama artikel (§9). |
| P4 | **SSR dulu, JS sebagai penambah** | Semua fitur baru berfungsi tanpa JS (ADR-007). JS hanya menambah: progres baca, salin tautan, skor arena. |
| P5 | **Multi-site lewat data, bukan nama** | Tidak ada string `konoha`, `bansos`, `cpns`, `skck`, `paspor` di `templates/` atau `apps/web/app/`. Setiap opsi baru bawaannya mati. Setiap selector diawali `.tpl`/`.tpl-<key>`. |
| P6 | **Tidak ada fakta karangan** | Kalimat maskot, ringkasan, dan ajakan tidak menyatakan syarat, angka, atau jadwal yang tidak ada di konten bersumber. |

---

## 2. Arsitektur informasi baru

### 2.1 Pohon situs (URL tetap, label diperjelas)

```
/                                   Beranda  (h1 baru)
├── /p/latihan-cpns                 Latihan CPNS  (arena, ADR-014)
├── /category/cpns                  Info CPNS  (label menu diusulkan, slug tetap)
├── /category/panduan-layanan       Panduan Layanan
│   ├── /category/surat-pribadi     Dokumen & Surat Pribadi (label diusulkan, slug tetap)
│   └── /category/perizinan         Perizinan
├── /category/bantuan-sosial        Bantuan Sosial  (label baris HP: "Bansos")
├── /category/berita                Berita  (strip beranda TIDAK lagi berjudul "Politik")
│   ├── /category/politik-nasional
│   └── /category/politik-daerah
├── /:category/:slug                Artikel
├── /tag/{slug} · /author/{slug}    Tag · Penulis
├── /archive                        Indeks berita
├── /search?q=                      Pencarian (noindex)
├── /p/tentang-kami · /p/kontak · /p/pedoman-media-siber · /p/kebijakan-privasi · /p/disclaimer
└── 404
```

Catatan:
- Semua perubahan di atas adalah **label menu dan judul section (data)**. Slug kategori tidak diganti, sehingga tidak ada redirect.
- Label "Surat Pribadi" → "Dokumen & Surat Pribadi" dan "CPNS" → "Info CPNS" adalah usulan **[S][P]**. Nama kategori juga tampil sebagai h1 dan `<title>`; bila nama kategori di DB ikut diganti, title berubah (aman untuk SEO, URL tetap).
- U14 (strip "Politik" vs menu "Berita" untuk slug yang sama) **[W]**: judul strip disamakan menjadi "Berita" atau dikosongkan agar memakai nama kategori.

### 2.2 Navigasi utama

Urutan menu header ditetapkan pemilik proyek (commit `5fce44d`: Beranda, Latihan CPNS, CPNS, …, Berita terakhir). Proposal ini **mempertahankan urutan itu** dan hanya memperbaiki keterbacaan dan jangkauan.

**Desktop ≥ 1024 px [W]**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [glif 40] Berita Konoha     [ Cari panduan atau berita...    ][Cari]     │  64 px
├──────────────────────────────────────────────────────────────────────────┤
│ Beranda  Latihan CPNS  Info CPNS  Panduan Layanan ▾  Bantuan Sosial  Berita ▾ │ 48 px
└──────────────────────────────────────────────────────────────────────────┘
```
- Kotak cari **selalu terbuka** di desktop (bukan tombol `<details>`), karena tugas utama (a) adalah mencari.
- Item yang punya anak memakai panel kecil berbasis `<details>` (tanpa JS) berisi subkategori dan satu tautan "Semua …". Hover tidak membuka panel (hindari menu yang "melompat"); klik/Enter membuka, Esc menutup (JS penambah).
- "Latihan CPNS" boleh diberi penanda visual yang berbeda (mis. avatar mentor 24 px di depan label), dengan syarat teks label tetap utama dan kontras ≥ 4.5:1.
- **R2:** tanggal hari ini **tidak** tampil di header (usulan kop Creative). HTML akan di-cache CDN, jadi tanggal di header bisa basi dan disangka tanggal informasi. Tanggal hanya di meta artikel dan Indeks berita.
- **R2:** lockup = glif (lambang satu bentuk, D1.12) + wordmark. Wajah maskot tidak dipakai di header karena ukurannya di bawah 48 px. Warna latar header (kop putih atau biru tua) mengikuti D1.17, dan IA tidak bergantung pada pilihan itu.

**HP 360 px [W]**

```
┌────────────────────────────────────┐
│ [ikon] Berita Konoha   [Cari][Menu]│  56 px, satu baris
├────────────────────────────────────┤
│ Beranda  Latihan CPNS  Info CPNS  Pan›│ 44 px, geser horizontal
└────────────────────────────────────┘
```
- Baris rubrik tetap geser, tetapi dengan: (1) **label pendek dari data** (`Panduan`, `Bansos`, `Info CPNS`), (2) tepi memudar plus tanda "›" di kanan sebagai petunjuk ada isi lanjutan, (3) item aktif digulir ke tengah saat halaman dimuat (JS penambah ±0,3 KB; tanpa JS tetap bisa digeser).
- Label pendek butuh dukungan **label tampilan pendek per item menu** (mis. kolom opsional `shortLabel`) **[S]**. Tanpa kolom itu, label menu di DB bisa langsung dipendekkan **[W]**; nama kategori di h1 tetap panjang.

**HP 320 px [W] — R2: tiga jalur berurutan, QA memutuskan dari render**

```
Jalur utama (hitungan Creative, lebar isi 288):
┌──────────────────────────────┐
│[◆28] Berita Konoha [Cari][Menu]│  56 px: 28+6+±118+8+52+8+60 = ±280 px
├──────────────────────────────┤
│ Beranda  Latihan CPNS  Inf›  │
└──────────────────────────────┘
Cadangan 1 (bila jalur utama > 288 px di render nyata):
│[◆28] Berita Konoha   [Q][≡] │  tombol ikon 44×44, label visually-hidden
Cadangan 2 (hanya bila cadangan 1 pun tidak muat):
│[◆28]                  [Q][≡] │  wordmark visually-hidden, glif ber-alt nama site
```
- Urutan ini membalik R1: **teks lebih dulu** karena label "Cari"/"Menu" lebih jelas bagi pembaca awam. Ikon baru dipakai bila teks terbukti tidak muat. Wordmark adalah momen merek di 320, jadi baru dikorbankan paling akhir.
- Pemicu jalur ditentukan oleh **lebar terukur di render 320** (font akhir D1.18 memengaruhi lebar wordmark), bukan oleh asumsi.
- Bila cadangan 1 dipakai, aturan MASTER "tanpa ikon di navigasi" direvisi: ikon kaca pembesar dan tiga garis hanya dipakai di bawah 360 px, `aria-label` "Cari" / "Menu", dan teks tetap tersedia untuk AT.

**Laci Menu (semua lebar) [W]**
- `<nav aria-label="Menu lengkap">` berisi pohon penuh (termasuk subkategori), lalu grup "Urusan cepat" (menu `shortcuts`), lalu "Tentang Berita Konoha" (Tentang Kami, Kontak, Pedoman). Baris rubrik memakai `aria-label="Rubrik"`. Kedua `<nav>` punya label berbeda dan isi berbeda (baris = tingkat atas saja), sehingga A6/U7 tidak lagi menjadi dua daftar identik.
- Target setiap item ≥ 44 px; anak menjorok 16 px; tanpa gerak selain buka/tutup (mati saat reduced-motion).
- **R2 (menjawab usulan Creative "navigasi tidak dirender dua kali"):** dua `<nav>` tetap dipertahankan karena isinya memang berbeda. Menyatukannya justru akan menyembunyikan subkategori dari HP. Laci yang tertutup tidak masuk pohon aksesibilitas (`<details>` tertutup atau `hidden`), jadi tidak perlu `aria-hidden` manual.

**Yang ditolak:**
- **Bilah navigasi bawah (bottom tab bar) tetap di HP.** Alasannya: memakan 56 px layar baca secara permanen, bertabrakan dengan iklan jangkar AdSense di bawah layar, dan bersaing dengan tombol sistem Android. Mendekati 2.4.11 (fokus tertutup) bila tidak hati-hati.
- **Header menempel (sticky) penuh di HP.** Memakan 100 px dari 640 px. Penggantinya adalah bilah bagian artikel tipis (§4.2), khusus artikel.
- **Mega menu.** Pohon hanya 2 tingkat dan 8 kategori; mega menu adalah kompleksitas yang tidak perlu.

**[P] Usulan opsional untuk pemilik:** item "Beranda" bisa dihapus dari baris rubrik HP (logo sudah menuju beranda; laci tetap memuatnya), sehingga "Panduan" ikut terlihat di layar pertama. Ini menyentuh urutan yang sudah diputuskan, jadi hanya diajukan, tidak diasumsikan.

### 2.3 Lokasi menu baru `shortcuts` — "pintu urusan" [W]

Masalah yang dijawab: U2 (beranda monoton), U3 ("paling dicari" yang dikurasi), U4/U5 (pencarian kosong dan 404 sebagai jalan buntu), skenario (a) dan (e).

| Aspek | Spesifikasi |
|---|---|
| Data | **R2:** lokasi menu `shortcuts` dideklarasikan di **manifest `templates/civic`** (`menuLocations: ['header','footer','shortcuts']`). Template turunan boleh menimpa `menuLocations` (`packages/template-kit/src/manifest.ts:153`), sehingga `templates/base` dan admin menu Dapur tidak berubah. Engineer perlu memverifikasi bahwa core memuat menu per lokasi dari manifest template aktif. Bila core hanya memuat lokasi base, fallback-nya adalah lokasi di base (R1) beserta update test. |
| Isi Berita Konoha (usulan data, ditulis di `apps/web/scripts/sites/beritakonoha/`) | 6–8 item, mis.: Cek penerima bansos · KTP & KK · SKCK · Paspor · BPJS · Latihan CPNS · Jadwal CPNS · Perizinan usaha. Setiap item menunjuk ke **artikel panduan, kategori, atau `/search?q=`**. Isi akhir dipilih redaksi berdasarkan data Search Console, bukan tebakan. |
| Komponen | `QuickLinks` di **`templates/civic`** (R2): daftar `<ul>` berisi tautan teks, grid 2 kolom di 360 px dan 4 kolom di ≥ 768 px, tinggi 52 px, label penuh, **tanpa nomor** (D1.7), tanpa pill. Ikon opsional dari data, bukan hardcode. |
| Dipakai di | Beranda (di bawah kotak cari), pencarian kosong, 404, laci Menu, footer (grup "Urusan cepat"). |
| Akses dari view | **R2, koreksi:** `chrome` dan `options` **sudah** di-*provide* oleh `TemplateLayout.vue:21-22` (`CHROME_KEY`, `OPTIONS_KEY`), jadi komponen cukup `inject`. Tidak perlu field view model baru. |
| Dampak test | Test manifest base dan `provision.test.ts` **tidak berubah** bila lokasi hanya di civic. Test manifest civic yang baru memeriksa `['header','footer','shortcuts']`. |
| Kejujuran label | Judul bawaan **"Urusan cepat"**, bukan "Paling dicari". "Paling dicari" baru boleh dipakai bila datanya berasal dari statistik nyata **[N]**. |

### 2.4 Strategi pencarian & penemuan cepat

| Lapisan | Usulan | Prioritas | Lokasi perubahan |
|---|---|---|---|
| Kotak cari | Desktop selalu terbuka; HP di beranda besar, di header lewat tombol. `type="search"`, `enterkeyhint="search"`, label terlihat, placeholder contoh dari `settings.labels.searchPlaceholder` | W | template |
| Contoh yang bisa diketuk | Di bawah kotak cari beranda: 4–6 chip tautan dari menu `shortcuts` (bukan teks placeholder yang tidak bisa diklik) | W | template + data |
| Hasil | Baris status "N hasil untuk "kata"" (butuh `SearchView.total`, field aditif) dan tetap "Halaman X dari Y" | S | core (aditif) + template |
| Pencocokan longgar | (1) Prefiks pada kata terakhir (`skc` → `skck`); (2) bila AND = 0, ulangi dengan OR dan tampilkan label "Tidak ada yang persis cocok. Ini hasil yang memuat sebagian kata Anda." | S **[P]** | core `content-repository.ts`. **Mengubah hasil cari semua site** (§C C-19), jadi perlu uji kueri Dapur |
| Cakupan | Halaman statis `/p/*` ikut dicari (mis. "latihan" → arena, "kontak" → kontak) sebagai grup kecil di atas artikel | S | core (VM aditif). Grup hanya dirender view civic |
| Sinonim per site | Berkas data `search-synonyms.json` di folder site (bansos ↔ bantuan sosial, e-KTP ↔ KTP, CPNS ↔ ASN) | N | core + data site |
| Toleransi salah ketik | `pg_trgm` | N | core + migrasi |
| Data popularitas | Statistik kata kunci internal (lihat privasi di §11) untuk mengisi "Paling dicari" | N | analitik |

**Privasi pencarian [W]:** warga bisa saja mengetik NIK atau nomor KK di kotak cari. Bila pencarian dicatat ke analitik (GTM), deret angka ≥ 8 digit **wajib disamarkan** sebelum dikirim, dan kata kunci tidak boleh masuk URL pihak ketiga.

### 2.5 Kosakata: lugas vs Konoha

Aturan: **istilah Konoha tidak pernah menggantikan istilah yang diketik warga di Google.** Istilah tematik hanya boleh muncul sebagai *eyebrow* (label kecil di atas judul lugas), kalimat sapaan, atau isi empty state. Semua kosakata tematik berasal dari data site, bukan dari kode bersama.

**R2:** tabel kosakata R1 diganti oleh **§B Leksikon tunggal** (dipakai / tidak dipakai / hanya internal), yang menyatukan usulan UX, Creative, dan Mascot sesuai D1.16. Perubahan dari R1: Shinobi berubah dari "terima terbatas" menjadi **tidak dipakai**. "Jalur/jalan ninja" **tidak dipakai** karena terlalu dekat dengan slogan Naruto. "Catatan Redaksi" ditandatangani tim nyata, bukan maskot (D1.11). Sumber teks: `settings.labels` di core **hanya punya 4 kunci** (`packages/core/src/site/settings.ts:79-90`), jadi teks khusus civic disimpan di opsi `copy.*` manifest `templates/civic` (§C C-6).

---

## 3. Blueprint Beranda (`HomeView`)

### 3.1 Masalah yang dijawab
U1 (tanpa h1), U2 (deret kartu identik), U3, U14, tidak ada pintu arena, section tipis/kosong yang merusak ritme, ruang kosong di desktop.

### 3.2 Struktur (urutan dan heading) — maks. 8 section (ADR-008)

```
360 px                                     Heading
┌────────────────────────────────────┐
│ Header                              │
├────────────────────────────────────┤
│ [0] PEMBUKA (HomeView civic, bukan   │
│     section)                         │
│  Berita Konoha   (display 32, 1 baris)│  <h1> nama site  ┐ momen merek
│  ═══════════ garis ganda 7 px        │                  ┘ ≤ 64 px
│  "Panduan urusan warga, info bansos  │  <p> dek (bukan tagline,
│   dan CPNS, dan kabar pemerintahan." │      lihat catatan SEO)
├────────────────────────────────────┤
│ [1] search-box                       │  <h2> Mau mengurus apa hari ini?
│  [ kotak cari           ][Cari]      │
│  Urusan cepat                        │  label grup (bukan heading)
│  [Cek bansos ] [KTP & KK  ]          │  ← menu `shortcuts` (2 kolom,
│  [SKCK       ] [Paspor    ]          │     tanpa nomor, D1.7)
│  [BPJS       ] [Latihan CPNS]        │
│  [maskot bust 48 + 1 kalimat] (§A A5)│
├────────────────────────────────────┤
│ [2] hero (featured, 1)               │  <h2> (visually-hidden "Sorotan")
│  bila redaksi tidak menandai, lewati │     <h3> judul artikel
├────────────────────────────────────┤
│ [3] guide-list "Panduan pilihan      │  <h2> + daftar bernomor, keyFact
│     redaksi"                         │
├────────────────────────────────────┤
│ [4] practice-callout (BARU, band)    │  <h2> Latihan soal CPNS
│  4 mentor 56 · [Mulai latihan]       │
│  + 3 artikel terbaru kategori CPNS   │
├────────────────────────────────────┤
│ [5] latest-grid "Terbaru" (6)        │  <h2>  baris daftar <h3>
├────────────────────────────────────┤
│ [6] category-strip Bantuan Sosial  ┐ │  <h2>  RUBRIK BERPASANGAN:
│ [7] category-strip Berita          ┘ │  <h2>  [6] lengkap, [7] ringkas
├────────────────────────────────────┤
│ Indeks berita →                      │
└────────────────────────────────────┘
```

**Hitungan layar pertama 360×640 (R2, menutup §5.2 #2):**

| Elemen | Tinggi |
|---|---|
| Header 56 + baris rubrik 44 + garis 7 | 107 |
| Jarak atas | 16 |
| **Momen merek:** h1 display 32 px (1 baris, 40) + jarak 8 + garis ganda 7 + jarak 9 | **64** |
| Dek 17 px × 2 baris | 48 |
| Jarak + h2 "Mau mengurus apa hari ini?" + jarak | 16 + 24 + 8 |
| Kotak cari | 52 |
| Jarak + label "Urusan cepat" | 12 + 20 |
| Urusan cepat 3 baris × 52 + 2 × 8 | 172 |
| **Total** | **±539 px** |

h1, kotak cari, dan **6 pintu urusan** muat di bawah 640 px, dengan sisa ±100 px untuk tinggi bilah browser yang berbeda-beda. Glif di header adalah momen merek kedua dengan biaya 0 px. Maskot sambutan (§A A5) berada **setelah** Urusan cepat, sehingga tidak menggeser satu pun pintu urusan.

Rincian:
- **[0] h1 + dek [W] (R2).** `HomeView` milik `templates/civic` merender `<h1>` berisi **nama site** (`chrome.site.name`) dengan huruf display, lalu garis ganda dan dek `<p>`. Opsi `home.intro` **dihapus** (K5): tidak ada bendera baru. Logo header tetap `<a rel="home">`, bukan h1.
  - **Teks dek (usulan, 67 karakter, 2 baris di 360):** "Panduan urusan warga, info bansos dan CPNS, dan kabar pemerintahan."
  - Alternatif (bila redaksi ingin menekankan cara menulis, 3 baris): "Panduan mengurus dokumen, info bansos dan CPNS, dan kabar pemerintahan dalam bahasa lugas."
  - Dek **tidak** memakai kata "resmi" dan tidak menjanjikan apa pun yang tidak dicek (P6, D1.5).
  - **Catatan SEO:** dek **bukan** `settings.tagline`, karena `<title>` beranda dibentuk dari `nama – tagline` (`packages/core/src/views/seo.ts:102`). Mengganti tagline berarti mengganti title beranda. Dek disimpan di opsi `copy.homeDek` manifest civic (§C C-6), sedangkan tagline dan title tetap.
  - Di ≥ 1000 px, dek boleh tampil besar berhuruf display (pernyataan identitas Creative, K6), tetapi tetap `<p>`.
  - Site lain: h1 visually-hidden di `HomeView` base adalah MR terpisah yang **opt-in** (§C C-2). Bila ditolak, civic tidak terpengaruh.
- **[1] search-box + Urusan cepat [W].** Kotak cari dan `QuickLinks` dalam satu section. Pada 360×640, h1, kotak cari, dan minimal **3 pintu urusan** (target hitungan: 6) harus terlihat tanpa menggulir. Bentuk tautan: sel bergaris 52 px, label teks penuh, **tanpa nomor/karcis** (D1.7), tanpa pill.
- **[2] hero [S].** Dipertahankan. Bila tidak ada artikel `is_featured`, section dilewati (perilaku sekarang). Redaksi perlu SOP menandai 1 artikel per hari. **R2:** gambar hero memakai `fetchpriority="high"` hanya bila hero adalah section **pertama** di layout. Di Konoha hero berada setelah `search-box`, jadi gambarnya `loading="lazy"` dengan ukuran eksplisit.
- **[3] guide-list [W untuk judul].** Judul diganti "Panduan pilihan redaksi" (jujur, U3). Isi dari tag `urusan-populer`, dan bila tag kosong section dilewati. Label `keyFact` (mis. biaya) dipertahankan, dengan stabilo hanya pada keyFact.
- **[4] practice-callout [S].** Section **baru** bernama netral. Props: `categorySlug` (opsional, untuk 3 artikel terbaru) dan `title`. Data: ringkasan `practice` (kode set, judul, nama dan karakter mentor) dari halaman ber-`viewKey: practice`. **Definisi section wajib di base** karena template turunan tidak boleh mendefinisikan `sections` (`packages/template-kit/src/manifest.ts:130`). **Komponennya hanya di civic**, dan `HomeView` base melewati tipe tanpa komponen (`HomeView.vue:13-17`). ADR-008 perlu diamandemen (sumber `practice`). Skor `localStorage` **tidak** ditampilkan di beranda (CLS). Sebelum section ini ada, item "Latihan CPNS" di `shortcuts` menjadi jembatan minimum **[W]**.
- **[5] latest-grid [W].** Bentuknya baris daftar (ledger Creative). Di < 400 px thumb 72 px; baris tanpa gambar tetap utuh.
- **[6]+[7] rubrik berpasangan [W] (R2, menutup §5.2 #1).** Layout tetap berisi dua `category-strip` biasa (tanpa tipe section baru, tanpa bendera). `HomeView` civic merender **dua `category-strip` yang berurutan** sebagai pasangan:
  - strip pertama dalam **pola lengkap**: lead bergambar + 3 baris;
  - strip kedua dalam **pola ringkas**: 5 judul tanpa gambar + tautan "Semua …";
  - ≥ 1000 px berdampingan (6/6 kolom), HP bertumpuk;
  - bila hanya ada satu strip, strip itu tampil lengkap;
  - strip ketiga berturut-turut **tidak dipasangkan** dan memicu peringatan di test layout civic.
  - **Strip Panduan Layanan dihapus dari beranda.** Panduan sudah hadir lewat Urusan cepat [1], Panduan pilihan [3], dan menu. Strip ketiga hanya mengulang pola. CPNS juga tidak punya strip karena sudah masuk [4]. "Politik" diganti "Berita" (U14).
- **Total: 7 section** (search-box, hero, guide-list, practice-callout, latest-grid, 2 × category-strip) ≤ 8 (ADR-008). Pola tampilan dalam satu gulir: pernyataan, pintu urusan, sorotan, daftar bernomor, band arena, daftar terbaru, pasangan lengkap/ringkas. Tidak ada dua section berpola sama yang berurutan (§3.4).

### 3.3 Aturan ketahanan section [W]
1. **Section dengan < 2 artikel tidak tampil sebagai strip.** Strip dengan 1 artikel (seperti "Politik" di produksi) dirender sebagai satu baris tautan ringkas, bukan grid setengah kosong.
2. **Kartu utama strip tanpa gambar tidak memesan kolom gambar** (memperbaiki ruang putih ±350 px di `beranda.desktop.png`).
3. **Tanpa duplikasi:** artikel yang sudah tampil di hero/grid tidak diulang di strip pada halaman yang sama **[S]** (core, karena data per section dibangun di server). **R2:** diwujudkan sebagai prop section `excludeShown` (bawaan `false`) di definisi base, sehingga beranda Dapur tidak berubah isinya (§C C-17).
4. Admin layout perlu menampilkan peringatan "section ini kosong di produksi" **[N]**.
5. Rekonsiliasi **[W, langkah produksi]**: isi `site_themes` produksi diperiksa dan disamakan dengan `agent-spec.json`, karena keduanya saat ini berbeda.

### 3.4 Ritme visual (batas IA, bukan gaya)
Beranda harus punya **minimal empat pola tampilan berbeda** dalam satu gulir: pernyataan (h1), pintu urusan (grid tautan), daftar bernomor, band arena (karakter), grid kartu, strip ringkas. Tidak boleh ada lebih dari dua section berturut-turut dengan pola kartu thumb yang sama.

---

## 4. Blueprint Artikel (`ArticleView`)

### 4.1 Urutan di HP 360 px

```
 Header (tidak menempel)
 Breadcrumb: Beranda › Bantuan Sosial              ← label rubrik pill DIHAPUS (duplikat)
 <h1> Panduan Lengkap PKH (...)
 Dek/excerpt (maks 2–3 baris tampil)
 Meta: Redaksi · 7 Des 2026 · Diperbarui 8 Des · 4 menit baca   [Bagikan]  ← satu tombol
       [N] "Dicek redaksi · 8 Des 2026" (teks, hanya dari field redaksi eksplisit, D1.5)
 ┌ Intinya (facts, indeks 0) ──────────┐
 │ label di atas isi (<600 px)          │
 │ Sumber resmi: Cek Bansos Kemensos    │  ← teks biasa, tanpa cap/segel (D1.5)
 └──────────────────────────────────────┘  ← TIDAK ada aksi di dalam Intinya (D1.8)
 Gambar utama (eager, fetchpriority=high) + kredit
 "Di artikel ini" (daftar isi, ≥ 3 bagian: TERBUKA, maks 6 baris + "Lihat semua")
 Paragraf pertama
 ┌ Mungkin ini yang Anda cari (maks 2) ┐   ← tetap sesuai renderingRules
 3 block → [Iklan] → sisa isi
 ─────────────────────────────────────
 ┌ Langkah berikutnya (BARU) ──────────┐
 │ 1. Cek langsung di situs resmi  →    │  ← dari facts.source / referensi pertama
 │ 2. [Ajakan latihan bila CPNS]        │  ← practice.promote (§6)
 │ 3. Cari panduan lain [kotak cari]    │
 │ [maskot bust 56, tanpa nama] §A A7/A8│
 └──────────────────────────────────────┘
 Bagikan: WhatsApp · Salin tautan
 Baca juga (sisa terkait)
 Sumber dan referensi  + tautan "Cara kami menulis" → /p/pedoman-media-siber
 Tag (target 44 px)
```

| Perubahan | Prioritas | Catatan |
|---|---|---|
| Hapus label rubrik pill 13 px kapital di atas h1 (breadcrumb sudah memuat rubrik). Bila desain tetap menginginkan rubrik, tampilkan ≥ 15 px, huruf biasa, sebagai tautan | W | **R2:** hanya di `ArticleView` civic. `templates/news` dan Dapur tidak berubah (§C C-10) |
| Tombol bagikan di atas gambar diringkas menjadi **satu** tombol "Bagikan" (Web Share API; tanpa JS = tautan WhatsApp) di baris meta. Pasangan WhatsApp + Salin penuh pindah ke akhir isi | W | Mengubah `renderingRules` di `agent-spec.json:595` dan test-nya (fakta keras #11). **R2:** hanya `ArticleView` civic (§C C-11). Di desktop, kolom pinggir menempel berisi meta + bagikan (Creative) boleh dipakai |
| Daftar isi HP: **terbuka** bila 3–6 bagian; > 6 bagian tampil 6 lalu tombol "Lihat semua bagian (N)". Judul "Di artikel ini" | W | Tanpa JS (CSS + `<details>` untuk sisa) |
| Desktop: daftar isi menempel di kolom kanan (sudah ada di `artikel.desktop.png`), dipertahankan; tambah penanda bagian aktif | S | JS kecil (IntersectionObserver) |
| **Bilah bagian HP — spesifikasi tunggal R2** (menggantikan "40 + 44" R1 dan "bilah baca 44" Creative): `position: sticky; top: 0`, **tinggi total 44 px** yang sekaligus menjadi area sentuh, latar putih, garis bawah 1 px. Isi: kiri nama bagian aktif (15 px, satu baris, elipsis), kanan tombol teks "Daftar isi" (≥ 44×44). **Garis progres 3 px berada di dalam 44 px** (tepi bawah), memakai `animation-timeline: scroll()` dan tidak tampil di browser yang belum mendukung. Bilah muncul setelah h1 lewat (IntersectionObserver), tidak pernah di bawah layar, dan disembunyikan saat kembali dekat puncak. "Daftar isi" membuka **`<dialog>` modal yang turun dari bawah bilah** (bukan lembar bawah, karena bawah layar milik iklan jangkar dan tombol sistem): maks. 70vh, fokus ke judul dialog, Esc/"Tutup" mengembalikan fokus, memilih bagian menutup dialog lalu menggulir. `scroll-padding-top: 52px` (44 + 8) di halaman artikel (WCAG 2.4.11). Gerak masuk ≤ 200 ms, 0 saat reduced-motion | S | Komponen civic terhidrasi ≤ 3 KB gz; mati total bila JS gagal, dan daftar isi asli di isi tetap ada |
| Blok **"Langkah berikutnya"** | W (butir 1 & 3) · S (butir 2) | Butir 1 dari `facts.source` atau `references[0]` (tidak mengarang tautan). Bila keduanya kosong, butir dilewati |
| "Diperbarui" ≥ 15 px, tanpa pill | W | U12/A5 |
| Tautan "Cara kami menulis" di dekat "Sumber dan referensi" | S | Kepercayaan/E-E-A-T; data dari menu footer atau label site |
| Blok "Catatan Redaksi" **di dalam isi** | N | Butuh block body baru (v4) + kontrak agent (D1.8); jangan disimulasikan dengan paragraf biasa. **R2 (D1.11):** ditandatangani tim redaksi nyata. Maskot paling banyak berupa visual tanpa nama/jabatan, dan tidak pernah di artikel politik/bencana/duka |
| "Dicek redaksi · {tanggal}" di baris meta | N | D1.5: teks bertanggal, hanya dari field redaksi eksplisit (core + agent-spec), bukan cap atau turunan otomatis `facts.source`/`.go.id` |
| Footer + halaman Tentang memuat "BeritaKonoha bukan situs pemerintah." | W | D1.5. Teks dari opsi `copy.disclaimer` civic (footer) dan isi halaman Tentang (data) |

### 4.2 Batas layar pertama (360×640) [W]
- Judul h1 dan **tepi atas Intinya** terlihat di layar pertama untuk judul ≤ 4 baris.
- Tidak ada elemen non-isi (bagikan ganda, iklan, maskot, banner) di antara h1 dan Intinya, selain baris meta.
- Iklan in-article tidak boleh berada di layar yang sama dengan Intinya.
- **R2:** h1 artikel di 360 = **28 px** (batas bawah `clamp`). Spesimen Orkestrator mencatat 4–6 baris untuk judul produksi terpanjang pada 28 px; di 30 px bertambah ±1 baris. Dek dibatasi lewat aturan redaksi (excerpt ≤ 160 karakter), bukan `line-clamp`.

### 4.3 Artikel berita (tanpa Intinya)
Urutan sama tanpa lembar Intinya; dek tampil penuh. Blok "Langkah berikutnya" hanya memuat butir "Cari" dan (bila ada) "Baca juga". Maskot **tidak** muncul di berita politik, bencana, atau duka (§9).

---

## 5. Blueprint Kategori, Tag, Arsip, Penulis

### 5.1 Kategori (`/category/{slug}`)

```
 Breadcrumb
 <h1> Bantuan Sosial
 Deskripsi (1–2 kalimat, dari data kategori)
 Subkategori: [Surat Pribadi] [Perizinan]        ← tautan ≥ 44 px, terlihat di HP (U6)
 [Ajakan latihan — hanya bila kategori ∈ practice.promote]
 <h2> Mulai dari sini         (page 1 saja; 1–3 artikel is_featured kategori)   [S]
 <h2> Terbaru di Bantuan Sosial                                                 [W]
   kartu <h3> … (kartu panduan menampilkan keyFact)
 Paginasi: ‹ Sebelumnya · Halaman 1 dari 2 · Berikutnya ›  (target 44 px)
```
- **[W]** h2 "Terbaru di …" di atas daftar memperbaiki loncatan h1 → h3 (A2).
- **[W]** Subkategori sebagai tautan besar (bukan teks kecil), juga terlihat di HP.
- **[S]** `CategoryView.featured` (field aditif, core): artikel `is_featured` dalam kategori, hanya halaman 1.
- **[S]** Kartu panduan dibedakan dari berita lewat **`keyFact`** yang sudah ada di view model (mis. "Biaya: Rp30.000"). Tidak perlu taksonomi baru.
- **Filter/urutan lewat parameter URL ditolak** untuk fase ini: setiap `?sort=`/`?type=` menciptakan URL baru yang harus diatur canonical/robots-nya. Subkategori sudah menjadi filter yang punya URL kanonik. **R2:** tab "Semua · Panduan · Berita" usulan Creative juga ditolak untuk Fase 2, baik lewat URL maupun klien (filter klien hanya menyaring 10 artikel di halaman itu, jadi hasilnya menyesatkan). Kolom "Paling dicari di map ini" juga ditolak (klaim popularitas tanpa data, K7). Jumlah artikel ("24 artikel") baru tampil bila `total` ada di VM.
- **R2:** kepala kategori bergaya tab map (Creative) boleh dipakai dengan syarat h1 tetap teks biasa. Bentuk miring ada di pseudo-elemen, padding kanan ≥ 16 px, dan teks tidak terpotong saat zoom 200%. Tanpa maskot di kategori umum (§A A12).
- Paginasi: angka halaman di HP diganti "Halaman X dari Y" + Sebelumnya/Berikutnya (tiap ≥ 44 px). Angka penuh tetap di ≥ 768 px.

### 5.2 Tag, Penulis, Arsip
- **Tag [W]:** breadcrumb `Beranda › Tag › {nama}`, h2 "Artikel bertag {nama}", eyebrow "Tag" ≥ 15 px.
- **Penulis [S]:** foto/avatar penulis sendiri, **bukan favicon site** (temuan audit maskot §4.4). Tautan ke Pedoman Media Siber.
- **Arsip [W]:** h1 "Indeks berita", grup hari sebagai h2, entri h3/teks. Paginasi seperti kategori. Tanpa maskot.

---

## 6. Latihan CPNS (`/p/latihan-cpns`) — fungsi ADR-014 utuh

### 6.1 Kontrak yang tidak boleh berubah [W]
Tahap `menu → briefing → quiz → result`; mode Belajar & Simulasi (batas waktu proporsional, ragu-ragu, peta nomor); A–E memilih, ←/→ pindah, diabaikan saat mengetik atau dengan Ctrl/Meta/Alt; penilaian benar/salah dan berbobot TKP 1–5; ambang batas proporsional berlabel dan bersumber; "Ulangi semua" / "Ulangi yang belum tepat" (retry tidak mengubah skor terbaik); skor di `localStorage` dengan kunci **`practice:v1:<set>`** (tidak boleh diganti prefiksnya); fokus pindah ke judul tahap; server hanya merender menu; soal di DB, konfigurasi di `practice.json`; nama dan kalimat pemandu dari data site.

### 6.2 Perbaikan IA & alur

| # | Perubahan | Prioritas | Catatan |
|---|---|---|---|
| L1 | **Satu h1 terlihat** = judul halaman ("Latihan Ujian CPNS", sama dengan `<title>`); `practice.title` ("Arena Latihan CPNS") menjadi eyebrow/subjudul. Hilangkan h1 tersembunyi + h2 bernama lain | W | `PageView.vue` (varian practice) + `PracticeArena` |
| L2 | **Hapus rotasi sorotan otomatis 5 detik** di menu. Sorotan berganti hanya saat kartu di-hover/fokus. Alternatif minimum: tombol Jeda/Putar ≥ 44 px (WCAG 2.2.2) | W | Lebih sederhana daripada menambah kontrol. **R2:** diputus K8/D1.14 = hapus (`PracticeArena.vue:269-271`), tanpa tombol Jeda |
| L3 | Slot sambutan `.practice__host` diisi **maskot utama**. **R2:** ukuran, state, dan aset mengikuti §A A18 (bust 72/120; badan penuh hanya bila filenya lulus). Gambar dari `ChromeView.mascot` lewat `<img>` (D1.2, D1.3). Bila aset belum siap atau `mascot` null, slot memakai teks sambutan tanpa tokoh, **bukan placeholder** | S | Komponen gambar maskot generik di base (tanpa seni, tanpa nama tokoh), terpisah dari union `PracticeCharacter` |
| L4 | **"Lanjutkan latihan"**: bila `localStorage` punya skor, kartu set menampilkan "Skor terbaik 72/100 · 3 hari lalu" (teks, bukan hanya cincin warna). Di-render di klien setelah hidrasi; SSR menampilkan kartu tanpa skor (tidak ada lompatan tata letak: ruang baris skor dipesan) | S | Membaca kunci `practice:v1:` yang ada |
| L5 | Briefing: tampilkan **3 fakta** (jumlah soal, waktu, cara penilaian) sebagai daftar sebelum pilihan mode; tombol mode berlabel lengkap ("Mode Belajar: pembahasan langsung", "Simulasi: berwaktu") | W | Teks mode dari data site, bukan hardcode ("Simulasi CAT" di base dipindah ke data, audit §8) |
| L6 | Soal di HP: pemandu menempel diringkas menjadi **bilah 48 px** (R2: diselaraskan dengan bilah pemandu Creative; R1 = 44 px), berisi kepala mentor 40 + nama + satu baris ringkasan + tombol "Lihat". Balon penuh tampil **di bawah pilihan jawaban** setelah menjawab. Pilihan A–E sebagai tombol ≥ 48 px, huruf di kiri | W | Mengembalikan ±52 px layar soal di 360 px (QA ukur). Maskot utama tidak tampil di tahap soal (§A A19) |
| L7 | Peta nomor (Simulasi) di HP: `<details>` "Nomor soal (12/30 terjawab, 2 ragu)" di atas soal; tiap nomor ≥ 44 px; status memakai teks/ikon (✓, ?, kosong) di samping warna | W | 1.4.1 |
| L8 | Konfirmasi selesai (`alertdialog`): fokus pindah ke judul dialog, Esc = batal, fokus kembali ke tombol pemicu | W | Audit §8 |
| L9 | Balon ucapan "ketuk untuk lengkap" menjadi `<button>` | W | Audit §8 |
| L10 | Satu wilayah `aria-live="polite"` **persisten** di akar arena (tidak di-mount ulang per tahap). Peringatan waktu 5 menit dan 1 menit diumumkan polite sekali | W | Verifikasi TalkBack/NVDA oleh QA |
| L11 | Hasil: skor + label ambang "proporsional" + per topik + pembahasan + retry (tetap), **ditambah "Pelajari lagi"** (§7) | S | **R2:** label hasil "Di atas ambang latihan (proporsional)" / "Belum mencapai ambang latihan". **Bukan** "Lolos", yang bisa disangka kelulusan seleksi resmi (§B). Bila skor dianimasikan naik, angka animasinya `aria-hidden` dan nilai final diumumkan sekali lewat L10 |

### 6.3 Struktur halaman arena

```
 Breadcrumb: Beranda › Latihan CPNS                         [W]
 eyebrow "Akademi · Arena latihan"   <h1> Latihan Ujian CPNS
 Sambutan maskot utama (balon teks statis, §A A18)          [S]
 Kru mentor (4) + kartu set ×4  → [Latihan dengan Kak Bima]
 <h2> Ketentuan resmi SKD  (fakta + sumber, tetap)
 <h2> Bahan bacaan sebelum latihan  (BARU, §7)              [W]
 Block body halaman (Tiga materi SKD, Cara berlatih, Sumber resmi)
```

---

## 7. Jalur penghubung arena ↔ artikel CPNS

```
           Beranda
   [Urusan cepat: Latihan CPNS]──────────┐   (W, menu shortcuts)
   [practice-callout + 3 artikel CPNS]───┤   (S, section baru)
                                         ▼
 /category/cpns ──[Ajakan latihan]──► /p/latihan-cpns ──[Bahan bacaan]──► artikel CPNS
      ▲                                  │   (W, practice.reading)
      │                                  └──[Hasil: Pelajari lagi per topik]──► artikel (S)
 artikel CPNS ──[Langkah berikutnya: Ajakan latihan]──► /p/latihan-cpns#set (S, practice.promote)
```

### 7.1 Data (semuanya di `apps/web/scripts/sites/beritakonoha/practice.json`; kode bersama tidak menyebut "cpns")

```jsonc
{
  "promote": {                      // artikel & kategori mana yang mendapat ajakan latihan
    "categories": ["cpns"],
    "tags": ["skd", "twk", "tiu", "tkp"],
    "setByTag": { "twk": "twk", "tiu": "tiu", "tkp": "tkp" },   // mentor yang tampil
    "label": "Uji pemahamanmu",     // teks ajakan dari data site
    "cta": "Mulai latihan soal"
  },
  "reading": [                      // bahan bacaan di arena; href harus artikel terbit
    { "label": "...", "href": "/cpns/..." }
  ],
  "readingCategory": "cpns",        // [S] alternatif otomatis: 3–4 artikel terbaru
  "topicReading": { "Pancasila": "/cpns/..." }   // [N] hasil per topik → artikel
}
```
Nilai di atas adalah **contoh bentuk**, bukan isi final. Isi `reading`/`topicReading` hanya boleh menunjuk artikel yang benar-benar terbit (divalidasi saat build/impor; tautan mati = build gagal).

### 7.2 View model (aditif, minor)
- `ArticleView.practice?: { href, label, cta, set?: { code, title, guide: { name, character } } }` dan `CategoryView.practice?` (bentuk sama), diisi core bila kategori/tag cocok `promote`. Template merender komponen netral `PracticePromo`.
- `PracticeView.reading?: LinkView[]`.
- Dapur Nusantara tidak punya `practice.json` → field tidak ada → tidak dirender.

### 7.3 Aturan penempatan
- Artikel: **hanya** di blok "Langkah berikutnya" (akhir isi). Tidak di layar pertama, tidak di tengah langkah.
- Kategori CPNS: satu kartu di bawah subkategori.
- Arena: "Bahan bacaan" setelah ketentuan resmi; "Pelajari lagi" di layar hasil.
- Penautan dalam (deep link) ke set tertentu memakai fragmen `#set-twk` pada URL yang sama (tidak membuat URL baru; tanpa JS mendarat di kartu set).

---

## 8. Pencarian, pencarian kosong, 404, halaman statis

### 8.1 Pencarian `/search?q=` (noindex, follow; tetap)

```
 <h1> Cari                                     (atau "Hasil pencarian")
 [ kotak cari berisi kata ][Cari]
 "12 hasil untuk "kip kuliah""   (role=status saat dimuat)   [S: butuh total]
 [Halaman: Latihan CPNS]  ← grup halaman statis bila cocok   [S]
 <h2 class=visually-hidden> Artikel   → kartu <h3>
 Paginasi
```

### 8.2 Pencarian kosong [W]

```
 <h1> Cari
 [ kotak cari berisi kata ][Cari]
 <h2> Belum ketemu "zzzqxq"
 [maskot `confused` bust 96, statis, alt=""] + Kalimat 1 (lugas, di samping figur):
   "Coba kata yang lebih umum, periksa ejaan, atau pilih urusan di bawah."   (§A A14)
 Kalimat 2 (opsional, opsi copy civic): "Jalur ini belum ada di peta desa."
 <h2> Urusan cepat      → QuickLinks (menu shortcuts)
 <h2> Jelajahi rubrik   → tautan kategori tingkat atas (menu header)
```
- R2: figur berada **di bawah** kotak cari dan h2, sejajar kalimat bantu, bukan di atas h1. Fokus tetap pada alur dokumen (tidak ada fokus otomatis ke field).
- Tanpa data `shortcuts` (Dapur Nusantara), halaman base tetap mendapat saran teks + tautan rubrik dari menu header. **R2:** untuk base, ini adalah MR "perbaikan bersama" terpisah **[S][P]** karena mengubah tampilan Dapur (§C C-14). Bawaan Fase 2 hanya civic.
- Kata kunci ditampilkan sebagai teks yang di-escape (sudah demikian).

### 8.3 404 [W]

```
 <h1> Halaman tidak ditemukan
 "Alamat ini mungkin sudah dipindah atau salah ketik."  (path mentah TIDAK lagi ditampilkan
                                                         sebagai <code> panjang; boleh ringkas)
 [ kotak cari ]                    ← form GET ke chrome.site.searchHref
 <h2> Urusan cepat                 ← QuickLinks
 <h2> Rubrik                       ← menu header tingkat atas
 [Kembali ke beranda]              ← pakai chrome.site.homeHref, bukan "/" hardcode
 [maskot `surprised` bust 96 (360) / 144 (1280), statis] (S, §A A15)
```
- R2: h1 tetap lugas "Halaman tidak ditemukan". Usulan "Halaman ini tidak ada di arsip" ditolak (D1.16, §B). Di 360 figur berada setelah kotak cari. Di 1280 figur berada di kolom kanan. Tidak ada cap di 404 (D1.6).
- Status HTTP tetap 404, tanpa canonical, `noindex` (tetap).
- **Redirect, bukan 404 cantik:** URL lama yang punya pengganti jelas tetap dialihkan 301 lewat tabel `redirects`. Redaksi meninjau laporan 404 Search Console tiap bulan **[S]**.

### 8.4 Halaman statis `/p/*`
| Perubahan | Prioritas |
|---|---|
| Breadcrumb `Beranda › {judul}` | W |
| "Terakhir diperbarui {tanggal}" (field aditif `PageView.updatedAt`) | S |
| Daftar isi bila ≥ 3 heading (pakai komponen artikel) | S |
| Kontak: setiap kanal sebagai tautan ≥ 44 px (mailto/WA), tanpa formulir baru | W |
| Halaman kepercayaan (Tentang, Pedoman, Kebijakan) ditautkan dari footer **dan** dari akhir artikel ("Cara kami menulis") | S |
| Tanpa maskot di halaman kebijakan/hukum; boleh satu potret kecil di Tentang Kami | W |

---

## 9. Maskot: boleh / tidak boleh dari sudut keterbacaan

Prinsip: maskot muncul **paling banyak sekali per halaman di luar arena**, tidak pernah di jalur baca kritis, selalu dekoratif sebagai gambar (`alt=""`; kalimatnya berupa teks nyata), dan statis saat `prefers-reduced-motion`.

> **R2:** tabel di bawah dipertahankan sebagai **alasan** boleh/tidak (Critic §6). **Ukuran, state, aset, gerak, dan "boleh ditutup" yang mengikat ada di §A** (tabel tunggal, D1.15). Bila ada beda, §A yang berlaku.

| Lokasi | Boleh? | Bentuk & batas ukuran (360 px) | Alasan |
|---|---|---|---|
| Beranda, pembuka (setelah Urusan cepat) | **Boleh [S]** | Bust 48 px + satu kalimat sapaan (§A A5); tidak menggeser kotak cari dan pintu urusan keluar layar pertama | Momen brand; pembaca belum memulai tugas |
| Beranda, band latihan | **Boleh [S]** | 4 mentor 56 px dalam satu baris (§A A6) | Konteks CPNS sesuai lore |
| Header/logo | Glif saja | Tangga ikon (§10.4) | Identitas, bukan karakter bercakap |
| Artikel, layar pertama (h1 → Intinya → gambar) | **Tidak** | — | Menunda jawaban; bersaing dengan LCP |
| Artikel, di dalam Intinya / daftar langkah / tabel angka | **Tidak** | — | Teks kritis harus bersih |
| Artikel, dekat slot iklan (± satu layar) | **Tidak** | — | Kebijakan AdSense melarang elemen yang menarik perhatian ke iklan; tokoh yang "menunjuk" dekat iklan berisiko |
| Artikel, "Langkah berikutnya" | **Boleh [S]** | Potret ≤ 56 px, pose "mengajar", kalimat ringkas dari data | Akhir tugas baca |
| Artikel berita politik / bencana / duka | **Tidak** | — | Kredibilitas; nada |
| Artikel panduan bansos | **Boleh di akhir saja**, pose serius, tanpa humor | ≤ 56 px | Pembaca rentan, nada harus tenang |
| Kategori umum | **Tidak** | — | Halaman navigasi; maskot hanya mengganggu pindai |
| Kategori CPNS | Mentor di kartu ajakan latihan | ≤ 56 px | Jembatan arena |
| Pencarian (ada hasil) | **Tidak** | — | Pembaca sedang memindai |
| Pencarian kosong, 404 | **Boleh [S]** | ≤ 96 px, statis, di atas/samping teks, tidak menggeser kotak cari keluar layar pertama | Mengubah jalan buntu menjadi momen ramah |
| Arena | **Ya** (pusat pengalaman) | Aturan ADR-014 + L6 (bilah 48 px saat soal di HP); maskot utama hanya di menu dan hasil (§A A18–A21) | |
| Indikator loading/galat | **Tidak** (R2) | — | Navigasi dokumen penuh (ADR-007) hampir tidak punya keadaan loading; ukuran 32–40 jatuh di rentang glif |
| Halaman kebijakan/hukum | **Tidak** | — | |
| Melayang/menempel di pojok layar (chatbot) | **Tidak, di mana pun** | — | Menutupi teks di 360 px; konflik dengan iklan jangkar; master prompt §6.5 |
| Popup/modal maskot otomatis | **Tidak** | — | §6.5 |

Aturan tambahan:
- Kalimat maskot di luar arena **≤ 120 karakter**, tidak memuat syarat/angka/tanggal pemerintahan (P6). Teks berasal dari data site dan ditinjau redaksi.
- Maskot tidak memakai efek ketik (typewriter) di luar arena: teks langsung utuh.
- ~~Setiap kemunculan bisa dimatikan per site lewat opsi tema~~ **R2 (D1.2):** satu sumber kebenaran, yaitu `ChromeView.mascot` dari data/media site. `null` berarti tidak ada DOM dan tidak ada request (Dapur, Kabar Tekno). Penempatan per halaman juga diatur di data site, bukan opsi tema.
- **R2 (D1.3):** gambar = file statis per state di media site, dimuat lewat `<img width height alt="" loading="lazy" decoding="async" fetchpriority="low">`. Maskot tidak pernah menjadi kandidat LCP. Tidak ada SVG inline, tidak ada `v-html`.
- **R2:** **tidak ada tombol "Sembunyikan"** di luar arena. Maskot kecil, statis, dan berada di aliran dokumen. Menyembunyikan lewat `localStorage` setelah hidrasi justru menimbulkan CLS dan kedipan.
- **R2:** tanpa sapaan berbasis jam (pagi/malam). HTML di-cache CDN, dan variasi jam memicu *hydration mismatch*.
- **R2:** kalimat maskot menunjuk elemen nyata di halaman ("Ketik urusan Anda di kotak cari, atau pilih salah satu di bawah.") dan tidak menjanjikan percakapan ("nanti saya tunjukkan…").
- Teks berwarna maskot memakai varian gelap ≥ 7:1 (pola `--pc-ink`).

---

## 10. Kontrak SEO & preservasi konten

### 10.1 URL & redirect [W]
- Tidak ada perubahan URL publik. Daftar yang wajib tetap: `/`, `/:category/:slug`, `/category/{slug}`, `/tag/{slug}`, `/author/{slug}`, `/p/{slug}`, `/search?q=`, `/archive`, `?page=N`, `/sitemap.xml`, `/robots.txt`, `/rss.xml`, `/ads.txt`, `/media/...` (ADR-006, D0.5).
- Label tampilan boleh berubah; **slug tidak**. Bila kelak slug diganti, redirect 301 lewat tabel `redirects` wajib dibuat **sebelum** deploy, dan sitemap diperbarui.
- Fitur baru tidak membuat URL baru yang dapat diindeks. Tautan dalam memakai fragmen (`#set-twk`, `#bagian-N`); parameter filter/urutan tidak dipakai.
- Perilaku 301 yang sudah ada (alias domain, permalink kanonik, slash ujung, `/?page=N` → `/archive`) dipertahankan; QA mengujinya kembali.

### 10.2 Heading & semantik [W]

| View | h1 | Struktur di bawahnya |
|---|---|---|
| Beranda | Nama site (opsi `home.intro`) | section h2 → kartu h3 |
| Artikel | Judul | isi h2–h4 (`bagian-N`), "Baca juga"/"Sumber" h2 |
| Kategori/Tag/Penulis | Nama | "Mulai dari sini"/"Terbaru di …" h2 → kartu h3 |
| Arsip | "Indeks berita" | hari h2 |
| Halaman statis | Judul | isi h2–h4 |
| Arena | Judul halaman (terlihat) | tahap/set h2 |
| Pencarian | "Cari" | hasil/kosong h2 |
| 404 | "Halaman tidak ditemukan" | h2 |

Landmark: `header`, `nav` (label unik), `main#isi` (skip link tetap), `aside` untuk terkait/daftar isi desktop, `footer`.

### 10.3 Data terstruktur

| Skema | Halaman | Prioritas | Catatan |
|---|---|---|---|
| `Article` (tetap) + `publisher.logo` (ImageObject) + `author.url` | Artikel | W (tetap) · S (logo, url) | Logo butuh aset ikon/logo persegi dari proposal brand |
| `BreadcrumbList` | Artikel, kategori, tag, halaman statis, arena | S | Breadcrumb sudah tampil; data sama dengan yang terlihat |
| `Organization` (name, url, logo, sameAs bila akun resmi ada) | Beranda | S | |
| `WebSite` (name, url) | Beranda | S | **Tanpa `SearchAction`**: sitelinks search box sudah dihentikan Google, dan `/search` diblokir robots |
| `FAQPage`, `HowTo` | — | **Tidak** | HowTo tidak lagi ditampilkan Google; FAQ rich result dibatasi untuk situs pemerintah/kesehatan berotoritas. Jangan menambah markup yang tidak sesuai pedoman |
| `Quiz`/practice problems | Arena | N | Persyaratan ketat; dinilai ulang setelah bank soal stabil |
| `Person` | Penulis | N | |

Semua JSON-LD tetap mengescape `<` dan hanya memuat fakta yang tampil di halaman.

### 10.4 OG default & tangga ikon
- **OG default [W, langkah data produksi]:** beranda produksi tidak mengirim `og:image` (D0.4). Kodenya sudah mendukung fallback `settings.seo.defaultOgImageId` (`packages/core/src/views/seo.ts:117`), jadi cukup **unggah gambar dan isi setting** (tanpa deploy). Spesifikasi: 1200×630, JPEG/PNG (upload admin tidak menerima SVG), disarankan ≤ 300 KB agar pratinjau WhatsApp tampil, teks penting di zona tengah 630×630 (aman untuk potongan persegi), memuat wordmark + tagline + maskot (setelah aset disetujui; sementara boleh versi logo saja). `og:image:alt` wajib.
- **Tangga ikon [S, butuh kode]:** saat ini hanya satu `<link rel="icon">`, yang juga dipakai sebagai ikon footer dan avatar penulis.

| Ukuran | Berkas | Isi (sumber: proposal maskot/brand) |
|---|---|---|
| 16/32 | `favicon.ico` + SVG | **R2 (D1.12): glif** = lambang satu bentuk (arah: ketupat anyaman) di ubin biru tua, lolos uji grayscale. **Bukan wajah** |
| 180 | `apple-touch-icon` PNG | Wajah dalam ubin biru tua + cakram kuning, tanpa transparansi, padding ±10% |
| 192 / 512 | PNG di `manifest.webmanifest` | Wajah dalam ubin + cakram |
| 512 maskable | PNG | Isi penting dalam lingkaran 80% |
| — | `<meta name="theme-color">` | **R2:** field **opsional** di settings site, bukan diturunkan otomatis dari `color.primary`, agar bilah alamat Android Dapur tidak berubah diam-diam. Nilai Konoha diputus lewat render bersama header (D1.17) |

Implementasi generik untuk semua site: field ikon opsional di settings site; bila kosong, perilaku sekarang (satu favicon) dipertahankan. Dapur Nusantara tidak berubah. Ikon footer dan avatar penulis dipisahkan dari favicon. **Avatar penulis tidak pernah memakai maskot** (bukan byline). Lockup header dan footer memakai glif (§A A1–A2).

### 10.5 Konten [W]
- Zero content loss: semua block v1–v3, referensi, tag, terkait, kredit gambar tetap dirender. Perubahan urutan render = pembaruan `agent-spec.json` `renderingRules` + test.
- Zero fabrication: teks maskot, ajakan, dan judul section tidak mengandung fakta pemerintahan. Ketentuan SKD tetap berlabel "proporsional" dan bersumber.
- Konten tidak dirender lewat `v-html`.

---

## 11. Spesifikasi mobile-first & WCAG 2.2 AA

### 11.1 Lebar & reflow [W]
- Diuji pada **320, 360, 412, 768, 1024, 1280 px**. Tanpa scroll horizontal di 320 dan 360 (1.4.10). Kata panjang, URL, dan nomor peraturan dipotong `overflow-wrap:anywhere`.
- Zoom teks 200% tanpa kehilangan isi; spasi teks 1.4.12 tidak memotong label tombol.

### 11.2 Tipografi & kontras [W]
- Isi artikel ≥ 18 px, tinggi baris ≥ 1.6, lebar baris 60–75 karakter di desktop. Teks kecil ≥ 15 px. Tanpa huruf kapital semua pada label.
- Kontras: teks isi **≥ 7:1** (target AAA; `#0f172a` di atas putih ≈ 17:1), teks sekunder ≥ 4.5:1 (target 7:1), komponen UI dan cincin fokus ≥ 3:1.
- Kuning `#ffc93c` **tidak pernah** menjadi warna teks di atas putih (≈ 1.5:1). Navy di atas kuning boleh (≈ 8.8:1).

### 11.3 Target sentuh [W]
- Semua kontrol mandiri **≥ 44×44 px** (lebih ketat dari 2.5.8 AA yang 24 px). Pilihan jawaban arena ≥ 48 px. Jarak antartarget ≥ 8 px.
- Pengecualian hanya untuk tautan di dalam kalimat paragraf (pengecualian *inline* WCAG).
- Yang harus diperbaiki dari audit: nomor paginasi, tautan subkategori, daftar isi, footer, tag (A4).

### 11.4 Fokus [W]
- Aturan global `.tpl :focus-visible`: cincin **3 px** dengan offset 2 px, dua warna (gelap + halo terang) agar ≥ 3:1 di latar putih dan navy. Berlaku untuk semua tautan, kartu, tombol, input, ringkasan `<details>`.
- **2.4.11 Focus Not Obscured:** elemen menempel (bilah bagian artikel, header desktop bila menempel) wajib diimbangi `scroll-padding-top`.
- Urutan fokus mengikuti urutan visual; laci Menu bila terbuka menjadi urutan berikutnya setelah tombolnya; Esc menutup dan mengembalikan fokus (JS penambah).

### 11.5 Gerak [W]
- `@media (prefers-reduced-motion: reduce)` **global di base** (bukan hanya arena): matikan transisi, animasi maskot (pose statis), gulir halus, efek ketik; progres baca tetap diperbarui tanpa animasi.
- Tidak ada gerak otomatis > 5 detik tanpa kontrol jeda (2.2.2), termasuk sorotan arena (L2).
- Tidak ada paralaks, autoplay video, atau audio.

### 11.6 Pengumuman (`aria-live`) [W]
| Interaksi | Mekanisme |
|---|---|
| Salin tautan | `role="status"`: "Tautan disalin" / "Salin gagal, tautan ditampilkan" |
| Arena: benar/salah, pembahasan, kalimat pemandu | Satu wilayah `polite` persisten; kalimat utuh diumumkan sekali (tanpa efek ketik untuk AT) |
| Arena: sisa waktu | `polite` pada 5 menit dan 1 menit; tidak setiap detik |
| Maskot di luar arena | **Tidak** memakai `aria-live`: kalimatnya teks statis yang dibaca berurutan |
| Bilah bagian artikel | Tidak diumumkan (dekoratif bagi AT; daftar isi asli tetap tersedia) |

### 11.7 Makna tanpa warna [W]
Status jawaban (teks "Benar"/"Pilihanmu" + ikon), menu aktif (`aria-current` + garis bawah), status nomor soal (✓/?), tautan di isi (bergaris bawah), status skor (teks angka).

### 11.8 Performa sebagai syarat aksesibilitas [W]
- JS tambahan di halaman non-arena ≤ 15 KB gz total. **R2 (D1.3):** maskot di luar arena = satu `<img>` per halaman, SVG ≤ 8 KB gzip (bust). Bila SVG melebihi anggaran setelah optimasi, pakai WebP 2× ≤ 20 KB. Lazy, tanpa inline.
- **R2:** CSS `templates/civic` ikut terbundel ke semua site karena registry mengimpor semua template secara eager (`apps/web/app/templates.ts:9-14`, CSS diimpor di `index.ts`). Delta CSS gzip untuk Dapur ≤ +4 KB, atau CSS dipisah per template (§C C-1).
- Tidak ada font tambahan tanpa persetujuan; bobot font yang dipakai di atas lipatan di-preload (audit §10: Source Sans 600/700 belum).
- Ukuran HTML artikel tidak naik > 10% dari baseline (payload state terserialisasi dua kali sudah besar).

---

## 12. Keamanan multi-site (Dapur Nusantara tidak terdampak)

> **R2:** tabel R1 di bagian ini (yang masih memakai `home.intro`, opsi tema maskot, dan perubahan di `templates/news`) **diganti oleh §C Matriks dampak multi-site**, sesuai D1.1 (template baru `templates/civic`), D1.2, dan D1.4. Prinsip ringkasnya:
> - markup khas redesign = `templates/civic` (Konoha saja);
> - `templates/base` hanya menerima perbaikan sah untuk semua site, dan setiap perubahannya tercantum di §C dengan perkiraan diff screenshot Dapur/Kabar Tekno;
> - `templates/news` tidak disentuh.

Aturan penamaan untuk Engineer: komponen dan opsi bernama netral (`QuickLinks`, `PracticePromo`, `practice-callout`, `civic`, `copy.*`, `host`/`mascot` bukan nama tokoh). Kata `konoha`, `hokage`, `cpns`, `bansos`, `skck`, `paspor` hanya boleh ada di `apps/web/scripts/sites/beritakonoha/`, `design-system/berita-konoha/`, dan `docs/`.

Risiko terbuka: guard `tests/multisite-names.test.ts` **sudah merah** di baseline karena `.claude/agents/redesign-*.md` (01-baseline-qa §2). Selama belum diputuskan, guard ini tidak bisa menjadi gerbang regresi yang andal. **R2:** dicatat sebagai Milestone 0 (D1.19).

---

## 13. Ringkasan prioritas

**Wajib [W]** (R2: semua yang bersifat markup ada di `templates/civic`, lihat §C)
0. **Milestone 0 (D1.19):** guard hijau, baseline Dapur/Kabar Tekno 360/1280, rekonsiliasi `site_themes`.
1. h1 beranda = nama site + dek (`HomeView` civic), beranda 7 section dengan rubrik berpasangan, judul strip "Berita", "Panduan pilihan redaksi".
2. Menu `shortcuts` (manifest civic) + `QuickLinks` (beranda, pencarian kosong, 404, laci, footer), tanpa nomor.
3. Header 320/360 satu baris (teks dulu, ikon cadangan), lockup glif, tanpa tanggal, label rubrik pendek (data), laci dengan `aria-label` berbeda.
4. Ketahanan section (strip 1 artikel, kartu tanpa gambar tanpa ruang kosong).
5. Artikel: hapus pill rubrik, satu tombol bagikan di atas, daftar isi terbuka di HP, "Langkah berikutnya" (sumber resmi + cari), "Diperbarui" ≥ 15 px, h1 360 = 28 px; update `renderingRules`.
6. Kategori: h2 "Terbaru di …", subkategori besar, paginasi HP; tag & arsip heading benar.
7. Pencarian kosong & 404 bersaran (civic); 404 pakai `homeHref` (base, perbaikan bug).
8. Arena: h1 terlihat tunggal, hapus auto-rotasi, briefing jelas, bilah pemandu 48 px di HP, peta nomor aksesibel, alertdialog fokus, balon `<button>`, `aria-live` persisten, `practice.reading`.
9. A11y global (base): fokus 3 px, target 44 px, reduced-motion global, kontras.
10. OG default lewat `defaultOgImageId` (langkah data).
11. Privasi kata kunci pencarian (samarkan deret angka).
12. Footer + Tentang: "BeritaKonoha bukan situs pemerintah." (D1.5).

**Sebaiknya [S]**
`practice-callout`, `practice.promote` (ajakan di artikel & kategori CPNS), bilah bagian + progres baca HP, penanda bagian aktif di daftar isi desktop, jumlah hasil + pencocokan prefiks/OR + cakupan halaman statis, `CategoryView.featured`, "Lanjutkan latihan", sambutan maskot utama di arena, maskot di beranda/akhir artikel/404/kosong (semua sesuai §A, setelah aset lulus Gate), prop `excludeShown`, h1 tersembunyi beranda base (MR opt-in), `BreadcrumbList` + `Organization` + `WebSite` + `publisher.logo`, tangga ikon, breadcrumb & "Terakhir diperbarui" di halaman statis, tautan "Cara kami menulis", label "Info CPNS" dan "Dokumen & Surat Pribadi".

**Nanti [N]**
Sinonim & `pg_trgm`, "Paling dicari" berbasis data nyata, block "Catatan Redaksi" (body v4, ditandatangani tim nyata), "Dicek redaksi · tanggal" (field redaksi), checklist interaktif (D1.8), view transition (D1.2), palet gelap, `topicReading` per topik, `Quiz`/`Person` schema, "Pengumuman", peringatan section kosong di admin, render ulang mentor (D0.1).

---

## 14. Metrik keberhasilan

### 14.1 Gerbang rilis (diukur QA di browser nyata, sebelum/sesudah)

| Metrik | Baseline | Target |
|---|---|---|
| Jumlah `<h1>` per view (7 view yang diuji) | Beranda 0, lainnya 1 | Semua tepat 1 |
| Scroll horizontal di 320/360 | Tidak ada | Tetap tidak ada |
| Header 320 px | 2 baris tombol | 1 baris, tinggi ≤ 56 px |
| Pada 360×640: h1 + kotak cari + ≥ 3 pintu urusan di layar pertama beranda | Tidak ada pintu urusan | Ya |
| Pada 360×640: tepi atas Intinya di layar pertama artikel PKH | QA ukur | ≤ 640 px dari puncak |
| Pintu ke arena dari beranda / artikel CPNS / kategori CPNS | 0 / 0 / 0 | ≥ 1 / ≥ 1 (S) / ≥ 1 (S) |
| Pencarian kosong & 404: jumlah tautan lanjutan yang berguna | 0 / 1 | ≥ 6 / ≥ 6 |
| axe-core: pelanggaran *serious/critical* | QA ukur | 0 |
| Target < 44 px (skrip ukur elemen interaktif, di luar tautan inline) | ≥ 5 jenis | 0 |
| Cincin fokus terlihat pada semua elemen yang bisa difokus (uji Tab) | Sebagian | 100% |
| Fungsi arena (skrip uji: A–E, panah, mode, retry, skor `practice:v1:` lama terbaca) | Lulus | Lulus |
| CLS (lab, 360 px, 4G lambat) | QA ukur | < 0,1 |
| LCP (lab, Moto G-kelas, 4G lambat) | QA ukur | ≤ 2,5 dtk, tidak memburuk |
| JS tambahan di halaman non-arena | 0 | ≤ 15 KB gz |
| Ukuran HTML artikel | QA ukur | ≤ +10% |
| Regresi Dapur Nusantara & Kabar Tekno (360/1280) | — | Hanya perubahan yang tercantum di §C dengan kolom "diff screenshot" ≠ 0 |
| Request aset maskot di Dapur/Kabar Tekno (uji jaringan) | 0 | 0 |
| Delta CSS gzip yang diunduh Dapur | 0 | ≤ +4 KB (atau CSS dipisah per template) |
| Kontrak view civic vs base (fixture yang sama: 1 h1, breadcrumb, semua block, referensi, slot iklan) | — | Lulus |
| Pada 360×640 beranda: jumlah pintu urusan terlihat | 0 | ≥ 3 (target hitungan 6) |
| `template-css.test.ts`, `multisite-names.test.ts` | multisite merah (`.claude/agents`) | Hijau setelah keputusan [P] |
| `og:image` di beranda | Tidak ada | Ada, 1200×630 |

### 14.2 Hasil produk (28–56 hari setelah rilis; GTM yang sudah ada + Search Console)
- **Tingkat pencarian tanpa hasil** turun ≥ 30% dari bulan pertama yang terukur (butuh event pencarian dengan jumlah hasil, kata kunci disamarkan).
- **Klik dari pencarian kosong/404** ke halaman lain: ≥ 35% sesi pada halaman itu (sekarang mendekati 0 karena tidak ada tautan).
- **Masuk arena dari halaman internal** (beranda, artikel, kategori CPNS) ≥ 25% dari total kunjungan arena.
- **Penyelesaian sesi latihan** (sampai layar hasil) tidak turun; target naik ≥ 10%.
- **Halaman per sesi pendarat Google di artikel** naik ≥ 10% (efek "Langkah berikutnya").
- **Search Console:** impresi dan klik organik tidak turun > 10% dalam 28 hari (selain musiman); jumlah halaman terindeks stabil; 0 galat data terstruktur baru; rich result breadcrumb terdeteksi.
- **Core Web Vitals lapangan (CrUX/Search Console, HP):** proporsi URL "Baik" tidak menurun.

---

## 15. Pertanyaan untuk Orkestrator / pemilik

1. **[P]** Boleh menghapus "Beranda" dari baris rubrik HP (tetap ada di laci), menyimpang dari urutan menu `5fce44d`?
2. **[P]** Setuju label menu "Info CPNS", "Bansos" (baris HP), "Dokumen & Surat Pribadi"?
3. ~~Penanganan guard `multisite-names`~~ → sudah menjadi Milestone 0 (D1.19).
4. Amandemen ADR-008 (sumber data `practice` untuk section) dan revisi MASTER (ikon di navigasi < 360 px bila cadangan 1 dipakai; pengecualian gerak maskot di luar arena = satu masuk ≤ 260 ms, D1.14) dicatat sebagai ADR baru sebelum implementasi [S].
5. Siapa pemilik SOP redaksi untuk `is_featured` harian dan isi menu `shortcuts` berbasis Search Console?
6. **(R2) [P]** Setuju strip "Panduan Layanan" dihapus dari beranda (panduan tetap lewat Urusan cepat, Panduan pilihan, dan menu)?
7. **(R2) [P]** Teks dek beranda: versi 2 baris ("Panduan urusan warga, info bansos dan CPNS, dan kabar pemerintahan.") atau versi 3 baris?
8. **(R2) [P]** Gelar lore maskot: "Kepala Desa" adalah jabatan pemerintahan nyata. Usulan UX: gelar tidak tampil di luar arena/Tentang, atau diganti gelar yang jelas fiksi (§B).
9. **(R2) Engineer, Tahap 5:** verifikasi (a) core memuat menu per lokasi dari manifest template aktif (untuk `shortcuts` di civic), (b) mekanisme pemisahan CSS per template bila delta CSS Dapur > 4 KB gz.

---

# Lampiran konsolidasi R2 (draf untuk FINAL-SPEC, pemilik: UX Architect, D1.15)

## §A. Tabel tunggal penempatan maskot

Tabel ini **menggantikan** tabel ukuran di `02-visual-motion-proposal.md` §4.10/§6.3, `02-mascot-brand-proposal.md` §9, dan tabel ukuran UX §9 R1 (B6, K2/K3/K9/K13). Mascot & Creative memberi masukan di `03-cross-review-notes.md`, dan bila ada beda, Orkestrator yang memutus.

### A.0 Aturan yang mengikat seluruh tabel

1. **Jenis aset (D1.3, D1.12), semuanya file statis di media site, dimuat lewat `<img>`:**
   - **G = glif**: lambang satu bentuk di ubin biru tua, satu file SVG, lolos uji grayscale. Dipakai **16–40 px**. Tidak berwajah.
   - **I = ikon wajah**: wajah dalam ubin biru tua + cakram kuning (bingkai dipertahankan). **≥ 48 px**, hanya untuk aset OS/medsos (PNG ekspor).
   - **B = bust per state**: `bust-<state>.svg` ≤ 8 KB gzip. Bila SVG melebihi anggaran, pakai `bust-<state>.webp` 2× ≤ 20 KB. Dipakai **48–144 px** (lebar kotak). Satu file vektor melayani semua ukuran bust.
   - **F = badan penuh**: `full-<state>.svg` ≤ 14 KB gzip. **Hanya satu baris di tabel ini (A18, 1280)**, dan hanya bila file itu lulus Gate render (B1). Tanpa file, baris itu memakai kolom "fallback" (B). Tidak ada ukuran lain yang bergantung pada F.
   - **Mentor** = WebP yang ada (`idle`/`happy`, beku D0.1). Bukan maskot utama, dicantumkan agar hierarki terlihat.
2. **Ukuran sah saja:** G {16, 24, 28, 32, 40} · B {48, 56, 72, 96, 120, 144} · F {tinggi 160} · I {180, 192, 512, 1080}. Ukuran 33–47 px untuk wajah **dilarang**, termasuk `xs 40` Creative dan header 32 Mascot.
3. **State yang wajib ada untuk web Fase 2 = 7 file B:** `welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`, `idle`. `happy`, `thinking`, dan `disappointed` hanya untuk medsos/stiker dan tidak dipakai maskot utama di web. Satu file F (`full-welcoming`) bersifat opsional.
4. **Maskot utama maksimal 1 per halaman di luar arena.** Mentor boleh hadir bersamaan hanya di band latihan beranda dan di ajakan latihan.
5. **Atribut `<img>`:** `alt=""` (dekoratif; nama dan kalimat ditulis sebagai teks di luar gambar), `width`/`height` eksplisit (CLS 0), `loading="lazy"`, `decoding="async"`, `fetchpriority="low"`. Tidak pernah menjadi kandidat LCP.
6. **Gerak (D1.14):** "statis" = tanpa animasi. "Masuk ≤ 260 ms" = sekali, geser 8 px + opacity, hanya bila posisinya **di bawah lipatan**. CSS-only lewat `animation-timeline: view()`; browser tanpa dukungan menampilkannya statis. 0 ms saat `prefers-reduced-motion`. **Tanpa kedip, tanpa loop, tanpa sapaan berbasis jam, tanpa efek ketik di luar arena.**
7. **"Boleh ditutup?"** Di luar arena jawabannya selalu **Tidak**: maskot kecil, statis, di aliran dokumen, dan tidak menutupi apa pun, jadi tidak ada yang perlu ditutup. Menyembunyikan lewat `localStorage` justru menimbulkan CLS dan kedipan setelah hidrasi.
8. **Sumber data (D1.2):** `ChromeView.mascot` (nama, file per state, kalimat per konteks, daftar kategori "serius" dan "tanpa maskot"). `null` berarti tidak ada DOM dan tidak ada request. Template hanya mengenal `state` dan `placement`, tidak mengenal nama tokoh.
9. **Kalimat:** ≤ 120 karakter, dari data site, ditinjau redaksi, tanpa syarat/angka/tanggal pemerintahan (P6), dan menunjuk elemen nyata di halaman (bukan janji percakapan).

### A.1 Tabel

| # | Halaman | Konteks / titik | 360 px | 1280 px | State | Aset | Gerak | Boleh ditutup? | Prioritas / catatan |
|---|---|---|---|---|---|---|---|---|---|
| A1 | Semua halaman | Lockup header (glif + wordmark) | G 28 | G 40 | — | G | statis | Tidak (identitas, bukan tokoh) | W setelah glif lulus Gate. Bukan wajah |
| A2 | Semua halaman | Footer | G 32 | G 40 | — | G | statis | Tidak | W. Menggantikan karcis "BK" |
| A3 | Tab browser / OS | favicon · apple-touch · manifest | 16/32 G · 180 I | 192/512 I · maskable 512 I | — | G, I | — | — | S (butuh kode, §10.4) |
| A4 | Pratinjau bagikan | OG default 1200×630 | — | — | `welcoming` | ekspor PNG/JPEG ≤ 300 KB dari B + wordmark | — | — | W (data). Teks penting di zona tengah 630×630, `og:image:alt` wajib, **tanpa cap** (D1.5) |
| A5 | Beranda | Sambutan **setelah** Urusan cepat (bukan di atas h1). 1280: kolom kanan pembuka | B 48 + 1 kalimat | B 120 + 1 kalimat | `welcoming` | B | statis (di atas lipatan 1280, di tepi lipatan 360) | Tidak | S. Nama tokoh boleh tampil sebagai teks kecil. Tidak menggeser kotak cari atau pintu urusan (hitungan §3.2) |
| A6 | Beranda | Band latihan `practice-callout` | 4 mentor 56 | 4 mentor 96 | mentor `idle` | Mentor WebP | statis (rotasi dihapus, K8) | Tidak | S. Maskot utama **tidak** ikut di band (1 per halaman). Tanpa skor `localStorage` |
| A7 | Artikel panduan umum | Blok "Langkah berikutnya" (akhir isi) | B 56, tanpa nama | B 72, tanpa nama | `teaching` | B | masuk ≤ 260 ms (selalu di bawah lipatan) | Tidak | S. **Dilewati** bila jarak dari slot iklan in-article ke blok < 4 block isi (kebijakan iklan, §9). Pose tidak menunjuk ke samping |
| A8 | Artikel panduan bansos / aturan / peringatan penipuan | Sama dengan A7 | B 56 | B 72 | `serious` | B | **statis** (nada) | Tidak | S. Kategori "serius" diatur di data site, bukan ditebak kode. Kalimat tanpa humor |
| A9 | Artikel CPNS | Ajakan latihan di "Langkah berikutnya" (`PracticePromo`) | mentor 56 | mentor 72 | mentor `idle` | Mentor WebP | statis | Tidak | S. Maskot utama tidak ikut (satu tokoh cukup); A7 dilewati bila A9 tampil |
| A10 | Artikel berita / politik / bencana / duka / kriminal | — | — | — | — | — | — | — | **Tidak pernah.** Daftar kategori di data site |
| A11 | Semua artikel | Layar pertama, di dalam Intinya / langkah / tabel, ±1 layar dari iklan, melayang/menempel | — | — | — | — | — | — | **Tidak pernah** |
| A12 | Kategori umum, tag, penulis, arsip, cari (ada hasil) | — | — | — | — | — | — | — | **Tidak**. Halaman pindai. Avatar penulis **bukan** maskot |
| A13 | Kategori CPNS | Kartu ajakan latihan di bawah subkategori | mentor 56 | mentor 72 | mentor `idle` | Mentor WebP | statis | Tidak | S |
| A14 | Pencarian kosong | Di bawah kotak cari + h2, sejajar kalimat bantu | B 96 | B 144 (kolom kanan) | `confused` | B | statis (di atas lipatan) | Tidak | S |
| A15 | 404 | Di bawah kotak cari (360) / kolom kanan (1280) | B 96 | B 144 | `surprised` | B | statis | Tidak | S. Tanpa cap, tanpa path mentah |
| A16 | Tentang Kami | Potret + keterangan "tokoh fiksi maskot BeritaKonoha" + kalimat "bukan situs pemerintah" | B 96 | B 144 | `idle` | B | statis | Tidak | S. Satu-satunya tempat (selain arena) yang memuat gelar lore |
| A17 | Kebijakan, Pedoman, Disclaimer, Kontak, galat 500, loading | — | — | — | — | — | — | — | **Tidak** |
| A18 | Arena — menu | Slot `.practice__host`, di atas barisan mentor | B 72 + balon teks | **B 120** dalam medali · **F 160** bila `full-welcoming` lulus (fallback: B 120) | `welcoming` | B (F opsional) | statis (di atas lipatan) | Tidak (balon teks biasa, bukan overlay) | S. Hierarki: host ≥ mentor (mentor 56 di 360, 96 di 1280). Hanya `welcoming` yang dimuat di menu |
| A19 | Arena — briefing & soal | — (pemandu = mentor, bilah 48 px di HP) | — | — | — | — | — | — | Maskot utama **tidak** tampil. `celebrating` + `teaching` di-*prefetch* saat soal dimulai |
| A20 | Arena — hasil ≥ ambang | Di atas daftar topik | B 72 | B 120 | `celebrating` | B | masuk ≤ 260 ms (pergantian tahap = aksi pengguna) | Tidak | S. Label "Di atas ambang latihan (proporsional)". Tanpa putaran/konfeti |
| A21 | Arena — hasil < ambang | Sama dengan A20 | B 72 | B 120 | `teaching` (bukan `disappointed`) | B | masuk ≤ 260 ms | Tidak | S. Kalimat dorongan tanpa menghakimi. `disappointed` hanya dipakai mentor (pemetaan `sad`) |

**Anggaran per halaman non-arena:** ≤ 1 file B (≤ 8 KB gz) + glif (±1 KB, ter-cache). **Arena:** menu ≤ 1 file (B atau F) + mentor yang sudah ada, dengan prefetch ≤ 2 × 8 KB setelah soal dimulai.

**Uji QA dari tabel ini:** tidak ada `<img>` maskot di Dapur/Kabar Tekno; maksimal 1 maskot utama per halaman non-arena; tidak ada maskot di A10–A12 dan A17; CLS 0 dari gambar maskot; tidak ada animasi berjalan di atas lipatan; `alt=""` dan kalimat terbaca sebagai teks oleh TalkBack.

---

## §B. Leksikon tunggal

Status: **Dipakai** (label UI) · **Terbatas** (hanya di tempat yang disebut) · **Tidak dipakai** · **Hanya internal** (nama konsep/komponen di dokumen desain, tidak pernah tampil ke pembaca). Sumber teks UI: menu dan kategori (DB), `settings.labels` (4 kunci yang ada), opsi `copy.*` manifest civic, `practice.json`, dan data maskot. Kata-kata ini tidak pernah di-*hardcode* di template.

### B.1 Navigasi, struktur, dan halaman

| Istilah | Status | Di mana | Alasan |
|---|---|---|---|
| Berita Konoha (nama site) | Dipakai | h1 beranda, logo, `<title>` | Data site (`chrome.site.name`), tidak ada di kode |
| Latihan CPNS | Dipakai | Menu, Urusan cepat, h1 arena "Latihan Ujian CPNS" | Istilah yang dicari warga |
| Info CPNS | Dipakai [P] | Label menu `/category/cpns` | Membedakan kabar CPNS dari latihan |
| Panduan Layanan / "Panduan" | Dipakai | Menu / label pendek baris HP | Lugas |
| Bantuan Sosial / "Bansos" | Dipakai | Menu, h1 kategori / label pendek HP, Urusan cepat | "Bansos" adalah kata yang diketik warga |
| Dokumen & Surat Pribadi | Dipakai [P] | Label menu | "Surat Pribadi" kurang jelas |
| Berita | Dipakai | Menu dan judul strip (menggantikan "Politik", U14) | Satu nama untuk satu slug |
| Urusan cepat | Dipakai | Judul `QuickLinks` | Jujur: kurasi, bukan statistik |
| Paling dicari / Urusan paling dicari | **Tidak dipakai** | — ([N] bila ada data nyata) | Klaim popularitas tanpa data (K7, D1.7) |
| Panduan pilihan redaksi | Dipakai | Judul `guide-list` | Jujur (U3) |
| Sorotan | Dipakai | h2 visually-hidden hero | Netral |
| Indeks berita | Dipakai | `/archive` | Sudah dipakai, jelas |
| Di artikel ini | Dipakai | Judul daftar isi | Lugas |
| Intinya | Dipakai | Lembar ringkasan artikel | Sudah dikenal pembaca |
| Langkah berikutnya | Dipakai | Blok akhir artikel | Lugas |
| Sumber resmi (sebagai label baris sumber) | Dipakai | Intinya, Sumber dan referensi | Menyebut asal instansi luar, **bukan** status BeritaKonoha |
| Resmi (tentang BeritaKonoha sendiri) | **Tidak dipakai** | — | BeritaKonoha bukan situs pemerintah (D1.5) |
| "BeritaKonoha bukan situs pemerintah." | Dipakai | Footer, Tentang | D1.5 |
| Cara kami menulis | Dipakai | Tautan ke Pedoman Media Siber | Kepercayaan |
| Catatan Redaksi | Dipakai [N] | Block v4, ditandatangani tim nyata | D1.8, D1.11 |
| Dicek redaksi · {tanggal} | Dipakai [N] | Baris meta, hanya dari field eksplisit | D1.5 |
| Bersumber resmi (cap), Berkas lengkap (cap), Lolos ambang (cap), Tidak terdaftar (cap) | **Tidak dipakai** | — | Segel otomatis meniru otoritas (B2, D1.5–D1.6) |
| Lolos / Tidak lolos | **Tidak dipakai** | — | Bisa disangka hasil seleksi resmi |
| Di atas ambang latihan / Belum mencapai ambang latihan (proporsional) | Dipakai | Hasil arena | Jujur tentang sifat latihan |
| Halaman tidak ditemukan | Dipakai | h1 404 | Lugas |
| Belum ketemu "{kata}" | Dipakai | h2 pencarian kosong | Lugas dan ramah |
| Pengumuman / Info penting | Terbatas [N] | Hanya bila ada bilah pengumuman situs | — |
| Pengumuman Desa | **Tidak dipakai** | — | Bisa disangka pengumuman resmi pemerintah |

### B.2 Semesta Konoha dan maskot

| Istilah | Status | Di mana | Alasan |
|---|---|---|---|
| Akademi | Terbatas | Eyebrow arena ("Akademi · Latihan CPNS") dan band latihan beranda | Lore mentor; tidak menggantikan "Latihan CPNS" |
| Akademi Ninja | **Tidak dipakai** | — | "Ninja" tidak menambah informasi, dan memperkuat kesan fan-page |
| Arena latihan | Terbatas | Subjudul arena (`practice.title` dari data) | Sudah ada di data; deskriptif |
| Misi / Misi Desa | **Tidak dipakai** | — | "Misi" untuk urusan dokumen terdengar main-main |
| Shinobi | **Tidak dipakai** | — | D1.16; pembaca adalah warga yang sedang mengurus sesuatu |
| Jalan ninja / jalur ninja | **Tidak dipakai** | — | Terlalu dekat dengan slogan Naruto (IP, kesan fan-page) |
| Peta desa | Terbatas | Kalimat **kedua** (opsional) di 404 dan pencarian kosong | Kalimat pertama selalu lugas; humor hanya di jalan buntu |
| Hokage | **Hanya internal** | Dokumen desain; boleh satu kali di teks lore Tentang [P] | D0.3, D1.16; istilah ciptaan Naruto |
| Kepala Desa (gelar lore maskot) | Terbatas [P] | Hanya arena dan Tentang, disertai keterangan "tokoh fiksi" | Ini **jabatan pemerintahan nyata**. Di samping konten bansos, gelar ini bisa disangka pejabat sungguhan (D1.5). Bila pemilik menolak pembatasan, pilih gelar yang jelas fiksi |
| Pemimpin Redaksi (untuk maskot) | **Tidak dipakai** | — | D1.11, Pedoman Media Siber |
| Nama tokoh maskot | Terbatas | Beranda (A5), arena (A18–A21), Tentang (A16). Tidak di artikel | Blok di artikel milik redaksi (D1.11) |
| Desa (tanpa "Konoha") | **Tidak dipakai** sebagai label | — | Bisa dibaca sebagai desa administratif nyata |
| Sapaan "Anda" | Dipakai | Seluruh situs di luar arena | Konsisten, sopan |
| Sapaan "kamu" | Terbatas | Kalimat mentor di arena, bila data mentor sudah memakainya | Mengikuti data ADR-014; tidak ditambah di tempat lain |

### B.3 Hanya internal (nama konsep/komponen, tidak tampil ke pembaca)

| Istilah | Dipakai untuk | Catatan |
|---|---|---|
| Arsip / Arsip Desa | Nama konsep visual "Kop & Cap" | D1.16: bukan label, bukan h1, bukan microcopy |
| Kop, garis kop | Garis ganda pemisah | Tata letak kop dinas dilarang (D1.5) |
| Cap | Penanda di hasil latihan + teks "dicek redaksi" | Maksimal 2 konteks (D1.6); di UI berupa teks, bukan kata "cap" |
| Karcis | Nomor langkah berurutan | Tidak untuk Urusan cepat (D1.7) |
| Map, tab map | Kepala kategori | — |
| Ledger / buku agenda | Daftar artikel | Nama kelas netral (`ledger`) |
| Kartu ujian | Kartu set di arena | **Jangan** tampil sebagai label: bisa disangka kartu peserta ujian resmi |
| Stabilo | Sorotan angka kunci | Hanya untuk keyFact/nilai kunci |
| civic | Nama template | Netral, lolos guard |

---

## §C. Matriks dampak multi-site (sudut IA/markup)

### C.0 Fakta kode yang menentukan matriks (dicek read-only)

1. Template turunan boleh menimpa **`layout` dan `views` secara utuh** (`packages/template-kit/src/manifest.ts:88-99, 161-183`), tetapi **tidak boleh mendefinisikan `sections`** (`manifest.ts:130`). Tipe section baru wajib didefinisikan di base. Komponennya boleh hanya ada di civic, karena `HomeView` base melewati tipe tanpa komponen (`templates/base/src/views/HomeView.vue:13-17`).
2. `menuLocations` diwarisi lalu boleh ditimpa (`manifest.ts:153`), jadi `shortcuts` bisa hanya ada di civic.
3. `chrome` dan `options` sudah di-*provide* (`templates/base/src/TemplateLayout.vue:21-22`).
4. `settings.labels` di core hanya punya 4 kunci (`packages/core/src/site/settings.ts:79-90`). Teks khusus civic disimpan di opsi `copy.*` manifest civic, yang punya form admin dari `meta.title`.
5. Registry mengimpor semua template secara eager (`apps/web/app/templates.ts:9-14`), dan CSS diimpor di `index.ts` (pola `templates/news/src/index.ts:6`). **CSS civic ikut diunduh semua site.**
6. `<title>`, meta, canonical, dan JSON-LD dibentuk di core/`PublicPage.vue`, bukan di template. Berganti template tidak mengubah sinyal SEO itu. Yang berubah hanya heading dan markup view.
7. Tema aktif per site = baris `site_themes` (`templateKey`, `isActive`). Aktivasi civic adalah **langkah data produksi**: buat baris `civic`, salin token/layout, lalu aktifkan. **Rollback** = aktifkan lagi baris `news`. Tidak perlu deploy kode.
8. **Risiko fork:** karena view ditimpa utuh, perbaikan base di masa depan tidak otomatis sampai ke civic. Mitigasinya: view civic **menyusun komponen base** (BreadcrumbNav, BlockRenderer, ArticleReferences, PaginationNav, AdSlot, PracticeArena, SmartImage) dan hanya mem-fork kerangka view. Ditambah **test kontrak**: fixture yang sama (`templates/base/src/test-fixtures.ts`) dirender oleh view base dan civic, lalu dicek bahwa h1 = 1, breadcrumb ada, semua block dirender (zero content loss), referensi dan slot iklan ada.

### C.1 Matriks

Kolom "Diff screenshot Dapur / Kabar Tekno" adalah perkiraan untuk QA: **0** = tidak ada perubahan piksel, **DOM** = DOM berubah tanpa perubahan visual, **Visual** = perubahan terlihat yang harus disetujui.

| # | Perubahan | Lokasi | Kena site lain? | Diff screenshot Dapur / Kabar Tekno | Pagar / uji |
|---|---|---|---|---|---|
| C-1 | Paket `templates/civic` (manifest `extends: base`, layout + views sendiri, CSS `.tpl-civic`) + registrasi | `templates/civic`, `apps/web/app/templates.ts`, `server/utils/templates.ts`, `package.json` | Ya, **byte CSS saja** | 0 | Delta CSS gz Dapur ≤ +4 KB atau CSS dipisah per template; `template-css.test.ts` (prefiks); guard multisite-names |
| C-2 | h1 beranda | Civic: h1 terlihat (nama site) + dek. **Base: h1 visually-hidden = MR terpisah opt-in [S][P]** | Base: ya (bila disetujui) | Civic: —. Base: DOM | Test 1 h1 per view; MR base boleh ditolak tanpa memengaruhi civic |
| C-3 | Beranda 7 section, rubrik berpasangan | `HomeView` civic + layout Konoha (data `site_themes`) | Tidak | 0 | Test layout civic: tidak ada 3 strip beruntun |
| C-4 | Section `practice-callout` (definisi) + sumber data `practice` | Definisi: base `sections/definitions.ts` (wajib, C.0-1) + core build-page. Komponen: civic | Ya: admin layout Dapur melihat tipe baru | 0 (tidak ada di layout Dapur) | Amandemen ADR-008; unit test VM tanpa practice |
| C-5 | Lokasi menu `shortcuts` + `QuickLinks` | Manifest civic + komponen civic; data menu Konoha | Tidak (bila core memuat lokasi dari manifest aktif) | 0 | Test manifest civic; verifikasi core (Q9). Fallback: lokasi di base + update test |
| C-6 | Teks civic (`copy.homeDek`, `copy.disclaimer`, `copy.emptyHint2`, judul "Urusan cepat", "Langkah berikutnya") | Opsi manifest civic (`copy.*`) | Tidak | 0 | Skema zod + `meta.title`; bawaan netral tanpa kata site |
| C-7 | Header civic (lockup glif, tanpa tanggal, 320 satu baris, label pendek), laci, footer + disclaimer | `layout` civic (fork `TemplateLayout`/`SiteHeader`/`SiteFooter` atau disusun dari komponen base) | Tidak | 0 | Render 320/360/1280 Konoha |
| C-8 | Laci: dua `<nav>` berlabel beda | Base `SiteHeader` (perbaikan A6) **dan** civic | Ya | DOM (aria-label) | axe; landmark unik |
| C-9 | Fokus 3 px global, reduced-motion global, target sentuh ≥ 44 px (paginasi, subkategori, daftar isi, footer, tag) | Base CSS `.tpl` | Ya | **Visual** (fokus: hanya saat Tab; target 44: jarak/padding berubah) | Disetujui sebagai perbaikan A11y bersama (D1.1); screenshot diff dilampirkan |
| C-10 | Hapus pill rubrik di atas h1 artikel | `ArticleView` civic | Tidak (R1: news → kini civic) | 0 | Test kontrak view |
| C-11 | Satu tombol Bagikan di meta, pasangan di akhir, "Langkah berikutnya", daftar isi terbuka HP, bilah bagian 44 px | `ArticleView` civic + komponen civic | Tidak | 0 | Update `renderingRules` di `agent-spec.json` Konoha + test; test kontrak (zero content loss) |
| C-12 | Ledger (pengganti kartu), baris tanpa gambar utuh, thumb 72 di < 400 px | Komponen daftar civic | Tidak | 0 | Render 6 judul produksi di 360 |
| C-13 | Kategori: h2 "Terbaru di …", subkategori ≥ 44 px, paginasi HP | Civic: terlihat. Base: h2 **visually-hidden** (perbaikan A2) | Base: ya | Base: DOM | Test heading (h1 → h2 → h3) |
| C-14 | Pencarian kosong & 404 bersaran (kotak cari, Urusan cepat, rubrik) | Civic **[W]**. Base: MR "perbaikan bersama" terpisah **[S][P]** | Base: ya bila disetujui | Base: **Visual** | Screenshot Dapur; persetujuan pemilik |
| C-15 | 404 memakai `homeHref`, path mentah tidak lagi berupa `<code>` panjang | Base `NotFoundView` (bug) + civic | Ya | Base: Visual kecil (baris path) | Screenshot 404 Dapur |
| C-16 | Ketahanan section (strip < 2 artikel = baris ringkas; lead tanpa gambar tanpa kolom kosong) | Civic **[W]**. Base/news: opsional **[P]** | Civic: tidak | 0 (civic) | Fixture strip 1 artikel, lead tanpa gambar |
| C-17 | Tanpa duplikasi antar-section | Prop `excludeShown` (bawaan `false`) di definisi base + core | Ya (skema) | 0 (bawaan mati) | Test core: bawaan = perilaku lama |
| C-18 | VM aditif: `CategoryView.featured`, `SearchView.total`, `PageView.updatedAt`, `ArticleView.practice`, `CategoryView.practice`, `PracticeView.reading` | Core (aditif, opsional) | Ya: payload sedikit lebih besar, `featured` = 1 kueri tambahan per halaman kategori semua site | 0 | Ukur HTML Dapur (≤ +2%); kueri `featured` hanya halaman 1 |
| C-19 | Pencocokan cari longgar (prefiks, OR) + grup halaman statis | Core `content-repository.ts` | **Ya: hasil cari semua site berubah** | Visual (isi hasil) | **[S][P]**; uji 10 kueri Dapur sebelum/sesudah |
| C-20 | `ChromeView.mascot` + komponen gambar maskot generik (`<img>`, tanpa seni) | Core (aditif) + data/media Konoha. Komponen: base (dipakai arena base) dan civic | Tidak (`null`) | 0 | Uji jaringan: 0 request maskot di Dapur/Kabar Tekno |
| C-21 | Arena: h1 tunggal, hapus rotasi, briefing, bilah pemandu 48, peta nomor, alertdialog, balon `<button>`, `aria-live` persisten, perbaikan mood mentor, host maskot | Base `PracticeArena` (arena memang di base) | Hanya site dengan halaman practice (saat ini Konoha) | 0 untuk Dapur/Kabar Tekno | Skrip fungsi arena (`practice:v1:` lama terbaca) |
| C-22 | Tangga ikon, `theme-color` | Core settings (field opsional) + `PublicPage.vue` (generik, tidak membaca opsi template) | Tidak bila kosong | 0 | Bila kosong = perilaku sekarang |
| C-23 | JSON-LD `Organization`, `WebSite` (tanpa `SearchAction`), `BreadcrumbList`, `publisher.logo` | Core `seo.ts` | **Ya** (semua site mendapat data terstruktur) | DOM (`<head>`) | Rich Results Test untuk Dapur + Konoha; hanya fakta yang tampil |
| C-24 | Token baru (warna civic, dsb.) | Manifest civic (D1.4), bukan `baseTokenSchema` | Tidak | 0 | Admin tema Dapur tidak berubah |
| C-25 | `@view-transition`, opsi `edition`, opsi `mascot`, `home.intro` | **Tidak ada** (D1.1, D1.2, K5) | — | — | — |
| C-26 | Aktivasi tema civic Konoha | DB `site_themes` (langkah produksi) | Tidak | — | Rencana rilis: aktivasi dan rollback = ganti baris aktif; rekonsiliasi `site_themes` dulu (Milestone 0) |

**Ringkasan untuk Gate:** perubahan base yang **terlihat** di Dapur/Kabar Tekno hanya C-9 (perbaikan A11y), C-15 (404 kecil), dan, bila pemilik setuju, C-14 dan C-19. Selebihnya 0 piksel atau hanya DOM. Tidak ada perubahan di `templates/news`.
