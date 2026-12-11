# 03 — Cross-review Creative Director (Tahap 4B, Ronde 1 → 2)

- Agent: `redesign-creative-director`, mode `CROSS_REVIEW` · 2026-12-11 · branch `feat/new-ui-ux-redesign`
- Dibaca: `03-critic-review-r1.md` (lengkap), `04-orchestrator-decisions.md` (Ronde 0 + Ronde 1, mengikat), `specimen/README.md` + `specimen/typo-360.png` (dilihat), `02-ux-ia-proposal.md` (§0–§13), `02-mascot-brand-proposal.md` (§0–§2, §8.4–§10), render `mascot/render/konsep-a-laras-bust.png`, mentor `guides/bima-idle.webp` dan `rani-happy.webp`. Kode yang dicek untuk kelayakan matriks: `templates/{base,news,magazine}/src/index.ts`, `packages/template-kit/src/manifest.ts` (`defineTemplate` mendukung `layout`/`views` milik turunan), `docs/adr/005-kontrak-template.md`, `templates/base/src/{TemplateLayout.vue, views/HomeView.vue, views/ArticleView.vue, config.ts, fonts.ts}`, `templates/base/package.json` (exports hanya `.` dan `./manifest`), `tests/template-css.test.ts` (prefiks `.tpl-<key>`).
- Hasil revisi: `02-visual-motion-proposal.md` → **Revisi R2**. Dokumen ini berisi alasan, penyelarasan, dan arahan untuk agent lain.

---

## 0. Ringkasan satu layar

1. **Konsep diganti sudut pandangnya, bukan dibuang.** R1 "Kop & Cap: arsip desa" berbicara dari balik meja kantor (wibawa instansi). R2 **"Map Warga"** berbicara dari sisi warga: map berkas pribadi yang rapi, angka penting distabilo, langkah bernomor seperti karcis antrean. Yang dibuang adalah semua yang meniru otoritas: cap otomatis, stempel bundar di konteks kepercayaan, dan bahasa "kop dinas". Garis ganda tetap ada, tetapi sebagai pemisah editorial.
2. **Ungu dihapus dari palet**, bukan sekadar dibatasi. Warna jenuh merek tinggal dua: **biru tua `#0e2f56` + kuning `#ffc93c`**. Maskot wajib hidup di dalam dua hue ini ditambah warna netral.
3. **Huruf display: Zilla Slab 700 dipertahankan berdasarkan spesimen** (19 baris / 612 px, lawan 21 / 676 px untuk PJS 800 dan Bitter 700). h1 artikel di 360 px turun ke **28 px**, sama dengan ukuran yang dibuktikan spesimen. Asosiasi Mozilla diakui dan dimitigasi. Cadangan resminya PJS 800, bukan Bitter.
4. **Arsitektur mengikuti D1.1.** Template baru `templates/civic` mewarisi base dan meng-override `layout` serta 5 view. Perubahan di base hanya yang aditif/null-safe atau perbaikan a11y global yang disebut namanya. Perkiraan diff screenshot Dapur Nusantara/Kabar Tekno: **nol** pada tangkapan bawaan, kecuali area target sentuh 44 px (A4) yang disebut eksplisit.
5. **Artefak desa-ninja: "Lontar Tugas".** Daun lontar bertali adalah padanan Nusantara untuk gulungan misi desa ninja. Wujudnya wadah ucapan maskot, dan hanya hidup di Akademi, 404, pencarian kosong, dan sapaan beranda. Tidak pernah muncul di artikel.
6. **Maskot di semua slot = kepala atau setengah badan (bust).** Tidak ada slot yang menuntut badan penuh (menutup B1 dari sisi Creative). Aset dimuat lewat `<img>` per state dari media site (D1.3).

---

## 1. Tanggapan per poin kritik

Kode: **T** = terima · **TS** = terima sebagian · **TL** = tolak. Semua yang diterima sudah tercermin di `02-visual-motion-proposal.md` R2. Nomor § di kolom terakhir merujuk ke R2.

### 1.1 BLOCKER

