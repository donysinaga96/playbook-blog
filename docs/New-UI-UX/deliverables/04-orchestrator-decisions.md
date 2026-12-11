# 04 — Keputusan Orkestrator

Keputusan dicatat per ronde. Kriteria arbitrase: UX, konsistensi brand, kelayakan teknis, performa HP, aksesibilitas, tujuan bisnis. Semua keputusan di sini tetap tunduk pada persetujuan pemilik proyek di Hard Gate.

## Ronde 0 — Batasan sebelum Tahap 2–3 (menjawab `01-mascot-brand-audit.md` §10)

| # | Pertanyaan | Keputusan | Alasan |
|---|---|---|---|
| D0.1 | Boleh merender ulang 4 mentor chibi? | **Aset WebP mentor dibekukan** di redesign ini (tidak ada pipeline render 3D di sesi ini). Boleh: perbaikan rig/CSS (mis. wajah tetap tersenyum saat `sad`/`think`, "wave" yang tidak melambai) dan penyelarasan bingkai/warna di sekitarnya. Render ulang (pelat ikat kepala tanpa logam) dicatat sebagai **usulan lanjutan**, bukan bagian Fase 2. | Kelayakan teknis; hindari placeholder; risiko *trade dress* dimitigasi lewat maskot Hokage yang tanpa pelat dahi. |
| D0.2 | Gaya master Hokage: 3D atau vektor? | **Master = SVG vektor modular berlapis** (datar-bervolume, bayangan cel 1–2 tingkat) yang selaras proporsi & palet mentor chibi. Render 3D hanya turunan opsional di masa depan. | Harus terbaca di 16px, bisa berekspresi lewat lapisan, dibangun Engineer tanpa aset eksternal, ringan untuk HP. |
| D0.3 | Pemakaian istilah "Hokage" | **Gelar informal saja**, tidak pernah nama karakter, nama produk, atau calon merek dagang. Maskot punya nama orisinal sendiri; handle/medsos memakai nama karakter + BeritaKonoha. Di UI dipakai hemat (mis. satu label blok editorial); proposal boleh mengusulkan padanan Indonesia (mis. "Kepala Desa", "Pemimpin Redaksi"). | Risiko IP (istilah berasal dari Naruto); kredibilitas informasi publik. |
| D0.4 | `defaultOgImageId` produksi | Dicek 2026-12-11: Beranda produksi **tidak mengirim `og:image`/`twitter:image` sama sekali**; hanya `<link rel="icon" href="/media/beritakonoha/brand/ikon.svg">`. Tidak ada apple-touch-icon/manifest. | Peluang: OG default + tangga ikon wajib masuk spesifikasi maskot-sebagai-ikon. |
| D0.5 | Rute pencarian | Rute aktual `/search` (bukan `/cari`). URL lama dipertahankan kecuali ada redirect 301 yang dirancang. | SEO. |

## Ronde 1 — Arbitrase setelah `03-critic-review-r1.md` (sebelum Ronde 4B)

Putusan Critic §2 (K1–K14) diterima kecuali disebut lain. Yang di bawah ini mengikat ketiga desainer pada revisi 4B.

### Arsitektur (B5, B7, K5, K10)
| # | Keputusan | Alasan |
|---|---|---|
| D1.1 | **Tidak ada "edition civic" di dalam `templates/news`.** Perubahan markup khas redesign masuk ke **template baru bernama netral `templates/civic`** yang mewarisi `templates/base` lewat kontrak ADR-005/008 dan hanya dipakai site beritakonoha. `templates/news` & Dapur Nusantara tidak berubah. Perubahan di `templates/base` hanya untuk perbaikan yang sah untuk semua site (a11y global: fokus 3 px, h1 beranda opt-in, perbaikan mood mentor) dan wajib tercantum di matriks dampak. | Masuk lewat pintu depan (Critic §3.1); dua jalur `v-if` per komponen dihindari; nama netral lolos guard multisite. Kelayakan dikonfirmasi Engineer di Tahap 5. |
| D1.2 | **Satu sumber kebenaran maskot: `ChromeView.mascot`** dari data/media site (null untuk site lain). Tidak ada opsi tema `mascot`. `apps/web` tidak membaca opsi template; `@view-transition` dibuang dari Fase 2. | ADR-005; matriks kombinasi bendera hilang. |
| D1.3 | **Jalur aset maskot:** master SVG berlapis (rig) adalah **sumber desain**, diekspor menjadi **file statis per state/pose** (SVG teroptimasi, fallback WebP) di media site. Komponen generik di template memuat via `<img>` (nol `v-html`, nol seni karakter di kode bersama). Di arena, ganti state = ganti `src` (pra-muat state yang dipakai). Anggaran: ≤ 8 KB gzip per file bust, ≤ 14 KB per badan penuh. Tanpa kedip/loop di luar arena. | Tidak butuh `v-html`; seni satu site tidak dibundel ke site lain (Critic §3.3); state tetap tajam di semua ukuran. |
| D1.4 | `color.seal` / token khusus tidak masuk `baseTokenSchema`; token baru hidup di manifest `templates/civic`. | Critic §3.4. |

