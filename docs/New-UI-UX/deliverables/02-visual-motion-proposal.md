# 02 — Proposal Visual, Design System & Motion

> **Revisi R2 — perubahan dari R1** (Tahap 4B, 2026-12-11, setelah `03-critic-review-r1.md` dan `04-orchestrator-decisions.md` Ronde 1). Alasan per poin ada di `03-cross-review-creative.md`.
>
> | # | Perubahan | Menutup |
> |---|---|---|
> | 1 | Konsep "Kop & Cap: Arsip Desa" → **"Map Warga"**: sudut pandang warga yang menyiapkan berkas, bukan kantor yang mengesahkan. Bahasa "kop dinas" dihapus | B2d, Critic §0.2 |
> | 2 | **Semua cap otomatis dihapus** (Bersumber resmi, Berkas lengkap, cap Salin, cap 404, cap SKD, cap sumber, cap medsos). Cap bundar tinggal **1 konteks**: lembar hasil latihan di atas ambang | B2a/c, D1.5, D1.6, §5.2 #4 |
> | 3 | Tanda verifikasi = teks "Dicek redaksi · {tanggal}" dari field redaksi eksplisit, **[N]** | B2b, D1.5 |
> | 4 | **Ungu `#55308a` dihapus dari palet**; token `color.seal` batal. Dua hue merek: biru tua + kuning | §5.2 #3, K1, D1.4, D1.6 |
> | 5 | Opsi `edition` di `templates/news` batal → **template baru `templates/civic`** mewarisi base. Matriks dampak per komponen di §7 | B5, D1.1, D1.2 |
> | 6 | `@view-transition` (M20) dan sisipan di `PublicPage.vue` dihapus | B5, Critic §3.2 |
> | 7 | `MascotSlot` md/lg badan penuh dihapus → semua slot **kepala/bust**, `<img>` statis per state dari media site | B1, B7, D1.3 |
> | 8 | Zilla Slab 700 **dipertahankan berdasarkan spesimen** `specimen/typo-360.png`; h1 artikel 360 = 28 px | §5.2 #6, D1.18 |
> | 9 | Urusan cepat tanpa nomor → **tab stabilo**; "Urusan paling dicari" dihapus; karcis hanya untuk langkah | §5.2 #5, K7, D1.7 |
> | 10 | Artefak desa-ninja baru: **Lontar Tugas** (Akademi, 404, cari kosong, sapaan beranda; tidak di artikel) | §5.2 #7 |
> | 11 | Motion: M19 (rotasi) dihapus, M4 menjadi statis, M13 hanya di bawah lipatan, M10 tanpa cap, M11/M12 → [N] | §5.2 #8, K8, K9, D1.14 |
> | 12 | Checklist interaktif dan block `note` → **[N]**; tidak ada aksi di dalam Intinya | §5.2 #9/#10, D1.8, K14 |
> | 13 | Palet gelap (R1 §3.4) **dihapus dari dokumen** | §5.2 #12 |
> | 14 | h1 beranda = nama site (kecil); pernyataan identitas = dek `<p>` display | K6, D1.16 |
> | 15 | 404 tanpa path mentah; kosakata "arsip/berkas" keluar dari UI; perforasi tinggal 2 tempat | §5.2 #11, K12, Critic #11 |

- Agent: `redesign-creative-director` (Creative Director & Interaction/Motion Lead)
- R1: 2026-12-11 (mode PROPOSAL, independen). R2: 2026-12-11 (mode CROSS_REVIEW).
- Input R2 tambahan: `03-critic-review-r1.md`, `04-orchestrator-decisions.md` Ronde 1, `specimen/README.md` + `typo-360.png`, `02-ux-ia-proposal.md`, `02-mascot-brand-proposal.md`, render maskot dan mentor, `packages/template-kit/src/manifest.ts`, `docs/adr/005-kontrak-template.md`, `templates/{base,news,magazine}/src/index.ts`, `templates/base/package.json`, `tests/template-css.test.ts`.
- Batas jujur:
  - Rasio kontras dihitung manual dengan rumus luminans WCAG 2.x. Metodenya sudah dicek silang: `#0f172a` di putih = 17,85:1, sama dengan MASTER. QA wajib mengukur ulang di render nyata.
  - Ukuran font dari `@fontsource` 5.3.x; angka baris/tinggi judul dari spesimen Orkestrator (Chromium, 360 px).
  - Belum ada mockup halaman yang dirender. Blueprint berupa wireframe teks berukuran.

---

## 0. Ringkasan satu layar

**Konsep: "Map Warga".** BeritaKonoha tampil seperti **map berkas milik warga yang rapi**: lembar yang jernih, angka penting distabilo kuning, langkah bernomor seperti karcis antrean, rubrik dipisah tab map, dan garis ganda yang memisahkan kepala dari isi. Sudut pandangnya dari **sisi warga yang sedang mengurus sesuatu**, bukan dari balik meja instansi. Situs ini tidak meminjam wibawa pemerintah. Ia membantu warga datang ke kantor dengan berkas yang benar.

Dunia desa ninja hadir di **pinggiran yang tepat**: maskot Kepala Desa yang berbicara lewat **Lontar Tugas** (padanan Nusantara gulungan misi), dan Akademi sebagai satu-satunya band gelap di beranda. Artikel layanan tetap bersih.

Enam keputusan inti:
1. **Header putih rata kiri** (glif + wordmark biru tua) dengan **garis ganda** di bawahnya. Kotak cari terbuka di desktop. Bukan kop dinas: tanpa lambang di tengah, tanpa nama instansi. Header biru tua tetap jadi cadangan tanpa perubahan markup (D1.17).
2. **Zilla Slab 700 untuk judul**, Source Sans 3 untuk isi. Spesimen 360 px membuktikan Zilla paling hemat baris pada 4 judul terpanjang produksi (§3.5).
3. **Tidak ada kartu di daftar artikel.** Daftar = **ledger** bergaris. Bentuk khusus hanya: Intinya, karcis (langkah), tab stabilo (urusan cepat), tab map (kepala rubrik), lontar (ucapan maskot), dan satu cap (hasil latihan).
4. **Dua hue merek saja**: biru tua `#0e2f56` + kuning `#ffc93c`, ditambah netral dan warna status. Maskot tunduk pada aturan yang sama.
5. **Gerak = tiga kata kerja** (tekan, geser lembar, garis tumbuh), selalu menjawab aksi pengguna. Di luar arena tidak ada gerak otomatis dan tidak ada gerak di atas lipatan.
6. **Masuk lewat pintu depan:** template `templates/civic` mewarisi base (D1.1). Dapur Nusantara dan Kabar Tekno tidak berubah, kecuali perbaikan a11y global yang disebut namanya di §7.

---

## 1. Diagnosis visual dari baseline (tetap dari R1)

| # | Pengamatan (screenshot produksi 2026-12-11) | Kenapa generik / bermasalah |
|---|---|---|
| V1 | Header biru tua penuh + tombol "Cari" bergaris putih, lalu pita cari biru tua di beranda | Pola "app bar portal". Biru tua memakan ±290 px di atas lipatan HP tanpa menyampaikan identitas |
| V2 | Beranda: Terbaru → Politik → Bantuan sosial berpola sama | Ritme monoton, tanpa titik fokus. Di desktop, strip "Bantuan sosial" menyisakan ±300 px kolom kosong |
| V3 | Ilustrasi sampul flat kuning-biru | Konsisten tapi tanpa ciri, tidak terhubung ke maskot/lambang |
| V4 | Artikel: pill kapital rubrik 13 px, pill "Diperbarui", pill WA hijau, pill "Salin", tag pill | Empat jenis pill dalam satu layar |
| V5 | Intinya: kepala biru tua + tabel | Satu-satunya komponen yang sudah berkarakter "formulir" |
| V6 | Langkah bernomor dengan karcis kuning | Ciri kuat, tapi hanya muncul di dalam artikel |
| V7 | Arena: kotak biru tua membulat, 4 kartu bergaris warna atas, tombol pill | Bahasa "SaaS card grid" |
| V8 | 404: judul + kalimat + satu tautan; footer memakan 50% layar | Jalan buntu tanpa karakter |
| V9 | Footer dengan karcis "BK" | Bersaing dengan monogram merek |

Aset yang dibawa ke depan: **biru tua + kuning**, **karcis** (langkah), **logika formulir Intinya**, **stabilo**.

---

## 2. Art Direction & Visual Manifesto

### 2.1 Narasi konsep

> Warga datang membawa satu urusan. BeritaKonoha menyiapkan **mapnya**: lembar yang jelas, angka penting sudah distabilo, langkah sudah diurutkan seperti karcis antrean, dan sumber resmi tertulis apa adanya. Situs ini tidak mengecap apa pun atas nama siapa pun. Ia hanya memastikan warga tidak pulang dengan tangan kosong.
>
> Di ujung desa ada Akademi. Kepala Desa menyapa warga dengan lontar bertali dan mempersilakan mereka berlatih bersama empat mentor. Di sanalah dunia ninja hidup, bukan di halaman syarat bansos.

Kenapa ini lebih kuat daripada R1:
- **Kredibilitas tanpa meniru otoritas.** Bentuk yang dipinjam (map, stabilo, karcis antrean) adalah **benda milik warga**, bukan benda milik instansi (stempel, kop). Ini menjawab B2 di tingkat konsep, bukan hanya di tingkat komponen.
- **Tetap lokal dan orisinal.** Stabilo di angka biaya, karcis antrean, dan map bertab adalah pengalaman sehari-hari orang Indonesia. Tidak ada di Naruto dan tidak ada di portal berita besar.
- **Dunia ninja punya rumah.** Lontar Tugas + Akademi + maskot memberi §17 MASTER ("personality of a fictional ninja village") tempat yang jelas, tanpa mengganggu jalur baca kritis.

### 2.2 Lima prinsip visual

| # | Prinsip | Wujud konkret | Beda dari portal konvensional | Beda dari situs AI generik |
|---|---|---|---|---|
| P1 | **Lembar dulu, layar kemudian** | Konten disusun seperti dokumen: garis, kolom, catatan pinggir. Daftar = ledger, bukan kartu | Grid thumbnail berderet | Kartu membulat + bayangan di setiap section |
| P2 | **Klaim hanya dari manusia** | Tidak ada segel, lencana, atau cap yang dipasang otomatis. Tanda verifikasi hanya teks bertanggal dari field redaksi ([N]). Satu-satunya cap ada di hasil latihan dan jelas berlabel "Latihan" | Lencana warna-warni | Ikon "verified" dekoratif |
| P3 | **Huruf bersuara cetak, kalimat bersuara manusia** | Judul slab Zilla 700, isi Source Sans 3, angka tabular, sentence case, tanpa label kapital semua | Sans tebal seragam | Inter/Space Grotesk tanpa alasan |
| P4 | **Asimetri dengan kolom catatan** | Grid 12 kolom dengan kolom pinggir untuk meta dan bagikan. Judul artikel sengaja melewati kolom baca | 2/3 + sidebar iklan | Section simetris rata tengah |
| P5 | **Gerak = tekan, geser lembar, garis tumbuh** | Tiga kata kerja saja, selalu menjawab aksi. Tidak ada gerak di atas lipatan atau gerak otomatis di luar arena | Carousel otomatis | Fade-in saat scroll di semua section |

### 2.3 Enam artefak tanda tangan (dikenali tanpa logo)