| Poin | Sikap | Alasan & tindakan (§ di R2) |
|---|---|---|
| **B2a** Hapus semua cap otomatis | **T** | Cap "Bersumber resmi" (dari `facts.source`/`.go.id`), "Berkas lengkap", cap mini "Salin", cap 404, cap ketentuan SKD, cap sumber, dan cap di aset medsos dihapus semua. Kritiknya benar: segel yang dipasang algoritme di situs yang sebagian ditulis agent AI adalah klaim kepercayaan yang tidak bisa dipertanggungjawabkan (§2.2 P2, §4.6) |
| **B2b** Verifikasi = field redaksi eksplisit, teks bertanggal, bukan stempel | **T, lebih ketat** | Wujudnya satu baris teks di meta artikel: "Dicek redaksi · 8 Des 2026", biru tua 15 px tebal, tanpa bingkai bundar, tanpa rotasi, tanpa lambang. Field-nya belum ada di model data, jadi statusnya **[N]**. Di Fase 2 tidak ada apa pun yang tampil, dan tidak boleh ada tiruan (§4.6h) |
| **B2c** Tidak ada cap di aset medsos | **T** | Baris kit medsos ditulis ulang (§2.4) |
| **B2d** Kop dinas dilarang; garis ganda boleh | **T** | Header rata kiri: glif + wordmark, tanpa lambang di tengah, tanpa nama "instansi". Istilah "kop surat" dihapus dari narasi. Garis ganda dipakai di 4 tempat sebagai pemisah editorial (§3.6) |
| **B2e** "BeritaKonoha bukan situs pemerintah" di footer + Tentang | **T** | Footer civic punya baris pernyataan tetap. Teksnya dari data site (`settings.labels`), bukan kode bersama, supaya lolos guard nama (§4.9) |
| **B5** Matriks markup vs CSS; satu model maskot; buang view-transition | **T** | Matriks 30 baris di §7: markup `templates/civic` / base sah / CSS-token saja, plus perkiraan diff Dapur/Kabar Tekno per baris. Opsi `edition`, `ornament` (untuk Konoha), `home.intro`, dan opsi tema `mascot` tidak dibutuhkan lagi. Satu sumber maskot: `ChromeView.mascot` (D1.2). `@view-transition` dan M20 dihapus |
| **B1** (bagian Creative) Slot menuntut badan penuh | **T** | `MascotSlot` md/lg badan penuh dihapus. Semua slot = kepala (`head`) atau setengah badan (`bust`). Badan penuh tidak dibutuhkan di Fase 2 (§4.10) |
| **B6** (masukan) Tabel penempatan tunggal | **T** | Pemiliknya UX (D1.15). Masukan ukuran saya ada di §3 di bawah, sudah dipangkas ke batas UX §9 |
| **B7** (bagian Creative) Jalur aset | **T** | `MascotFigure` netral di base hanya merender `<img>` dari `ChromeView.mascot`. Nol `v-html`, nol seni karakter di kode bersama. Ganti state = ganti `src`. Pose memakai viewBox dan titik jangkar yang sama, supaya tidak ada lompatan tata letak (§4.10) |

### 1.2 Wajib revisi Creative (§5.2 Critic)

