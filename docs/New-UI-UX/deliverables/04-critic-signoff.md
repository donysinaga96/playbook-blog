# STATUS: APPROVED

> Status per area: **UX/IA: APPROVED** · **Visual & Motion: APPROVED_WITH_CONDITIONS** · **Maskot & Brand: APPROVED_WITH_CONDITIONS (konsep A saja; C gagal ambang)**.
> BLOCKER R1: **6 tertutup · 2 sebagian (B4, B8)**. Keduanya diubah menjadi syarat FINAL-SPEC dan tidak butuh ronde desain lagi.
> Temuan baru Ronde 2: **0 BLOCKER · 10 MAJOR · 14 MINOR**. Semua MAJOR berupa kontradiksi atau celah spesifikasi yang bisa diputus di FINAL-SPEC tanpa menggambar ulang.
> Tidak ada sel **G** di scorecard 12 poin.

# 04 — Sign-off Critic Ronde 2 (Tahap 4C)

- Penyusun: `redesign-design-critic` (mode `REVIEW_PROPOSALS`, Ronde 2 / sign-off) · 2026-12-11 · branch `feat/new-ui-ux-redesign`
- Bahan yang benar-benar dibaca/dilihat:
  - Dokumen: `03-critic-review-r1.md`, `02-ux-ia-proposal.md` R2 (termasuk lampiran §A/§B/§C), `02-visual-motion-proposal.md` R2, `02-mascot-brand-proposal.md` R2/R2.1, `03-cross-review-notes.md`, `04-orchestrator-decisions.md` (Ronde 0–2), `03-orchestrator-render-check-r2.md`, `specimen/README.md`.
  - Render (dilihat sebagai gambar): `mascot/r2/render/{a-galuh,b-asih,c-ratri}-fullbody-KOMPOSIT-MENTOR.png`, `*-fullbody-SILUET.png`, `*-icon-SHEET.png`, `*-bust.png`, `*-ekspresi.png`, `glyph-SHEET.png`, `lockup-kop-putih.png`, `specimen/typo-360.png`, `specimen/lockup-360.png`.
- Batas jujur: halaman (beranda/artikel/arena) **masih belum ada mockup render**. Penilaian UX dan Visual tetap dari spesifikasi teks yang dicek silang dengan spesimen header dan huruf. Penilaian maskot sepenuhnya dari render. Syarat R1 §8 tidak menuntut mockup halaman, jadi ini bukan alasan menolak. Namun kekurangan ini menjadi beban Tahap 7 (LIVE_AUDIT).

---

## 0. Putusan dalam satu layar

1. **Lompatan kualitas R1 → R2 nyata dan terbukti di render.**
   - Ketiga maskot kini tokoh yang berbeda: bentuk kepala, mata, alis, dan hidung berbeda, dan siluet 48 px bisa dibedakan.
   - Penanda usia terbaca. Ada postur, tangan, dan properti desa-ninja yang orisinal.
   - Glif Ketupat Anyam lulus di 16 px dan di grayscale.
   - Visual membuang semua segel otomatis dan ungu, lalu pindah ke sudut pandang warga ("Map Warga").
   - UX menyerahkan tabel tunggal penempatan, leksikon, dan matriks multi-site yang bisa diuji.
2. **Satu masalah desain belum selesai: maskot dan mentor masih dari dua dunia render.** Maskot berupa vektor datar bergaris gelap dengan tinggi ±2,9 kepala. Mentor berupa vinyl 3D dengan tinggi ±1,8 kepala (`*-KOMPOSIT-MENTOR.png`, baris 369 px). Klaim Mascot "2,47–2,56 kepala" **tidak sesuai render**. Benturan ini tidak dapat diperbaiki di ronde ini karena mentor dibekukan (D0.1) dan master harus vektor (D0.2). Benturan ini **dapat dikendalikan lewat penempatan**: maskot dan mentor tidak pernah berdiri sejajar dalam satu baris. Saya menerima D2.14 hanya dengan syarat itu (S3).
3. **Risiko terbesar untuk implementasi bukan lagi desain, tetapi dokumen yang saling membantah.** Masih ada sedikitnya 10 kontradiksi MAJOR. Contohnya: dua versi h1/dek beranda, tiga state berbeda untuk 404, tiga kontrak aset maskot, "Kepala Desa" vs "Tetua Desa", lontar vs "papan tugas", dan header < 360. Sonnet pasti membangun versi campuran bila FINAL-SPEC tidak menetapkan **satu sumber kanonik per topik** (S1) dan memutus daftar di §4.
4. **Peringkat maskot: A Galuh (30/40) > B Asih (28/40, tidak direkomendasikan sesuai D1.10) > C Ratri (24/40, gagal ambang).** Wajah C terbaca licik/antagonis, dan C paling dekat dengan trope Kakashi.

---

## 1. Status BLOCKER B1–B8