### Konten & kredibilitas (B2, K1, K4, K7, K14)
| # | Keputusan |
|---|---|
| D1.5 | Semua cap/segel otomatis dihapus. Tanda verifikasi hanya dari field redaksi eksplisit, berupa **teks bertanggal** ("Dicek redaksi · 8 Des 2026"), bukan stempel bundar berlambang. Tidak ada cap di aset medsos. Kop dinas (lambang + nama instansi di tengah) dilarang; garis ganda sebagai pemisah editorial boleh. Footer + halaman Tentang memuat "BeritaKonoha bukan situs pemerintah." |
| D1.6 | Ungu (bila dipertahankan) hanya untuk satu peran: tanda verifikasi editorial. Motif cap maksimal 2 konteks di seluruh situs (hasil latihan + tanda dicek redaksi). |
| D1.7 | "Urusan cepat" tanpa nomor/peringkat. Karcis bertakik hanya untuk langkah berurutan. |
| D1.8 | Block `note`, `checklist` interaktif, dan perubahan urutan render artikel = **[N] (nanti)**, di luar Fase 2. Tidak ada aksi di dalam Intinya. |

### Maskot (B1, B3, B4, K2, K3, K9, K13)
| # | Keputusan | Alasan |
|---|---|---|
| D1.9 | **Ronde revisi tetap menghasilkan 3 konsep** (bukan 1+1 seperti saran Critic §4.3), karena pemilik proyek secara eksplisit meminta 3 konsep untuk dipilih. Ketiganya wajib memenuhi B3: konstruksi wajah masing-masing berbeda, penanda usia nyata, postur + tangan, satu penanda desa-ninja orisinal, uji siluet. Mascot memberi peringkat dan rekomendasi. | Permintaan pemilik. |
| D1.10 | Konsep berkerudung tidak dijadikan **rekomendasi utama** (Critic §4.2 B, sensitivitas pada situs yang memuat politik + konten jenaka), tetapi boleh tetap menjadi salah satu dari 3 pilihan bila direvisi; keputusan akhir milik pemilik. | Pemilik berhak melihat opsi terkuat secara siluet. |
| D1.11 | Maskot tidak memegang jabatan redaksi nyata. Gelar lore (mis. "Kepala Desa"). Blok editorial = "Catatan Redaksi" yang ditandatangani tim nyata. | Transparansi redaksi. |
| D1.12 | Tangga ikon dua jalur: **16–32 px = glif** (lambang satu bentuk, lolos grayscale), **≥ 48 px = wajah** dalam bingkai ubin biru tua + cakram kuning (dipertahankan). Lambang ✦ sparkle ditinggalkan kecuali render 16/32 membuktikan tidak terbaca "AI sparkle"; arah yang dianjurkan: ketupat anyaman. | Critic §4.1, §7.3. |
| D1.13 | Gaya: wajib diuji terhadap mentor 3D — arah "tanpa garis hitam tebal / garis berwarna lokal + 2 tingkat bayangan", proporsi badan 2,4–2,6 kepala. Orkestrator merender komposit maskot + 4 mentor (B4). | Keselarasan semesta. |
| D1.14 | Gerak maskot di luar arena: statis, maksimal satu animasi masuk ≤ 260 ms, tidak di atas lipatan. Rotasi sorotan mentor dihapus (K8). Tidak ada kedip loop (K9). | UX + performa. |