| # | Artefak | Wujud | Dipakai di | Tidak dipakai di |
|---|---|---|---|---|
| 1 | **Garis ganda** | Biru tua 3 px + celah 3 px + 1 px | Bawah header, atas footer, kepala Intinya, kepala lembar hasil latihan | Di tempat lain. Bukan hiasan, selalu memisahkan kepala dari isi |
| 2 | **Stabilo** | Sorotan kuning 55–92% tinggi baris | `<mark>` di Intinya (nilai `highlight`), `keyFact` di ledger | Judul, paragraf panjang |
| 3 | **Karcis bertakik** | 40×32 kuning bertakik | **Hanya** langkah berurutan (D1.7) | Urusan cepat, peringkat, navigasi |
| 4 | **Tab map** | Tab biru tua, sisi kanan miring 10 px, duduk di garis | Kepala kategori (h1), judul section beranda versi kecil | Artikel |
| 5 | **Tab stabilo** | Kotak 52 px, blok kuning 6 px di tepi kiri, label tebal | Urusan cepat (menu `shortcuts`) | Daftar artikel |
| 6 | **Lontar Tugas** | Bilah daun lontar bertali (§2.5) | Ucapan maskot di Akademi, 404, cari kosong, sapaan beranda | **Artikel mana pun** |

Satu cap bundar (bukan artefak tanda tangan, hanya momen): lembar hasil latihan bila skor di atas ambang (§4.8).

Tambahan tipografis: **judul slab tebal di atas isi sans**.

### 2.4 Konsistensi lintas web dan media sosial

| Media | Penerapan |
|---|---|
| Web | Seperti dokumen ini |
| Kartu fakta IG/Threads 1080×1350 | Latar kertas `#fff7e4`, garis ganda di atas, judul Zilla 700 rata kiri, satu angka berstabilo, **sumber resmi ditulis sebagai teks** di bawah. Maskot kepala/bust ≤ 30% bidang di kiri bawah, state sesuai konteks. **Tanpa cap, tanpa lencana** |
| Carousel panduan | Slide 1: garis ganda + judul. Slide berikut: karcis bernomor per langkah. Slide akhir: ajakan ke situs + sumber. Tanpa cap "Berkas lengkap" |
| Konten Akademi (medsos) | Satu-satunya tempat lontar boleh muncul di medsos: kutipan maskot di lontar |
| OG default 1200×630 (D0.4) | Kertas, garis ganda, glif + wordmark, bust `welcoming` di kanan, tanpa teks kecil |
| Video pendek | Intro 0,6 dtk: garis ganda tumbuh dari kiri, glif muncul. Outro: maskot + lontar "Sampai jumpa di Akademi" |
| Sampul artikel | Pipeline sampul yang ada tetap. Aturan: latar kertas hangat, palet biru tua/kuning, tanpa teks di gambar, tanpa maskot secara bawaan |

### 2.5 Lontar Tugas: artefak desa-ninja

**Asal-usul.** Di desa ninja, tugas diberikan lewat gulungan. Di Nusantara, catatan ditulis di **daun lontar** yang diikat tali lewat lubang di tengahnya. Lontar Tugas menggabungkan keduanya: bentuk benda Nusantara dengan peran "pesan dari pemimpin desa". Ia tidak meniru apa pun dari Naruto (tidak berupa gulungan kertas, tanpa simbol, tanpa aksara).

**Fungsi tunggal:** wadah ucapan maskot. Tali biru tua menghubungkan lontar ke figur, menggantikan ekor balon komik. Dengan begitu lontar membawa informasi (siapa yang bicara, apa yang dikatakan), bukan hiasan.

**Anatomi:**
```
        tali 2 px biru tua (ke figur)
  ┌──────┐ ╲
  │ bust │──●═══════════════════════════════════════●╮   ← rusuk 1 px biru tua 10%, 4 px dari tepi
  │  72  │  │ Bu {nama} · Kepala Desa                 │   15 px SS3 700 ink-soft (6,9:1)
  │      │  │ Mau mengurus apa hari ini? Mulai dari   │   17–18 px SS3 400 ink (15,8:1)
  ══════════ │ salah satu urusan di atas.              │
  garis tanah╰●═══════════════════════════════════════●╯   ← sudut dipotong serong 6 px
             lubang tali Ø8 (putih, cincin biru tua 1 px)
```

| Properti | Nilai |
|---|---|
| Latar | `--cv-lontar` = campuran kuning 28% + putih ≈ `#fff0c8` |
| Teks | `--cv-ink` **15,8:1** · nama/gelar `--cv-ink-soft` **6,9:1** · biru tua di atas lontar 11,9:1 |
| Di band biru tua | Lontar tetap terang; kontras lontar vs biru tua **11,9:1** |
| Bentuk | Bilah persegi panjang, sudut dipotong serong 6 px (`clip-path`), **bukan pill** |
| Lubang | Dua lingkaran Ø8 px, 20 px dari tiap ujung, di tengah vertikal (lubang kanan disembunyikan < 600 px) |
| Rusuk daun | Dua garis 1 px biru tua 10%, 4 px dari tepi atas dan bawah, **di luar area teks** |
| Simpul | Glif ketupat 12 px di ujung tali, hanya ≥ 1000 px |
| Larangan | Tanpa aksara apa pun (Bali, Jawa, Jepang, atau tiruannya), tanpa simbol keagamaan, tanpa animasi menggulung |
| Gerak | **Statis.** Lontar tidak beranimasi |
| A11y | `<figure>` maskot `aria-hidden`; nama dan ucapan adalah teks `<p>` biasa; dekorasi lewat pseudo-elemen |

**Konteks yang diizinkan (tertutup):** beranda (sapaan), pencarian kosong, 404, Akademi (sapaan host + lembar hasil). **Tidak pernah** di artikel, kategori, pencarian berhasil, atau halaman kebijakan. Di artikel, maskot (bila ada di "Langkah berikutnya") memakai teks biasa tanpa lontar.

---

## 3. Design System — token siap pakai

### 3.1 Arsitektur token (tiga lapis)

| Lapis | Asal | Contoh | Site lain terdampak? |
|---|---|---|---|
| L1 Token tema | `site_themes` → skema manifest (diwarisi utuh dari base) → `renderTokenCss()` | `--color-primary`, `--color-surface`, `--color-text`, `--color-accent`, `--f-heading`, `--f-body`, `--weight-heading`, `--radius-card` | Tidak. **Tidak ada key baru di `baseTokenSchema`** (D1.4) |
| L2 Token semantik civic | `templates/civic/src/styles.css`, di bawah `.tpl-civic` | `--cv-ink`, `--cv-paper`, `--cv-lontar`, `--cv-t-*`, `--cv-dur-*` | Tidak. Kelas root hanya ada bila site memakai template `civic` |
| L3 Komponen | Komponen civic (`templates/civic/src/components/`) + gaya untuk markup base yang dipakai ulang | `.tpl-civic .cv-ledger`, `.tpl-civic .facts` | Tidak |

### 3.2 Nilai L1 untuk BeritaKonoha (default manifest `civic` + `site_themes`)

| Token | Nilai lama (news) | Nilai civic | Catatan |
|---|---|---|---|
| `color.primary` | `#0e2f56` | `#0e2f56` | Kini **tinta** (teks tautan, garis, kepala formulir), bukan latar header |
| `color.surface` | `#ffffff` | `#ffffff` | Lembar baca selalu putih |
| `color.text` | `#0f172a` | `#0f172a` | Tetap |
| `color.accent` | `#ffc93c` | `#ffc93c` | Stabilo, karcis, tab stabilo, fokus di latar gelap |
| `font.heading` | Plus Jakarta Sans | **Zilla Slab** | Perlu entri baru di `FONTS` base (§3.5, §7 baris 5) |
| `font.body` | Source Sans 3 | Source Sans 3 | Tetap |
| `weight.heading` | 800 | **700** | Zilla tidak punya 800 |
| `radius.card` | 8px | **2px** | Nilai yang sudah ada di enum base |
| Opsi `ornament` (news) | `ticket` | — | Tidak ada di civic. Karcis adalah bagian tetap civic |

### 3.3 Palet warna semantik + rasio kontras

**Putih** `#ffffff` (L = 1,000). **Kertas** = `color-mix(in srgb, #ffc93c 14%, #fff)` ≈ `#fff7e4` (L ≈ 0,934). **Lontar** = `color-mix(in srgb, #ffc93c 28%, #fff)` ≈ `#fff0c8` (L ≈ 0,878). Ketiganya diturunkan dari token accent, tanpa token L1 baru.

| Token L2 | Nilai (Konoha) | Peran | Di putih | Di kertas | Di lontar | Catatan |
|---|---|---|---|---|---|---|
| `--cv-ink` | `#0f172a` | Teks isi, judul | **17,9:1** | **16,7:1** | **15,8:1** | AAA |
| `--cv-ink-soft` | `color-mix(text 75%, surface)` ≈ `#4b515f` | Meta, caption, label rubrik ledger, eyebrow | **7,8:1** | **7,3:1** | **6,9:1** | Tidak untuk paragraf. Di lontar hanya untuk label nama 15 px tebal |
| `--cv-primary` | `#0e2f56` | Tautan, garis ganda, kepala formulir, tombol utama, checkbox, garis catatan | **13,5:1** | **12,6:1** | **11,9:1** | AAA |
| `--cv-on-primary` | `#ffffff` | Teks di biru tua | 13,5:1 di `#0e2f56` | — | — | AAA |
| `--cv-mark` | `#ffc93c` | Stabilo, karcis, blok tab stabilo | — | — | — | Ink di atasnya **11,6:1**, biru tua **8,8:1**. **Kuning tidak pernah menjadi teks** di latar terang (1,5:1) |
| `--cv-paper` | ≈ `#fff7e4` | Band beranda, slot iklan, tekan baris | — | — | — | Paragraf panjang tetap di putih |
| `--cv-lontar` | ≈ `#fff0c8` | Hanya Lontar Tugas | — | — | — | — |
| `--cv-rib` | `rgb(14 47 86 / .10)` | Rusuk lontar | — | — | — | Dekoratif |
| `--cv-sheet` | `#ffffff` | Lembar baca | — | — | — | — |
| `--cv-hairline` | `color-mix(text 16%, surface)` | Pemisah ledger | — | — | — | Dekoratif |
| `--cv-control` | `color-mix(text 62%, surface)` ≈ `#6a6f7b` | Batas input, tepi bawah tab stabilo, tombol sekunder | **5,0:1** | **4,7:1** | — | Non-teks ≥ 3:1 ✓ |
| `--cv-good` / `-bg` | `#166534` / `#e8f5ec` | Benar, tersalin | **7,1:1** | 6,8:1 | — | Di `good-bg` 6,4:1 |
| `--cv-bad` / `-bg` | `#a61b1b` / `#fdecec` | Salah, galat | **7,5:1** | 7,0:1 | — | Di `bad-bg` 6,6:1 |
| `--cv-warn` / `-bg` | `#7c4a03` / `#fff4d6` | Peringatan | **7,4:1** | 6,9:1 | — | Di `warn-bg` 6,8:1 |
| `--cv-focus` | `#0e2f56` (terang) / `#ffc93c` (biru tua) | Cincin fokus 3 px | 13,5:1 | 12,6:1 | 11,9:1 | Kuning di biru tua 8,8:1 |

Aturan warna:
- **Dua hue merek, nol hue ketiga.** Piksel ungu = 0%. Warna status (hijau/merah/cokelat) hanya untuk makna status, tidak pernah dekoratif.
- **Teks panjang hanya di putih.** Kertas dan lontar hanya untuk blok pendek (≤ 3 baris per elemen) dan band.
- **Status tidak pernah hanya warna**: selalu ada label teks ("Benar", "Pilihanmu", "Tautan tersalin") dan bentuk (batang kiri, tanda).
- Warna mentor (`--pc`, `--pc-ink`) hanya di arena, sebagai garis dan aksen (≥ 7:1 untuk teks).

### 3.4 (dihapus di R2)

