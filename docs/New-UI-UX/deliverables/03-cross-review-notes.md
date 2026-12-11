# 03 — Catatan Saling Review (Ronde 4B)

Gabungan tiga catatan independen. Versi lengkap per agent tetap di file sumber.


---

<!-- sumber: 03-cross-review-ux.md -->
# 03 — Cross-review UX Architect atas proposal Visual/Motion dan Maskot (Tahap 4B)

- Penyusun: `redesign-ux-architect`, mode `CROSS_REVIEW` · 2026-12-11 · branch `feat/new-ui-ux-redesign`
- Dibaca: `02-visual-motion-proposal.md` dan `02-mascot-brand-proposal.md` (keduanya **masih versi R1** saat dibaca), `03-critic-review-r1.md`, `04-orchestrator-decisions.md` Ronde 0 + 1, spesimen `specimen/README.md`.
- Dicek di kode (read-only): `packages/template-kit/src/manifest.ts`, `templates/base/src/{TemplateLayout.vue, views/HomeView.vue, sections/definitions.ts}`, `templates/news/src/{index.ts, manifest.ts}`, `packages/template-kit/src/view-models.ts`, `packages/core/src/site/settings.ts`, `packages/core/src/views/seo.ts`, `apps/web/app/templates.ts`.
- Lingkup: keterbacaan, performa HP 360 px, SEO, dan A11y. Poin yang sudah diputus D1.x **tidak diulang**, kecuali bila keputusan itu punya konsekuensi UX yang belum tertulis.
- Format: **masalah → usulan**. Kode: **[B]** blocker untuk FINAL-SPEC, **[M]** major, **[m]** minor.

---

## 1. Visual & Motion (`02-visual-motion-proposal.md`)

**V1 [M] Tanggal di kop header (§4.2, 1280).** HTML akan di-cache di CDN, jadi "Kamis, 11 Desember 2026" di header bisa basi berhari-hari. Di situs info publik, pembaca bisa mengira tanggal itu adalah tanggal informasi. → Hapus tanggal dari header. Tanggal hanya muncul di meta artikel (terbit dan diperbarui) dan di Indeks berita.

**V2 [M] h1 artikel 30 px / 1,1 di 360 (§3.5, §5.2).** Spesimen Orkestrator memakai h1 28/1,15 dan hasilnya 4–6 baris untuk judul produksi terpanjang. Di 30 px, kira-kira bertambah satu baris, sehingga tepi atas Intinya mendekati batas 640 px (UX §4.2). → Batas bawah `--ed-t-h1` di 360 dibuat **28 px** (`clamp(1.75rem, …)`). Dek dibatasi lewat aturan redaksi (excerpt ≤ 160 karakter), bukan `line-clamp`, karena memotong isi visual merugikan pembaca.

**V3 [M] Biaya font display (D1.18).** Dari spesimen, Zilla menghemat 2 baris pada 4 judul (±16 px per judul), tetapi menambah **+14,2 KB preload di jalur kritis** jaringan 4G lemah. Untuk keterbacaan, untungnya kecil. → Bila Zilla tetap dipilih karena identitas: preload **hanya** font isi (SS3 400), font display dimuat dengan `font-display: swap` + fallback ber-`size-adjust`/`ascent-override` (CLS judul < 0,02). Tanpa bukti identitas yang kuat, ikuti D1.18 (PJS).

**V4 [M] Ledger di 360 (§4.4).** Dengan thumb 88 px di kanan, kolom judul tersisa ±228 px, atau ±22–24 karakter per baris Zilla 19 px. Judul panduan yang panjang jadi 4–5 baris, dan satu baris ledger ±150–170 px. Akibatnya, "Terbaru 6 baris ≈ 720 px" sebenarnya ±1.000 px. → Di < 400 px, thumb dibuat 72 px. Bisa juga hanya baris pertama yang bergambar, sementara baris 2–6 tanpa thumb (tetap utuh, sesuai §6 Critic). QA mengukur dengan 6 judul produksi.

**V5 [M] Bilah baca + daftar isi sebagai "lembar bawah" (§5.2).** Bagian bawah layar HP adalah tempat iklan jangkar AdSense dan tombol sistem Android. Usulan ini juga belum punya spesifikasi fokus. → Gunakan `<dialog>` modal yang turun **dari bawah bilah baca (atas layar)**. Fokus pindah ke judul dialog, Esc atau "Tutup" mengembalikan fokus ke tombol, dan memilih tautan menutup dialog lalu menggulir dengan `scroll-padding-top: 52px`. Spesifikasi tunggal bilah ada di UX §4.1 R2.