| # | Poin | Sikap | Alasan & tindakan |
|---|---|---|---|
| 1 | B2 | T | Lihat 1.1 |
| 2 | B5 + buang view-transition | T | Lihat 1.1 |
| 3 | Ungu satu peran; hitung ulang ≤ 2% | **TS → lebih jauh: ungu dihapus** | Untuk satu peran yang Fase 2-nya pun belum tampil ([N]), menyimpan hue ketiga tidak sepadan. Ungu juga warna konvensi **tautan yang sudah dikunjungi**, sehingga teks "Dicek redaksi" berwarna ungu bisa dibaca sebagai tautan lama. Label rubrik ledger, eyebrow, checkbox, dan garis catatan sekarang memakai `--cv-ink-soft`/`--cv-primary`. Piksel ungu = 0% (§3.3) |
| 4 | Cap maksimal 2 konteks | **T, jadi 1 konteks** | Cap bundar hanya di **lembar hasil latihan** bila skor di atas ambang, bertuliskan "Latihan · di atas ambang". Konteksnya permainan, bukan klaim kepercayaan. "Dicek redaksi" berupa teks, bukan cap (§2.3, §4.8) |
| 5 | Hapus nomor karcis urusan cepat dan "Urusan paling dicari" | T | Urusan cepat menjadi **tab stabilo** tanpa nomor (bukan pill, bukan karcis). Karcis bertakik hanya untuk langkah berurutan (D1.7). "Panduan pilihan redaksi" ditampilkan sebagai ledger indeks **tanpa angka** (§4.3, §4.4) |
| 6 | Spesimen Zilla/Bitter/PJS; akui Mozilla | **T metode; hasilnya mempertahankan Zilla** | Bukti `typo-360.png`: Zilla 19 baris / 612 px, PJS 800 dan Bitter 700 masing-masing 21 / 676 px, Fraunces 23 / 740 px. Penghematan muncul di PIP (5 lawan 6 baris) dan BPJS TK (4 lawan 5). Saya akui sebagian keunggulan ini berasal dari x-height Zilla yang lebih kecil, jadi pada px yang sama Zilla tampak sedikit lebih kecil. Namun anggaran layar pertama diukur dalam px, dan di situlah Zilla menang. Biaya: +14,2 KB preload. Asosiasi Mozilla: lisensi OFL sah. Pengenalan oleh pembaca sasaran (warga pencari bansos/CPNS) saya nilai rendah, tetapi tetap dimitigasi: wordmark tidak memakai Zilla mentah (titik "i" diganti glif ketupat), tidak memakai Zilla Highlight, dan tidak memakai gaya huruf kecil semua. **D1.18 terpenuhi: Zilla mengalahkan keduanya pada spesimen.** Bila pemilik tetap menolak karena asosiasi merek, cadangannya **PJS 800** (Bitter tidak lebih hemat baris daripada PJS dan 6,7 KB lebih berat) (§3.5) |
| 7 | Satu artefak desa-ninja di Akademi/404/sapaan | T | **Lontar Tugas** (§2.5). Satu bentuk, satu fungsi (wadah ucapan maskot), empat konteks, nol di artikel |
| 8 | Hapus M19; M4 statis; M13 tidak di atas lipatan | T | M19 dihapus (rotasi sorotan mentor hilang, ikut UX L2). M4 menjadi garis statis + label "Mencari…". M13 hanya untuk slot di bawah lipatan, sekali per halaman. Slot di atas lipatan (beranda desktop, 404) statis (§6) |
| 9 | Checklist + block note → [N] | T | Checklist, `note`, "Berkas lengkap", dan M11/M12 keluar dari Fase 2. Saat kelak dibangun pun, selesai mencentang = teks "Semua sudah dicentang", bukan cap (§4.6) |
| 10 | "Bagikan ringkasan WA" keluar dari Intinya | T | Tidak ada aksi di dalam Intinya (D1.8) |
| 11 | 404 tanpa path mentah | T | Ikut UX §8.3 |
| 12 | Palet gelap keluar dari Fase 2 | T | §3.4 R1 dihapus seluruhnya dari dokumen. Tidak dipindah ke lampiran |

### 1.3 Temuan scorecard & §3 lain yang menyangkut Creative

| Temuan | Sikap | Tindakan |
|---|---|---|
| #3 "Dunia ninja nyaris hilang" | T | Lontar Tugas + band Akademi sebagai satu-satunya band biru tua di beranda + maskot yang bicara lewat lontar |
| #7 "Di 360 semua runtuh jadi satu kolom" | T | Daftar gestur khusus 360 ditambahkan (§5.0): dek display di beranda, tab stabilo 2 kolom, ledger dengan keyFact berstabilo, tab map selebar teks, lead full-bleed dengan judul menggantung 16 px di bawah tepi gambar, lontar di sapaan |
| #11 Perforasi di mana-mana | T | Perforasi tinggal 2 tempat: slot iklan dan sambungan kartu ujian. Perforasi antar-langkah dihapus |
| #6 "Papan pembuka desktop 176–200 px eager" | T | Bust 120 px, statis, `loading="lazy"` dengan ruang dipesan, tidak menjadi elemen LCP |
| §3.2 `PublicPage.vue` membaca `edition` | T | Dihapus. `apps/web` hanya mendaftarkan template di registry (wiring), tidak membaca opsi apa pun |
| §3.4 `color.seal` di `baseTokenSchema` | T | Hilang dengan sendirinya karena ungu dihapus. Token civic hidup sebagai variabel CSS L2 `--cv-*` (D1.4) |
| §3.5 Empat bendera silang | T | Nol bendera baru. Konoha memilih template `civic`, dan perilaku civic tidak bisa dimatikan sebagian |
| §3.7 Bobot unduhan site lain | **TS** | Font tidak terunduh oleh site lain (browser hanya mengunduh family yang dipakai). Tetapi CSS civic (±4 KB gzip) **ikut terbundel ke semua site** selama registry template mengimpor semua template secara statis (`apps/web/app/templates.ts`). Ini dicatat sebagai biaya nyata. Rekomendasi untuk Engineer: CSS per template di-split lewat import dinamis layout (Tahap 5 menilai kelayakannya) |
| "Zilla = 'khas' yang dipinjam" | **TL sebagian** | Asal foundry tidak terlihat oleh pembaca. Kekhasan lahir dari kombinasi slab + isi sans + stabilo + glif ketupat, bukan dari paspor hurufnya. Kekhawatiran yang sah (asosiasi merek) sudah dimitigasi di #6 |