Palet gelap R1 dikeluarkan dari dokumen Fase 2 (Critic §5.2 #12). MASTER tetap "tanpa mode gelap".

### 3.5 Tipografi

#### Keputusan huruf display (D1.18), berdasarkan spesimen

Spesimen Orkestrator (`specimen/typo-360.png`): kolom 360 px, padding 16, h1 28/1,15, empat judul terpanjang produksi.

| Huruf | PKH | PIP | BPJS TK | MPR | Total baris | Total tinggi | woff2 latin 1 bobot |
|---|---|---|---|---|---|---|---|
| **Zilla Slab 700** | 5 | 5 | **4** | 5 | **19** | **612 px** | 26,1 KB |
| Bitter 700 | 5 | 6 | 5 | 5 | 21 | 676 px | 18,6 KB |
| Plus Jakarta Sans 800 (sekarang) | 5 | 6 | 5 | 5 | 21 | 676 px | 11,9 KB |
| Fraunces 700 | 6 | 6 | 5 | 6 | 23 | 740 px | 18,2 KB |

Penilaian (dari gambar, bukan hanya tabel):
1. **Hemat ruang:** Zilla menghemat 1 baris (32 px) pada PIP dan BPJS TK, dan tidak pernah kalah. Pada judul 5–6 baris di HP, satu baris berarti tepi atas Intinya naik 32 px ke layar pertama.
2. **Catatan jujur:** sebagian keunggulan berasal dari x-height Zilla yang lebih kecil, sehingga pada px yang sama Zilla tampak sedikit lebih kecil. Di render, keterbacaan Zilla 28 px tetap baik: kontras goresan jelas dan kata panjang ("Ketenagakerjaan", "Pertanggungjawaban") utuh tanpa patah aneh. Karena anggaran layar diukur dalam px, Zilla menang pada ukuran yang benar-benar dipakai.
3. **Karakter:** PJS 800 di render terbaca sebagai headline startup yang padat. Bitter terlihat lebih berat dan lebih lebar tanpa keuntungan baris. Fraunces paling boros dan termasuk penanda gaya 2024–2026. Zilla memberi suara "cetak" yang hangat, yang paling cocok dengan stabilo dan ledger.
4. **Asosiasi Mozilla:** Zilla dibuat Typotheque untuk Mozilla dan berlisensi OFL, jadi sah dipakai. Pengenalan oleh pembaca sasaran rendah. Mitigasinya: (a) wordmark tidak memakai Zilla mentah, karena titik "i" diganti glif ketupat; (b) tidak memakai Zilla Highlight; (c) tidak memakai gaya huruf kecil semua bertitik dua ala wordmark Mozilla.
5. **Biaya:** +14,2 KB preload (§ di bawah).

**Putusan: Zilla Slab 700 dipertahankan.** Cadangan bila pemilik menolak karena asosiasi merek: **PJS 800** (spesimen sama dengan Bitter, tetapi 6,7 KB lebih ringan dan sudah ada di cache pembaca lama). Bitter dicoret.

#### Huruf dan file

| Peran | Huruf | File (latin, woff2) | Ukuran | Preload |
|---|---|---|---|---|
| Display & judul | Zilla Slab 700 | `zilla-slab-latin-700-normal.woff2` | 26,1 KB | Ya |
| Isi & UI | Source Sans 3 400 | `source-sans-3-latin-400-normal.woff2` | 15,7 KB | Ya |
| Label tebal | Source Sans 3 700 | `source-sans-3-latin-700-normal.woff2` | 15,6 KB | Tidak (`swap`) |
| Angka | `font-variant-numeric: tabular-nums` pada SS3 | — | 0 KB | — |

Preload 2 file = **41,8 KB** (sekarang 27,6 KB; **+14,2 KB**). Huruf yang tidak dipilih: Inter, Space Grotesk, Bricolage Grotesque, Fraunces, Playfair, DM Serif.

Dampak teknis (base, aditif, lihat §7 baris 5): `'Zilla Slab'` di `FONTS`; `@fontsource/zilla-slab` 400/600/700 di `fonts.css`; `FILES['Zilla Slab']` di `fonts.ts` dengan `'800'` → file 700; catatan pengecualian di `design-system/komponen.md` ("setiap font memuat 400/600/700/800"). Site lain tidak mengunduh Zilla karena tidak memakainya.

#### Skala tipe (HP 360 → desktop 1280)

| Token | Peran | Huruf | Nilai | 360 | 1280 | `line-height` |
|---|---|---|---|---|---|---|
| `--cv-t-display` | Angka skor hasil latihan | Zilla 700 | `clamp(2rem, 1.39rem + 2.61vw, 3.5rem)` | 32 | 56 | 1,05 |
| `--cv-t-dek` | Dek identitas beranda (`<p>`) | Zilla 700 | `clamp(1.5rem, 1.11rem + 1.74vw, 2.5rem)` | 24 | 40 | 1,15 |
| `--cv-t-h1` | h1 artikel/kategori/404/cari | Zilla 700 | `clamp(1.75rem, 1.31rem + 1.96vw, 2.875rem)` | **28** | 46 | **1,15** |
| `--cv-t-h2` | h2 isi, judul section | Zilla 700 | `clamp(1.5rem, 1.35rem + 0.65vw, 1.875rem)` | 24 | 30 | 1,2 |
| `--cv-t-h3` | h3 isi, judul lead daftar | Zilla 700 | `clamp(1.25rem, 1.2rem + 0.22vw, 1.375rem)` | 20 | 22 | 1,25 |
| `--cv-t-title` | Judul item ledger | Zilla 700 | `clamp(1.1875rem, 1.16rem + 0.11vw, 1.25rem)` | 19 | 20 | 1,25 |
| `--cv-t-lead` | Excerpt | SS3 400 | `clamp(1.125rem, 1.07rem + 0.22vw, 1.25rem)` | 18 | 20 | 1,5 |
| `--cv-t-body` | Isi artikel | SS3 400 | `clamp(1.125rem, 1.1rem + 0.11vw, 1.1875rem)` | 18 | 19 | 1,65 / 1,7 |
| `--cv-t-ui` | Tombol, nav, formulir, ucapan lontar | SS3 400/700 | `1.0625rem` | 17 | 17 | 1,4 |
| `--cv-t-small` | Meta, caption, label | SS3 400/700 | `0.9375rem` | 15 | 15 | 1,45 |

- h1 artikel 28 px di 360 px adalah ukuran yang **dibuktikan spesimen** (R1: 30 px tanpa bukti).
- Lebar baca `--cv-measure: 42.5rem` (±64 karakter di 19 px). Di HP 328 px ≈ 36–40 karakter.
- Sentence case di mana-mana. Tanpa label kapital semua.
- Judul `text-wrap: balance`; judul item dan h1 `pretty`. `word-spacing` khusus PJS dihapus.
- `tabular-nums` untuk tanggal, jam, skor, nomor langkah, paginasi, biaya.
- `hyphens: manual`; URL dan nomor peraturan `overflow-wrap: anywhere`.

### 3.6 Spasi, grid, breakpoint, radius, garis, elevasi

**Skala spasi (basis 4):** `--cv-s-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 24 · `-6` 32 · `-7` 48 · `-8` 64 · `-9` 96 (px). Jarak antar-section sengaja tidak seragam (§5.1).

| Nama | Lebar | Kolom | Gutter | Margin | Kontainer |
|---|---|---|---|---|---|
| `xs` | 320–359 | 4 | 12 | 16 | cair |
| `sm` (basis) | 360–599 | 4 | 16 | 16 | cair |
| `md` | 600–999 | 8 | 20 | 24 | cair |
| `lg` | 1000–1279 | 12 | 24 | 32 | cair |
| `xl` | ≥ 1280 | 12 | 24 | auto | **75rem (1200)**, kolom 78 px |

Turunan grid 1200: 2 kolom = 180 (catatan pinggir), 7 kolom = 690 (kolom baca), 3 kolom = 282 (rail).

**Radius:** `--cv-r-0` 0 (gambar full-bleed HP, garis, tab) · `--cv-r-1` 2 px (input, tombol, gambar, tab stabilo) · `50%` **hanya** cap hasil latihan dan avatar penulis. **Tidak ada pill.**

**Garis (ornamen fungsional):**

| Token | Wujud | Dipakai untuk |
|---|---|---|
| `--cv-line-double` | 3 px + celah 3 px + 1 px, `--cv-primary` | Bawah header, atas footer, kepala Intinya, kepala lembar hasil latihan (4 tempat) |
| `--cv-line-rule` | 1 px `--cv-hairline` | Pemisah ledger |
| `--cv-line-strong` | 2 px `--cv-ink` | Atas judul section |
| `--cv-line-ground` | 2 px `--cv-primary` | Garis tanah tempat bust maskot berdiri |
| `--cv-line-perf` | 2 px putus-putus `--cv-control`, 6/4 | **Hanya** slot iklan dan sambungan kartu ujian (2 tempat) |
| `--cv-line-note` | 3 px kiri `--cv-ink-soft` | Catatan pinggir, kutipan (bersama 3 px kuning) |

**Elevasi:** `--cv-e-0` none (semua konten) · `--cv-e-1` `0 1px 0 var(--cv-hairline)` (bilah baca) · `--cv-e-2` `0 8px 24px -8px rgb(15 23 42 / .28)` (laci menu, lembar daftar isi HP, dialog arena). Tanpa glassmorphism, tanpa `backdrop-filter`.

### 3.7 Blok CSS siap pakai (`templates/civic/src/styles.css`)

Semua selector diawali `.tpl-civic` (lolos `tests/template-css.test.ts`). Tidak ada kata site (lolos `tests/multisite-names.test.ts`). Baris pertama setiap pasangan adalah cadangan untuk WebView tanpa `color-mix()`.

```css
/* ==========================================================================
   Template civic: token semantik L2.
   ========================================================================== */
.tpl-civic {
  /* ---- Warna ---- */
  --cv-ink: var(--color-text);
  --cv-ink-soft: #4b515f;
  --cv-ink-soft: color-mix(in srgb, var(--color-text) 75%, var(--color-surface));
  --cv-sheet: var(--color-surface);
  --cv-paper: #fff7e4;
  --cv-paper: color-mix(in srgb, var(--color-accent) 14%, var(--color-surface));
  --cv-lontar: #fff0c8;
  --cv-lontar: color-mix(in srgb, var(--color-accent) 28%, var(--color-surface));
  --cv-rib: rgb(14 47 86 / 0.1);
  --cv-primary: var(--color-primary);
  --cv-on-primary: var(--color-primary-contrast);
  --cv-mark: var(--color-accent);
  --cv-on-mark: var(--color-accent-contrast);
  --cv-hairline: #d5d7dc;
  --cv-hairline: color-mix(in srgb, var(--color-text) 16%, var(--color-surface));
  --cv-control: #6a6f7b;
  --cv-control: color-mix(in srgb, var(--color-text) 62%, var(--color-surface));
  --cv-good: #166534;  --cv-good-bg: #e8f5ec;
  --cv-bad: #a61b1b;   --cv-bad-bg: #fdecec;
  --cv-warn: #7c4a03;  --cv-warn-bg: #fff4d6;
  --cv-focus: var(--color-primary);

  /* ---- Huruf ---- */
  --cv-t-display: clamp(2rem, 1.39rem + 2.61vw, 3.5rem);
  --cv-t-dek: clamp(1.5rem, 1.11rem + 1.74vw, 2.5rem);
  --cv-t-h1: clamp(1.75rem, 1.31rem + 1.96vw, 2.875rem);
  --cv-t-h2: clamp(1.5rem, 1.35rem + 0.65vw, 1.875rem);
  --cv-t-h3: clamp(1.25rem, 1.2rem + 0.22vw, 1.375rem);
  --cv-t-title: clamp(1.1875rem, 1.16rem + 0.11vw, 1.25rem);
  --cv-t-lead: clamp(1.125rem, 1.07rem + 0.22vw, 1.25rem);
  --cv-t-body: clamp(1.125rem, 1.1rem + 0.11vw, 1.1875rem);
  --cv-t-ui: 1.0625rem;
  --cv-t-small: 0.9375rem;
  --cv-measure: 42.5rem;

  /* ---- Ruang & bentuk ---- */
  --cv-s-1: 0.25rem; --cv-s-2: 0.5rem; --cv-s-3: 0.75rem; --cv-s-4: 1rem;
  --cv-s-5: 1.5rem;  --cv-s-6: 2rem;   --cv-s-7: 3rem;    --cv-s-8: 4rem; --cv-s-9: 6rem;
  --cv-gutter: 1rem;
  --cv-r-1: 2px;
  --cv-tap: 2.75rem;                 /* 44 px */
  --cv-e-2: 0 8px 24px -8px rgb(15 23 42 / 0.28);
  --container: 75rem;

  /* ---- Gerak ---- */
  --cv-ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
  --cv-ease-press: cubic-bezier(0.3, 1.45, 0.5, 1);
  --cv-ease-inout: cubic-bezier(0.45, 0, 0.25, 1);
  --cv-dur-micro: 120ms;
  --cv-dur-short: 180ms;
  --cv-dur-medium: 260ms;
  --cv-dur-macro: 420ms;

  background: var(--cv-sheet);
  color: var(--cv-ink);
}
@media (min-width: 37.5rem) { .tpl-civic { --cv-gutter: 1.25rem; } }
@media (min-width: 62.5rem) { .tpl-civic { --cv-gutter: 1.5rem; } }
@media (prefers-reduced-motion: reduce) {
  .tpl-civic { --cv-dur-micro: 0ms; --cv-dur-short: 0ms; --cv-dur-medium: 0ms; --cv-dur-macro: 0ms; }
}

/* ---- Garis ganda ---- */
.tpl-civic .cv-header::after,
.tpl-civic .cv-double::before {
  content: "";
  display: block;
  height: 7px;
  background:
    linear-gradient(var(--cv-primary) 0 0) top / 100% 3px no-repeat,
    linear-gradient(var(--cv-primary) 0 0) bottom / 100% 1px no-repeat;
}

/* ---- Stabilo (markup base: <mark> pada facts.highlight) ---- */
.tpl-civic mark {
  padding-inline: 0.15em;
  background: linear-gradient(transparent 55%, var(--cv-mark) 55% 92%, transparent 92%);
  color: inherit;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

/* ---- Tab stabilo (urusan cepat) ---- */
.tpl-civic .cv-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: var(--cv-s-2); list-style: none; padding: 0; }
@media (min-width: 62.5rem) { .tpl-civic .cv-tabs { grid-template-columns: repeat(4, 1fr); } }
.tpl-civic .cv-tabs a {
  position: relative;
  display: flex; align-items: center; justify-content: space-between;
  min-block-size: 3.25rem;                    /* 52 px */
  padding: 0 var(--cv-s-3) 0 calc(6px + var(--cv-s-3));
  border-radius: var(--cv-r-1);
  border-bottom: 2px solid var(--cv-control); /* batas kontrol 5,0:1 */
  background: var(--cv-sheet);
  color: var(--cv-ink);
  font: 700 var(--cv-t-ui)/1.25 var(--f-body);
  text-decoration: none;
}
.tpl-civic .cv-tabs a::before {
  content: ""; position: absolute; inset-block: 0; inset-inline-start: 0;
  inline-size: 6px; background: var(--cv-mark);
  transform-origin: left; transition: transform var(--cv-dur-micro) var(--cv-ease-out);
}
.tpl-civic .cv-tabs a::after { content: "›"; color: var(--cv-primary); }
@media (hover: hover) { .tpl-civic .cv-tabs a:hover::before { transform: scaleX(1.67); } }
.tpl-civic .cv-tabs a:active { background: var(--cv-paper); }

/* ---- Lontar Tugas (ucapan maskot) ---- */
.tpl-civic .cv-lontar {
  margin: 0;
  padding: var(--cv-s-3) var(--cv-s-4) var(--cv-s-3) 2.5rem;
  color: var(--cv-ink);
  font-size: var(--cv-t-ui);
  background:
    radial-gradient(circle at 20px 50%, var(--cv-sheet) 0 3px, var(--cv-primary) 3px 4px, transparent 4.5px),
    linear-gradient(var(--cv-rib) 0 0) 0 4px / 100% 1px no-repeat,
    linear-gradient(var(--cv-rib) 0 0) 0 calc(100% - 4px) / 100% 1px no-repeat,
    var(--cv-lontar);
  clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px),
                     calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px);
}
.tpl-civic .cv-lontar__name { display: block; color: var(--cv-ink-soft); font-size: var(--cv-t-small); font-weight: 700; }
.tpl-civic .cv-speech { position: relative; display: grid; grid-template-columns: auto 1fr; gap: var(--cv-s-3); align-items: center; }
.tpl-civic .cv-speech::before {               /* tali: dari figur ke lubang kiri lontar */
  content: ""; position: absolute; block-size: 2px; inline-size: calc(var(--cv-s-3) + 20px);
  inset-inline-start: var(--mascot-size); inset-block-start: 50%;
  background: var(--cv-primary);
}