**V6 [M] Sorotan beranda `eager` + `fetchpriority=high` (§5.1).** Di 360, sorotan berada di bawah papan pembuka (±470 px), sehingga bukan kandidat LCP. Prioritas tinggi justru merebut bandwidth dari CSS dan font. → `fetchpriority=high` hanya bila hero adalah section **pertama** di layout. Selain itu pakai `loading="lazy"` dengan ukuran eksplisit. Untuk Konoha, hero berada setelah `search-box`.

**V7 [M] Filter kategori "Semua · Panduan · Berita" + "Paling dicari di map ini" + "24 artikel" (§5.3).** Bila filter memakai `?type=`, muncul URL baru yang bisa terindeks atau terduplikasi. Bila filter hanya di klien, hasilnya salah karena hanya menyaring 10 artikel per halaman. "Paling dicari" adalah klaim popularitas tanpa data (analog K7). → Fase 2 hanya memakai tautan subkategori (URL kanonik yang sudah ada). "Paling dicari di map ini" dihapus. Jumlah artikel baru tampil setelah `total` ada di VM.

**V8 [M] Stabilo punya dua makna.** Stabilo dipakai untuk angka kunci (keyFact) dan juga untuk "kata cocok" di hasil cari (§5.5). Pembaca akan menganggap kata yang distabilo itu penting. → Stabilo hanya untuk keyFact dan nilai kunci Intinya. Kata yang cocok di hasil cari cukup ditebalkan (`<strong>`), tanpa latar.

**V9 [M] Kosakata tema di h1 dan instruksi.** Contohnya h1 404 "Halaman ini tidak ada di arsip.", cari kosong "Belum ada berkas untuk …", dan footer "Arsip ini diperbarui setiap hari kerja". Ini melanggar D1.16 ("arsip" hanya kata internal), dan kalimat footer adalah klaim frekuensi yang tidak terverifikasi. → h1 404 menjadi "Halaman tidak ditemukan", cari kosong menjadi h2 "Belum ketemu "{kata}"". Kalimat footer diganti "BeritaKonoha bukan situs pemerintah." (D1.5). Lihat leksikon UX §B.

**V10 [B] Kosakata lewat `settings.labels` tidak bisa dipakai apa adanya.** Skema `labels` di core **ketat, hanya 4 kunci** (`search`, `searchPlaceholder`, `archive`, `archiveHint`; `packages/core/src/site/settings.ts:79-90`). Daftar teks di §7 langkah 7 (Intinya, Catatan redaksi, Akademi, teks 404/cari kosong) berarti mengubah core dan form admin **semua site**. → Teks khusus civic disimpan di **opsi manifest `templates/civic`** (grup `copy.*` dengan `meta.title` untuk form admin). Tidak perlu perubahan core, dan Dapur tidak melihatnya. Detail di UX §C.

**V11 [m] Tab map kategori (§4.7).** `clip-path` miring diterapkan pada kotak berisi h1, sehingga huruf terakhir bisa terpotong saat zoom 200% atau spasi teks 1.4.12. → Bentuk miring dipindah ke pseudo-elemen di belakang teks, padding kanan ≥ 16 px, dan h1 tetap teks biasa.

**V12 [M] Navigasi tunggal vs laci (§4.2).** Baris rubrik (tingkat atas) dan laci (pohon penuh + Urusan cepat + Tentang) memang berbeda isi, jadi menyatukannya justru menyembunyikan subkategori. → Pakai dua `<nav>` berlabel beda ("Rubrik", "Menu lengkap"). Laci yang tertutup memakai `<details>`/`hidden` sehingga tidak masuk pohon aksesibilitas, tanpa `aria-hidden` manual.

**V13 [M] M18 hitung-naik skor 600 ms.** Angka yang terus berubah bisa dibacakan berulang oleh pembaca layar. → Angka animasi diberi `aria-hidden`. Nilai final ditulis sebagai teks, lalu diumumkan **sekali** lewat wilayah `aria-live` persisten di akar arena (UX L10).

**V14 [M] Skor dari `localStorage` di band Akademi beranda dan kartu ujian.** Skor baru muncul setelah hidrasi, sehingga menimbulkan CLS di beranda. → Di arena, ruang baris skor dipesan di SSR (UX L4). Di beranda, skor tidak ditampilkan. 4 mentor WebP di band beranda memakai `loading="lazy"` + `width`/`height`.