### 1.4 Bentrokan K yang menyangkut Creative

| K | Putusan Critic | Sikap Creative R2 |
|---|---|---|
| K1 | Ungu satu peran; maskot tanpa hue jenuh keempat | Lebih ketat: ungu dihapus; maskot = dua hue merek + netral (§4 dokumen ini) |
| K2 | Ukuran maskot | Dipangkas ke batas UX §9 (lihat §3) |
| K5 | Satu model opsi | Template `civic`, nol opsi baru |
| K6 | h1 = nama site, dek `<p>` besar | T. h1 tampil kecil (15 px tebal) di atas dek display 24/40 px |
| K7 | Urusan cepat tanpa nomor | T |
| K8 | Hapus rotasi | T |
| K9 | Tanpa kedip di luar arena | T. Di dalam arena pun maskot tidak berkedip berulang, cukup ganti state |
| K10 | Jalur aset | `<img>` statis per state (D1.3) |
| K11 | Lockup di kop putih | Spesifikasi uji di §4.4 dokumen ini. Header biru tua disiapkan sebagai cadangan tanpa perubahan markup |
| K12 | Leksikon | "Arsip", "Berkas tidak ditemukan", "Bersumber resmi", "Berkas lengkap" dihapus dari UI. "Shinobi" tidak dipakai |
| K14 | Bagikan di Intinya | Dihapus. Kolom pinggir desktop tetap memuat Bagikan |

---

## 2. Penyelarasan Design System & layout dengan IA UX

UX tetap pemilik struktur dan label. Kolom "Minta UX" berisi hal yang perlu UX ubah di R2-nya agar kedua dokumen tidak bertabrakan.

