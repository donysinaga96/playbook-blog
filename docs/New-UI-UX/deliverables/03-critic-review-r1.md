# STATUS: NEEDS_REVISION

> Status per area: **UX/IA: NEEDS_REVISION (ringan)** · **Visual & Motion: NEEDS_REVISION (berat)** · **Maskot & Brand: REJECTED.** Ketiga konsep ditolak sebagai kandidat final (VETO), tetapi pipeline teknis dan bingkai ikonnya dipertahankan.
> Rekap temuan: **8 BLOCKER · 16 MAJOR · 10 MINOR.**

# 03 — Kritik Independen Ronde 1 (Tahap 4A)

- Penyusun: `redesign-design-critic` (mode `REVIEW_PROPOSALS`, Ronde 1) · 2026-12-11 · branch `feat/new-ui-ux-redesign`
- Bahan yang benar-benar dibaca/dilihat:
  - `01-discovery-audit.md`, `01-mascot-brand-audit.md`, `01-baseline-qa.md`, `02-ux-ia-proposal.md`, `02-visual-motion-proposal.md`, `02-mascot-brand-proposal.md`, `02-orchestrator-render-check.md`, `04-orchestrator-decisions.md` (Ronde 0).
  - Screenshot baseline `beranda.desktop`, `beranda.mobile360`, `artikel.mobile360`, `latihan-cpns.mobile360`, `404.mobile360`.
  - Render PNG maskot: `*-bust.png` ketiga konsep, `*-icon-SHEET.png` ketiga konsep, `konsep-a-laras-ekspresi.png`, `konsep-b-kirana-ekspresi.png`.
  - Mentor `guides/bima-idle.webp` dan `rani-happy.webp`.
- Batas jujur: belum ada mockup yang dirender untuk usulan visual dan UX. Penilaian dua area itu didasarkan pada spesifikasi teks dan wireframe, lalu dicek silang dengan screenshot baseline. Hanya maskot yang dinilai dari render nyata.

---

## 0. Putusan dalam satu layar

1. **UX/IA adalah proposal terkuat.** Isinya disiplin, jujur ("Urusan cepat", bukan "Paling dicari"), punya anggaran layar pertama yang terukur, dan aman multi-site. Kelemahannya ada di sisi komposisi, bukan logika. Contohnya, beranda ditutup dengan **tiga category-strip berturut-turut** ([6][7][8]), padahal aturan §3.4 di proposal yang sama melarang lebih dari dua section berpola sama berurutan.
2. **"Kop & Cap" adalah satu-satunya ide visual yang benar-benar tidak generik**, tetapi ia meminjam **wibawa visual dokumen pemerintah** (kop surat dinas, stempel bundar berlambang) untuk situs swasta yang sebagian isinya ditulis agent AI dan menyasar pembaca rentan (bansos). Ditambah cap "Bersumber resmi" yang dipasang **otomatis** bila ada `facts.source` atau domain `.go.id`, hasilnya adalah **segel kepercayaan algoritmik yang terlihat resmi**. Ini BLOCKER kredibilitas (poin 12). Proposal ini juga melanggar aturannya sendiri: "≤ 2% piksel ungu" dan "cap itu langka".
3. **Ketiga maskot adalah satu wajah dengan tiga kostum.** Render membuktikan konstruksi wajahnya identik: mata almond dengan kibasan bulu mata luar, iris dan titik kilau, alis, hidung kail, senyum "U", dan elips pipi. Bedanya hanya rambut/kerudung dan warna baju. Di 16 px pembedanya **hanya warna** (dikonfirmasi `02-orchestrator-render-check.md`). Ketiganya tampak berusia 20-an, tidak berwibawa, tidak punya satu pun penanda "desa ninja", dan bergaya *avatar-maker* (garis hitam tebal seragam, cakram pastel, bust frontal simetris). Di samping mentor vinyl 3D, mereka terlihat seperti stiker dari produk lain. **VETO.**
4. **Ketiga proposal saling bertabrakan** di ukuran dan penempatan maskot, model opsi tema, kosakata, rotasi otomatis arena, loop kedip, dan jalur aset maskot (inline di base vs media site). Tanpa satu tabel konsolidasi, Sonnet akan membangun versi campuran.

---

## 1. Scorecard 12 poin (agent 04 §2 / master-prompt §13)

Nilai: **L** = LULUS · **W** = LEMAH · **G** = GAGAL · — = bukan wewenang area itu.