**V15 [M] `MascotSlot` xs 40 / md 120 badan penuh / lg 176–200 badan penuh (§4.10).** Ukuran 40 px jatuh di celah tangga D1.12 (glif ≤ 32, wajah ≥ 48), dan aset badan penuh belum ada. Papan pembuka lg `eager` juga menambah byte di atas lipatan. → Pakai ukuran sah di UX §A: bust 48–144, dengan badan penuh **hanya satu baris** (host arena ≥ 1000 px) dan hanya bila filenya lulus Gate.

**V16 [M] M14 "Sembunyikan" maskot + `localStorage`.** SSR selalu merender maskot, lalu maskot hilang setelah hidrasi. Hasilnya CLS, kedipan, dan JS tambahan untuk elemen 48 px. → Tidak ada tombol tutup di luar arena. Maskot kecil, statis, berada di aliran dokumen, dan maksimal 1 per halaman (UX §A).

**V17 [M] CSS civic ikut diunduh semua site.** `apps/web/app/templates.ts` mengimpor semua template secara eager, dan CSS diimpor di level modul `index.ts`. Jadi, walaupun template baru sesuai D1.1, CSS civic tetap terbawa ke Dapur dan Kabar Tekno. → Engineer mengukur delta CSS gzip untuk Dapur. Targetnya ≤ +4 KB gz. Bila lebih, CSS dipisah per template (mode `TEMPLATES`, ADR-001).

**V18 [m] `theme-color #0e2f56` + kop putih.** Bilah alamat Chrome Android berwarna biru tua di atas header putih. → Putuskan lewat render. `theme-color` menjadi field **opsional** di settings site, bukan diturunkan otomatis dari `color.primary`, supaya bilah alamat Dapur tidak berubah diam-diam.

---

## 2. Maskot & Brand (`02-mascot-brand-proposal.md`)

**M1 [B] Peta penempatan §9 bertabrakan dengan batas UX.** Beranda punya dua kemunculan (sambutan 56/120 + avatar "Pilihan redaksi" 40/48), maskot juga muncul di kategori layanan, dan "Catatan Bu Laras" ditaruh setelah Intinya. → Pakai tabel tunggal **UX §A** (D1.15). Di luar arena, maskot utama maksimal 1 per halaman, tidak ada di kategori umum, dan di artikel hanya di "Langkah berikutnya".

**M2 [M] Maskot loading/error 32–40 px "bila loading > 600 ms".** Situs ini memakai navigasi dokumen penuh (ADR-007), sehingga hampir tidak ada keadaan loading. Ukuran 32–40 juga berada di rentang glif. → Hapus dari Fase 2. Halaman galat 500 tanpa maskot.