| Topik | UX R1 | Creative R2 | Minta UX |
|---|---|---|---|
| Model opsi h1 beranda | Opsi `home.intro` di base/news | Tidak perlu opsi. **Base** selalu merender `<h1>` nama site visually-hidden (perbaikan a11y untuk semua site, visual nol). **Civic** `HomeView` merender h1 terlihat + dek | Hapus `home.intro` dari §3.2/§12; ganti dengan "h1 tersembunyi di base, h1 terlihat di civic" |
| Perubahan artikel (hapus pill rubrik, Bagikan tunggal, Langkah berikutnya, TOC terbuka) | Di base/news, sehingga Dapur ikut berubah (§12) | Semua di `ArticleView` milik civic. Dapur **tidak berubah**. `renderingRules` hanya diperbarui di `agent-spec.json` Konoha | Pindahkan baris-baris itu di §12 ke "civic, dampak Dapur nol" |
| 404 & cari kosong bersaran | Base, Dapur ikut berubah (perbaikan bersama) | View civic. Base hanya menerima perbaikan `homeHref` (visual nol). Saran di 404 Dapur = keputusan terpisah dengan diff ≠ 0 | Tandai sebagai [P] terpisah, bukan bawaan Fase 2 |
| Bentuk "Urusan cepat" | Chip tautan, bukan pill, ≥ 48 px | **Tab stabilo**: kotak 52 px, sudut 2 px, blok kuning 6 px di tepi kiri, label 17 px tebal, "›" di kanan. Grid 2 kolom di 360, 4 kolom di ≥ 1000 | Tidak ada; cocok dengan syarat UX |
| Beranda [6]–[8] tiga strip | Tiga `category-strip` | Pola tetap sama tipe section-nya (ADR-008), tetapi `HomeView` civic **merender strip berpasangan sebagai "map ganda"**: ≥ 1000 px dua rubrik berdampingan (kiri lead bergambar + 3 baris, kanan 5 baris tanpa gambar); 360 px strip pertama lead + 3 baris, strip kedua daftar ringkas tanpa gambar. Strip ketiga (bila ada) = strip ringkas | Kurangi menjadi 2 strip atau terima rendering berpasangan ini |
| `guide-list` "Panduan pilihan redaksi" | Daftar bernomor + keyFact | Ledger indeks **tanpa angka** (angka = klaim urutan, D1.7) | Ganti "daftar bernomor" → "daftar" |
| `practice-callout` | Section baru di base | Didukung. Wujud civic: **band Akademi** biru tua, satu-satunya band gelap di beranda | Tidak ada |
| Header 320 | Ikon 44 px di < 360 | Jalur utama: teks "Cari"/"Menu" muat satu baris (hitungan 280 px dengan wordmark Zilla 17 px). Ikon 44 px = cadangan. **QA memutuskan dari render** | Tulis sebagai dua jalur, sesuai Critic §5.2 UX #6 |
| Bilah bagian artikel HP | 40 px isi + 44 px area sentuh | Satu spesifikasi: **tinggi 44 px** (isi sekaligus area sentuh), garis progres 3 px di tepi bawah (di dalam 44 px), muncul setelah h1 lewat, hilang saat menggulir ke atas dekat puncak. `scroll-padding-top: 52px` | Pakai angka ini |
| Layar pertama artikel 360 | h1 + tepi atas Intinya ≤ 640 px | Hitungan R2: header 107 + breadcrumb 40 + h1 5 baris × 28/1,15 (161) + dek 3 baris (81) + meta 44 + jarak 64 = **±497 px**. Intinya mulai ±500 px | QA ukur |
| Maskot di artikel | Hanya "Langkah berikutnya", ≤ 56 px | Sama. Kepala 56 px + teks biasa (**tanpa lontar**; lontar tidak masuk artikel) | — |
| Kosakata | Shinobi terima terbatas | Ikut D1.16: tidak dipakai. "Akademi" hanya eyebrow arena/band | Sudah diputuskan D1.16 |
| Fokus 3 px | Dua warna (gelap + halo terang) | Sama: `outline 3px` biru tua + `box-shadow 0 0 0 5px #fff`. Di latar biru tua: kuning | — |

---

## 3. Masukan ukuran maskot untuk tabel tunggal (UX memegang, D1.15)

Semua nilai ≤ batas UX §9 di 360 px. Untuk desktop UX belum punya batas; usulan saya maksimal 1,5× nilai HP.

| Tempat | 360 | 1280 | Aset | State | Gerak | Lontar? |
|---|---|---|---|---|---|---|
| Beranda, sapaan (setelah tab stabilo) | bust 72 | bust 120 | `bust` | `welcoming` | Statis (dekat/atas lipatan) | Ya |
| Beranda, band Akademi | 4 mentor 56 (WebP yang ada) | mentor 96 | mentor | — | Statis | Tidak |
| Artikel, "Langkah berikutnya" | kepala 56 | kepala 56 | `head` | `teaching`; `serious` di bansos | Masuk sekali ≤ 260 ms (bawah lipatan) | **Tidak** |
| Cari kosong | bust 96 | bust 144 | `bust` | `thinking` | Statis | Ya |
| 404 | bust 96 | bust 144 | `bust` | `confused` | Statis | Ya |
| Arena menu, host | bust 72 | bust 120 | `bust` | `welcoming` | Statis | Ya |
| Arena hasil | bust 96 | bust 144 | `bust` | `celebrating` / `serious` | Masuk sekali ≤ 260 ms | Ya |
| Header, footer, favicon | glif 28 / 24 | glif 40 / 24 | glif (D1.12) | — | — | — |

Catatan: kategori, pencarian berhasil, berita politik/bencana/duka, dan halaman kebijakan **tanpa maskot**, sesuai UX §9.

---

## 4. Arahan gaya untuk maskot revisi (dibaca Mascot di ronde berikutnya)

Tujuannya agar ketiga konsep revisi (D1.9) tampak lahir dari sistem yang sama dengan situs dan mentor, bukan stiker tempelan. Desain karakter tetap wewenang Mascot. Yang di bawah ini adalah **batas sistem**, bukan selera.

### 4.1 Palet: dua hue merek + netral, tanpa hue jenuh ketiga