/* ---- Fokus di latar biru tua (cincin global 3 px ada di base, §7 baris 8) ---- */
.tpl-civic .cv-dark :focus-visible,
.tpl-civic .cv-footer :focus-visible { outline-color: var(--cv-mark); }

/* ---- Hover hanya di perangkat yang punya hover ---- */
@media (hover: hover) {
  .tpl-civic .cv-ledger__link:hover .cv-ledger__title {
    text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.18em;
  }
}
```

---

## 4. Pustaka komponen inti

**[N]** = di luar Fase 2. **[data]** = butuh field/data yang belum ada (dicatat di §7).

### 4.1 Tombol

| Varian | Wujud | Kontras | Dipakai untuk |
|---|---|---|---|
| Utama | Latar biru tua, teks putih SS3 700 17 px, radius 2, tinggi 48 (HP) / 44 (desktop) | 13,5:1 | Satu aksi utama per layar |
| Sekunder | Putih, garis 2 px ink | 17,9:1 | "Salin tautan", "Ulangi yang belum tepat" |
| Teks | Biru tua bergaris bawah 2 px, area sentuh 44 px | 13,5:1 | "Lihat semua", "Semua bagian" |
| Di band biru tua | Latar kuning, teks ink | 11,6:1 | Satu CTA di band Akademi |
| Bagikan WhatsApp | Sekunder + kotak 8 px hijau `#166534` di kiri label | 17,9:1 | Bukan pill hijau penuh |

States: hover (garis bawah / latar bergeser 6% ke ink) · **tekan** `translateY(1px) scale(.99)` 80 ms · fokus cincin 3 px · nonaktif `opacity .55` + label tetap · memuat: label berganti ("Mencari…"), lebar dikunci, **garis 2 px statis** di bawah tombol (tidak berulang). Tanpa pill, ikon tanpa label, atau gradien.

### 4.2 Header + navigasi (`CivicHeader`, markup civic)

**1280:**
```
┌──────────────────────────────────────────────────────────────── 1200 ┐
│ [glif 40] Berita Konoha             [Cari panduan atau berita… ][Cari] │ 72 px
│ ═══════════════════════════════════════════════════════════════════ │ garis ganda 7 px
│ Beranda  Latihan CPNS  CPNS  Panduan Layanan ▾  Bantuan Sosial  Berita ▾ │ 48 px, SS3 700 17
└──────────────────────────────────────────────────────────────────────┘
```
- Latar putih, **rata kiri**. Glif ketupat (D1.12) dalam ubin biru tua + wordmark biru tua Zilla 700. Tanpa lambang di tengah, tanpa nama instansi (B2d).
- Lockup dari media site via `<img>` dengan ukuran dipesan, mengikuti pola logo yang ada. Uji render lockup di latar putih adalah syarat D1.17 (lihat `03-cross-review-creative.md` §4.4).
- **Cadangan bila D1.17 gagal:** header biru tua, lockup varian "di-latar-gelap". Hanya token/CSS yang berubah, markup tetap.
- Kotak cari selalu terbuka di desktop. Rubrik aktif: batang 3 px biru tua + `aria-current`. Hover: batang tumbuh dari kiri 160 ms.
- Submenu lewat `<details>`: panel putih, garis ganda di atas, `--cv-e-2`, sudut 0.
- Tanggal hari ini: tidak ditampilkan (bukan elemen identitas; mengurangi kesan "surat").

**360 / 320:**
```
┌─────────────────────────── 360 ┐
│[glif 28] Berita Konoha [Cari][Menu]│ 56 px; wordmark 17 px
│════════════════════════════════│ garis ganda
│Beranda Latihan CPNS CPNS Pand… ›│ 44 px, geser, tepi memudar
└────────────────────────────────┘
```
- Hitungan 320 (lebar isi 288): glif 28 + 6 + wordmark ≤ 124 + 8 + "Cari" 52 + 8 + "Menu" 60 = **≤ 286 px**, satu baris. Jalur cadangan (UX): tombol ikon 44 px di < 360. **QA memutuskan dari render.**
- Rubrik aktif digulir ke tengah saat hidrasi (±0,2 KB JS).
- **Satu daftar navigasi** (temuan A6): baris rubrik `aria-label="Rubrik"` (tingkat atas), laci `aria-label="Menu lengkap"` (pohon penuh + "Urusan cepat" + "Tentang"), sesuai UX §2.2.
- Laci Menu: lembar dari atas, latar kertas, kotak cari di atas, item bergaris 52 px, anak menjorok 16 px.

### 4.3 Form, pencarian, urusan cepat

- **Field:** tinggi 52 (HP) / 48, garis 2 px `--cv-control`, radius 2, teks 17 px, label selalu terlihat.
- **Tombol cari menempel** ke field tanpa celah.
- **Fokus:** garis → biru tua 2 px + cincin 3 px. **Galat:** garis merah, pesan di bawah dengan tanda "!" + teks, `aria-describedby`.
- **Urusan cepat = tab stabilo** (CSS §3.7). Data dari menu `shortcuts` (UX §2.3). **Tanpa nomor, tanpa klaim "paling dicari"**, bukan pill, bukan karcis. 2 kolom di HP, 4 kolom di ≥ 1000 px, tinggi 52 px. Judul bawaan "Urusan cepat" dari data.
- Checkbox/radio (arena): kotak 24 px di area 44 px, garis 2 px `--cv-control`, centang **biru tua**.

### 4.4 Daftar artikel: Ledger (`CivicLedger`, pengganti kartu)

```
360:  ┌───────────────────────────────────────────┐
      │ Bantuan Sosial · 7 Des                     │ 15 px SS3 700 ink-soft
      │ Panduan BPNT: Syarat, Mekanisme,  ┌──────┐ │ Zilla 700 19 px
      │ dan Cara Cek Saldo                │ 88px │ │
      │ ▍Biaya: Gratis  (keyFact, stabilo) └──────┘ │ 15 px, hanya bila keyFact ada
      ├────────────────────────────────────────────┤ hairline

1280: │ 07 Des │ Bantuan Sosial                    │ [thumb 128] │
      │ 2026   │ Panduan BPNT: Syarat, Mekanisme…  │             │
      │ (tnum) │ Biaya: Gratis                      │             │
```
- Kolom tanggal tabular di desktop membuat daftar terasa "agenda".
- `keyFact` (sudah ada di `ArticleCardView`) distabilo. Jawaban terlihat sebelum diklik.
- Gambar 88/128 persegi, radius 2, `lazy`. **Tanpa gambar = baris tetap utuh.**
- Seluruh baris bisa diketuk (`::after` inset 0 pada tautan judul). Hover: batang kiri 3 px biru tua tumbuh vertikal 140 ms. Tekan: latar kertas.