| # | Pertanyaan | UX/IA | Visual & Motion | Maskot & Brand |
|---|---|---|---|---|
| 1 | Terlihat seperti situs generik buatan AI? | **W**: logika bagus, tapi beranda masih tumpukan 8 section vertikal dan berakhir dengan 3 strip identik (§3.2 [6]–[8]) | **L**: ledger pengganti kartu, stabilo pada `keyFact`, karcis langkah, tab map, nol pill. Ini tidak terlihat seperti template | **G**: garis tinta seragam + pipi merona + cakram pastel + bust frontal = estetika generator avatar. Bintang ✦ empat sudut juga ikon "AI sparkle" paling umum |
| 2 | Identitas visual khas? | — | **L/W**: lima artefak tanda tangan kuat. Tetapi Zilla Slab adalah **huruf merek Mozilla**, dipilih untuk menggantikan Plus Jakarta Sans yang dibuat foundry Indonesia (Tokotype). "Khas" yang dipinjam | **G**: tiga konsep berbagi rig wajah yang sama persis (`*-bust.png`, `*-ekspresi.png`) |
| 3 | Konoha terasa tanpa jadi fan-page? | **L**: kosakata dijaga sebagai lapisan sekunder (§2.5) | **W**: tidak jadi fan-page, tetapi dunia ninja nyaris hilang. Konsepnya "arsip kelurahan"; satu-satunya jembatan ("cap = segel misi") terlalu tipis untuk §17 *"personality of a fictional ninja village"* | **G**: tidak ada satu pun penanda ninja/desa. Mentor berikat kepala ninja, "Hokage"-nya berjas kantor, berkerudung, atau berompi lapangan. Bukan evolusi chibi (§6.2) |
| 4 | Maskot 100% orisinal & aman IP? | — | — | **W**: tidak meniru Tsunade (lulus). Tetapi garis "uban" A terbaca sebagai **pita melintang di atas dahi** pada ≤ 64 px (lihat zoom 8× di `konsep-a-laras-icon-SHEET.png`), jadi gema *hitai-ate* justru muncul kembali. Tusuk-bintang A juga terbaca sebagai tongkat sihir |
| 5 | Ikon 16–512 px + wajah medsos? | — | — | **G** di 16 px: ketiganya menjadi "gumpalan sawo matang dalam cincin kuning di ubin biru tua"; tusuk A hilang, sanggul C lebur. **W** di 180/512: aman di crop, tetapi tetap avatar orang biasa yang tidak ikonik |
| 6 | Terintegrasi natural, bukan chatbot tempelan? | **L**: tabel boleh/tidak §9 paling ketat dan benar | **W**: `MascotSlot` md/lg meminta **badan penuh** yang tidak ada di aset mana pun; papan pembuka desktop 176–200 px `eager` | **W**: "Catatan Bu Laras" sebagai **Pemimpin Redaksi fiktif** di situs berita; kedip loop di luar arena |
| 7 | Komposisi editorial, tidak deretan kartu seragam? | **W**: 3 strip beruntun | **L** di desktop (asimetri, marginalia, map ganda). **W** di 360: semua runtuh jadi satu kolom; ciri yang tersisa hanya garis kop + ledger | — |
| 8 | Tipografi disengaja & nyaman di 360? | **L**: aturan 18/15 px, tanpa kapital | **L/W**: skala `clamp` rapi, isi 18/1,65. Alasan Zilla (lebar ringkas) **belum dibuktikan** dengan spesimen judul Indonesia nyata di 360 | — |
| 9 | Interaksi bermakna, bukan gimik? | **L**: menghapus rotasi otomatis (L2), tanpa ketik di luar arena | **W**: cap "Berkas lengkap" menggamifikasi syarat dokumen; M4 loop; M19 **mempertahankan** rotasi otomatis; M20 view-transition adalah *scope creep* | **W**: kedip tiap 4–6 dtk tanpa henti; bintang berputar 360° saat `celebrating` |
| 10 | Mobile dipikirkan sejak awal? | **L**: 320/360/412, anggaran layar pertama, iklan, 2.4.11 | **L**: hitungan header 320 = 280 px | **W**: tidak ada satu pun komposisi 360 yang dirender; tidak ada uji 40–56 px di samping teks |
| 11 | Dekorasi berlebihan? | **L** | **W**: cap muncul di **8 konteks** (Intinya, sumber, SKD, hasil, checklist, salin tautan, 404, kartu medsos). Itu membantah prinsip P2 "cap itu langka". Perforasi juga di mana-mana | **W**: A memakai dua lambang di satu bust (rambut + dada); efek bintang ditabur di `happy` |
| 12 | Informasi publik super jelas & kredibel? | **L**: tanpa fakta karangan, label jujur, samarkan NIK di analitik | **G**: segel "Bersumber resmi" otomatis, kop bergaya dinas, karcis "Urusan paling dicari" bernomor (peringkat palsu) | **W**: maskot fiktif bergelar "Pemimpin Redaksi" yang menandatangani catatan di artikel bansos membingungkan pembaca soal siapa penanggung jawab redaksi (Pedoman Media Siber) |