| # | Status | Bukti | Sisa / alasan |
|---|---|---|---|
| **B1** Aset yang dituntut slot tidak ada | **TERTUTUP (substansi)** + syarat S1/S4 | 10 state × 3 konsep dirender (`*-ekspresi.png`). 1 badan penuh per konsep (`*-fullbody.png`). Visual R2 #7 menghapus slot badan penuh. UX §A.0 #1 menetapkan F hanya untuk satu baris opsional (A18) dengan fallback B | (a) `02-mascot-brand-proposal.md` §8.3 dan §9 **masih** menuntut badan penuh di 404, cari kosong, Akademi, dan hasil (state `celebrating`/`disappointed` badan penuh tidak ada). (b) UX A18 meminta `full-welcoming`, padahal badan penuh yang dirender berpose **idle**. (c) Visual §4.10/§5.4 meminta varian `onDark` dan aset `head`, padahal keduanya tidak ada. Semua ini diputus di S4 |
| **B2** Segel otomatis dan kop dinas | **TERTUTUP** | Visual R2 #1–#4, §2.2 P2, §4.6h, §9. D1.5, D1.6. Leksikon UX §B.1 ("Bersumber resmi (cap)… Tidak dipakai"). Footer + Tentang memuat "bukan situs pemerintah". `lockup-360.png`: rata kiri, tanpa lambang di tengah | Satu cap tersisa di hasil latihan (≥ ambang, berlabel "Latihan"). Masih dapat diterima. Cap ini memuat glif ketupat, padahal Mascot §2.1 melarang glif menjadi cap/segel verifikasi. Klarifikasi di S14 |
| **B3** Satu wajah tiga kostum; tanpa wibawa, ninja, ikon | **TERTUTUP** | `*-bust.png`: kepala oval panjang (A), persegi membulat (B), belah ketupat terbalik (C). Mata, alis, dan hidung dibangun berbeda. Usia terbaca lewat kaki gagak, garis senyum, kelopak turun, uban, dan kacamata baca. `*-fullbody-SILUET.png`: ketiganya bisa dibedakan dari 4 mentor dan dari satu sama lain di 48 px | Konvensi gambar masih dipakai bersama: sorotan elips di pipi kanan, rona, garis dagu di bawah mulut, dan **koreografi tangan identik** di 10 state ketiga konsep. Ini dapat diterima karena hanya satu konsep yang akan dipakai. Uji siluet dilakukan di 48 px, bukan di 32 px seperti diminta B3. Dapat diterima karena tangga wajah dimulai di 48 px (D1.12) |
| **B4** Keselarasan dengan mentor 3D | **SEBAGIAN** → syarat S3, S5, S12 | Komposit pada tinggi 369, 128, dan 68 px dirender | Belum ada: (a) komposit di **band Akademi 360/1280**; (b) **perbandingan gaya** "garis lokal tanpa kontur gelap" vs garis tinta. Hanya satu gaya yang dirender, dan kontur luarnya tetap gelap (`#11131b`/`#05142a`). Di 369 px maskot jelas terlihat seperti stiker di samping mainan vinyl. Di 68 px bedanya mereda. Mata tidak selaras (mentor: iris bulat besar tanpa kelopak; maskot: almond berkelopak), sehingga klaim D2.14 "bentuk mata selaras" **tidak benar**. Yang selaras hanya palet, tangan mitten, dan bingkai |
| **B5** Model opsi tema / multi-site | **TERTUTUP** + syarat S1 | D1.1 (`templates/civic`), D1.2, D1.4. UX §C (26 baris + kolom diff). Visual §7 (33 baris). `@view-transition` dibuang. Nol bendera baru | Dua matriks itu berbeda di beberapa baris: lokasi `shortcuts` (Visual #13 di base vs UX C-5 di civic) dan h1 tersembunyi base (Visual #11 masuk Fase 2 vs UX C-2/D2.11 sebagai MR opt-in). UX §C harus dinyatakan kanonik |
| **B6** Tabel penempatan tunggal | **TERTUTUP** + syarat S1 | UX §A (A1–A21, aturan A.0) dengan ukuran sah, state, aset, gerak, dan uji QA | Tabel lama masih hidup di Visual §4.10, Visual §6.3, cross-review Creative §3, dan Mascot §9/§8.3, **dengan state yang berbeda** (lihat §4 K4). UX §9 sudah menyatakan "§A yang berlaku", tetapi dua dokumen lain tidak |
| **B7** Jalur aset tanpa `v-html` dan tanpa seni di base | **TERTUTUP** | D1.3. Mascot §8.2 (master di `design-system/berita-konoha/`, ekspor ke media, `<img>`). Visual §4.10. UX A.0 #5. Ukuran terukur: bust 2,7–3,2 KB gz, badan penuh 2,8–3,2 KB gz, glif 0,7 KB (`03-orchestrator-render-check-r2.md`) | B7 R1 meminta **ADR**. D2.4 baru menjanjikan ADR untuk `templates/civic`. ADR jalur aset maskot (`ChromeView.mascot` + `<img>` per state) belum disebut eksplisit dan harus masuk Milestone 0 (S8) |
| **B8** Gerbang regresi (Milestone 0) | **SEBAGIAN (rencana kurang lengkap)** → syarat S8 | D1.19, UX §13 butir 0, D2.4 (ADR di Milestone 0), D2.15 (pindah template = langkah produksi + rollback) | Rencana sudah tepat dalam tiga hal: guard, baseline Dapur/Kabar Tekno 360/1280, dan rekonsiliasi `site_themes`. Rencana **belum** memuat: (1) suite DB yang tidak bisa jalan lokal, padahal ini bagian dari B8; (2) kriteria keluar yang bisa diperiksa dan larangan commit `templates/base` sebelum Milestone 0 hijau; (3) baseline **bobot CSS gz Dapur**, padahal ini diperlukan untuk mengukur D2.9 (≤ +4 KB); (4) baseline **status fokus** dan area paginasi/tag Dapur, padahal ini diperlukan untuk diff C-9/D2.5 |

---

## 2. Scorecard 12 poin, ulang (R2)

Nilai: **L** = lulus · **W** = lemah · **G** = gagal · — = bukan wewenang area. Angka R1 dalam kurung.

| # | Pertanyaan | UX/IA | Visual & Motion | Maskot & Brand |
|---|---|---|---|---|
| 1 | Terlihat generik buatan AI? | **W** (W): IA kuat, tetapi layar pertama 360 di `lockup-360.png` memuat nama dua kali ("BeritaKonoha.id" di header lalu h1 "Berita Konoha" display 32 px). Momen merek = pengulangan, bukan identitas (§4 K1) | **L** (L): ledger, stabilo, tab map, tab stabilo, nol pill, nol segel | **W** (G): estetika generator avatar sudah hilang. Kini ada properti, postur, dan wajah berusia. Namun gestur 10 state dibagi rata ke tiga tokoh, dan gaya vektor bergaris masih setara "ilustrasi stok yang rapi", belum karakter studio |
| 2 | Identitas visual khas? | — | **L** (L/W): slab + stabilo + ketupat membentuk satu suara. Spesimen membuktikan Zilla. Header di render masih polos (glif + nama + dua kotak tombol) | **W** (G): glif Ketupat Anyam khas. Di 48–64 px wajah masih dibedakan terutama oleh massa rambut/penutup kepala di dalam bingkai yang sama |
| 3 | Konoha kuat tanpa fan-page? | **L** (L): leksikon §B tegas (Shinobi, jalan ninja, misi = tidak dipakai) | **W** (W): dunia ninja tinggal Akademi + wadah ucapan. Wadah itu sendiri dibuat generik oleh D2.6 dan bentuknya kini tidak terdefinisi (§4 K5) | **L** (G): ada penanda desa-ninja orisinal tanpa ikat kepala, tanpa pelat, tanpa simbol |
| 4 | Orisinal & aman IP? | — | — | **L** untuk A, **W** untuk C (W): lihat §3.3 |
| 5 | Ikon 16–512 + medsos? | — | — | **L** (G): `glyph-SHEET.png` di 16 px tetap terbaca belah ketupat kuning bertangkai, satu massa di grayscale. Wajah di 48/180/512 aman di crop lingkaran |
| 6 | Terintegrasi natural? | **L** (L): §A + aturan "1 maskot per halaman, tanpa tutup, tanpa jam" | **L** (W): semua slot bust, wadah ucapan sebagai teks nyata, tanpa melayang | **W** (W): benturan gaya dengan mentor (B4). Dapat dikendalikan lewat S3 |
| 7 | Komposisi editorial, tidak kartu seragam? | **L** (W): rubrik berpasangan menggantikan tiga strip, 7 section, ≥ 4 pola | **W** (L/W): gestur 360 kini terdaftar (§5.0), tetapi belum satu pun dirender | — |
| 8 | Tipografi disengaja & nyaman di 360? | **L** (L): h1 28 px mengikuti spesimen | **L** (L/W): `typo-360.png` 19 vs 21 baris. Zilla 700 di 28 px jernih, kata panjang tidak patah aneh | — |
| 9 | Interaksi bermakna? | **L** (L) | **L** (W): rotasi, view transition, dan loop dihapus. Tiga kata kerja | **L** (W): ganti `src`, tanpa kedip. Catatan: Mascot §8.1 masih menulis `celebrating` ≤ 900 ms (§4 K-m) |
| 10 | Mobile sejak awal? | **L** (L): D2.16 dari render 320 | **L** (L) | **W** (W): belum ada render bust 48 px di samping teks atau 404 96 px di komposisi 360. `welcoming` bermata tertutup berisiko terbaca "mengantuk" di 48 px |
| 11 | Dekorasi berlebihan? | **L** | **L** (W): perforasi di 2 tempat, cap di 1 konteks | **L** (W): tanpa sparkle/tabur. Aksen ketupat kecil (gesper, anting) dapat diterima |
| 12 | Info publik jelas & kredibel? | **L** (L): "ambang latihan (proporsional)", bukan "Lolos" | **L** (G): segel otomatis hilang | **L** (W): "Tetua Desa" fiksi, bukan penanda tangan, bukan byline |

**Hitungan:** UX 8 L · 1 W · 0 G. Visual 7 L · 3 W · 0 G. Maskot 6 L · 4 W · 0 G (C dihitung W di #4). **Tidak ada G.**

---

## 3. Tiga konsep maskot R2 (dari render)

### 3.1 Skor 8 kriteria (skala 1–5, dari render, bukan prediksi)

| Kriteria | A · Bu Galuh | B · Bu Asih | C · Bu Ratri | Bukti render |
|---|---|---|---|---|
| Memorability | **4**: sanggul kiri + tabung diagonal + sapuan perak = pola "S" unik | **4**: kubah lonceng + tongkat = siluet terkuat (`b-asih-fullbody-SILUET.png`) | **4**: kepang + selubung + ekor kain | SILUET, bust |
| Originality (IP-safe) | **4** | **4** | **3**: selubung leher + takik di alis + ekor kain berkibar = kumpulan trope kunoichi. Di bawah nama "Konoha", C paling mudah dibaca sebagai fan-art | bust, ekspresi |
| Brand Compatibility | **4**: jas biru tua berlis kuning, gesper ketupat. Namun biru tua di atas band biru tua tanpa varian `onDark` | **4**: kerudung biru tua; jubah krem mendominasi badan penuh | **3**: biru baja menjadi biru ketiga. Selubung gelap memakan seperempat bidang ikon | icon-SHEET, komposit |
| Emotional Connection | **3**: senyum miring yang yakin, tetapi idle terasa dingin untuk pembaca bansos | **4**: paling hangat dan keibuan | **2**: alis menukik + mata sipit bertudung + dagu runcing + seringai = terbaca **licik/antagonis**, bahkan di `idle` dan `welcoming` | c-ratri-bust.png, c-ratri-ekspresi.png |
| Visual Appeal / selaras mentor | **3**: rapi, tetapi gaya datar bergaris di samping vinyl 3D | **3**: sama | **3**: pose energik, tetapi lengan bersilang di bust tidak jelas anatominya (tangan seperti roti) | komposit, bust |
| Icon Scalability | **4**: 48 px terbaca (rambut gelap, wajah, batang diagonal yang malah terbaca "pena", cocok untuk situs berita). 16–32 px memakai glif | **4**: kubah bertahan paling baik | **3**: kepang dan anting hilang di 48 px. Yang tersisa wajah bersudut yang kaku | icon-SHEET baris 48/64 |
| Animation / state | **4**: 10 state terbaca. `serious` vs `disappointed` dibedakan oleh tangan | **3**: kerudung membatasi gestur kepala; mode jenaka dibatasi (§4.3) | **3**: wajah dasarnya sudah menyeringai, jadi `happy`/`welcoming` tetap terbaca sinis | ekspresi |
| Multi-platform readiness | **4** | **2**: biaya tata kelola nyata (politik, meme, simbol keagamaan, konten musiman) | **3** | Mascot §4.3, D1.10 |
| **Total** | **30/40 · LULUS** | **28/40 · LULUS batas** | **24/40 · GAGAL** | Ambang 28 dan tidak boleh ada nilai 1–2 di Ikon/Orisinalitas |

Skor ini jauh di atas R1 (23/23/22). Skor terkalibrasi Mascot (24/24/24, dibatasi ≤ 3) terlalu rendah untuk A. Prediksi desainer (33/29/30) terlalu tinggi untuk C, yang bagus di atas kertas tetapi dingin di render.

### 3.2 Peringkat dan rekomendasi Critic

1. **A · Bu Galuh: rekomendasi.**
   - Paling seimbang antara wibawa dan keterbacaan.
   - Membawa palet merek paling setia.
   - Lore "penjaga gulungan" tidak mengaku sebagai verifikator.
   - Syarat yang wajib dipenuhi: S3, S4, S6, dan uji `welcoming` 48 px (S12).
2. **B · Bu Asih: lulus batas, tidak direkomendasikan sebagai utama** (D1.10). Bila pemilik memilihnya, kebijakan tata kelola §4.3 wajib ditulis ke FINAL-SPEC dan ke Pedoman (S13).
3. **C · Bu Ratri: gagal ambang.** Tetap ditampilkan ke pemilik (D1.9), tetapi dengan label "tidak lulus ambang Critic". Bila pemilik tetap memilih C, ada perbaikan terarah sebelum lock, lalu Critic memeriksa ulang C saja (bukan ronde penuh):
   - lunakkan alis dan sudut mata;
   - idle dibuat tersenyum simetris;
   - gambar ulang lengan bersilang;
   - selubung jangan pernah dinaikkan.

### 3.3 Cek IP Naruto (termasuk Tsunade)

| Rujukan | A | B | C | Putusan |
|---|---|---|---|---|
| **Tsunade** (pirang, dua kuncir rendah, belah ketupat di dahi, haori hijau, kalung) | Rambut gelap + sapuan perak, satu sanggul samping, dahi polos, jas biru tua | Berkerudung | Rambut hitam berkepang | **Aman, ketiganya.** Satu titik jaga: glif merek juga belah ketupat, dan tanda dahi Tsunade adalah belah ketupat. Aturan "glif tidak pernah di dahi" (Mascot §2.1) **wajib** dipertahankan, ditambah: glif selalu berjanur + beranyam + kuning, tidak pernah belah ketupat polos berwarna ungu/violet (S14) |
| Hitai-ate / pelat dahi | Tidak ada | Tidak ada | Tidak ada | Aman. Pelat tetap ada pada **mentor** (D0.1), dan risiko trade dress itu tetap menjadi utang lanjutan |
| Jiraiya (gulungan raksasa di punggung) | Tabung bambu kecil bertutup | — | — | Aman selama tabung tidak dibesarkan atau dijadikan alat pemanggil (Mascot §3.5) |
| Kakashi (masker, bekas luka) | — | — | Selubung leher + takik di alis | **Risiko sedang.** Aman hanya selama selubung tidak pernah menutup wajah. Bersama trope lain di C, risikonya kumulatif |
| Tetua Konoha (Homura/Koharu) | "Tetua Desa" + perempuan bersanggul | "Tetua Desa" | "Tetua Desa" | **Risiko rendah.** "Tetua" adalah kata Indonesia umum, tetapi fandom lokal menyebut dewan tetua Konoha dengan kata yang sama. Mitigasi: gelar hanya di arena dan Tentang (D2.1), rambut A tetap gelap dominan, tidak pernah beruban penuh |
| "Akademi" | — | — | — | Sudah diterima R1 sebagai eyebrow saja. "Akademi Ninja" tidak dipakai (§B.2) |
| Pembebat betis, jas silang | A, C | — | C | Trope umum. Aman |

---

## 4. Kontradiksi tersisa yang akan membingungkan Sonnet

Kolom "Putusan default" adalah usulan Critic untuk FINAL-SPEC. Orkestrator boleh memilih lain, asalkan **satu**.

### 4.1 MAJOR (10)

| # | Topik | Versi yang bertabrakan | Putusan default |
|---|---|---|---|
| **K1** | **Pembuka beranda: h1 dan dek** | UX §3.2: h1 "Berita Konoha" display 32 px + dek `<p>` 17 px "Panduan urusan warga, info bansos dan CPNS, dan kabar pemerintahan." · Visual §4.5/§5.1: h1 15 px tebal + dek **Zilla 24/40 px** "Urusan warga, dijelaskan sampai tuntas." · `lockup-360.png` merender versi UX, sehingga nama tampil dua kali dalam ±60 px | **Hierarki Visual** (h1 kecil, dek display) agar nama tidak diulang. Isi dek mengikuti batas UX: tidak memakai kata "resmi", dan teks final **[P]**. Panjang dek ≤ 2 baris Zilla 24 px di 328 px. Anggaran layar pertama 360 dihitung ulang satu kali di FINAL-SPEC: h1 + cari + **≥ 4 pintu** wajib, 6 sebagai target |
| **K2** | **Header < 360 px** | UX R2-6, §2.2, §13 #3, Visual §4.2: tombol **teks** = jalur utama · D2.16 (dari render): **ikon 44 px** = jalur utama | **D2.16.** Hapus "teks dulu" dari UX dan Visual |
| **K3** | **Gelar lore** | Visual §0, §2.1, §2.5 (anatomi: "Bu {nama} · Kepala Desa"), §4.10 (`title` contoh) · UX R2-4, §B.2 ("Kepala Desa Terbatas [P]"), §15 Q8 · Mascot §7.4 + D2.1: **Tetua Desa** | **Tetua Desa** di semua dokumen. Baris "Kepala Desa" di §B.2 diubah menjadi "Tidak dipakai" |
| **K4** | **State maskot per konteks** | 404: UX A15 `surprised` / Visual §6.3 `confused` / Mascot §7.2 `surprised` · Cari kosong: UX `confused` / Visual `thinking` / Mascot `confused` · Hasil < ambang: UX `teaching` / Visual `serious` / Mascot `disappointed` · Pra-muat arena: UX `welcoming` lalu prefetch `celebrating`+`teaching` / Mascot 5 state | **UX §A** (cocok dengan label lembar ekspresi yang dirender). Visual §6.3, Visual §4.10 (tabel ukuran), cross-review Creative §3, dan Mascot §8.3/§9 dinyatakan **batal** |
| **K5** | **Wadah ucapan desa-ninja** | Visual §2.3/§2.5/§5.0/§8: "Lontar Tugas", daun lontar dengan dua lubang tali · D2.6: "gulungan/papan tugas generik", nama "lontar" tidak dipakai · Cross-review Creative §4.5: gulungan kertas (makimono) **dilarang** karena paling dekat dengan IP | Bentuk **papan tugas bertali**: spesifikasi Visual §2.5 tanpa lubang lontar dan tanpa rusuk daun, tetap bersudut potong serong, tali ke figur, warna `--cv-lontar` (token diganti nama netral, mis. `--cv-board`). Bukan gulungan kertas terbuka. Nama hanya internal |
| **K6** | **Kontrak aset maskot (`ChromeView.mascot`)** | Visual §4.10: `head` + `bust` + `onDark` per state, tanpa F · UX §A.0: hanya B (satu file melayani 48–144), F opsional di A18 · Mascot §8.2: `bust-{state}` + `badan-{state}`, favicon 48 = wajah | **UX §A.0**, ditambah satu varian `onDark` **hanya** bila host arena tetap duduk di band biru tua (Visual §5.4). Alternatif tanpa aset baru: host duduk di atas papan ucapan terang. `head` dihapus. F tidak masuk Fase 2 (lihat S3) |
| **K7** | **Badan penuh di samping mentor** | Mascot §8.3: maskot badan penuh "paling kiri barisan, satu bingkai 258×369 dengan mentor" · UX A18: F 160 di 1280 bila lulus · Komposit render: di skala ini benturan gaya paling parah | **Dibatalkan untuk Fase 2.** Host = B 72/120 di bidang terpisah dari barisan mentor (S3) |
| **K8** | **Microcopy maskot** | Mascot §7.2: #1 "Selamat pagi… nanti saya tunjukkan jalannya", #2 "Beranda malam" (berbasis jam, janji percakapan), #7 maskot di galat server · D2.8, UX §9 (tanpa jam, kalimat harus menunjuk elemen nyata), UX A17 (tanpa maskot di galat 500), cross-review UX M3/M4 | Coret #1, #2, #7. Kalimat sapaan beranda memakai versi UX §9 |
| **K9** | **Matriks multi-site: dua versi** | Visual §7 #11 (h1 tersembunyi base masuk Fase 2) dan #13 (lokasi `shortcuts` di manifest base + test) · UX C-2 (MR opt-in [P], D2.11) dan C-5 (`shortcuts` di manifest civic) | **UX §C kanonik.** Visual §7 hanya dipakai untuk kolom "berkas perkiraan" |
| **K10** | **Proporsi maskot (angka yang dipakai Engineer/3D)** | Mascot §2.2/§1: "2,47–2,56 kepala, D1.13 dipenuhi" · Render check #5: ±3–3,5 · Ukuran Critic di komposit 369 px: ±2,9 · D2.14: ±3 diterima | Tulis **angka terukur (±2,9)** dan nyatakan D1.13 diamandemen oleh D2.14 **dengan syarat S3**. Klaim "D1.13 dipenuhi" di Mascot §1 dihapus |

### 4.2 MINOR (14)

Hampir semua beres bila aturan kanonik S1 diterapkan. Yang perlu ditulis eksplisit:

| # | Topik | Bentrok | Default |
|---|---|---|---|
| m1 | Wordmark | Teks "Berita Konoha" (wireframe UX/Visual) vs "BeritaKonoha.id" (Mascot §10.3, `lockup-360.png`). Titik "i" diganti ketupat (Creative cross-review §4.4, Visual §3.5) vs larangan mengubah huruf (Mascot §10.3). Glif 28 (UX/Visual) vs 32 (spesimen). Wordmark 17 px (Visual) vs 22 px/160 px (spesimen) | Ikuti **spesimen yang dirender**: glif 32 + "BeritaKonoha.id" Zilla 700 22 px tanpa modifikasi huruf. Titik ketupat di 22 px hanya ±3 px dan tidak terbaca, jadi tidak berguna sebagai mitigasi Mozilla |
| m2 | Sumber teks footer "bukan situs pemerintah" | Visual §4.9 `settings.labels` vs UX C-6 / D2.7 `copy.disclaimer` | `copy.disclaimer` |
| m3 | Skor `localStorage` di band Akademi beranda | Visual §4.5/§5.1 menampilkan vs UX A6 / cross-review V14 melarang (CLS) | Tidak ditampilkan |
| m4 | Daftar isi HP | Visual §5.2 "lembar bawah" vs UX §4.1 `<dialog>` dari atas | UX |
| m5 | Gambar sorotan beranda | Visual §5.1 `eager` + `fetchpriority=high` vs UX §3.2 (hanya bila section pertama) | UX |
| m6 | Thumb ledger < 400 px | Visual §4.4 88 px vs UX C-12 72 px | 72 px |
| m7 | Target 44 px di base | Visual §7 #10 "alternatif civic saja" vs D2.5 | D2.5 |
| m8 | OG default | Mascot §10.1 badan penuh `welcoming` (tidak ada) vs UX A4 / Visual §2.4 bust | Bust `welcoming` |
| m9 | Header desktop | Mascot §9 "wajah 48" vs §10.3 / D2.3 "glif saja" | Glif saja |
| m10 | Durasi gerak maskot di arena | Mascot §8.1 `celebrating` ≤ 900 ms, `happy` lompat vs Visual §6.1 (≤ 420 ms) dan UX A20 (≤ 260 ms) | UX A20 |
| m11 | Glif 12 px (simpul wadah ucapan) | Visual §2.5 vs UX A.0 #2 (ukuran sah G ≥ 16) | Hapus simpul glif |
| m12 | Brief 3D A | Mascot §3.6: "silver streaks at both temples" (menghidupkan lagi "headset", D2.13) dan "bun on her right side" vs §3.3 "sanggul kiri bawah" | Perbaiki brief: "single silver sweep from the part toward the bun". Sisi ditulis relatif terhadap penonton |
| m13 | Arah cahaya | Creative cross-review §4.2 "kiri atas = mentor" vs Mascot §2.2 "kanan atas" | Catat untuk turunan 3D (kiri atas). Aset vektor sekarang tidak diubah |
| m14 | Preload font | Visual §3.5 preload Zilla + SS3 (41,8 KB) vs cross-review UX V3 (hanya SS3; Zilla `swap` + `size-adjust`) | Default Visual. QA mengukur LCP 360 di Tahap 7. Bila LCP memburuk, pakai V3 |

Ditambah sisa teks basi di UX yang wajib dihapus: §10.2 tabel "Beranda h1: Nama site (opsi `home.intro`)", dan §9 baris "Pencarian kosong, 404: di atas/samping teks" (sudah digantikan §A).

---

## 5. Status akhir: APPROVED_WITH_CONDITIONS

Tidak ada BLOCKER desain yang tersisa, tidak ada G, dan konsep A lulus ambang. Syarat di bawah **wajib ditulis ke FINAL-DESIGN-SPEC** (dan S8 ke `IMPLEMENTATION-ROADMAP.md`). Semuanya keputusan dokumen atau aturan implementasi, **bukan ronde desain baru**. Satu-satunya pengecualian: bila pemilik memilih C (S13).

| # | Syarat | Menutup |
|---|---|---|
| **S1** | **Aturan sumber kanonik per topik**, dinyatakan di bagian atas FINAL-SPEC: penempatan/ukuran/state/gerak maskot = UX §A. Leksikon = UX §B (setelah K3). Dampak multi-site = UX §C. Token, komponen, motion = Visual R2. Karakter (bentuk, palet, larangan, IP) = Mascot R2. Tabel lain yang menyentuh topik yang sama dinyatakan **batal** dan **tidak disalin**: Visual §4.10 tabel ukuran, Visual §6.3, cross-review Creative §3, Mascot §8.2 daftar pra-muat, §8.3, §9, §10.1 baris OG | B1, B5, B6 |
| **S2** | Semua kontradiksi §4 (K1–K10, m1–m14) diputus di FINAL-SPEC dengan satu nilai. Default Critic ada di kolom "Putusan default" | — |
| **S3** | **Aturan pemisahan maskot–mentor:** maskot dan mentor tidak pernah berdiri di garis tanah yang sama dengan skala yang sama. Di arena, host = **bust** di bidangnya sendiri (papan ucapan/kolom), dan barisan mentor terpisah. Badan penuh maskot **tidak** dipakai di Fase 2. D2.14 diterima hanya dengan aturan ini | B4, K7 |
| **S4** | **Daftar aset Fase 2 tertutup:** 7 file bust (`welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`, `idle`) + glif + ikon wajah (48/180/192/512/maskable) + OG bust. Ditambah varian `onDark` hanya bila K6 memilih band biru tua. Ketentuan file: diekspor dari master, viewBox dan titik jangkar identik, tanpa latar panel dan tanpa label lembar ekspresi, ≤ 8 KB gz. Ekspor **dirender dan dicek Orkestrator** sebelum slot maskot di-merge. Sebelum itu, slot memakai fallback teks tanpa tokoh (UX L3), bukan placeholder | B1, B7 |
| **S5** | Proporsi maskot ditulis sebagai angka terukur (±2,9 kepala) di spesifikasi karakter. Klaim "2,47–2,56" dihapus | K10 |
| **S6** | Brief 3D A diperbaiki (m12). Nama tokoh dicek di PDKI sebelum avatar medsos diganti (sudah tercatat di Mascot) | IP |
| **S7** | Microcopy maskot: coret #1, #2, #7. Aturan "tanpa jam, tanpa janji percakapan, tanpa galat 500" disalin ke personality bible | K8 |
| **S8** | **Milestone 0 dilengkapi** di roadmap: (a) guard `multisite-names` hijau; (b) **suite DB** dijalankan di lingkungan yang tersedia (container/CI), atau ditulis eksplisit suite mana yang menjadi gerbang bila DB tidak ada; (c) baseline screenshot Dapur + Kabar Tekno 360/1280 **termasuk status fokus** dan area paginasi/tag/footer; (d) baseline **CSS gz Dapur** untuk D2.9; (e) rekonsiliasi `site_themes`; (f) ADR `templates/civic` (D2.4) **dan** ADR jalur aset maskot (D1.3). Kriteria keluar: (a)–(f) hijau/terarsip. **Tidak ada commit ke `templates/base` atau registrasi `civic` sebelum Milestone 0 selesai** | B8, B7 |
| **S9** | Header: D2.16 (ikon 44 px di < 360), glif 32 + wordmark spesimen (m1). QA mengukur 320/360 di Tahap 7 | K2 |
| **S10** | Pembuka beranda: satu hierarki (K1) dan satu hitungan layar pertama 360 | K1 |
| **S11** | Wadah ucapan = papan tugas bertali (K5). Token dan kelas bernama netral. Kata "lontar" dihapus dari UI, MASTER, dan dokumen publik | K5, D2.6 |
| **S12** | **Gerbang LIVE_AUDIT Tahap 7** khusus maskot: (a) render arena menu 360/1280 dengan host + mentor. Bila host tetap terbaca "stiker" di samping mentor, host kembali ke teks tanpa tokoh, dan ini tidak menahan rilis. (b) `welcoming` di 48 px: bila mata tertutup terbaca "mengantuk", sapaan beranda memakai `idle` | B4, #10 |
| **S13** | Bila pemilik memilih **B**: kebijakan tata kelola Mascot §4.3 masuk FINAL-SPEC + Pedoman. Bila memilih **C**: perbaikan terarah §3.2 butir 3, lalu Critic memeriksa ulang C saja sebelum lock | §3 |
| **S14** | Aturan glif: tidak pernah di dahi; selalu berjanur + beranyam + kuning; tidak pernah belah ketupat polos ungu/violet; tidak dipakai sebagai hiasan Lebaran. Satu-satunya cap (hasil latihan) wajib memuat kata "Latihan" dan tidak pernah tampil di luar arena | B2, IP |

**Yang tidak boleh hilang saat FINAL-SPEC dirangkum** (bukti kualitas R2):
- UX: §A aturan A.0 (ukuran sah, tanpa tutup, tanpa jam), uji QA per tabel, §C kolom diff, label hasil "di atas ambang latihan (proporsional)".
- Visual: dua hue tanpa ungu, ledger + stabilo keyFact, tab stabilo tanpa nomor, tiga kata kerja gerak, tabel reduced-motion, cap 1 konteks.
- Mascot A: siluet "S" (sanggul + tabung), sapuan perak di garis rambut, palet dua hue + netral bahan, tangga ikon dua jalur, glif Ketupat Anyam.

---

## 6. Verifikasi FINAL-DESIGN-SPEC

- Mode: verifikasi syarat, bukan ronde desain baru · 2026-12-11
- Bahan yang dibaca/dilihat: `FINAL-DESIGN-SPEC.md` (seluruhnya), `specimen/dek-360.png` + `dek-360.html`, `specimen/lockup-360.png`, `04-orchestrator-decisions.md` (D2.6, D2.14, D2.16), `02-ux-ia-proposal.md` §6.2, §A, §C, `02-mascot-brand-proposal.md` §3.3, `02-visual-motion-proposal.md` (cap §4.8, sebutan "lontar"), serta render `mascot/r2/render/a-galuh-bust.png` dan `a-galuh-fullbody.png`.
- **Putusan: status tetap `APPROVED_WITH_CONDITIONS`.** 12 dari 14 syarat terpenuhi. **S6 tidak terpenuhi** karena ada kesalahan fakta di brief 3D. **S9 terpenuhi sebagian** karena hitungan header 320 tidak muat. Ada 4 temuan baru: **0 BLOCKER · 4 MAJOR · 8 MINOR**. Semuanya perbaikan teks 1–3 baris dan tidak butuh ronde desain.

### 6.1 Tabel syarat S1–S14

| # | Status | Lokasi di FINAL-SPEC | Catatan |
|---|---|---|---|
| S1 | **Terpenuhi** | §0 (tabel kanonik + daftar BATAL + urutan prioritas) | Semua tabel yang saya minta dibatalkan sudah tercantum. Catatan kecil di N7 dan N8 |
| S2 | **Terpenuhi** | §11 (K1–K10, m1–m14, masing-masing satu nilai) dan §0 (teks basi UX §9/§10.2) | Ada satu kontradiksi baru yang kecil: glif header A1 (lihat N8) |
| S3 | **Terpenuhi (aturan)** | §7.4, §9.2, §9.6 (A18 F dihapus), §14 | Aturannya sudah lengkap. Namun jalur implementasi host di arena bertabrakan dengan T3 (lihat V2). Perbaikan V2 dibutuhkan supaya S3 bisa dibangun |
| S4 | **Terpenuhi** | §9.5 (7 bust, glif, ikon wajah, favicon, OG bust, wordmark; viewBox identik; ≤ 8 KB gz; dicek Orkestrator sebelum merge; fallback teks L3) | WebP 2× sesuai UX A.0 #1 (hanya bila SVG melebihi anggaran). Tanpa F, `head`, atau `onDark` |
| S5 | **Terpenuhi** | §9.2 (±2,9 kepala; "2,47–2,56" batal; D1.13 diamandemen D2.14 dengan syarat S3) | — |
| S6 | **TIDAK terpenuhi** | §9.2 brief 3D | Sisi sanggul terbalik (lihat V1). PDKI sudah tercatat |
| S7 | **Terpenuhi** | §9.3 | Coret #1/#2/#7, tanpa jam, tanpa janji percakapan, tanpa galat 500/loading, ≤ 120 karakter |
| S8 | **Terpenuhi di spec** | §12 (a)–(f) + kriteria keluar, §3 T10 | `IMPLEMENTATION-ROADMAP.md` **belum ada**. Saat roadmap ditulis, §12 wajib disalin utuh sebagai Milestone 0 (N6) |
| S9 | **Sebagian** | §4.2, §9.7, §12 | D2.16 dan lockup m1 sudah tertulis. Namun di 320 px, ikon 44 + wordmark 160 px **tidak muat** (lihat V4) |
| S10 | **Terpenuhi** | §7.1 (satu hierarki + satu hitungan 360×640 + wajib ≥ 4 pintu, target 6) | Angka header perlu dikoreksi (N1), tetapi kesimpulannya tidak berubah |
| S11 | **Terpenuhi** | §5.1 (`--cv-board`, `.cv-board`, `--cv-rib` dihapus), §6 papan tugas, §4.4 "Lontar" tidak tampil | Visual masih memuat 56 sebutan "lontar", sedangkan §0 hanya membatalkan §2.5 (N7) |
| S12 | **Terpenuhi** | §12 Gate LIVE_AUDIT (a)(b), §9.6 A5 | — |
| S13 | **Terpenuhi** | §9.1 (bila B: kebijakan §4.3 ke spec + Pedoman; bila C: perbaikan terarah + cek ulang Critic), §2 P1 | — |
| S14 | **Terpenuhi** | §9.7 (dahi, janur + anyam + kuning, bukan ungu, bukan Lebaran/AI, bukan cap/segel), §6 cap (kata "Latihan", hanya di arena, tanpa glif) | — |

**"Yang tidak boleh hilang" (§5 akhir):** semuanya selamat.
- UX: A.0 dan uji QA per baris ikut lewat §A kanonik (§0, §9.6). §C kolom diff kanonik. Label "di atas ambang (proporsional)" ada di §6.
- Visual: dua hue tanpa ungu (§5.1), ledger + stabilo, tab stabilo tanpa nomor (§4.3), tiga kata kerja gerak dan tabel reduced-motion lewat Visual §6.1/§6.6 kanonik (§8), cap satu konteks (§6).
- Maskot A: siluet "S", sapuan perak (§9.1, §9.2), tangga ikon dua jalur (§9.7), glif.

### 6.2 Temuan baru MAJOR (wajib diperbaiki Orkestrator sebelum status APPROVED)

| # | Temuan | Bukti | Perbaikan minimal |
|---|---|---|---|
| **V1** | **Brief 3D: sisi sanggul terbalik.** §9.2 menulis *"a low side bun on the viewer's right side (her left)"*. Padahal di render, sanggul ada di **kiri penonton** dan tabung di kanan atas. Ini juga yang dimaksud Mascot §3.3 dengan "sanggul kiri bawah" dan pola siluet "S". Bila dibiarkan, turunan 3D akan mencerminkan siluet "S" yang justru menjadi pengenal utama A | `mascot/r2/render/a-galuh-bust.png`, `a-galuh-fullbody.png` | Ganti menjadi: *"a low side bun on the **viewer's left** side (her right), bamboo scroll tube diagonal toward the viewer's upper right, a single silver sweep running from the part toward the bun"* |
| **V2** | **T3 bertabrakan dengan UX §C, sehingga host arena (S3) tidak punya jalur sah.** T3 menyebut perubahan base "hanya" daftar tertentu. Namun UX §C, yang dinyatakan kanonik, juga menaruh di base: **C-20** (komponen gambar maskot generik), **C-21** (host maskot di `PracticeArena`), **C-8** (dua `<nav>` laci), **C-13** (h2 tersembunyi di kategori), **C-15** (404 `homeHref`), dan **C-17** (`excludeShown`). T2 pun menetapkan arena tetap di base. Akibatnya, Sonnet akan memilih salah satu dari dua jalan yang sama-sama salah: (a) tidak membangun host, atau (b) memasukkan `.cv-board` ke markup base | §3 T2/T3 vs UX §C C-8/C-13/C-15/C-17/C-20/C-21, UX §6.2 L3 | (1) T3 ditulis ulang: "Perubahan base = **tepat** baris UX §C yang kolom lokasinya memuat base: C-4, C-8, C-9, C-13, C-15, C-17, C-20, C-21 (+ P7). Tidak ada yang lain." (2) Tambahkan di §7.4: "Host dirender base `PracticeArena` di slot `.practice__host` (kelas netral) lewat komponen gambar maskot generik C-20. Tampilan papan tugas hanya dari CSS civic (`.tpl-civic .practice__host`). Kelas `cv-*` tidak pernah masuk markup base" |
| **V3** | **Hard Gate P7 memberi informasi yang tidak lengkap kepada pemilik.** P7 menyebut target 44 px sebagai "satu-satunya perubahan tampilan Dapur/Kabar Tekno", dan gerbang rilis §12 meminta "Dapur tanpa diff selain P7". Kenyataannya, UX §C juga mengubah tampilan Dapur lewat **C-9 cincin fokus 3 px** (dan baseline S8c justru merekam status fokus, jadi diff ini *pasti* muncul) serta **C-15 baris path 404**. QA akan gagal oleh kriterianya sendiri, dan pemilik menyetujui sesuatu yang lebih sempit dari kenyataan | §2 P7, §12 gerbang rilis, UX §C C-9/C-15 | Ubah P7 menjadi: "Perubahan tampilan Dapur/Kabar Tekno = target 44 px + cincin fokus 3 px (hanya saat Tab) + baris path 404 (C-15); screenshot diff ketiganya ditunjukkan ke pemilik". Ubah §12 menjadi "Dapur tanpa diff selain daftar P7" |
| **V4** | **Header < 360: ikon 44 px tetap tidak muat di 320.** Dari `lockup-360.png` (320, kop putih): padding 12 + glif 32 + jarak 8 + wordmark **160** + jarak 8 + ikon 44 + jarak 8 + ikon 44 + padding 12 = **328 px > 320**. Bahkan dengan jarak 0 ke tombol, lebarnya tepat 320. D2.16 diputus dari kegagalan tombol **teks**, padahal tombol **ikon** belum pernah dirender. Reflow 320 adalah gerbang rilis | `specimen/lockup-360.png` panel 320 (wm 160 px; tombol mulai tepat di x wordmark + 160) | Tetapkan satu nilai di §4.2 untuk < 360 px: padding sisi **8**, jarak glif–wordmark **6**, jarak antartombol **4**, wordmark tetap 22 px (total ±314 px, sisa ±6). Bila Orkestrator memilih wordmark 20 px, tulis angkanya. Orkestrator **merender ulang panel 320 dengan tombol ikon** (satu tangkapan HTML, seperti `dek-360`) sebelum Hard Gate |

### 6.3 Temuan baru MINOR (boleh diperbaiki bersamaan; tidak menahan status)

| # | Temuan | Perbaikan |
|---|---|---|
| N1 | §7.1 menghitung header 56 px. Spesimen kop menunjukkan ±64 px (tombol 44 + padding 10 × 2). Total menjadi ±533 dan sisa ±107: **6 pintu tetap muat** | Tulis 64 atau tetapkan padding header 6 px agar angka 56 benar |
| N2 | Kontrak `lines` per placement: A7 (umum) dan A8 (serius) sama-sama memakai `articleNext`. Satu kalimat harus melayani dua nada, padahal A8 mensyaratkan "tanpa humor" | Tambah placement `articleSerious`, **atau** tulis aturan "kalimat `articleNext` selalu tanpa humor" |
| N3 | `bust: Partial<…>` tidak menyebut perilaku bila state tidak ada | Tulis: state tidak ada → papan/teks tanpa tokoh (L3), **tidak** diganti state lain. `ImageView` wajib membawa `width`/`height` (CLS 0) |
| N4 | Host arena di papan terang: §6 menulis "tali dari figur ke tepi kiri papan", tetapi §7.4 menulis bust "duduk di papan". Bila figur berada di atas papan, tali tidak bermakna. Bila figur di luar papan, bust berada di atas biru tua, dan itulah persoalan `onDark` | §7.4: "Seluruh bidang bust berada di dalam papan (garis tanah 2 px di papan); tanpa tali di arena; tidak ada piksel bust di atas band biru tua" |
| N5 | Cap Ø88/112 (Visual §4.8) memuat teks panjang "Latihan · di atas ambang (proporsional)". Di 88 px, teks itu turun ke < 13 px dan berisiko tidak terbaca | Isi cap cukup "Latihan". Label lengkap L11 tampil sebagai teks biasa ≥ 15 px di samping skor (dan diumumkan `aria-live`) |
| N6 | Roadmap belum ada (S8 meminta Milestone 0 ditulis di roadmap) | Saat roadmap ditulis, salin §12 utuh dan sertakan T10 |
| N7 | "Lontar" muncul 56× di Visual (§2.3, §5.0, §5.4 "bust 96 + lontar", §8, tabel ornamen). §0 hanya membatalkan nama di §2.5. Angka "bust 96" di hasil arena juga bertentangan dengan A20 (B 72/120) | Tambah satu baris di §0: "Semua sebutan 'Lontar (Tugas)' di Visual dibaca papan tugas `.cv-board`. Ukuran maskot di Visual §5 tunduk pada UX §A" |
| N8 | A1 (UX §A) menetapkan glif header G 28 (360) / G 40 (1280), sedangkan §4.2/§9.7 menetapkan glif 32. Ukuran di 1280 dan ukuran wordmark di 1280 tidak disebut. Padahal §9.6 menyatakan amandemen §A hanya A5 dan A18 | Tambah amandemen A1 di §9.6: "glif 32 (< 1000) / 40 (≥ 1000), wordmark 22 / [nilai] px" |

### 6.4 Penilaian keputusan baru Orkestrator

| Keputusan | Putusan | Alasan |
|---|---|---|
| h1 kecil SS3 15 px (nama site) + dek Zilla 24/40 dari `copy.homeDek` | **Aman** | Sesuai default K1. `dek-360.png`: versi 2 baris rapi; dua varian lain jatuh ke 3 baris. "Urusan warga, dijelaskan" ±265 px, jadi tetap 2 baris di 320 (288 px). h1 kecil tetap h1 tunggal semantik, tanpa dampak SEO (title tidak berubah). Nama masih tampil dua kali, tetapi yang kedua berukuran label, tidak lagi menjadi momen merek. Saran: batasi `copy.homeDek` ≤ 44 karakter di skema zod agar redaksi tidak memecahkan anggaran 2 baris |
| Host arena di papan terang, tanpa `onDark` | **Aman, dengan V2 + N4** | Lebih baik daripada varian `onDark`: nol aset baru, maskot bergaris gelap tetap di latar terang, dan papan memberi bidang sendiri sehingga S3 terpenuhi. Risiko visual (balok krem paling terang di band biru tua bersaing dengan h1) diserahkan ke Gate S12(a) |
| Cap hasil tanpa glif | **Aman, lebih baik** | Menutup ganjalan B2/S14: glif tidak pernah menjadi segel. Cap menjadi momen tipografis yang netral. Lihat N5 soal keterbacaan teks di dalam lingkaran |
| Kontrak data `ChromeView.mascot` | **Aman, dengan N2 + N3** | `null` → nol DOM/request, template tanpa nama tokoh, `seriousCategories`/`noMascotCategories` di data site, `lore` dibatasi ke arena dan Tentang. Semuanya sesuai D1.2 dan A.0 #8. Lokasi penyimpanan data diserahkan ke ADR S8(f), dan itu tepat |
| `loading` bukan lazy di 404/cari kosong (menyimpang dari A.0 #5) | **Aman** | Slot berada di atas lipatan. Atribut `fetchpriority="low"` dan dimensi eksplisit tetap menjaga CLS 0 dan mencegah maskot menjadi LCP |

### 6.5 Jalan ke APPROVED

Perbaiki **V1–V4** di FINAL-SPEC (V4 termasuk satu render panel 320 bertombol ikon). Setelah itu Critic cukup memeriksa empat baris tersebut, dan baris pertama berubah menjadi `# STATUS: APPROVED` tanpa ronde lain. N1–N8 dianjurkan ikut diperbaiki, tetapi tidak menahan status.

### 6.6 Verifikasi ulang

- Bahan: `FINAL-DESIGN-SPEC.md` versi perbaikan (dibaca utuh) dan `specimen/header-320.png` (dilihat sebagai gambar).
- **Putusan: APPROVED.** Keempat MAJOR tertutup. Tujuh dari delapan MINOR tertutup. N6 ditunda secara sah ke penulisan roadmap. Tidak ada kontradiksi baru yang berarti.

| # | Status | Lokasi | Bukti |
|---|---|---|---|
| V1 | **Tertutup** | §9.2 | Brief kini menulis "bun on the viewer's left (her right)" dan "tube … toward the viewer's upper right". Keduanya cocok dengan `a-galuh-bust.png` dan `a-galuh-fullbody.png`. S6 kini terpenuhi |
| V2 | **Tertutup** | §3 T3, §7.4 | T3 kini memuat daftar persis C-2/8/9/13/15/17/20/21, ekspor aditif, dan definisi `practice-callout`. Ada larangan `cv-*` di markup base. Host dirender di `.practice__host` di `PracticeArena` base, dengan tampilan papan dari CSS civic |
| V3 | **Tertutup** | §2 P7, §12 | P7 mencantumkan target 44, fokus 3 px, dan baris path 404. §12 menyatakan "diff lain = regresi". Gerbang rilis merujuk ke daftar P7 |
| V4 | **Tertutup** | §4.2, `specimen/header-320.png` | Header di 320: padding 8, jarak 6/4, wordmark 163 px, ".id" utuh, dengan celah ±11 px sebelum tombol Cari. Panel 359 juga lolos. S9 kini terpenuhi penuh |
| N1 | Tertutup | §7.1 | Header 71, total ±533, sisa ±107 |
| N2 | Tertutup | §3 kontrak | Ada `articleSerious`, selalu tanpa humor |
| N3 | Tertutup | §3 kontrak | Bila state tidak ada, slot tampil tanpa tokoh dan tidak diganti state lain. `width`/`height` wajib |
| N4 | Tertutup | §6, §7.4 | Bust sepenuhnya di dalam papan, tanpa tali di arena, nol piksel di atas biru tua |
| N5 | Tertutup | §6 | Cap hanya berisi "Latihan". Label lengkap tampil sebagai teks ≥ 15 px dan diumumkan `aria-live` |
| N6 | Ditunda (sah) | §12, §13 | Engineer wajib menyalin §12 + T10 ke `IMPLEMENTATION-ROADMAP.md`. Tahap 7 akan memeriksa salinan ini |
| N7 | Tertutup | §0 | Semua "Lontar" di Visual dibaca `.cv-board`. Ukuran di Visual §5 tunduk pada UX §A |
| N8 | Tertutup | §4.2, §9.6 | A1: glif 32/40, wordmark 22/28 |

Sisa kosmetik, tidak menahan status dan boleh dirapikan kapan saja:
- Kolom catatan §0 masih menulis "amandemen §9.6 (A5, A18)", padahal A1 kini juga diamandemen.
- §9.7 dan §11 m1 hanya menyebut ukuran header 22 px. Nilai ≥ 1000 px (40/28) ada di §4.2 dan §9.6, dan dokumen ini lebih tinggi prioritasnya, jadi tidak ambigu.

Beban yang dibawa ke Tahap 7 (LIVE_AUDIT), sesuai §12 dan S12:
- Halaman belum pernah dirender sebagai mockup.
- Host + mentor di arena 360/1280.
- `welcoming` di 48 px.
- Hitungan layar pertama di 360×640 dan 320×568.
- Diff Dapur hanya daftar P7.
- LCP dengan preload Zilla.