| Varian | Isi | Pemakaian |
|---|---|---|
| `ledger` | Seperti di atas | Terbaru, kategori, cari |
| `ledger--index` | Tanpa gambar, **tanpa nomor**, keyFact di kanan | "Panduan pilihan redaksi" (`guide-list`) |
| `ledger--dense` | Judul + tanggal, 2 kolom di desktop | "Baca juga", 404, cari kosong |
| `lead` | Gambar 16:9 + judul display; di HP gambar full-bleed dan judul menggantung 16 px di bawah tepi gambar | Satu per halaman |

### 4.5 Blok beranda

| Blok | Section (ADR-008) | Wujud | Alasan |
|---|---|---|---|
| **Pembuka** | Bagian `HomeView` civic + `search-box` | Band kertas: h1 nama site (15 px tebal), **dek identitas** Zilla 24/40 px, label "Mau mengurus apa hari ini?", field cari, **tab stabilo**, lalu sapaan maskot (bust + lontar) | h1 (U1), momen merek ≤ 64 px, 3+ pintu urusan di layar pertama |
| **Sorotan** | `hero` | Satu artikel: gambar besar + judul display + mini Intinya (keyFact) | Satu titik fokus. Dilewati bila tidak ada artikel unggulan |
| **Panduan pilihan redaksi** | `guide-list` | `ledger--index` tanpa angka | Ritme tipografis padat |
| **Terbaru** | `latest-grid` | Ledger dengan kolom tanggal | Kronologi |
| **Band Akademi** | `practice-callout` (UX, baru di base) | **Satu-satunya band biru tua** di beranda: eyebrow "Akademi", h2 putih, 4 mentor WebP berdiri di garis tanah kuning, CTA kuning, "Skor terbaik TWK: 115" dari `localStorage` bila ada | Jembatan ke arena (U10) |
| **Map ganda** | 2 × `category-strip` | ≥ 1000 px: dua rubrik berdampingan, masing-masing bertab map (kiri lead bergambar + 3 baris; kanan 5 baris tanpa gambar). 360 px: strip pertama lead + 3 baris, strip kedua daftar ringkas tanpa gambar. Strip ketiga, bila ada = daftar ringkas | Menutup Critic §5.2 UX #1 tanpa mengubah tipe section |

Dek identitas (teks dari data site, usulan): *"Urusan warga, dijelaskan sampai tuntas."* (39 karakter, 2 baris di 360 px).

### 4.6 Blok artikel (`ArticleView` civic)

**a. Kepala.** Breadcrumb 15 px menggantikan pill rubrik. h1 Zilla 28/46. Excerpt `--cv-t-lead` ink-soft (maks 3 baris di HP). Baris meta 15 px: penulis · tanggal · "4 menit baca" · "Diperbarui 8 Des" (teks biasa) · **satu** tombol "Bagikan" (Web Share API; tanpa JS = tautan WhatsApp) sesuai UX §4.1.

**b. Intinya (evolusi formulir):**
```
┌═════════════════════════════════════════┐ garis ganda
│ Intinya                                 │ Zilla 700 20 px, latar putih
├───────────────┬─────────────────────────┤
│ Cek status    │ Situs Cek Bansos …      │ dt SS3 700 15 ink-soft
│ Yang dapat …  │ Desil 1–4 (▆40% ter…▆)  │ dd SS3 400 18 ink; <mark> = stabilo
├───────────────┴─────────────────────────┤
│ Sumber resmi: Cek Bansos, Kemensos      │ latar kertas, garis atas 1 px
└─────────────────────────────────────────┘
```
- Kepala putih bergaris ganda (bukan pita biru tua). **Tanpa cap. Tanpa aksi di dalamnya.**
- Di HP label pindah ke atas isi (perilaku sekarang).
- Markup tetap dari `BlockRenderer` base; perubahan ini **CSS saja**.

**c. Langkah (karcis).** Karcis 40×32 kuning bertakik, teks 18 px, pemisah hairline. **Perforasi antar-langkah dihapus.**

**d. Catatan Redaksi [N].** Block `note` v4 butuh kontrak agent-spec (D1.8). Bila kelak dibangun: garis kiri 3 px ink-soft, latar kertas, label "Catatan Redaksi" ditandatangani tim nyata (D1.11), maskot hanya visual. **Tanpa lontar.**

**e. Checklist syarat [N].** Keluar dari Fase 2. Bila kelak dibangun, selesai mencentang = teks "Semua sudah dicentang", bukan cap.

**f. Kutipan.** Zilla 700 22 px, garis kiri 3 px kuning + 1 px ink.

**g. Panduan serupa (inline).** Latar kertas, garis 1 px di atas, label 15 px, 1–2 judul Zilla 19 + keyFact.

**h. Sumber & referensi.** Catatan kaki bernomor tabular, domain ditulis ("cekbansos.kemensos.go.id"), tautan "Cara kami menulis". **Tanpa cap.** Tanda verifikasi **[N]**: bila redaksi kelak mengisi field eksplisit (mis. `checkedAt` + pemeriksa), tampil sebagai teks di baris meta dan di atas daftar sumber: **"Dicek redaksi · 8 Des 2026"**, biru tua 15 px tebal, tanpa bingkai bundar, tanpa rotasi, tanpa lambang. Tidak pernah diturunkan dari domain `.go.id` atau `facts.source`.

**i. Tag.** Teks dipisah titik tengah, tinggi sentuh 44 px. Bukan pill.

**j. Slot iklan.** Latar kertas, perforasi di sekeliling, label "Iklan" 15 px. Tinggi dipesan (CLS 0).

**k. Langkah berikutnya** (UX §4.1). Garis kuat di atas, h2 "Langkah berikutnya", daftar tautan (sumber resmi dari `facts.source`/`references[0]`, ajakan latihan bila `practice.promote` cocok, kotak cari). Maskot kepala 56 px (`teaching`; `serious` di bansos) + satu kalimat teks biasa. **Tanpa lontar.** Tidak tampil di berita politik/bencana/duka.

### 4.7 Kepala kategori "Map" (`CategoryView` civic)

```
   ┌──────────────────────╲
   │ Bantuan Sosial        ╲      ← tab biru tua, teks putih, Zilla 700 h1 (13,5:1)
═══╧═══════════════════════════════════════════  garis 3 px menempel di bawah tab
   Kabar bantuan sosial dan cara mengurusnya.      lead 18/20 ink-soft
   Subkategori: [Surat Pribadi] [Perizinan]        tautan ≥ 44 px (UX §5.1)
   ━━ Terbaru di Bantuan Sosial (h2) ━━
```
- Tab memakai `clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 100%, 0 100%)`. Di HP selebar teks, boleh 2 baris.
- Filter `?type=` ditolak (UX §5.1). Paginasi HP: "Halaman X dari Y" + tombol 44 px.

### 4.8 Akademi (Latihan CPNS)

Markup arena tetap di base (`PracticeArena`, `PracticeGuide`, `GuideCharacter`). Perbaikan fungsi/a11y dari UX §6.2 dilakukan di base (Dapur/Kabar Tekno tidak punya halaman practice). Tampilan civic = CSS.

| Komponen lama | Wujud civic | Yang dipertahankan |
|---|---|---|
| Kotak biru tua membulat berisi 4 tokoh | **Band Akademi** full-bleed, sudut 0, garis ganda kuning di atas. Host: bust maskot 72/120 di garis tanah + **lontar** sambutan. 4 mentor berdiri di garis tanah yang sama | Data pemandu. **Rotasi otomatis dihapus**; sorotan berganti hanya saat hover/fokus (UX L2) |
| 4 kartu bergaris warna atas + tombol pill | **Kartu ujian**: stub kiri 96 px (headshot mentor 68 px + kode subtes Zilla 24 px `--pc-ink`), **perforasi vertikal** (bukan takik, beda dari karcis langkah), isi kanan (judul, deskripsi, "30 soal · 27 menit · Skor terbaik 115" tabular), tombol utama persegi | Isi, warna `--pc`, teks tombol dari data |
| "Ketentuan resmi SKD" kotak abu | Formulir seperti Intinya (garis ganda di kepala). **Tanpa cap** | Tabel, sumber, label "proporsional" |
| Pilihan jawaban | Baris: huruf A–E di kotak 44 px, teks 18 px. Terpilih: garis 2 px biru tua. Benar: batang hijau + "Benar". Salah: batang merah + "Pilihanmu" | Papan ketik A–E/panah |
| Cincin skor | **Lembar hasil** bergaris ganda: angka `--cv-t-display` tabular, cincin, per topik dalam ledger. Bila di atas ambang: **cap bundar** biru tua bergaris ganda Ø88/112, miring −4°, glif ketupat + teks HTML "Latihan · di atas ambang (proporsional)". Bila belum: **tanpa cap**, kalimat menyemangati di lontar maskot | Logika ambang & label |
| Pemandu menempel di HP (±100 px) | **Bilah pemandu 48 px**: headshot mentor 40 + satu baris + `<button>` "Lihat" | `aria-live` persisten, nama sebagai teks |

### 4.9 Footer (`CivicFooter`)

Latar biru tua, garis ganda warna kertas di atas, glif + wordmark terang, kolom menu (Redaksi, Kebijakan, Sumber resmi) dengan tautan 44 px. **Baris tetap: "BeritaKonoha bukan situs pemerintah."** (teks dari `settings.labels`, juga di halaman Tentang; B2e). Tanpa karcis "BK". Tinggi footer HP ≤ 60% layar, kolom dua-dua.

### 4.10 Maskot: `MascotFigure` (base, netral) + `CivicSpeech` (civic)

**Kontrak data (D1.2, D1.3; aditif di template-kit, diisi core dari data site):**
```ts
// ChromeView.mascot — null untuk site tanpa maskot (Dapur, Kabar Tekno).
mascot: {
  name: string                    // selalu tampil sebagai teks di samping ucapan
  title: string | null            // gelar lore, mis. "Kepala Desa" (bukan jabatan redaksi, D1.11)
  head: Partial<Record<MascotState, ImageView>>   // kepala, untuk ≤ 56 px
  bust: Partial<Record<MascotState, ImageView>>   // setengah badan dengan tangan, 72–144 px
  onDark?: Partial<Record<MascotState, ImageView>> // varian bust bertepi kertas untuk latar biru tua
} | null
type MascotState = 'idle'|'welcoming'|'happy'|'thinking'|'serious'|'surprised'|'teaching'|'celebrating'|'confused'|'disappointed'
```
- File statis per state di media site (SVG ≤ 8 KB gzip + fallback WebP), dimuat via `<img>`. Nol `v-html`, nol seni karakter di kode bersama.
- **Tidak ada aset badan penuh** di Fase 2 (B1). Tidak ada `placements` di data; penempatan ditetapkan view civic sesuai tabel tunggal UX (D1.15).
- Union mentor `PracticeCharacter` tidak disentuh.

**Ukuran (masukan untuk tabel UX):**

| Token | Ukuran | Aset | Pemakaian |
|---|---|---|---|
| `--mascot-head` | 56 px | `head` | Artikel "Langkah berikutnya" |
| `--mascot-sm` | 72 px (HP) / 120 (desktop) | `bust` | Sapaan beranda, host arena |
| `--mascot-md` | 96 px (HP) / 144 (desktop) | `bust` | Cari kosong, 404, hasil arena |

**Anatomi `MascotFigure`:** `<figure aria-hidden="true">` berisi `<img>` dengan `width`/`height` tetap dan `aspect-ratio` dari viewBox (CLS 0). `loading="lazy"` kecuali 404 dan cari kosong. Tidak pernah menjadi elemen LCP (`fetchpriority="low"`). Bust duduk di **garis tanah** 2 px biru tua.

**Anatomi `CivicSpeech`:** grid [figur][lontar]. Nama · gelar 15 px tebal + ucapan 17–18 px, maks 2 kalimat, ≤ 120 karakter, dari data site (UX §9). Di artikel dipakai varian **tanpa lontar** (teks biasa). Tidak ada tombol "Sembunyikan" (slot tidak menetap).

