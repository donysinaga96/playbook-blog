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