**Hitungan:** UX 8 L · 3 W · 0 G. Visual 4 L · 6 W · 1 G (dua sel L/W dihitung W). Maskot 0 L · 6 W · 4 G.

---

## 2. Bentrokan antar-proposal (wajib dikonsolidasi sebelum Gate)

| # | Topik | UX/IA | Visual & Motion | Maskot & Brand | Putusan Critic |
|---|---|---|---|---|---|
| K1 | **Tinta ungu `#55308a` vs palet maskot** | — | Ungu diklaim "≤ 2% piksel", tetapi spesifikasinya sendiri memakai ungu di **setiap baris ledger** (label rubrik "15px SS3 700 seal", §4.4), eyebrow, centang checkbox, garis kiri balon maskot (§4.10), garis catatan pinggir, dan label rubrik sorotan | Tidak tahu ada ungu. B (marun) + ungu + biru tua + kuning = empat warna jenuh yang bersaing; C menambah jingga = lima | Ungu **hanya** untuk tanda verifikasi editorial (lihat B2). Label rubrik ledger, checkbox, dan balon memakai `--ed-primary`/`--ed-ink-soft`. Maskot terpilih tidak boleh memperkenalkan warna jenuh keempat |
| K2 | **Wadah & ukuran maskot** | Beranda ≤ 72 · akhir artikel ≤ 56 · 404/kosong ≤ 96 | xs 40 · sm 72 · **md 120 badan penuh** · **lg 176–200 badan penuh** (papan pembuka desktop `eager`, sapaan arena) | Beranda 56/120 bust · artikel 48/56 · 404 112/160 · kosong 96/144 · arena host medali 72/120 | Tiga tabel tidak cocok, dan dua ukuran Creative membutuhkan aset badan penuh yang **berstatus "Fase 3 opsional"** di proposal maskot → risiko placeholder (BLOCKER B1) |
| K3 | **Catatan editorial di artikel** | "Catatan Redaksi" = **[N]** (butuh body v4); maskot **tidak** di layar pertama, hanya di "Langkah berikutnya" | Block `note` v4 [butuh data], headshot di kolom pinggir | "Catatan Bu Laras" **inline setelah Intinya**; disebut tempat paling sering maskot muncul dan menjadi alasan utama memilih A | Ikuti UX. Konsekuensinya, alasan utama rekomendasi A gugur di Fase 2 |
| K4 | **Block note/checklist vs `renderingRules`** | Perubahan urutan render = update `agent-spec.json` + test (fakta keras #11); catatan [N] | `note` v4 + `list.style='checklist'` + `localStorage checklist:v1:<path>` + cap "Berkas lengkap" | — | Keduanya **[N]**. Agent AI penulis belum punya kontrak untuk block ini, dan cap "Berkas lengkap" bisa disalahpahami sebagai validasi berkas (B2) |
| K5 | **Model opsi tema** | `home.intro: hidden/statement` di manifest base/news | `edition: standard/civic` di news + `color.seal` di skema base + `@view-transition` disisipkan di `PublicPage.vue` bila `edition==='civic'` | Opsi `mascot` on/off (pola `ornament`) | Empat bendera yang tumpang tindih (`ornament`, `edition`, `home.intro`, `mascot`), ditambah `ChromeView.mascot`. **`apps/web` tidak boleh tahu nama opsi template** (ADR-005). Wajib satu model (B5) |
| K6 | **"Edition civic" vs `home.intro`: h1** | h1 = **nama site** + tagline `<p>` | h1 display 56 px = **kalimat pernyataan identitas** | — | h1 = nama site (SEO, konsisten multi-site). Pernyataan identitas menjadi `<p>` dek besar |
| K7 | **Urusan cepat** | "Urusan cepat", 6–8 item, tanpa klaim popularitas; tidak boleh pill | "Karcis bertakik **01 Bansos · 02 KTP…**" + section "**Urusan paling dicari**" dengan peringkat | — | Penomoran = klaim urutan/peringkat palsu, dan melanggar MASTER ("karcis hanya untuk angka berurutan"). Pakai "Urusan cepat" tanpa nomor |
| K8 | **Rotasi sorotan mentor** | L2: **hapus** | M19: **pertahankan** + tombol Jeda | Host + "tombol jeda untuk rotasi" | Hapus (UX). Rotasi otomatis bukan interaksi bermakna |
| K9 | **Gerak maskot di luar arena** | Statis | "0 loop tak hingga di luar arena" + masuk sekali | **Kedip tiap 4–6 dtk** dicatat sebagai bagian pengecualian MASTER (§9 aturan global) | Tanpa kedip di luar arena. Maksimal satu animasi masuk ≤ 260 ms, dan tidak ada di atas lipatan |
| K10 | **Jalur aset maskot** | Aset lazy, SVG ≤ 8 KB | `poses: ImageView` dari **media site** | `MascotFigure.vue` + `rig/*.ts` berisi **path karakter Laras di `templates/base`** (SVG inline, state via CSS) | Kontradiksi teknis nyata: SVG dari media tidak bisa diinline tanpa `v-html` (dilarang), sedangkan path karakter di base = seni satu site di kode bersama (B7) |
| K11 | **Header & lockup** | Warna tidak ditentukan | **Kop putih**, `logo-gelap`, lockup Zilla Slab baru | Lockup utama dirancang untuk **header biru tua**; wordmark PJS lama "sementara" | Putuskan satu: bila kop putih disetujui, lockup harus diuji di putih dengan ubin biru tua terlihat, dengan wordmark baru yang cocok dengan huruf display |
| K12 | **Kosakata** | Shinobi **terima terbatas**; Arsip Desa **tolak**; Pengumuman Desa **tunda** | Seluruh konsep bernama "**Arsip Desa** yang Hidup"; "Berkas tidak ditemukan" | Shinobi **tidak dipakai**; Pengumuman Desa **tidak dipakai** | Satu leksikon di FINAL-SPEC. Saran: Shinobi tidak dipakai, "arsip" hanya kata konsep internal, bukan label |
| K13 | **Peran Hokage di arena** | Host di `.practice__host` [S] | Maskot "lg" + balon di band Akademi | Medali bust 72–120 di samping mentor berbadan penuh | Hierarki terbalik: "pemimpin" hanya kepala kecil dalam medali di samping empat mentor berbadan penuh. Butuh komposisi nyata (B4) |
| K14 | **Bagikan di artikel** | Satu tombol "Bagikan" di baris meta; pasangan penuh di akhir | Kolom pinggir menempel di desktop + "Bagikan ringkasan ke WhatsApp" **di dalam Intinya** | — | Jangan ada aksi di dalam Intinya (UX §4.2: tidak ada non-isi antara h1 dan Intinya). Kolom pinggir desktop boleh |

---

## 3. Kelemahan arsitektur multi-site

1. **"Edition civic" adalah template ketiga lewat pintu belakang.** `multisite.md:52` sudah menilai jalan ini tidak disarankan. Proposal mengklaim aman karena selector-nya berprefiks. Padahal banyak usulannya **mengubah markup**, bukan hanya CSS: ledger dengan kolom tanggal, header kop dengan tanggal dan kotak cari terbuka, tab map, Intinya bercap, kartu ujian ber-stub, sticky meta. Markup di `templates/base` dipakai Dapur Nusantara dan Kabar Tekno. Akibatnya ada dua pilihan buruk: (a) DOM site lain ikut berubah, atau (b) komponen penuh `v-if="edition==='civic'"`, sehingga setiap komponen punya dua jalur yang harus dirawat dan diuji. Proposal tidak memilih.
2. **`PublicPage.vue` menyisipkan `@view-transition` berdasarkan `edition`.** Ini membuat shell aplikasi bergantung pada opsi satu template dan melanggar arah ADR-005. Buang dari Fase 2.
3. **Seni karakter di `templates/base`.** Proposal maskot menaruh path data Bu Laras di `templates/base/src/components/mascot/rig/*.ts`. Guard `multisite-names` hanya memeriksa kata, tidak memeriksa gambar, jadi test tetap hijau, tetapi isinya tetap identitas satu site yang dibundel ke semua site. Preseden 8 WebP mentor justru sudah dicatat audit sebagai utang, bukan pola untuk diulang.
4. **`color.seal` di `baseTokenSchema`** menambah token di admin tema semua site, juga di Kabar Tekno (magazine) yang tidak akan pernah memakainya. Cukup token L2 di edisi, atau opsi di manifest `news` saja.
5. **Empat bendera yang saling silang** (`ornament`, `edition`, `home.intro`, `mascot`) ditambah `ChromeView.mascot` menghasilkan matriks kombinasi yang tidak pernah diuji (mis. `edition: civic` + `ornament: none`, atau `mascot` aktif + `ChromeView.mascot: null`).
6. **Gerbang regresi saat ini tidak dapat dipercaya:**
   - `tests/multisite-names.test.ts` sudah **merah** di baseline karena `.claude/agents/redesign-*.md` (`01-baseline-qa.md` §2);
   - suite DB tidak bisa jalan lokal;
   - `site_themes` produksi **berbeda** dari `agent-spec.json` (UX §0.4).

   Membangun di atas gerbang merah berarti regresi Dapur tidak akan terdeteksi.
7. **Bobot unduhan untuk site lain:** CSS civic ±14 KB mentah, 3 `@font-face` Zilla, dan rig SVG maskot ±4–5 KB gzip (bila di base) ikut ke Dapur dan Kabar Tekno. Masing-masing kecil, tetapi jumlahnya belum pernah dihitung bersama.

---

## 4. Evaluasi tiga konsep maskot (dari render, bukan klaim)

### 4.1 Temuan lintas konsep

| Uji | Hasil pada render | Bukti |
|---|---|---|
| Benar-benar berbeda? | **Tidak.** Wajah identik: mata almond + kibasan luar, iris + 2 titik kilau, alis lengkung tebal, hidung kail, senyum "U", elips pipi di posisi sama. Lembar ekspresi A dan B memakai alis/mata/mulut yang sama piksel demi piksel. Pembeda hanya penutup kepala dan warna baju | `konsep-{a,b,c}-*-bust.png`, `konsep-a-laras-ekspresi.png` vs `konsep-b-kirana-ekspresi.png` |
| Wibawa & usia ("kuat, dewasa, berwibawa") | **Gagal.** Wajah bulat, dagu pendek, mata besar, rona pipi, senyum tertutup. Ketiganya terbaca 20–30 tahun. Penanda usia hanya uban A (yang malah terbaca sebagai bando) dan tahi lalat B (tidak terlihat ≤ 32 px). Tidak ada postur, tangan, atau properti kepemimpinan karena semuanya bust | bust PNG |
| Keikonikan 16 px | **Gagal.** Ketiganya menjadi "wajah dalam cincin kuning di ubin biru tua". Pembeda hanya warna (Orkestrator). Bingkai bersama yang membuat ikon dikenali, bukan karakternya | `*-icon-SHEET.png` baris atas 16 px dan zoom 8× |
| Kesan avatar generik | **Kuat.** Garis hitam tebal seragam, cel datar 1 tingkat, cakram pastel di belakang kepala, pose frontal simetris, tanpa tangan, tanpa properti. Ini bahasa default generator avatar profil | bust PNG |
| Keselarasan dengan mentor 3D | **Gagal.** Mentor: vinyl 3D tanpa garis luar, badan penuh 1,8 kepala, busana ninja + ikat kepala. Maskot: vektor bergaris tebal, bust saja, busana sipil. Tidak ada DNA bentuk bersama selain warna kulit dan iris cokelat. Usulan "medali + garis lembut" (§8.5) belum dirender | `bima-idle.webp`, `rani-happy.webp` vs bust PNG |
| Lambang ✦ | **Risiko.** Bintang empat sudut berlengan cekung adalah ikon "AI/sparkle" yang paling dikenal. Situs ini memproduksi artikel dengan bantuan agent AI (`agent-spec.json`), jadi menjadikan ✦ wajah merek mengundang pembacaan "situs AI". Ketupat 3 unit di tengahnya hilang di ≤ 32 px, padahal ketupat itu satu-satunya pembeda yang dijanjikan proposal (§2.1) | `*-icon-SHEET.png` 32 px |

### 4.2 Per konsep

| | A · Bu Laras | B · Bu Kirana | C · Bu Rinjani |
|---|---|---|---|
| Orisinalitas/IP | Aman dari Tsunade. **Garis uban + bob = pita di dahi** pada ikon. Tusuk-bintang terbaca tongkat sihir/"magical girl" | Paling aman dari IP Naruto | Aman. Satu sanggul harus dijaga |
| Wibawa & usia | Rendah. Terbaca staf muda berseragam | Sedang. Kerudung dan mata teduh memberi kesan keibuan, tetapi wajah tetap muda | Rendah. Terbaca energik dan muda |
| 16 px | Bintang hilang; sisa wajah + 1–2 piksel uban | **Terkuat**: kubah marun adalah satu-satunya siluet yang bertahan | Sanggul dan bintang lebur |
| Avatar generik? | Ya (bob + jas = avatar korporat) | Ya, tetapi siluetnya membantu | Ya |
| Selaras mentor | Biru tua nyambung ke ikat kepala; gaya tidak | Jas biru tua nyambung; gaya tidak | Jingga di luar palet; gaya tidak |
| Sensitivitas | Gelar **"Pemimpin Redaksi" fiktif** di situs berita = masalah transparansi redaksi (bertentangan dengan pagar #5 proposal maskot sendiri) | Simbol keagamaan pada maskot situs yang juga memuat **politik**; biaya tata kelola meme/stiker/parodi tinggi; mode jenaka harus dikebiri | Representasi "rambut keriting Indonesia timur" + rompi jingga berisiko terbaca tokenistik bila tidak digarap serius |
| Skor ulang Critic (8 kriteria × 5) | **23/40** | **23/40** | **22/40** |

Skor proposal (35/34/30) **menggelembung**: ikon 16 px dinilai 4–5, padahal render membuktikan gagal; orisinalitas dinilai 4–5, padahal ketiga wajahnya identik. Ambang lulus yang saya pakai: **28/40 dan tidak ada kriteria bernilai 1–2 di Ikon atau Orisinalitas**. Tidak ada konsep yang lulus.

### 4.3 Rekomendasi arah (bukan desain ulang oleh Critic)

Tidak ada yang dipilih apa adanya. Ronde berikutnya **satu konsep utama + satu cadangan yang benar-benar berbeda**, dengan:
- **Dari A:** palet biru tua + kuning (kesinambungan brand) dan peran pemimpin, tetapi **bukan** "Pemimpin Redaksi".
- **Dari B:** disiplin siluet satu massa yang bertahan di 16 px.
- **Dari C:** energi pose dan potensi badan penuh.
- **Dibuang:** garis uban berbentuk pita, tusuk-bintang ✦, rig wajah bersama yang tidak berubah antar-konsep, bust-only.

---

## 5. Daftar WAJIB REVISI

Kode: **B** = BLOCKER (wajib selesai sebelum Ronde 2), **M** = MAJOR, **m** = MINOR.

### 5.1 BLOCKER (8)

| # | Pemilik | Masalah | Ekspektasi hasil |
|---|---|---|---|
| B1 | Mascot + Creative | Spesifikasi menuntut aset yang tidak ada: badan penuh untuk `MascotSlot` md/lg dan host arena, serta 6 dari 10 state yang belum digambar | Mascot: gambar **semua 10 state** dan **minimal 1 pose badan penuh** untuk konsep revisi, lalu render PNG. Atau Creative: ubah semua slot menjadi headshot/bust saja. Tidak boleh ada ukuran yang asetnya "Fase 3 opsional" |
| B2 | Creative | Segel kepercayaan otomatis (cap "Bersumber resmi" dari `facts.source` / `.go.id`, cap "Berkas lengkap", cap di kartu medsos) + kop bergaya dinas = meniru otoritas pemerintah | (a) Hapus semua cap otomatis. (b) Tanda verifikasi hanya bila redaksi mengisi field eksplisit, berwujud teks bertanggal ("Dicek redaksi · 8 Des 2026"), dan **tidak** berbentuk stempel bundar berlambang. (c) Tidak ada cap di aset medsos. (d) Kop: garis ganda boleh sebagai pemisah editorial; tata letak kop dinas (lambang + nama instansi tengah) dilarang. (e) Kalimat "BeritaKonoha bukan situs pemerintah" tampil di footer dan halaman Tentang |
| B3 | Mascot | Tiga konsep = satu wajah tiga kostum; gagal wibawa, ninja, dan ikon | Konsep revisi wajib punya konstruksi wajah sendiri dan **penanda usia nyata** (proporsi wajah lebih panjang, iris lebih kecil terhadap mata, kelopak setengah turun, garis senyum, alis tegas), postur dan tangan, serta **satu penanda desa-ninja orisinal** (busana atau properti, bukan ikat kepala, bukan simbol Naruto). Lulus uji siluet hitam 32 px terhadap 4 mentor + konsep cadangan |
| B4 | Mascot | Tidak ada bukti visual keselarasan dengan mentor 3D | Komposit PNG: maskot + 4 mentor WebP pada ukuran arena (menu 68–128 px, host, hasil) dan di band Akademi 360/1280. Uji gaya "tanpa garis hitam / garis berwarna lokal + 2 tingkat bayangan" vs garis tinta. Critic menilai dari komposit ini |
| B5 | Creative + UX | Model opsi tema bertabrakan; "civic" tidak CSS-only; `PublicPage` tahu opsi template | Satu tabel per komponen: **perubahan markup (kena semua site)** vs **CSS edisi (Konoha saja)**, plus perkiraan diff screenshot Dapur/Kabar Tekno. Satu sumber kebenaran maskot (`ChromeView.mascot` dari data site; tanpa opsi tema `mascot` terpisah). `@view-transition` dibuang dari Fase 2 |
| B6 | Semua (Orkestrator) | Tiga tabel ukuran dan penempatan maskot saling bertentangan (K2, K3, K8, K9, K13) | Satu tabel penempatan final: halaman × ukuran 360/1280 × state × aset × gerak. Default mengikuti batas UX §9 kecuali ada alasan tertulis |
| B7 | Mascot + Creative | Jalur aset maskot tidak bisa diimplementasikan tanpa `v-html` atau tanpa seni satu site di base (K10) | Putuskan dan tulis ADR: **di luar arena** = SVG/WebP statis per state dari media site via `<img>` (nol JS, tanpa kedip); **di arena** = rig berlapis hanya bila ada ADR yang menerima seni karakter di base, atau komponen netral yang memuat sprite SVG `<use>` dari media. Sertakan anggaran byte terukur |
| B8 | Orkestrator | Gerbang regresi merah/tidak andal (`multisite-names` merah, DB tidak tersedia, `site_themes` produksi berbeda dari spec) | Sebelum Tahap 6: guard hijau (kecualikan `.claude/agents/` dan `docs/` atau ganti penamaan), baseline Dapur dan Kabar Tekno 360/1280 tersedia, `site_themes` produksi direkonsiliasi |

### 5.2 Wajib revisi per agent

**UX Architect (`02-ux-ia-proposal.md`)**
1. **[M]** Beranda [6]–[8]: tiga category-strip beruntun melanggar §3.4 milik proposal sendiri. Ganti dengan satu pola berbeda (mis. "map ganda" Creative: dua rubrik berdampingan di ≥ 1000 px, di HP satu strip + satu daftar ringkas tanpa gambar), atau kurangi menjadi dua strip.
2. **[M]** Layar pertama beranda 360 (h1 teks + cari + chip) belum punya **momen merek** apa pun. Tetapkan anggaran ≤ 64 px untuk penanda merek (lockup bermaskot di header atau dek identitas berhuruf display) tanpa menggeser 3 pintu urusan dari layar pertama.
3. **[M]** Kosakata: selaraskan dengan Mascot (Shinobi → tidak dipakai) dan Creative ("arsip" bukan label). Hasilnya satu tabel leksikon untuk FINAL-SPEC.
4. **[m]** h1 beranda: tetapkan h1 = nama site, sedangkan pernyataan identitas Creative menjadi dek `<p>`. Tulis teks deknya.
5. **[m]** Bilah bagian artikel (40 + 44 px) vs bilah baca Creative (44 px): pilih satu spesifikasi.
6. **[m]** Header 320: hitungan Creative (280 px, teks muat) jadi jalur utama, ikon 44 px UX jadi cadangan. QA yang memutuskan dari render.

**Creative Director (`02-visual-motion-proposal.md`)**
1. **[B2]** Lihat BLOCKER. Ini syarat agar konsep Kop & Cap bisa bertahan.
2. **[B5]** Matriks markup vs CSS, plus buang view-transition.
3. **[M]** Ungu: batasi ke satu peran (tanda verifikasi editorial). Ganti ungu pada label rubrik ledger, eyebrow, checkbox, garis balon maskot, dan garis catatan pinggir. Hitung ulang klaim "≤ 2%" dari wireframe beranda dan artikel 360.
4. **[M]** Cap/stempel: maksimal **2 konteks** di seluruh situs (usulan: hasil latihan + tanda "dicek redaksi"). Hapus cap mini di "Salin tautan", di 404, di ketentuan SKD, dan di sumber.
5. **[M]** Hapus penomoran karcis pada urusan cepat dan section "Urusan paling dicari" (K7). Karcis kembali hanya untuk langkah berurutan dan peringkat yang datanya nyata.
6. **[M]** Zilla Slab: lampirkan spesimen render 360 px dari 4 judul Indonesia terpanjang di produksi (mis. judul PKH, PIP, BPJS Ketenagakerjaan) untuk Zilla 700 vs Bitter 700 vs Plus Jakarta Sans 800. Sertakan baris patah, tinggi blok, dan bobot unduhan. Akui dan timbang fakta bahwa Zilla adalah huruf merek Mozilla. Tanpa bukti, pertahankan PJS.
7. **[M]** Dunia ninja: tambahkan **satu** artefak desa-ninja orisinal yang hanya hidup di Akademi, 404, dan sapaan (bukan di artikel layanan), agar §17 "fictional ninja village" tidak hilang. Contohnya gulungan/papan tugas Akademi. Ini usulan bentuk, keputusannya milik Creative. Tanpa simbol Naruto.
8. **[M]** Motion: hapus M19 (ikuti UX L2), ubah M4 menjadi garis statis + label, dan M13 tidak boleh berjalan di atas lipatan.
9. **[M]** Checklist interaktif + block note: turunkan ke **[N]**, selaras dengan UX dan `renderingRules`.
10. **[m]** "Bagikan ringkasan ke WhatsApp" dikeluarkan dari dalam Intinya (K14).
11. **[m]** 404: jangan tampilkan path mentah (ikuti UX §8.3).
12. **[m]** Palet gelap §3.4: keluarkan dari dokumen Fase 2 agar tidak dikerjakan Sonnet.

**Mascot & Brand (`02-mascot-brand-proposal.md`)**
1. **[B1, B3, B4, B7]** Lihat BLOCKER.
2. **[M]** Ganti peran "Pemimpin Redaksi". Maskot tidak boleh memegang jabatan redaksi nyata. Pakai gelar lore (mis. "Kepala Desa") dan label blok "Catatan Redaksi" yang ditandatangani tim nyata; maskot hanya visual.
3. **[M]** Lambang: tinggalkan bintang ✦ empat sudut berlengan cekung, atau buktikan lewat render 16/32 bahwa ia tidak terbaca "AI sparkle". Arah yang lebih kuat adalah bentuk **ketupat anyaman** sebagai siluet utama (akar Nusantara, bukan sparkle). Lambang harus tetap terbaca di 16 px sebagai bentuk tunggal.
4. **[M]** Tangga ikon dua jalur: **16–32 px = glif khusus** (lambang atau siluet satu warna yang diuji grayscale), **≥ 48 px = wajah**. Jangan memaksakan wajah di 16 px.
5. **[M]** Hapus atau ubah bentuk uban A yang terbaca pita/bando di dahi. Uji ulang di 32/64 px.
6. **[M]** B tidak dijadikan maskot utama karena biaya sensitivitas di situs yang memuat politik. Pelajaran siluetnya tetap diambil (§4.3).
7. **[M]** Lampirkan komposisi 360 nyata: header lockup di **latar putih (kop)** dan biru tua, catatan 40–56 px di samping teks 15–18 px, 404 96 px.
8. **[m]** Hapus kedip loop dan putaran 360° di luar arena (K9).
9. **[m]** Kalibrasi ulang matriks skor dengan bukti render. Skor yang tidak didukung render tidak boleh lebih dari 3.
10. **[m]** Microcopy #14 ("Teh saya sudah dingin menunggu soal nomor tujuh") dapat terasa menekan peserta yang sedang berwaktu. Ganti dengan versi yang tidak menyinggung kecepatan pembaca.
11. **[m]** Ekspresi `happy` dengan mulut terbuka dan lidah terlihat: kurangi untuk tokoh pemimpin dewasa agar wibawa terjaga.

---

## 6. Yang harus DIPERTAHANKAN saat revisi (jangan ikut dibuang)

- **UX:**
  - menu `shortcuts` / "Urusan cepat" berbasis data;
  - aturan ketahanan section (strip < 2 artikel, kolom gambar kosong);
  - anggaran layar pertama artikel (h1 + tepi Intinya ≤ 640 px);
  - tabel maskot boleh/tidak §9;
  - privasi NIK di analitik;
  - koreksi `SearchAction`;
  - `practice.promote/reading` tanpa kata "cpns" di kode.
- **Creative:**
  - ledger pengganti kartu (termasuk baris tanpa gambar yang tetap utuh);
  - stabilo pada `keyFact` (memakai data yang sudah ada dan menjawab sebelum diklik);
  - karcis untuk langkah;
  - tab map kategori;
  - nol pill;
  - tabel kontras lengkap;
  - fokus global 3 px;
  - token durasi 0 untuk reduced-motion;
  - bilah pemandu arena 48 px;
  - slot iklan berperforasi berlabel.
- **Mascot:**
  - bingkai ubin biru tua + cakram kuning (kesinambungan tab browser, kontras 8,77:1);
  - rig berlapis dengan pertukaran grup (sudah terbukti di render);
  - pemetaan mood `engine.ts` → state (memperbaiki wajah tersenyum saat salah);
  - pagar interaksi §7.3;
  - "Hokage" bukan label UI;
  - tangga ikon dan OG default;
  - kit medsos sebagai struktur.

---

## 7. Jawaban atas pertanyaan terbuka Orkestrator (`02-orchestrator-render-check.md`)

1. **Usia & wibawa:** kehilangan wibawa, bukan evolusi yang sah. Evolusi chibi bisa dewasa lewat proporsi 2,4–2,6 kepala, mata lebih sempit, dan postur. Yang dirender sekarang justru lebih "imut" daripada mentor.
2. **Generik avatar-maker?** Ya. Belum ada yang ikonik. Ikonik butuh siluet unik + properti + pose, bukan sekadar wajah.
3. **Bingkai identik:** tepat sebagai **brand mark** (pertahankan), salah sebagai pengenal karakter. Karena itu tangga ikon dipisah: glif di 16–32 px, wajah di ≥ 48 px.
4. **Konsep B:** siluet terkuat, tetapi bukan pilihan utama untuk situs yang memuat politik dan konten jenaka. Ambil disiplin siluetnya.
5. **Keselarasan dengan mentor 3D:** saat ini tampak dari dunia lain. Wajib diuji dengan komposit (B4) sebelum ada keputusan.

---

## 8. Syarat Ronde 2 (sign-off)

`APPROVED` hanya bila:
- 8 BLOCKER tertutup dengan **bukti render** (maskot, komposit mentor, ikon 16/32/180, spesimen huruf 360);
- satu tabel konsolidasi penempatan, kosakata, dan opsi tema ada di draf FINAL-SPEC;
- skor ulang 12 poin tidak menyisakan **G** di area mana pun.