### Kepemilikan dokumen tunggal (B6, K6, K11, K12)
| # | Keputusan |
|---|---|
| D1.15 | **UX Architect** memegang draf tabel tunggal: penempatan maskot (halaman × ukuran 360/1280 × state × aset × gerak) dan leksikon. Default = batas UX §9. Mascot & Creative memberi masukan di `03-cross-review-notes.md`. |
| D1.16 | h1 beranda = nama site; pernyataan identitas = dek `<p>`. Shinobi tidak dipakai; "arsip" hanya kata konsep internal; "Hokage" bukan label UI. |
| D1.17 | Header: arah kop putih diterima **bersyarat** bukti render lockup di latar putih (ubin biru tua terlihat) + wordmark yang cocok dengan huruf display. |
| D1.18 | Huruf display: Zilla Slab hanya dipertahankan bila spesimen render 360 px (disiapkan Orkestrator) mengalahkan PJS 800 dan Bitter 700; tanpa bukti, PJS dipertahankan. |

### Gerbang regresi (B8)
D1.19 — Dicatat sebagai **Milestone 0** wajib di `IMPLEMENTATION-ROADMAP.md`: guard `multisite-names` hijau (keputusan pemilik: kecualikan `.claude/agents/` & `docs/` atau ganti penamaan), baseline screenshot Dapur Nusantara & Kabar Tekno 360/1280, dan rekonsiliasi `site_themes` produksi. Tidak dikerjakan di Fase 1 (Hard Gate).

## Ronde 2 — Arbitrase 4C (setelah `03-cross-review-notes.md` + `03-orchestrator-render-check-r2.md`)

Item bertanda **[P]** tetap diajukan ke pemilik di Hard Gate dengan *default* di bawah ini; FINAL-SPEC ditulis dengan default tersebut.

| # | Isu | Keputusan / default | Kriteria |
|---|---|---|---|
| D2.1 | Gelar lore maskot "Kepala Desa" (jabatan pemerintahan nyata) | **Diganti "Tetua Desa"** — jelas fiksi, tidak ada padanan jabatan resmi. Gelar hanya tampil di arena & halaman Tentang dengan keterangan "tokoh fiksi". Di tempat lain cukup nama ("Bu Galuh"). Membatalkan contoh "Kepala Desa" di D1.11. | Kredibilitas, D1.5 |
| D2.2 | Huruf display | **Zilla Slab 700** (menang spesimen: 19 vs 21 baris). Asosiasi Mozilla dinilai kecil bagi pembaca Indonesia; lisensi OFL. Cadangan PJS 800. **[P]** konfirmasi. | Bukti render, performa baca 360 |
| D2.3 | Wordmark lockup | Wordmark **digambar ulang memakai Zilla Slab 700** (outline path) agar senada dengan judul (K11). Lockup R2 bulat ditolak. Header 360 memakai **glif + wordmark**; ubin wajah hanya ≥ 48 px di luar header. | Konsistensi brand |
| D2.4 | ADR untuk `templates/civic` | Diterima: ADR baru (override layout + view `home`, `article`, `category`, `search`, `not-found`; `page`/arena tidak di-override) ditulis di **Milestone 0**. Ekspor aditif komponen base diterima (tidak mengubah DOM site lain). Kelayakan dikonfirmasi Engineer. | ADR-005 |
| D2.5 | Target sentuh 44 px di `templates/base` | Masuk Fase 2 sebagai perbaikan a11y global (opsi a), dengan screenshot diff Dapur/Kabar Tekno yang **ditunjukkan ke pemilik** sebelum merge. **[P]** | A11y |
| D2.6 | Wadah ucapan desa-ninja | Bentuk **"gulungan/papan tugas" generik** (tanpa aksara, tanpa simbol keagamaan); nama "lontar" tidak dipakai di UI maupun dokumen publik. | Sensitivitas budaya |
| D2.7 | Teks khusus Konoha | Lewat opsi `copy.*` di manifest `templates/civic` (core `settings.labels` hanya 4 kunci). | ADR-005 |
| D2.8 | Konten bergantung waktu | Tanggal di header **dihapus**; sapaan maskot **tidak** berdasarkan jam (cache CDN). | Benar di bawah cache |
| D2.9 | Bobot CSS untuk site lain | Delta CSS yang terunduh Dapur Nusantara **≤ 4 KB gz**; bila lebih, CSS dipisah per template (mekanisme diverifikasi Engineer). | Performa HP |
| D2.10 | Pencarian longgar (mengubah hasil semua site) | **Tidak** masuk Fase 2 default; diajukan **[P]**. Pencarian kosong civic tetap mendapat saran (Urusan cepat, rubrik). | Multi-site aman |
| D2.11 | Perbaikan bersama base (h1 visually-hidden, saran 404/cari kosong untuk Dapur) | MR terpisah opt-in **[P]**; Fase 2 default hanya civic. | Multi-site aman |
| D2.12 | Usulan IA ke pemilik | Diajukan apa adanya, default = **tidak berubah** kecuali disetujui: hapus "Beranda" dari baris HP; label "Info CPNS"/"Bansos"/"Dokumen & Surat Pribadi"; hapus strip "Panduan Layanan"; dek beranda versi 2 baris. **[P]** | Urutan menu milik pemilik (5fce44d) |
| D2.13 | Konsep A — uban pelipis terbaca headset | Wajib diperbaiki sebelum lock bila A dipilih: uban jadi helai/sapuan di garis rambut, bukan pita vertikal di depan telinga; uji ulang ikon 48/180. | Render R2 #4 |
| D2.14 | Gaya maskot vs mentor 3D | Diserahkan ke Critic Ronde 2. Posisi Orkestrator: proporsi dewasa (±3 kepala) **diterima** sebagai penanda hierarki pemimpin; yang harus selaras adalah palet, bentuk mata/tangan, dan bingkai — bukan proporsi. | Brand + lore |
| D2.15 | Pindah template BeritaKonoha `news` → `civic` | Langkah produksi terpisah dari deploy (ubah `site_themes.template_key`), rollback = kembali ke `news`. Masuk roadmap. | Risiko deploy |
| D2.16 | Header < 360 px | Render `specimen/lockup-360.png`: di 320 px tombol teks memotong wordmark → **tombol ikon 44 px (dengan label aksesibel) di < 360 px** menjadi jalur utama, bukan cadangan. | Bukti render |