| Kelompok | Boleh | Catatan |
|---|---|---|
| Hue merek 1 | Keluarga biru tua: `#0e2f56`, bayangan `#0a2140`, terang `#2b4f7d` | Busana utama, tali, garis lokal di bidang gelap |
| Hue merek 2 | Keluarga kuning: `#ffc93c`, bayangan `#d9a521`, pucat `#fff0c8` (= warna lontar) | Aksen kecil: bros glif, simpul, lipatan kain. **Maksimal ±12% luas figur** agar kuning tetap terasa "stabilo", bukan warna baju |
| Netral | Kulit sawo matang (rentang A–C R1 boleh), rambut arang/hitam kebiruan, putih kertas `#ffffff`/`#fff7e4`, abu ikat `#5b5e6e` | Rambut sebaiknya didorong ke **arang kebiruan** (mis. `#1f2538`) agar bayangannya bisa memakai biru tua |
| **Dilarang** | Ungu, marun, jingga, hijau, toska, merah jenuh, gradien apa pun | Hijau/cokelat/toska/abu sudah menjadi warna empat mentor (`--pc`). Bila maskot memakainya, hierarki "pemimpin vs tim" kabur. Merah dan hijau juga sudah bermakna salah/benar di arena. Konsep berkerudung (bila tetap salah satu dari 3) memakai kerudung **biru tua**, bukan marun |

Uji wajib: render figur dalam grayscale. Siluet dan wajah harus tetap terbaca tanpa bantuan warna (pelajaran dari 16 px R1).

### 4.2 Garis, bayangan, cahaya (mengikuti D1.13)

- **Tanpa garis hitam seragam.** Garis luar = warna lokal bidang itu digelapkan ±35% (kulit → cokelat hangat, biru tua → `#081a31`, kuning → `#b8860b`). Tebal 1,2–1,5% sisi kanvas, ujung bulat. Di detail wajah garis boleh lebih tipis (0,8%).
- **Dua tingkat bayangan cel**, keduanya bercampur biru tua (bukan hitam): bayangan 1 = warna dasar dicampur `#0e2f56` 18%, bayangan 2 = 32%. Inilah benang ke Design System. Bayangan figur memakai tinta yang sama dengan teks dan garis situs.
- **Cahaya dari kiri atas**, sama dengan arah cahaya render mentor (sorot di dahi dan pipi kiri mentor). Satu sorot terang (warna dasar + putih 25%) hanya di rambut dan bahu. Tanpa kilau mengilap, tanpa sparkle.
- **Pipi merona:** hapus elips rona (ciri avatar-maker, Critic §4.1). Bila perlu kehangatan, gunakan bayangan cel 1 yang sedikit lebih hangat di tulang pipi.
- **Tanpa bayangan jatuh** (drop shadow) di luar figur, kecuali satu elips tanah datar biru tua 10% untuk pose berdiri bila kelak ada.

### 4.3 Bingkai dan cara figur duduk di halaman

| Konteks | Bingkai | Aturan |
|---|---|---|
| Ikon ≥ 48 px, avatar medsos | **Ubin biru tua + cakram kuning** (dipertahankan, Critic §6) | Kepala saja. Wajah tidak menyentuh cakram langsung (kontras kulit–kuning 1,13:1); bingkai dengan rambut atau penutup kepala |
| Ikon 16–32 px, header, favicon | **Glif** satu bentuk (D1.12, arah ketupat anyaman) | Glif biru tua di ubin kuning atau kuning di ubin biru tua. Anyaman (garis silang) hanya muncul ≥ 48 px. Di 16–32 px: satu bentuk ketupat padat + satu garis dalam |
| Bust di halaman (beranda, 404, cari kosong, arena) | **Tanpa cakram, tanpa lingkaran latar** | Figur dipotong **mendatar di pinggang**, dan tepi bawahnya duduk tepat di atas **garis tanah** situs (2 px biru tua). Tepi potong harus lurus dan berada di baris piksel terbawah viewBox supaya menempel ke garis tanpa celah |
| Bust di latar biru tua (band Akademi, footer) | Varian **"di-latar-gelap"** | Tambah garis luar kertas `#fff7e4` 1,5% sisi kanvas di sekeliling siluet, karena rambut gelap di atas biru tua hanya 1,13:1. Penamaan varian mengikuti latar, sama seperti lockup |