Aturan: satu maskot per layar; tidak pernah `fixed`/melayang; tidak menutup teks; mode hemat data (`saveData`) → `head` menggantikan `bust`.

---

## 5. Blueprint halaman (1280 & 360)

### 5.0 Gestur khusus 360 (menjawab "semua runtuh jadi satu kolom")

1. Dek identitas display 24 px di band kertas beranda.
2. Tab stabilo 2 kolom (blok kuning di tepi kiri) sebagai pintu urusan.
3. Ledger dengan keyFact berstabilo dan thumbnail kanan.
4. Lead full-bleed dengan judul menggantung 16 px di bawah tepi gambar.
5. Tab map selebar teks di kategori.
6. Bust maskot di garis tanah + lontar bertali (beranda, 404, cari kosong, Akademi).
7. Satu band biru tua (Akademi) di tengah gulir beranda.

### 5.1 Beranda

**Ritme:** kertas → putih fokus → padat tipografis → kronologis → **gelap** → map ganda → footer. Jarak: 48 / 64 / 96 / 64 / 0 (band) / 96 / 64.

**1280:**
```
┌ HEADER ─────────────────────────────────────────────────────────────── 127 ┐
├ ① PEMBUKA: band kertas, pad 64/56 ───────────────────────────────────── 400 ┤
│ K1–7  h1 "Berita Konoha" 15 px tebal             │ K9–12  bust 120 di garis │
│       dek Zilla 40 px, maks 2 baris               │  tanah + lontar sapaan   │
│       "Mau mengurus apa hari ini?" 17 px tebal     │  (statis, lazy)          │
│       [field 56 ...................... ][Cari]    │                          │
│       tab stabilo 4 × 2 (tanpa nomor)              │                          │
├ ② SOROTAN (hero) ────────────────────────────────────────────────────── 460 ┤
│ K1–7 gambar 16:9 (eager, fetchpriority=high)  │ K8–12 rubrik · judul Zilla  │
│                                               │ 40 · excerpt · mini Intinya │
├ ③ PANDUAN PILIHAN REDAKSI (guide-list) ──────────────────────────────── 300 ┤
│ h2 │ ledger--index 3 kolom × 2 baris, tanpa nomor, keyFact berstabilo      │
├ ④ TERBARU (latest-grid) ─────────────────────────────────────────────── 640 ┤
│ K1–2 h2 + "Indeks berita" │ K3–12 ledger 6 baris dengan kolom tanggal      │
├ ⑤ BAND AKADEMI (practice-callout) — biru tua full-bleed ──────────────── 360 ┤
│ K1–5 eyebrow kuning "Akademi"; h2 putih 30;  │ K6–12 4 mentor 96 px di     │
│      1 kalimat; [Mulai latihan] kuning;      │ garis tanah kuning          │
│      "Skor terbaik TWK: 115" (klien, bila ada)│                            │
├ ⑥ MAP GANDA (2 × category-strip) ─────────────────────────────────────── 520 ┤
│ K1–6 tab map "Bantuan Sosial"           │ K7–12 tab map "Berita"           │
│   lead bergambar + 3 baris ledger        │   5 baris ledger dense           │
├ ⑦ FOOTER ────────────────────────────────────────────────────────────── 300 ┤
```
Section ADR-008: `search-box`, `hero`, `guide-list`, `latest-grid`, `practice-callout`, 2 × `category-strip` = 7 (≤ 8).

**360 (anggaran layar pertama 640 px):**
```
HEADER 56 + rubrik 44 + garis 7                                       107
① band kertas pad 20
   h1 "Berita Konoha" 15 px tebal                                       22
   dek Zilla 24/1,15, 2 baris  ← momen merek ≤ 64 px                    56
   "Mau mengurus apa hari ini?" 17 tebal                                 24
   field 52 + [Cari]                                                     52
   tab stabilo 2 kol: baris 1–2 (4 pintu)                              104
   (jarak antarelemen 4+16+8+12)                                         40
   ─────────────────────────────────── kumulatif ≈ 425 px: h1 + cari + 4 pintu terlihat
   tab stabilo baris 3–4                                       → ≈ 537
   sapaan: bust 72 di garis tanah + lontar 2 baris             → ≈ 625 (statis, lazy)
② Sorotan: gambar full-bleed 16:9 (202) · judul menggantung 26 px · keyFact  ≈ 400
③ Panduan pilihan: ledger--index 1 kolom, 5 baris                           ≈ 360
④ Terbaru: ledger 6 baris (thumb 88 kanan)                                   ≈ 720
⑤ Band Akademi: h2 24 · kalimat · 4 mentor 56 sebaris · [Mulai latihan]       ≈ 360
⑥ Map: strip 1 lead + 3 baris; strip 2 daftar ringkas tanpa gambar
⑦ Footer 2 kolom, ≤ 60% layar
```
Syarat UX P2 (h1 + cari + ≥ 3 pintu di layar pertama) terpenuhi di ±425 px.

### 5.2 Artikel

**1280** (grid 12, kolom 78, gutter 24):
```
HEADER + bilah baca menempel (setelah header lewat, 44 px: bagian aktif · progres)
┌ K1–2 ─────┬ K3–9 (690) ──────────────────────────────────┬ K10–12 (282) ─┐
│           │ Beranda › Bantuan Sosial                     │               │
│ h1 MELEBAR K1–10, Zilla 46 px, maks 4 baris                               │
│ META      │ excerpt 20 ink-soft                          │               │
│ (sticky)  │ ┌ INTINYA bergaris ganda ──────────────┐     │ DAFTAR ISI    │
│ Redaksi   │ └──────────────────────────────────────┘     │ (sticky 64)   │
│ 7 Des 2026│ gambar 16:9 (690) · caption 15               │ ▌Kriteria     │
│ 4 mnt baca│ paragraf 19/1,7 …                            │  Langkah cek  │
│ ───────── │ Panduan serupa (kertas)                      │  …            │
│ WhatsApp  │ h2 Zilla 30 + garis kuat                     │ ───────────── │
│ Salin     │ karcis langkah                               │ progres 42%   │
│           │ iklan (kertas, perforasi, label)             │ iklan 300×600 │
│           │ Langkah berikutnya (kepala maskot 56 · teks) │               │
│           │ Bagikan · Baca juga (dense 2 kol)            │               │
│           │ Sumber [1]…[5] · Cara kami menulis · Tag     │               │
└───────────┴──────────────────────────────────────────────┴───────────────┘
```
- Kolom pinggir K1–2 menempel (`top: 64px`) berisi meta + Bagikan (WhatsApp, Salin). Bagikan tidak mendorong isi ke bawah. Tidak ada apa pun di dalam Intinya.
- Judul melebar K1–10 = satu-satunya pelanggaran grid yang disengaja.

**360:**
```
HEADER 56 + rubrik 44 + garis 7                     107   (header tidak menempel)
Beranda › Bantuan Sosial                              40
h1 28/1,15 Zilla, ≤ 5 baris                          161   (spesimen: PKH 5 baris = 161 px)
excerpt 18, ≤ 3 baris                                 81
meta 15 + [Bagikan] (1–2 baris)                       44
jarak                                                 64
─────────────────────────── tepi atas Intinya ≈ 497 px (< 640 ✓)
INTINYA bergaris ganda                              ≈ 360
gambar full-bleed 16:9                                202
"Di artikel ini": terbuka bila 3–6 bagian; > 6 → 6 + "Lihat semua bagian (N)"
paragraf pertama …
```
- **Bilah bagian** (satu spesifikasi bersama UX): sticky top 0, **tinggi 44 px** (isi = area sentuh), putih, `--cv-e-1`. Kiri: judul bagian aktif 15 px terpotong. Kanan: tombol teks "Daftar isi" yang membuka lembar bawah. Garis progres 3 px biru tua di tepi bawah, di dalam 44 px. Muncul setelah h1 lewat, hilang saat menggulir ke atas dekat puncak. `scroll-padding-top: 52px` (WCAG 2.4.11). Tidak pernah di bawah layar.
- Isi 18/1,65, gutter 16, ±38 karakter per baris. Gambar isi full-bleed.

### 5.3 Kategori

**1280:**
```
HEADER
Beranda › Bantuan Sosial
[TAB MAP h1 46]═══════════════════════════════════════════
K1–7 deskripsi 20 · subkategori sebagai tautan 44 px
K1–7 "Mulai dari sini" lead (bila CategoryView.featured ada [data]) │ K8–12 ledger--index 1–5
━━ "Terbaru di Bantuan Sosial" (h2) ━━
Ledger 2 kolom (K1–6 | K7–12), kolom tanggal
Paginasi: kotak 44×44 tabular, aktif terisi biru tua
```
**360:** tab map (h1 28) → deskripsi → subkategori → (lead bila ada) → h2 → ledger 1 kolom → "Halaman X dari Y" + tombol 44 px. **Tanpa maskot** (UX §9).

### 5.4 Latihan CPNS (Akademi)

**1280:**
```
HEADER (rubrik "Latihan CPNS" aktif)
Beranda › Latihan CPNS
┌ BAND AKADEMI biru tua full-bleed, garis ganda kuning atas ───────────────┐
│ K1–6 eyebrow kuning "Akademi · Arena latihan"; h1 terlihat = judul halaman│
│      deskripsi 18 putih                                                   │
│ K7–12 bust maskot 120 (varian di-latar-gelap) di garis tanah kuning +     │
│       lontar sambutan; 4 mentor 96 px di garis yang sama (tanpa rotasi)   │
└──────────────────────────────────────────────────────────────────────────┘
K1–12 KARTU UJIAN 2×2 (stub mentor | perforasi | isi + tombol)
K1–8 Ketentuan resmi SKD (formulir bergaris ganda, tanpa cap) │ K9–12 "Bahan bacaan" ledger dense
Isi halaman (prose) 690 · Sumber resmi sebagai catatan kaki
--- tahap soal ---
K1–3 pemandu mentor menempel + peta nomor 44×44 │ K4–12 "Soal 7 dari 30" tnum, soal 20 px, pilihan A–E
--- tahap hasil ---
Lembar hasil bergaris ganda: skor 56 tnum · cincin · [cap "Latihan · di atas ambang" bila lolos] ·
per topik (ledger) · [Ulangi yang belum tepat] · [Ulangi semua] · bust maskot 144 + lontar
```
**360:**
```
HEADER · breadcrumb
Band Akademi: eyebrow · h1 26 · 2 kalimat · bust 72 + lontar 2 baris · 4 mentor 56 sebaris
Kartu ujian bertumpuk: stub 72 | isi; tombol lebar penuh 48
Ketentuan SKD: formulir (label di atas isi)
Soal: bilah pemandu 48 menempel · "Soal 7/30" + waktu (simulasi) · pilihan A–E 56 px ·
      [Sebelumnya][Berikutnya] di aliran setelah pilihan
Hasil: skor 40 · cap 88 bila lolos · bust 96 + lontar · daftar topik · tombol lebar penuh
```
Mesin arena (tahap, mode, skor TKP berbobot, ambang proporsional, A–E/panah, retry, `practice:v1:`) **tidak berubah**.

### 5.5 Pencarian, pencarian kosong, 404

**Cari (ada hasil):** h1 "Cari" Zilla 46/28 · field berisi kata · "12 hasil untuk "kip kuliah"" [data: `SearchView.total`] · ledger · paginasi. **Tanpa maskot.**

**Cari kosong:**
```
1280: K1–7                                          K9–12
      h1 "Cari" · field berisi kata                  bust 144 'thinking' di garis tanah
      h2 "Belum ketemu "zzzq""                       + lontar: "Coba kata yang lebih umum,
      kalimat bantu lugas 18                          mis. 'bansos'."
      h2 "Urusan cepat" → tab stabilo
      h2 "Jelajahi rubrik" → tautan rubrik
360:  h1 → field → h2 → kalimat → bust 96 + lontar → tab stabilo → rubrik
```