## Ronde 3 — Arbitrase atas `IMPLEMENTATION-ROADMAP.md` §10 (Tahap 5)

| # | Isu Engineer | Keputusan |
|---|---|---|
| D3.1 | K1 — T3 tidak lengkap | T3 ditambah **C-5** (`menuLocations` dari manifest template aktif per request + admin menus; wajib) dan **C-22** (link ikon/apple-touch/manifest/theme-color + route `manifest.webmanifest`, **hanya dipancarkan bila site punya `brand.json`** → 0 diff di Dapur). **C-23** JSON-LD `Organization`/`BreadcrumbList`/`publisher.logo`: hanya untuk site ber-`brand.json` (opt-in data). **C-18** ditunda: `SearchView.total` dan `CategoryView.featured` **[N]** (cari tanpa angka total, kategori tanpa sorotan); `PracticeView.reading` & ringkasan `practice` untuk jembatan arena tetap masuk (aditif, hanya terisi bila site punya halaman practice). |
| D3.2 | K2 — C-17 terbalik | **C-17 dihapus.** Dedup antar-section sudah selalu aktif di core; rubrik berpasangan tidak butuh duplikasi. Tidak ada prop baru. |
| D3.3 | K3 — jalur data maskot | **Jalur B**: `brand.json` per site (serverAssets) + skrip VPS; `ChromeView.mascot` diisi pipeline server (middleware) dari data site. Kontrak data tidak berubah. Tanpa perubahan upload admin, tanpa tulis DB dari laptop. |
| D3.4 | K4 — mood mentor | **Perbaikan parsial diterima**: saat salah/berpikir, pose `happy` tidak dipakai; postur/efek lebih tegas; teks umpan balik tetap jelas. Kalimat spec "wajah tidak lagi tersenyum" diganti. Render ulang mentor tetap [N]. |
| D3.5 | K5 — Zilla tanpa 800 | Diterima dengan pengecualian 800→700 di `fonts.ts` dan versi `@fontsource/zilla-slab` dipin. Zilla muncul di dropdown font admin semua site = opsi, bukan perubahan tampilan. Cadangan P2 tetap. |
| D3.6 | K6 — wordmark → path | Konversi **sekali jalan di M3 oleh Engineer di luar repo** (skrip sementara di scratch, tanpa menambah dependensi), hasil SVG path + lisensi OFL disimpan di media brand; dicek render oleh Orkestrator. (Percobaan konversi oleh Orkestrator di Fase 1 ditolak pengaman mode otomatis; tidak diulang.) |
| D3.7 | K7 — aksi data produksi | OG default, baris menu `shortcuts`, `brand.json` di VPS, dan `site_themes.template_key` = **aksi pemilik/Orkestrator** di M10, dengan berkas & skrip disiapkan Engineer. |
| D3.8 | K8 — tanpa Postgres lokal | Gerbang DB = job GitLab CI `check`. Baseline screenshot Dapur Nusantara & Kabar Tekno (M0c) diambil **dari situs produksi baca-saja** dengan teknik `01-baseline-qa.md` Addendum. Render Konoha lokal untuk QA Tahap 7: M0 mencoba Postgres portabel tanpa sudo (`.deb` diekstrak, `initdb` di direktori pengguna, seed `dev_seed.sql`); bila gagal, QA memakai lingkungan CI/staging. **M1 tidak boleh merge tanpa gerbang DB hijau.** |
| D3.9 | K9 — tag/penulis/arsip | Cukup CSS civic atas markup base. Diterima. |
| D3.10 | K10 — layar pertama | Diukur di M5. Bila < 4 pintu muat di 320×568, Urusan cepat di < 360 px menjadi 2 baris (4 pintu) + tautan "Semua urusan". |
| D3.11 | Nomor ADR | ADR baru = **015** (`templates/civic`) dan **016** (jalur aset maskot `brand.json` + `<img>`), karena 013 dipakai MR !2 yang ditahan. |