**M3 [M] Sapaan berbasis jam** (`welcoming` pagi/siang, `idle` malam, microcopy #2 "Masih terjaga?"). Sapaan ini butuh jam per permintaan, sehingga bentrok dengan cache HTML CDN dan memicu *hydration mismatch*. → Cukup satu state dan satu kalimat statis per konteks, tanpa variasi jam.

**M4 [M] Microcopy yang menjanjikan interaksi chatbot.** Contohnya #1 "Ketik saja, nanti saya tunjukkan jalannya" dan #9 "berkasnya sedang saya ambil dari arsip". Pembaca bisa mengira maskot akan menjawab, padahal pagar #4 proposal itu sendiri melarangnya. #8 "Arsipnya masih lengkap" adalah klaim yang tidak bisa dicek. → Kalimat harus menunjuk elemen nyata: "Ketik urusan Anda di kotak cari, atau pilih salah satu di bawah." #9 dihapus. #8 menjadi "Halaman ini sudah pindah atau memang tidak ada. Coba cari di sini."

**M5 [M] Rig SVG inline (§8.3), opsi `mascot` (§8.3), kedip (§8.1).** Keputusannya sudah ada di D1.2, D1.3, dan D1.14. Konsekuensi UX yang perlu dicatat: SVG inline dengan 10 set wajah menambah byte HTML di setiap halaman, sehingga melanggar UX §11.8 (HTML artikel ≤ +10%) dan tidak ter-cache. `<img>` per state ter-cache lintas halaman. → Daftar state minimum untuk web diturunkan dari §A: **7 file** (`welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`, `idle`). `happy`, `thinking`, dan `disappointed` hanya untuk medsos/stiker.

**M6 [M] Pra-muat state di arena.** → Menu hanya memuat `welcoming`. `celebrating` dan `teaching` di-*prefetch* saat tahap soal dimulai, bukan di menu. Totalnya ≤ 3 × 8 KB dan tidak berada di jalur render menu.

**M7 [M] Hasil di bawah ambang: `disappointed` → `teaching`.** Wajah kecewa sang pemimpin di depan peserta yang belum lolos terasa menghakimi, dan butuh dua request + transisi. → Langsung `teaching` dengan kalimat dorongan (#13). `disappointed` tetap dipakai untuk mentor (pemetaan `sad`).

**M8 [M] Lockup header 32 px berupa wajah (§9, §10.3).** Ukuran ini masuk rentang glif D1.12. → Header memakai **glif 28 px (360) / 40 px (1280)**. Wajah hanya dipakai ≥ 48 px (OG, apple-touch, manifest, avatar medsos).

**M9 [M] 404 112/160 dan cari kosong 96/144.** Di 360, figur 112 px ditambah h1 dan kotak cari mendorong "Urusan cepat" keluar layar pertama. → 360: 96 px **di bawah** kotak cari, sejajar kalimat bantu (tidak di atas h1). 1280: 144 px di kolom kanan.

**M10 [M] Gelar lore "Kepala Desa" (D1.11).** "Kepala Desa" adalah **jabatan pemerintahan nyata**. Maskot bergelar itu di situs yang memuat bansos bisa disangka pejabat sungguhan, sehingga bertentangan dengan D1.5 ("bukan situs pemerintah"). → Gelar hanya tampil di arena dan halaman Tentang, tidak pernah di artikel atau beranda. Bila gelar dipakai, kalimat di Tentang menyebutnya tokoh fiksi. Lihat UX §B.

**M11 [m] Nama dan peran tokoh di setiap kemunculan (§9, kit medsos "Catatan Bu Laras").** → Di akhir artikel tidak ada nama tokoh, karena blok "Langkah berikutnya" milik redaksi (D1.11). Nama hanya muncul di beranda dan arena. Carousel memakai "Catatan Redaksi".

**M12 [m] Pose menunjuk dan properti yang menunjuk** (`teaching`: tusuk sebagai penunjuk, §8.1). "Langkah berikutnya" bisa berada dekat slot iklan. Tokoh yang menunjuk ke samping berisiko dianggap mengarahkan perhatian ke iklan (kebijakan AdSense). → Pose web tidak menunjuk ke samping, dan arah pandang ke teks di sebelahnya. Ini perlu dicek pada aset B3 revisi.

**M13 [m] Aksesibilitas aset.** → Cukup `<img alt="">` (dekoratif), tanpa `aria-hidden` tambahan. Kalimat maskot ditulis sebagai teks nyata, dan `width`/`height` eksplisit (CLS 0). Nama file per state di media site boleh memakai nama tokoh, tetapi kode template hanya mengenal `state`.

---

## 3. Yang saya terima dari rekan (dan sudah masuk revisi UX R2)

- Hitungan header 320 dari Creative (280 px, teks muat) menjadi jalur utama. Ikon 44 px menjadi cadangan.
- "Map ganda" Creative diadopsi menjadi **rubrik berpasangan** untuk mengganti tiga strip beruntun.
- Bilah pemandu arena 48 px dari Creative diterima. Spesifikasi L6 UX (44 px) dinaikkan menjadi 48 px.
- Tangga ikon dua jalur dan bingkai ubin biru tua + cakram kuning dari Mascot dipakai di UX §10.4.
- Pagar interaksi §7.3 Mascot (tidak muncul di bencana/duka, bukan byline, tidak mengaku resmi) dimasukkan ke §A.

---

<!-- sumber: 03-cross-review-creative.md -->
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

---

<!-- sumber: 03-cross-review-mascot.md -->
# 03 — Cross-Review Mascot & Brand (Tahap 4B)

- Penyusun: `redesign-mascot-brand`, mode `CROSS_REVIEW` + revisi konsep · 2026-12-11 · branch `feat/new-ui-ux-redesign`
- Bahan yang dibaca dan dilihat: `03-critic-review-r1.md` (§1, §2, §4, §5, §6, §7), `04-orchestrator-decisions.md` (Ronde 0 dan Ronde 1), `02-ux-ia-proposal.md` (§2.5, §3, §9, §10.4), `02-visual-motion-proposal.md` (§2–§4, §4.10, §6.3), `specimen/README.md` + `typo-360.png`, render R1 `mascot/render/*.png`, dan keempat mentor `guides/{bima,sena,tegar,rani}-idle.webp`.
- Hasil revisi: 3 konsep baru di `mascot/r2/`, revisi `02-mascot-brand-proposal.md` (bertanda **Revisi R2**).
- Batas jujur: agent ini tidak punya Bash dan tidak bisa merender. Semua geometri R2 dihitung dari koordinat SVG. Penilaian final tetap dari render Orkestrator (PNG 16/32/48/64/180/512, grayscale glif, komposit fullbody + 4 mentor).

---

## 1. Pengakuan atas R1 (setelah melihat render sendiri)

Saya melihat ulang `konsep-a-laras-bust.png`, `konsep-a-laras-ekspresi.png`, dan `konsep-b-kirana-icon-SHEET.png` di samping `bima-idle.webp` dan `sena-idle.webp`. Kritik Critic benar pada pokoknya:

1. **Satu rig wajah dipakai tiga kali.** Saya membangun satu sistem mata/alis/mulut, lalu hanya mengganti rambut dan baju. Akibatnya ketiga konsep tidak bisa dibedakan dari wajahnya.
2. **Tidak ada usia.** Mata besar dengan dua titik kilau, pipi merona berbentuk elips, dagu pendek, dan senyum "U" adalah kode visual usia 20-an. Uban satu garis tidak cukup untuk menimbangnya.
3. **Gaya dunia lain.** Mentor adalah vinyl 3D tanpa garis luar. R1 memakai garis tinta hitam seragam 6 unit dan cel satu tingkat. Di samping mentor, R1 terlihat seperti stiker dari produk lain.
4. **Bust saja.** Tanpa tangan dan postur, "wibawa" hanya diklaim di teks.
5. **Lambang ✦.** Di 32 px yang tersisa hanya bintang empat sudut berlengan cekung, yaitu bentuk "AI sparkle". Ketupat di tengahnya, satu-satunya pembeda, hilang.
6. **Skor menggelembung.** Ikon 16 px saya beri nilai 4–5 sebelum ada render. Render membuktikan sebaliknya.

---

## 2. Tanggapan per poin kritik

Kode: **T** = terima, **TS** = terima sebagian, **TL** = tolak (dengan alasan).

### 2.1 BLOCKER milik Mascot

| # | Kritik | Sikap | Tindakan R2 |
|---|---|---|---|
| B1 | Aset badan penuh dan 6 dari 10 state belum ada | **T** | Setiap konsep punya `-fullbody.svg` (viewBox 258×369, sama dengan bingkai WebP mentor, kaki menapak di y ≈ 358) dan `-ekspresi.svg` berisi **10 state lengkap**, masing-masing dengan grup `{x}-{state}-alis/-mata/-mulut/-tangan` ber-id. Tidak ada ukuran yang asetnya "Fase 3 opsional" |
| B3 | Tiga konsep = satu wajah tiga kostum | **T** | Konstruksi wajah dibangun ulang per konsep (§3 di bawah). Tidak ada satu path pun dari R1 yang dipakai ulang |
| B4 | Tidak ada bukti keselarasan dengan mentor | **TS** | Gaya diselaraskan menurut D1.13: **tanpa garis hitam seragam**. Setiap bidang bergaris warna lokalnya sendiri yang digelapkan (kulit `#9a5c3c`, biru tua `#05142a`, bambu `#6b5023`), ditambah **2 tingkat bayangan** (bayangan bidang + bayangan oklusi) dan satu sorotan. Proporsi badan penuh 2,47–2,56 kepala. Komposit PNG adalah tugas Orkestrator. Saya hanya bisa menyiapkan fullbody di bingkai yang sama |
| B7 | Jalur aset tidak bisa diimplementasikan | **T** (sudah diputus D1.3) | Rig `MascotFigure.vue` + `rig/*.ts` di `templates/base` **dicabut**. Master SVG berlapis = sumber desain; ekspor file statis per state ke media site; komponen generik memuat lewat `<img>`. Anggaran: ≤ 8 KB gzip per bust, ≤ 14 KB per badan penuh |

### 2.2 Poin §5.2 Mascot

| # | Kritik | Sikap | Tindakan R2 |
|---|---|---|---|
| 2 | "Pemimpin Redaksi" fiktif | **T** | Ketiga konsep bergelar lore **Kepala Desa**, dengan julukan watak (Penjaga Gulungan / Ibu Pengayom / Mantan Penjaga Gerbang). Blok editorial = "Catatan Redaksi" yang ditandatangani tim nyata (D1.11). Maskot tidak pernah tampil sebagai penanda tangan, byline, atau avatar penulis |
| 3 | Lambang ✦ "AI sparkle" | **T** | ✦ ditinggalkan. Lambang baru **Ketupat Anyam** (`r2/glyph.svg`): ketupat bersisi lurus, anyaman 2×2, dua helai janur di sudut atas. Siluetnya satu bentuk tunggal di 16 px (risiko tersisa di §4.3) |
| 4 | Tangga ikon dua jalur | **T** | 16–32 px = glif; ≥ 48 px = wajah dalam ubin biru tua + cakram kuning (bingkai R1 dipertahankan sesuai Critic §6) |
| 5 | Uban A terbaca pita di dahi | **T** | Tidak ada elemen terang **melintang** di dahi pada konsep mana pun. Uban A dipindah ke **pelipis kiri-kanan** (vertikal). Uban C berupa jumput diagonal dari puncak ke pelipis kanan. Tepi kerudung B adalah lengkung halus warna kain, bukan pita kontras |
| 6 | B (kerudung) bukan maskot utama | **T** dengan D1.10 | Konsep berkerudung dipertahankan sebagai **salah satu dari 3 pilihan** (pemilik berhak melihatnya), tetapi **bukan rekomendasi utama**. Warnanya diganti dari marun ke biru tua agar tidak menambah warna jenuh keempat |
| 7 | Komposisi 360 nyata (kop putih, biru tua, catatan 40–56 px, 404 96 px) | **TS** | Lockup kop putih dan biru tua dibuat sebagai SVG nyata, masing-masing dengan baris wajah dan baris glif. Komposisi halaman 360 adalah wewenang UX/Creative, dan rendernya oleh Orkestrator. Saya memberi spesifikasi slot di §4 |
| 8 | Kedip loop dan putaran 360° di luar arena | **T** | Dihapus. Tidak ada efek tabur (bintang, gelembung) di lembar ekspresi R2. Emosi dibawa wajah + tangan |
| 9 | Kalibrasi skor | **T** | Matriks R2 di proposal: kriteria yang belum terbukti render dibatasi **≤ 3** |
| 10 | Microcopy #14 "teh dingin menunggu soal nomor tujuh" | **T** | Diganti dengan kalimat yang tidak menyinggung kecepatan pembaca |
| 11 | `happy` dengan lidah | **T** | Semua mulut terbuka R2 hanya menampakkan gigi atas. Tanpa lidah |

### 2.3 Poin lintas yang saya tolak atau beri catatan

| Kritik | Sikap | Alasan |
|---|---|---|
| Critic §4.3: ronde berikut "1 utama + 1 cadangan" | **TL** (mengikuti D1.9) | Pemilik meminta 3 konsep. Ketiganya tetap wajib lulus B3 |
| Critic §1 butir 1: pipi merona = estetika avatar | **TS** | Rona tidak dihapus total karena keempat mentor bermuka merona, dan menghapusnya justru memutus DNA semesta. Rona R2 dibuat lebar dan pucat (opasitas 0,22–0,25) di bawah sorotan tulang pipi, bukan elips pastel tegas |
| Critic §4.1: "bust frontal simetris" | **TS** | Bust tetap frontal karena ikon dan medsos butuh wajah lurus ke depan. Simetri dipatahkan lewat **asimetri siluet** (A: sanggul kiri bawah + tabung kanan atas; C: kepang kiri + ekor selubung kanan), senyum miring (A, C), dan tangan per state |

---

## 3. Bukti bahwa ketiga wajah R2 benar-benar berbeda

| Unsur | A · Bu Galuh | B · Bu Asih | C · Bu Ratri |
|---|---|---|---|
| Bentuk kepala | Oval panjang, rahang bersudut, dagu persegi kecil (lebar 176, tinggi 215 unit) | Persegi membulat, pipi penuh, dagu lebar (184 × 220) | Belah ketupat terbalik: tulang pipi lebar, dagu meruncing (180 × 220) |
| Garis mata | Almond datar, **kelopak atas setengah turun** (menutup ±40% iris), lipatan kelopak ganda | **Sabit tersenyum**: kelopak bawah terangkat, garis atas melengkung ∩, kaki gagak 3 garis | Almond **naik di sudut luar**, kelopak bertudung (*hooded*), lipatan dekat garis bulu |
| Iris | r 7,5, satu kilau kecil | r 7, sangat kecil terhadap mata | r 6,5, sedikit melirik |
| Alis | Lurus tebal, menukik tegas ke tengah | Melengkung lembut, ujung membulat, abu-cokelat | Lurus bersudut dengan tekukan tajam di ujung luar + **takik bekas luka** di alis kanan |
| Hidung | Batang lurus, bayangan di sisi kiri | Lebar, ujung bulat, cuping terlihat | Ramping, sorotan batang hidung |
| Mulut idle | Senyum tertutup, sudut kanan naik (yakin) | Senyum penuh, lesung di kedua sudut (hangat) | Senyum miring satu sisi (jenaka) |
| Penanda usia | Uban pelipis, kantung mata, lipatan kelopak, garis senyum | Garis tawa dalam, pipi turun (*jowl*), kaki gagak, kacamata baca bertali | Garis senyum sepihak, kaki gagak, kepang abu-hitam |
| Penanda desa-ninja (orisinal) | **Tabung gulungan bambu** di punggung, tali kulit menyilang dada dengan gesper Ketupat Anyam; jas silang biru tua bersabuk | **Pelindung lengan kain** (tekko) biru tua bertali kuning; **tongkat bambu berkepala ketupat anyam**; sabuk lebar bersimpul | **Selubung leher** (kain penutup wajah ninja yang diturunkan) dengan dua ekor kain berkibar; pembebat betis dan lengan |
| Siluet hitam 32 px | Massa kepala + **benjolan sanggul kiri-bawah** + **batang diagonal kanan-atas** | **Kubah lonceng** mulus melebar ke bahu | Kepala ramping di atas **cincin tebal** + **ekor kain ke kanan** + **kepang turun di kiri** |

Uji siluet terhadap mentor: mentor punya kepala raksasa (±1,8 kepala) dengan puncak runcing (Bima, Tegar), sanggul atas (Sena), atau rambut panjang lurus (Rani), semuanya dengan ikat kepala melintang. Tidak ada konsep R2 yang memakai elemen melintang di dahi, sanggul atas, atau rambut runcing.

---

## 4. Kritik dan penyelarasan terhadap proposal UX & Visual

### 4.1 Palet

| Hal | Temuan | Usulan |
|---|---|---|
| Ungu `#55308a` (Visual §3) | Sudah diputus D1.6: satu peran saja | Maskot R2 **tidak memakai ungu sama sekali**. Garis kiri balon/catatan maskot memakai `--ed-primary`, bukan ungu |
| Warna jenuh keempat | R1 B (marun) dan C (jingga) melanggar K1 | R2 hanya memakai keluarga biru tua (`#0e2f56`, baja `#34557d`, kerudung `#1f4170`) + kuning `#ffc93c`. Warna lain adalah **netral bahan** (krem kain, bambu, kulit, abu rambut) yang desaturasi. Kontras: biru tua di putih 13,5:1, kuning di biru tua 8,8:1 |
| Kertas `--ed-paper ≈ #fff7e4` | Kulit maskot (`#e3a87e`) di atas kertas kuning muda kontrasnya rendah (±1,6:1) | Maskot di atas kertas wajib memakai bingkai ubin/cakram **atau** tampil sebagai figur bergaris lokal gelap (siluet tetap terbaca karena rambut dan busana gelap) |
| Tinta stempel/cap | D1.5–D1.6 | Maskot tidak memegang atau memakai cap. Usulan Visual §2.5 "maskot memakai cap sebagai bros" **saya tolak**: bros sekarang adalah gesper Ketupat Anyam, bukan segel verifikasi |

### 4.2 Ukuran slot (K2) dan penempatan

| Slot | UX §9 | Visual §4.10 | Usulan Mascot R2 (masukan ke tabel tunggal UX, D1.15) |
|---|---|---|---|
| xs | — | 40 headshot | **40–56 px = `-icon` (wajah dalam bingkai)**. Di bawah 48 px wajah mulai kehilangan mata; untuk ≤ 40 px di samping teks pakai bingkai ikon, bukan bust telanjang |
| sm | beranda ≤ 72, akhir artikel ≤ 56 | 72 headshot | **56–72 px = bust per state** (ekspor dari lembar ekspresi, potong kepala-bahu) |
| md | 404/kosong ≤ 96 | 120 badan penuh | **96 px (HP) / 120–144 px (desktop) = badan penuh** `-fullbody`. Aset kini ada, jadi B1 tidak lagi memaksa Creative mengganti slot ke headshot. Default HP tetap 96 mengikuti UX |
| lg | — | 176–200 badan penuh, `eager` di atas lipatan | **Tolak di atas lipatan.** Papan pembuka beranda desktop memakai md 120–144, `loading=lazy` bila di bawah lipatan. Di arena (sapaan Akademi, hasil) lg 176 boleh karena arena adalah pengecualian MASTER |
| Arena host (K13) | host [S] | lg + balon | **Badan penuh setinggi bingkai mentor** (viewBox sama 258×369), ditempatkan **paling kiri** barisan, sedikit lebih tinggi lewat alas/teras, bukan medali kecil. Hierarki dibangun dari proporsi dewasa 2,5 kepala vs mentor 1,8 kepala |

Penempatan: saya setuju tabel boleh/tidak UX §9 tanpa perubahan. Dua catatan:
1. Visual §4.4d menaruh headshot maskot di catatan redaksi. Dengan D1.8 (block `note` = [N]) dan D1.11, **maskot tidak menempel di blok Catatan Redaksi**. Tempat maskot di artikel hanya "Langkah berikutnya" (≤ 56 px, `teaching`, panduan non-politik).
2. Visual §6.3 M14 "Sembunyikan" untuk slot menetap: di luar arena tidak ada slot menetap, jadi tombol ini hanya perlu di arena.

### 4.3 Lockup header kop putih (D1.17, K11)

- **Lockup dibuat untuk kop putih** (`r2/lockup-kop-putih.svg`): ubin biru tua terlihat utuh di atas putih, wordmark biru tua. Varian `r2/lockup-biru-tua.svg` untuk footer/band Akademi: ubin melebur ke latar, sehingga yang terbaca adalah cakram kuning (wajah) atau ketupat (glif).
- **Dua baris per file:** (1) lockup wajah untuk header desktop (ikon 48 px), (2) lockup glif untuk header HP (ikon 32–40 px). Ini memenuhi D1.12 tanpa memaksa wajah di bawah 48 px.
- **Wordmark:** digambar sebagai **path monoline geometris** (ujung bulat, x-height besar). "Berita" tebal 16 unit, "Konoha" 20 unit, ".id" warna `--ed-ink-soft` `#4b515f` (di biru tua: kuning). Huruf acuan: **Plus Jakarta Sans 800** (Tokotype, foundry Indonesia). Alasannya: spesimen Orkestrator (`typo-360.png`) menunjukkan Zilla Slab hanya unggul 2 baris dari 19–21. Menurut saya itu tidak cukup untuk mengganti huruf merek dengan huruf merek Mozilla. Keputusan huruf display tetap milik Creative/Critic (D1.18). Bila Zilla menang, wordmark perlu digambar ulang (ini tercatat sebagai risiko).
- **Risiko kop:** bila kop memakai garis ganda (`--ed-line-kop`), lockup **tidak** boleh diletakkan di tengah di atas garis ganda dengan lambang, karena itu tata letak kop dinas yang dilarang D1.5. Lockup tetap rata kiri.

### 4.4 Kosakata

Setuju dengan D1.16: "Hokage" bukan label UI, Shinobi tidak dipakai, dan "arsip" hanya kata konsep. Nama tokoh + gelar "Kepala Desa" adalah satu-satunya label karakter. Saya mengusulkan UX mengganti baris leksikon "Shinobi: terima terbatas" menjadi "tidak dipakai" agar sama dengan Critic K12.

---

## 5. Yang saya pertahankan dari R1 (Critic §6)

- bingkai ubin biru tua + cakram kuning untuk ikon ≥ 48 px;
- pemetaan mood `engine.ts` → state (`sad → disappointed` memperbaiki wajah tersenyum saat salah);
- pagar interaksi §7.3;
- "Hokage" bukan label UI;
- tangga ikon + OG default;
- kit medsos sebagai struktur.

"Rig berlapis dengan pertukaran grup" dipertahankan sebagai **cara membuat file**, bukan cara runtime (D1.3).

---

## 6. Hal yang perlu Orkestrator cek di render R2

1. `glyph.svg` di 16/32 px warna dan grayscale: apakah terbaca sebagai satu ketupat, bukan berlian/belah ketupat polos atau "kado"? Apakah janur terlihat sebagai tonjolan 1–2 px?
2. `-icon.svg` di 48/64: apakah ketiga konsep bisa dibedakan **tanpa warna** (sanggul + tabung / kubah / cincin + kepang)?
3. Komposit `-fullbody.svg` + 4 mentor di tinggi 128 px dan 369 px: apakah garis lokal + 2 tingkat bayangan cukup dekat dengan vinyl 3D, atau masih terbaca "stiker"?
4. Lembar ekspresi: apakah `serious` dan `disappointed` cukup berbeda di 72 px?
5. Lockup kop putih di lebar 360 px (ikon 40 px): apakah wordmark muat dalam ≤ 240 px?