**404:**
```
1280: K1–7 h1 "Halaman tidak ditemukan" Zilla 46     K9–12 bust 144 'confused' di garis tanah
           "Alamat ini mungkin sudah dipindah             + lontar 1 kalimat (data site)
            atau salah ketik."                             (tanpa cap)
           [Cari panduan … ][Cari]
           h2 "Urusan cepat" → tab stabilo
           [Kembali ke beranda] (chrome.site.homeHref)
      ━━ "Terbaru" ledger dense 4 [data: NotFoundView] ━━
360:  h1 28 · kalimat · field · bust 96 + lontar · tab stabilo · tombol beranda · footer
```
**Path mentah tidak ditampilkan** (UX §8.3). Kosakata "arsip"/"berkas" tidak dipakai. Kalimat kedua tematik (opsional, dari data) hanya di dalam lontar.

### 5.6 Halaman statis `/p/*`

Tanpa override view: CSS civic saja. h1 46/28, garis ganda di atas h1, isi 690 px, "Diperbarui …" [data: `PageView.updatedAt`], tanpa maskot (kecuali satu potret kecil di Tentang Kami, UX §8.4). Halaman Tentang memuat "BeritaKonoha bukan situs pemerintah." (konten, B2e).

---

## 6. Strategi Interaksi & Motion

### 6.1 Prinsip gerak

1. **Tiga kata kerja:**
   - **Tekan**: `translateY(1px) scale(.99)` (tombol), atau `scale(1.25) rotate(-10deg)` → `scale(1) rotate(-4deg)` + opacity untuk **satu-satunya cap** (hasil latihan), `--cv-ease-press`.
   - **Geser lembar**: `translateY(8px)` → 0 + opacity, 180–260 ms, `--cv-ease-out`.
   - **Garis tumbuh**: `scaleX`/`scaleY` 0 → 1 dari titik asal, 120–160 ms.
2. **Gerak menjawab aksi.** Di luar arena tidak ada gerak yang berjalan sendiri: tanpa loop, tanpa scroll-reveal section, tanpa parallax, tanpa carousel, **tanpa rotasi sorotan** (juga di arena).
3. **Tidak ada gerak di atas lipatan saat halaman dimuat.** Elemen yang terlihat pada render pertama tampil diam.
4. **GPU saja:** `transform` dan `opacity`. `filter: saturate()` pada mood `sad` arena diganti pose statis. `will-change` hanya selama animasi.
5. **Durasi:** 120 / 180 / 260 / 420 ms. Tidak ada yang > 420 ms, kecuali hitung-naik skor (600 ms, visual saja).
6. **Satu gerak bermakna per momen.**

### 6.2 Katalog interaksi (Fase 2)

| # | Interaksi | Tujuan | Pemicu | Gerak | Durasi | JS |
|---|---|---|---|---|---|---|
| M1 | Rubrik hover/aktif | Guidance | hover/fokus | batang 3 px `scaleX` dari kiri | 160 ms | 0 |
| M2 | Rubrik aktif terlihat di HP | Guidance | hidrasi | `scrollIntoView` tanpa animasi | — | 0,2 KB |
| M3 | Buka Cari / Menu (HP) | Feedback | ketuk | panel geser lembar 8 px + fokus ke field | 180 ms | 0 (`<details>`) |
| M4 | Kirim pencarian | Feedback | submit | label "Mencari…" + **garis 2 px statis** di bawah field (tidak berulang) | — | 0,1 KB |
| M5 | Baris ledger / tab stabilo | Discovery + Feedback | hover / `:active` | batang kiri `scaleY` (ledger) atau blok kuning melebar (tab); tekan: latar kertas | 140 / 80 ms | 0 |
| M6 | Tombol ditekan | Feedback | `:active` | `translateY(1px) scale(.99)` | 80 ms | 0 |
| M7 | Bilah bagian muncul | Guidance | sentinel h1 keluar viewport (IO) | geser dari atas | 200 ms | 0,4 KB |
| M8 | Progres baca | Feedback | gulir | `scaleX` via `animation-timeline: scroll(root)` | terikat gulir | 0 (progresif) |
| M9 | Daftar isi aktif | Guidance | IO pada h2/h3 | penanda 3 px pindah + `aria-current="location"` | 180 ms | 0,8 KB |
| M10 | Salin tautan | Feedback | klik | label → "Tautan tersalin" + tanda centang teks; `role="status"`; kembali setelah 2,5 dtk. **Tanpa cap** | — | 0,3 KB (ada) |
| M13 | Maskot masuk | Engagement | slot **di bawah lipatan** masuk viewport pertama kali (IO) | geser lembar 12 px dari garis tanah | 260 ms, sekali per halaman | 0,4 KB |
| M15 | Ganti state maskot (arena) | Storytelling | perubahan state | **ganti `src`** ke file state yang sudah dipra-muat; tanpa crossfade, tanpa loop | — | (arena) |
| M16 | Jawaban benar | Feedback | pilih | batang hijau `scaleX` + "Benar" + mentor `happy` | 220 ms | ada |
| M17 | Jawaban salah | Feedback | pilih | dorongan horizontal 2 × 4 px + "Pilihanmu" + mentor `disappointed`/`thinking` | 240 ms | ada |
| M18 | Hasil latihan | Storytelling | tahap hasil | skor hitung-naik (nilai final langsung di DOM + `aria-live`), lalu cap menekan **hanya bila di atas ambang** | 600 + 420 ms | ada |
| M21 | Gambar memuat | Feedback | — | **tanpa shimmer/skeleton**; ruang dipesan latar kertas | — | 0 |

**Dihapus di R2:** M11 (centang syarat) dan M12 (Berkas lengkap) → [N] bersama checklist. M14 (sembunyikan maskot): slot tidak menetap, tidak perlu. M19 (rotasi sorotan mentor). M20 (view transition).

Total JS tambahan di halaman non-arena: **≤ 2,5 KB gzip** (M2, M4, M7, M9, M10, M13). Tanpa pustaka animasi.

### 6.3 Koreografi maskot

| Konteks | Kapan muncul | State | Gerak | Lontar |
|---|---|---|---|---|
| Beranda sapaan | Saat render | `welcoming` | **Statis** (dekat/atas lipatan) | Ya |
| Artikel "Langkah berikutnya" | Bila ditempatkan view (bukan politik/bencana/duka) | `teaching` / `serious` (bansos; dari data kategori, bukan tebakan) | M13 sekali | **Tidak** |
| Cari kosong | Hasil 0 | `thinking` | Statis | Ya |
| 404 | Selalu | `confused` | Statis | Ya |
| Arena menu (host) | Menu arena | `welcoming` | Statis | Ya |
| Arena hasil | Tahap hasil | `celebrating` (di atas ambang) / `serious` + kalimat menyemangati | M13 sekali | Ya |

Batasan: maksimal satu maskot per layar; tidak menutup teks; tanpa suara/popup; **tanpa kedip berulang**, juga di arena (ganti state = ganti gambar); kemunculan di luar arena dicatat di MASTER + ADR (audit §12, ADR-014).

### 6.4 Anggaran performa HP

| Anggaran | Target | Cara |
|---|---|---|
| Font preload | 2 file, ≤ 42 KB | §3.5 |
| CSS civic | ≤ 14 KB mentah / ≤ 4 KB gzip | Hanya token + komponen civic. **Catatan:** selama registry mengimpor semua template secara statis, CSS ini ikut terunduh di Dapur/Kabar Tekno (§7 baris 33) |
| JS non-arena | ≤ 2,5 KB gzip | §6.2 |
| Aset maskot | bust ≤ 8 KB gzip per file (D1.3), `lazy` kecuali 404/cari kosong | `saveData` → `head` |
| Animasi bersamaan | ≤ 1 per viewport; 0 loop di luar arena; 0 gerak di atas lipatan | §6.1 |
| CLS | 0 | `width`/`height`/`aspect-ratio` dipesan; viewBox state identik |
| INP | < 200 ms | Handler ringan |
| LCP | Tidak memburuk | Hero/gambar artikel `eager` + `fetchpriority=high`; maskot `fetchpriority=low` |

### 6.5 (dihapus di R2)

View transition lintas dokumen dibuang dari Fase 2 (D1.2, Critic §3.2). Tidak ada sisipan apa pun di `PublicPage.vue`.

### 6.6 Fallback `prefers-reduced-motion: reduce` (wajib)

Token durasi civic menjadi 0 ms (§3.7). Base mendapat aturan reduced-motion global (§7 baris 9). Arena tetap memakai aturan `practice.css` yang ada.

| # | Perilaku penuh | Fallback |
|---|---|---|
| M1/M5 | batang/blok tumbuh 140–160 ms | langsung tampil penuh |
| M3 | panel geser 8 px | muncul langsung |
| M4 | (sudah statis) | sama |
| M6 | turun 1 px | tetap (bukan "motion"); boleh dimatikan |
| M7 | geser dari atas | muncul langsung |
| M8 | terikat gulir | **tetap** (dikendalikan pengguna, tanpa easing) |
| M9 | penanda pindah 180 ms | lompat langsung |
| M10 | (tanpa gerak) | sama |
| M13 | geser 12 px | tampil langsung |
| M15 | ganti `src` | sama |
| M16/M17 | batang tumbuh / dorongan | batang penuh langsung / **tanpa dorongan**; label tetap |
| M18 | hitung-naik + cap | nilai final + cap statis |
| — | `scroll-behavior: smooth` | `auto` |

---

## 7. Matriks dampak per komponen (B5, D1.1)

**Kode lokasi:**
- **C** = markup baru di `templates/civic` (hanya site yang memakai template civic).
- **B-a11y** = perubahan sah di `templates/base` untuk semua site (perbaikan a11y global, disebut namanya).
- **B+** = tambahan aditif di base/template-kit/core yang **tidak dirender** tanpa data/layout (null-safe).
- **T** = CSS/token civic saja (markup base yang ada dipakai ulang).
- **D** = data/langkah produksi khusus Konoha.

Kolom diff = perkiraan perbedaan screenshot bawaan (tanpa fokus/hover) di 360 dan 1280 untuk beranda, artikel, kategori, cari, cari kosong, 404.