## Ronde 4 — Persetujuan pemilik di Hard Gate (2026-12-11)

Pemilik proyek: "setuju semua default, lanjut Fase 2". **Hard Gate lulus.**

| # | Keputusan final |
|---|---|
| P1 | Maskot **A · Bu Galuh** (D2.13: uban pelipis diperbaiki sebelum aset dikunci) |
| P2 | Zilla Slab 700 (cadangan PJS 800) |
| P3 | Dek: "Urusan warga, dijelaskan sampai tuntas." |
| P4–P5 | Label dan urutan menu tidak berubah |
| P6 | Strip "Panduan Layanan" dihapus dari beranda |
| P7 | Perbaikan a11y bersama di `templates/base`; screenshot diff ditunjukkan ke pemilik sebelum merge |
| P8–P9 | Tidak di Fase 2 |
| P10 | Guard `multisite-names` mengecualikan `.claude/` (`docs/` sudah dikecualikan) |

## Ronde 5 — Fase 2 (2026-12-11)

| # | Keputusan |
|---|---|
| D5.1 | P7 tetap untuk ketiga site (pemilik memilih "B" setelah dijelaskan). Daftar isi: baris 44 px hanya `pointer: coarse` (pemilik). |
| D5.2 | Konversi wordmark lewat `opentype.js` di luar repo diizinkan pemilik; selesai di M3. |
| D5.3 | Gerbang S4 lulus: lembar 7 state (`screenshots/m4/aset-bust-7-state.png`) dan tangga ikon 16–512 diperiksa Orkestrator. `welcoming` (mata tertutup tersenyum) diterima; di ≤ 48 px ikon memakai wajah `idle`. Slot maskot boleh dipasang mulai M5. |
| D5.4 | Wordmark header: ekspor varian berwarna tetap (kop putih: tinta + ".id" abu; latar gelap: putih + ".id" kuning) sebagai berkas `<img>` terpisah, bukan `currentColor`/`v-html`. Dikerjakan di M5. |
| D5.5 | Tinggi footer HP > 60% layar: ditunda ke M9, opsi diajukan ke pemilik. |
| D5.6 | Animasi masuk maskot di artikel: `IntersectionObserver` + keyframes 260 ms diterima sebagai pengganti `animation-timeline: view()` (timeline gulir tidak bisa sekali jalan/berdurasi). Reduced-motion dan tanpa JS: diam. |
| D5.7 | Footer HP (D5.5): pemilik memilih A — "Urusan cepat" disembunyikan di footer HP, tetap di desktop. Dikerjakan bersama perbaikan temuan Tahap 7. |
| D5.8 | Tahap 7: M1 Critic → opsi A, mentor satu-satunya pembicara di layar hasil arena (menyimpang dari spec §7.4/K4; konsisten di keempat set). M2–M5 diterima. Sapaan beranda 48 px memakai `idle` (S12(b)). |