### 4.4 Lockup header (D1.17: bukti render wajib)

Mascot perlu merender, di 360 dan 1280, **latar putih**:
`[glif 28/40 dalam ubin biru tua] + wordmark "Berita Konoha" Zilla Slab 700, 17/22 px, biru tua`. Titik huruf "i" pada "Berita" diganti glif ketupat kuning bergaris biru tua. Ini satu-satunya modifikasi wordmark, sekaligus pembeda dari wordmark Mozilla. Lebar wordmark di 17 px harus ≤ 124 px agar hitungan header 320 (280 px) bertahan. Varian cadangan untuk header biru tua: wordmark putih + ubin biru tua bertepi kuning 1 px.

### 4.5 Lontar Tugas: artefak bersama (spesifikasi di R2 §2.5)

- Situs memakai lontar sebagai **wadah ucapan maskot**. Tali biru tua dari lubang kiri lontar mengarah ke figur, menggantikan ekor balon komik.
- **Usulan, bukan kewajiban:** salah satu dari tiga konsep boleh memakai lontar sebagai properti tangan (penanda desa-ninja B3). Bila dipakai, bentuknya wajib sama dengan lontar situs: bilah memanjang rasio ±1:6, ujung dipotong serong kecil, dua lubang tali, warna `#fff0c8` dengan rusuk tipis biru tua 10%. **Tanpa aksara** (Bali, Jawa, Jepang, atau tiruan apa pun) di permukaannya. Konsep lain wajib punya penanda desa-ninja sendiri (D1.9: tiga konsep harus berbeda).
- Lontar tidak boleh digambar sebagai gulungan kertas (makimono) karena itu trope ninja yang paling dekat dengan IP rujukan.

### 4.6 Ekspor untuk `MascotFigure`

- Satu file per state per aset: `bust/{state}.svg` + `bust/{state}.webp`, `head/{state}.svg` + `.webp`. **Semua state satu aset memakai viewBox dan titik jangkar yang identik** (bust: tepi bawah = baris terakhir, pusat badan di x tengah). Tujuannya agar ganti `src` tidak menggeser apa pun.
- Anggaran D1.3: bust ≤ 8 KB gzip per file SVG. Tanpa `<text>`, tanpa font tertanam, tanpa `<filter>`, tanpa gradien.
- Ekspresi: tanpa efek bintang/kilau yang ditabur, tanpa putaran. `happy` dengan mulut tertutup atau terbuka sedikit (Critic m11). `celebrating` boleh menambah satu properti statis (mis. tangan terangkat memegang lontar), bukan partikel.

---

## 5. Hal yang perlu diputuskan Orkestrator / pemilik

1. **Zilla Slab vs asosiasi Mozilla** [P]: rekomendasi saya pertahankan Zilla (bukti spesimen). Bila ditolak, PJS 800.
2. **ADR override komponen untuk `templates/civic`** (ADR-005 §2 mewajibkan ADR untuk setiap override): layout + 5 view (`home`, `article`, `category`, `search`, `not-found`). `page` (termasuk arena) **tidak** di-override.
3. **Ekspor komponen base** untuk dipakai ulang oleh view civic (`BlockRenderer`, `SmartImage`, `BreadcrumbNav`, `AdSlot`, `ArticleReferences`, `ImageCredit`, `TitleText`, `ShareButtons`, `PaginationNav`, `MenuTree`, kunci `chrome`). Saat ini `package.json` base hanya mengekspor `.` dan `./manifest`. Ekspor aditif ini tidak mengubah DOM site lain.
4. **Target sentuh 44 px (A4) di base**: satu-satunya perubahan visual pada Dapur/Kabar Tekno. Bisa dipilih (a) masuk Fase 2 sebagai perbaikan a11y global, atau (b) civic saja dan base menyusul. Rekomendasi: (a), dengan screenshot diff yang disetujui.
5. **Lontar: sensitivitas budaya** (lontar juga memuat naskah suci di Bali). Mitigasinya: tanpa aksara, tanpa simbol keagamaan, hanya bentuk benda. Cadangan bila ditolak: "papan tugas kayu bertali" dengan spesifikasi wadah yang sama.
6. **Pindah template Konoha** `news` → `civic` di `site_themes` adalah langkah produksi terpisah dari deploy, dengan rollback = kembalikan `template_key` ke `news`.