| # | Komponen / perubahan | Lokasi | Berkas perkiraan | Diff Dapur | Diff Kabar Tekno | Catatan |
|---|---|---|---|---|---|---|
| 1 | Paket template civic (manifest `extends: base`, key `civic`, 1.0.0, default token §3.2, tanpa section sendiri) | C | `templates/civic/{package.json, src/manifest.ts, src/index.ts, src/styles.css}` | 0 | 0 | `defineTemplate({ manifest, extends: base, layout, views })` sudah didukung template-kit |
| 2 | Registrasi template | wiring | `apps/web/app/templates.ts`, `apps/web/server/utils/templates.ts`, `apps/web/package.json` | 0 | 0 | `apps/web` hanya mendaftarkan, tidak membaca opsi template (D1.2) |
| 3 | ADR override komponen: layout + view `home`, `article`, `category`, `search`, `not-found` | dok | `docs/adr/0xx-template-civic.md` | — | — | Wajib menurut ADR-005 §2. `page` (arena, statis) **tidak** di-override |
| 4 | Ekspor building block base (`BlockRenderer`, `SmartImage`, `BreadcrumbNav`, `AdSlot`, `ArticleReferences`, `ImageCredit`, `TitleText`, `ShareButtons`, `PaginationNav`, `MenuTree`, `CHROME_KEY`/`OPTIONS_KEY`) | B+ | `templates/base/src/index.ts` atau `package.json` `exports` | 0 | 0 | Tanpa perubahan DOM. Engineer memilih bentuk ekspor di Tahap 5 |
| 5 | Font Zilla Slab | B+ | `templates/base/src/{config.ts, fonts.ts, styles/fonts.css}`, `templates/base/package.json` | 0 | 0 | Dropdown admin +1 pilihan; `fonts.css` +3 `@font-face` (±0,6 KB CSS) di semua site; file font tidak terunduh |
| 6 | Token L1 Konoha | D | `site_themes` | — | — | Nilai §3.2 |
| 7 | Token L2 `--cv-*` | T | `templates/civic/src/styles.css` | 0 | 0 | Tanpa key baru di `baseTokenSchema` (D1.4) |
| 8 | Cincin fokus 3 px global (+ halo) | B-a11y | `templates/base/src/styles/base.css` | 0* | 0* | *0 di tangkapan bawaan; berubah di tangkapan status fokus (disengaja) |
| 9 | `prefers-reduced-motion` global | B-a11y | `base.css` | 0 | 0 | — |
| 10 | Target sentuh 44 px (paginasi, tag, footer, subkategori; A4) | B-a11y | `base.css` | **≠ 0** | **≠ 0** | Satu-satunya diff visual yang disengaja: tinggi area paginasi/tag/footer bertambah. Butuh persetujuan; alternatif: civic saja dulu (cross-review §5.4) |
| 11 | h1 beranda visually-hidden = nama site | B-a11y | `templates/base/src/views/HomeView.vue` | 0 | 0 | +1 node DOM. Menggantikan opsi `home.intro` (UX) |
| 12 | 404 memakai `homeHref` | B (bugfix) | `templates/base/src/views/NotFoundView.vue` | 0 | 0 | 0 selama `homeHref` = "/" |
| 13 | Lokasi menu `shortcuts` | B+ | `templates/base/src/manifest.ts` + test provision/manifest | 0 | 0 | Admin menampilkan lokasi baru yang kosong |
| 14 | Section `practice-callout` | B+ | `templates/base/src/sections/{definitions.ts, …}` + komponen netral | 0 | 0 | Tidak ada di layout Dapur/Kabar Tekno |
| 15 | `ChromeView.mascot` | B+ | `packages/template-kit/src/view-models.ts` + core | 0 | 0 | null untuk site lain |
| 16 | `MascotFigure` (`<img>` netral) | B+ | `templates/base/src/components/MascotFigure.vue` | 0 | 0 | Tidak merender apa pun bila `mascot` null |
| 17 | Arena: h1 terlihat, rotasi dihapus, bilah pemandu 48, `<button>` balon, alertdialog, `aria-live` persisten, mood mentor, host maskot | B-a11y / B+ | `templates/base/src/components/practice/*` | 0 | 0 | Site lain tanpa halaman practice |
| 18 | Arena tampilan civic (band, kartu ujian, lontar host, lembar hasil + cap) | T | `templates/civic/src/styles.css` | 0 | 0 | Bila host butuh pembungkus `CivicSpeech`, slot netral ditambahkan di base (B+) |
| 19 | Layout + header civic (glif + wordmark, cari terbuka desktop, satu daftar nav, laci) | C | `templates/civic/src/CivicLayout.vue`, `components/CivicHeader.vue` | 0 | 0 | Header base tidak disentuh |
| 20 | Footer civic + "bukan situs pemerintah" | C + D | `components/CivicFooter.vue`, `settings.labels` | 0 | 0 | Teks dari data site |
| 21 | `HomeView` civic (h1 terlihat + dek, tab stabilo, map ganda, band Akademi) | C | `templates/civic/src/views/HomeView.vue` | 0 | 0 | Tipe section tetap dari base (ADR-008); civic hanya merender berbeda |
| 22 | Ledger | C | `components/CivicLedger.vue` | 0 | 0 | `ArticleCard` base tidak disentuh |
| 23 | `ArticleView` civic (breadcrumb ganti pill, Bagikan tunggal, TOC terbuka HP, kolom pinggir, Langkah berikutnya, bilah bagian) | C + D | `templates/civic/src/views/ArticleView.vue`; `apps/web/scripts/sites/beritakonoha/agent-spec.json` `renderingRules` + test | 0 | 0 | Urutan render Dapur tidak berubah |
| 24 | Blok isi (Intinya bergaris ganda, stabilo, karcis langkah, kutipan, panduan serupa, referensi, tag teks, iklan berperforasi) | T | `templates/civic/src/styles.css` | 0 | 0 | Markup `BlockRenderer` base tetap |
| 25 | `CategoryView` civic (tab map, h2, subkategori besar, paginasi HP) | C | `views/CategoryView.vue` | 0 | 0 | — |
| 26 | `SearchView` + kosong civic | C | `views/SearchView.vue` | 0 | 0 | Total hasil [data] |
| 27 | `NotFoundView` civic | C | `views/NotFoundView.vue` | 0 | 0 | Saran di 404 site lain = keputusan terpisah ([P] UX) |
| 28 | Halaman statis `/p/*` | T | `styles.css` | 0 | 0 | Tanpa override `page` |
| 29 | Bilah bagian + TOC aktif + rubrik terlihat (JS) | C | `components/ReadingBar.vue` dll. | 0 | 0 | ≤ 2,5 KB gzip total |
| 30 | Tanda "Dicek redaksi" | **[N]** | core + DB + admin + VM | — | — | Tidak ada di Fase 2 |
| 31 | Pindah template Konoha `news` → `civic` | D | `site_themes.template_key` + options (buang `ornament`) | — | — | Langkah produksi terpisah dari deploy; rollback = kembali ke `news` |
| 32 | Rujukan gaya di agent-spec Konoha | D | `agent-spec.json` (`templates/news/src/styles.css` → `templates/civic/src/styles.css`) | — | — | Data satu site |
| 33 | CSS civic terbundel ke semua site | biaya | registry statis | bobot +±4 KB gzip | bobot +±4 KB gzip | Bukan diff visual. Engineer menilai split CSS per template (Tahap 5) |

**Ringkasan diff screenshot:** Dapur Nusantara dan Kabar Tekno = **0 piksel** pada tangkapan bawaan, kecuali **baris 10** (target sentuh 44 px). Baris 8 hanya terlihat di tangkapan status fokus. Regresi diverifikasi Playwright 360/1280 setelah baseline kedua site tersedia (Milestone 0, D1.19).

**Bendera yang hilang dibanding R1:** opsi `edition`, token `color.seal`, opsi tema `mascot`, `home.intro`, dan `ornament` (untuk Konoha). Jumlah bendera baru = **0**.

---

## 8. Perubahan pada MASTER.md (ditulis saat FINAL-DESIGN-SPEC)

| Aturan lama | Usulan |
|---|---|
| "Tanpa animasi kecuali buka/tutup menu" | "Gerak hanya tiga kata kerja (tekan, geser lembar, garis tumbuh), menjawab aksi pengguna, ≤ 420 ms, tidak di atas lipatan, token 0 saat reduced-motion. Arena tetap pengecualian." |
| "Tanpa ikon/hiasan" | Dipertahankan, dengan daftar putih ornamen fungsional: garis ganda, stabilo, karcis (langkah saja), tab map, tab stabilo, perforasi (iklan + kartu ujian), Lontar Tugas (ucapan maskot di luar artikel), satu cap (hasil latihan) |
| Header biru tua, logo terang | Header putih rata kiri + glif/wordmark biru tua (bersyarat D1.17), cadangan header biru tua |
| Plus Jakarta Sans 800 | Zilla Slab 700 (bukti spesimen §3.5); cadangan PJS 800 |
| Sudut 8 px, pill | Sudut 2 px, tanpa pill |
| Token `--c-*` yang tidak ada di kode | Tabel `--cv-*` yang benar-benar ada di CSS civic |
| (baru) | "Tidak ada segel, cap, atau lencana kepercayaan yang dipasang otomatis. Tanda verifikasi hanya teks bertanggal dari field redaksi." |
| (baru) | "Dua hue merek (biru tua, kuning). Maskot dan ilustrasi tidak menambah hue jenuh." |
| (baru) | Footer dan Tentang: "BeritaKonoha bukan situs pemerintah." |
| "Tanpa mode gelap" | Tetap |

---

## 9. Audit diri anti-AI-slop

| Pola terlarang | Status R2 |
|---|---|
| Gradien ungu/biru | Tidak ada. Ungu dihapus. `linear-gradient`/`radial-gradient` hanya untuk menggambar garis, stabilo, dan lubang lontar (bentuk tajam) |
| Glassmorphism | Tidak ada `backdrop-filter` |
| Kartu di setiap section / grid fitur | Daftar = ledger. Kartu hanya kartu ujian di arena (benda nyata) |
| Persegi membulat berulang | Radius 2 px; lingkaran hanya cap hasil + avatar penulis |
| Pill | Nol |
| Dekorasi melayang / blob | Nol. Maskot di aliran dokumen, berdiri di garis tanah |
| Lencana "verified" / segel kepercayaan | **Nol** (R1 gagal di sini) |
| Bayangan tebal | Satu token, hanya untuk elemen yang menutupi isi |
| Ikon sparkle ✦ | Tidak dipakai; glif = ketupat (D1.12) |
| Animasi tanpa tujuan | Setiap baris §6.2 punya pemicu pengguna; nol loop, nol gerak di atas lipatan |
| Tipografi tanpa alasan | Zilla dipilih dari spesimen terukur |

Risiko yang perlu ditantang Design Critic di Ronde 2:
1. Apakah lontar terbaca "daun" dan bukan "label harga/pita" di 360 px? Butuh render komposit (Mascot/Orkestrator).
2. Apakah header putih + glif kecil cukup kuat sebagai merek tanpa header biru tua? D1.17 menunggu render.
3. Apakah tab stabilo cukup berbeda dari "chip"? Pembedanya: sudut 2 px, blok kuning tepi kiri, batas bawah 2 px, tinggi 52 px, "›".

---

## 10. Hal yang perlu diselaraskan dengan agent lain

| Agent | Yang perlu diselaraskan |
|---|---|
| **UX/IA** | Hapus `home.intro` (diganti h1 tersembunyi base + h1 terlihat civic); pindahkan perubahan artikel dari "base/news" ke "civic, Dapur nol" di §12; `guide-list` tanpa angka; strip beranda dirender berpasangan (map ganda) atau dikurangi ke 2; bilah bagian satu spesifikasi 44 px; header 320 dua jalur (QA memutuskan); masukan ukuran maskot (`03-cross-review-creative.md` §3) untuk tabel tunggal D1.15; teks dek identitas beranda |
| **Maskot & Brand** | Arahan gaya di `03-cross-review-creative.md` §4: dua hue merek + netral, tanpa hue ketiga; garis warna lokal + 2 tingkat bayangan bercampur biru tua; cahaya kiri atas; tanpa rona elips; bust dipotong mendatar di pinggang untuk garis tanah; varian di-latar-gelap; viewBox identik antar-state; ≤ 8 KB gzip; glif ketupat untuk header/favicon; lockup Zilla 700 dengan titik "i" = glif; lontar opsional sebagai properti salah satu konsep |
| **Engineer** | Template `civic` + ADR override; ekspor building block base; Zilla Slab (800 → 700); `ChromeView.mascot` (`head`/`bust`/`onDark`); `MascotFigure` netral; section `practice-callout`; lokasi menu `shortcuts`; split CSS per template (penilaian); ≤ 2,5 KB JS |
| **A11y/QA** | Ukur ulang §3.3 di render (termasuk lontar 15,8:1 dan ink-soft 6,9:1 di lontar); posisi tepi atas Intinya 360×640 (target ≈ 497 px); header 320 satu baris; layar pertama beranda (h1 + cari + 4 pintu ≈ 425 px); CLS maskot; diff Dapur/Kabar Tekno = 0 kecuali baris 10 |
| **Design Critic** | Tiga risiko di §9 |
