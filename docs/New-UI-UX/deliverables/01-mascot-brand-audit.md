# 01 — Audit Maskot, Ikon & Brand (Tahap 1, Mode A: AUDIT)

Penyusun: `redesign-mascot-brand` · Tanggal: 2026-12-11 · Branch: `feat/new-ui-ux-redesign`

Dokumen ini hanya mengaudit. Tiga konsep maskot baru dirancang di Tahap 2 (`02-mascot-brand-proposal.md`).

**Sumber yang benar-benar dibaca:** `templates/base/src/components/practice/{GuideCharacter.vue, PracticeGuide.vue, PracticeArena.vue, engine.ts}`, kedelapan file `guides/*.webp` (dilihat sebagai gambar), `templates/base/src/styles/practice.css`, `design-system/berita-konoha/{MASTER.md, pages/latihan-cpns.md, logo/ikon.svg, logo/logo-terang.svg, logo/logo-gelap.svg, logo/ikon-512.png}`, `docs/adr/014-arena-latihan-soal.md`, `docs/desain/u4.md`, `apps/web/app/components/PublicPage.vue`, `apps/web/scripts/sites/beritakonoha/{demo.ts, practice.json}`, `packages/template-kit/src/view-models.ts`, `packages/core/src/practice/practice-bank.ts`.

**Batas audit ini:** agent ini tidak punya Bash. Ukuran byte file WebP/PNG tidak diukur, dan uji skala ikon di bawah adalah perhitungan geometri dari kode SVG, bukan hasil render. Pratinjau PNG 16/32/64/180/512 dirender Orkestrator dengan `sharp` (lihat `00-capabilities.md`).

---

## 1. Ringkasan temuan

1. **Brand punya dua lambang yang tidak saling kenal.** Logo memakai karcis antrean kuning + monogram "BK". Pemandu chibi memakai pelat ikat kepala berlambang belah ketupat/bintang empat sudut. Tidak ada aset yang menyatukan keduanya, dan lambang di pelat **hanya ada sebagai piksel di WebP**, tidak ada versi vektornya.
2. **Ikon lama tidak punya wajah atau karakter.** "BK" di karcis kuning tidak menyiratkan Konoha, ninja, CPNS, atau berita. Di ukuran 16 px hurufnya hanya setinggi ±3,9 px dan takik karcisnya hilang. Monogram "BK" juga sudah sangat lekat dengan merek restoran cepat saji global, jadi sulit diingat sebagai milik BeritaKonoha.
3. **Pemandu chibi adalah aset emosional terkuat yang ada** (render 3D bergaya mainan vinyl, hangat, punya nama dan suara), tetapi teknisnya **raster 258×369, dua pose, lima mood**. Gambar ini tidak bisa diturunkan ke favicon, tidak bisa diwarnai ulang, dan tidak bisa memunculkan ekspresi baru tanpa render baru.
4. **Ada slot kosong untuk tokoh pemimpin.** Di menu arena, `.practice__host .pg__figure { display: none; }`: balon sambutan utama tidak punya tokoh, dan isinya hanya bergilir dari empat mentor tiap 5 detik. Secara struktur dan lore, Hokage paling wajar masuk di slot ini.
5. **Ada risiko IP pada pemandu eksisting yang perlu dicatat** (bukan diperbaiki sekarang). Gabungan rambut jabrik dan ikat kepala kain dengan pelat logam berlambang adalah *trade dress* paling dikenal dari Naruto. Maskot Hokage baru **tidak boleh** mewarisi pelat dahi ini.
6. **Pipeline favicon framework minimal.** Hanya ada satu `<link rel="icon">` dari media site, tanpa `apple-touch-icon`, tanpa manifest, dan tanpa variasi ukuran. Ikon yang sama juga dipakai ulang sebagai ikon footer dan avatar penulis.

---

## 2. Inventaris aset brand yang benar-benar dipakai

| Aset | File | Dipakai di | Cara masuk ke site |
|---|---|---|---|
| Logo header | `design-system/berita-konoha/logo/logo-terang.svg` (238×40) | Header biru tua | `demo.ts` menyalin SVG ke storage `beritakonoha/brand/logo-terang.svg` lalu mengisi `sites.logoMediaId`. Jalur manual lewat admin memakai `logo-terang.png`, karena upload admin hanya menerima JPEG/PNG/WebP (`docs/desain/u4.md` §Langkah produksi 2) |
| Logo latar putih | `logo-gelap.svg` | Belum ada pemakaian di kode site (cadangan) | — |
| Favicon | `ikon.svg` (64×64) / `ikon-512.png` | `<link rel="icon">` (`PublicPage.vue` baris 61), **ikon footer** (`chrome.site.icon`, u4.md), **avatar penulis** "Tim Layanan Publik" (`demo.ts` baris 440) | `sites.faviconMediaId` |
| Gambar OG bawaan | `settings.seo.defaultOgImageId` | Kartu bagikan medsos | Kolomnya ada. Isinya untuk BeritaKonoha **belum diverifikasi** (perlu cek DB oleh QA/Engineer) |
| Pemandu chibi | `templates/base/src/components/practice/guides/{bima,sena,tegar,rani}-{idle,happy}.webp` | Hanya `/p/latihan-cpns` | Di-bundle Vite (`?url`) |
| `apps/web/public/` | **tidak ada** | — | Semua aset brand lewat media DB, bukan file statis |
| Sampul artikel | Figma file "Sampul Berita Konoha" (`sampul.md`) | Gambar artikel AI | Tidak memuat maskot |

**Kesimpulan:** saat ini tidak ada avatar medsos, banner, stiker, atau template konten sosial. Wajah publik BeritaKonoha di luar situs hanyalah karcis "BK".

---

## 3. Audit 4 pemandu ninja chibi 3D

### 3.1 Gaya render (dari pengamatan 8 file WebP)

- **Render 3D bergaya mainan vinyl/clay** (mirip *designer toy*): permukaan matte halus, cahaya studio lembut dari depan-atas, tanpa garis luar (*outline*), bayangan lembut, pipi merona, kulit sawo matang hangat.
- **Mata besar bulat cokelat tua** dengan satu titik kilau putih. Alis tebal dan sederhana. Mulut kecil saat `idle`; di pose `happy` mata menyipit menjadi lengkung "^ ^" dan mulut terbuka lebar.
- **Proporsi chibi ±1,8 kepala.** Kepala termasuk rambut ±55% tinggi gambar, badan pendek, tangan seperti sarung tangan, kaki kecil. Semua menghadap depan dengan pose berdiri yang hampir sama.
- **Palet bumi yang agak redup** (hijau, cokelat, teal, abu arang), bukan warna neon. Aksen paling terang adalah syal merah-putih (Bima) dan slayer kuning (Tegar).
- Latar transparan. Bayangan lantai **tidak ada di gambar**; bayangan digambar sebagai `<ellipse>` SVG supaya bisa ikut beranimasi.

### 3.2 Per karakter

| Kode | Nama · Peran (`practice.json`) | Siluet kunci | Busana & properti | Warna garis / teks (`practice.css`) |
|---|---|---|---|---|
| `bima` | Kak Bima · Pemandu TWK, "ninja penjaga wawasan kebangsaan" | Rambut cokelat jabrik tinggi (±7 duri) | Baju hijau model kimono, **syal merah-putih** | `#4f8a3c` / `#2c5320` |
| `sena` | Prof. Sena · Pemandu TIU, "ahli strategi tim" | **Sanggul bulat** di puncak kepala, kacamata hitam tebal | Baju cokelat, memegang gulungan kertas | `#8b5e3c` / `#55361f` |
| `tegar` | Mas Tegar · Pemandu TKP, "pantang menyerah" | Rambut biru-hitam jabrik, **ekor ikat kepala berkibar** ke kanan | Baju teal, slayer kuning | `#0f766e` / `#134e4a` |
| `rani` | Mbak Rani · Pemandu SKB | Rambut lurus sebahu berponi, siluet "helm" | Baju abu arang, **tali ID card biru + kartu pegawai** | `#5b5e6e` / `#2f313a` |

Siluet yang paling mudah dibedakan adalah Sena (sanggul + kacamata) dan Rani (rambut "helm" + ID card). Bima dan Tegar hanya berbeda di warna rambut dan baju; siluet hitam polos keduanya hampir sama.

### 3.3 Seragam bersama: ikat kepala + pelat "bintang empat sudut"

- Keempatnya memakai **ikat kepala kain biru tua** dengan **pelat logam perak persegi panjang** di dahi. Pelat itu memuat **belah ketupat biru tua berisi bentuk terang di tengah**. Menurut `latihan-cpns.md` maksudnya "bintang empat sudut milik Berita Konoha". Di resolusi 258×369 bentuk ini terbaca sebagai **belah ketupat ganda**, belum sebagai bintang yang tegas.
- Bintang empat sudut versi vektor sebenarnya ada di kode, tetapi **hanya sebagai efek kilau** `gc__fx--spark` (`GuideCharacter.vue` baris 84–86, isi `#ffc93c`, lengan cekung, ±17 unit). Jadi lambang "resmi" tidak punya file sumber. Ada di raster, ada sebagai efek, tetapi tidak ada di logo.
- Peluang yang perlu dicatat: belah ketupat dekat dengan motif **ketupat** Nusantara. Bentuk ini bisa diangkat menjadi lambang desa orisinal yang punya akar lokal dan tidak berhubungan dengan simbol desa di Naruto.

### 3.4 Mekanisme render & rig (fakta teknis)

| Aspek | Nilai di kode |
|---|---|
| Format aset | WebP transparan, **258×369 px** (rasio 0,699), 2 pose per tokoh: `idle`, `happy`, jadi 8 file |
| Pembungkus | `<svg class="gc" viewBox="0 0 120 132" aria-hidden="true">`. Gambar ditaruh sebagai `<image>` di `x=15.25 y=0 w=89.5 h=128`; kaki di y≈126 |
| Bayangan | `<ellipse cx=60 cy=126 rx=26 ry=4>`, animasi `gc-shadow` (scaleX 1→0,9, 2,6 s) |
| Struktur rig | `g.gc__rig` (naik-turun) › `g.gc__body` (`transform-origin: 60px 126px`, tumpuan di kaki) › 2 `<image>` yang **dimuat sekaligus** dan berganti lewat `opacity` supaya tidak berkedip |
| Mood (`engine.ts`) | `idle` · `wave` · `happy` · `sad` · `think` (5 mood; brief proposal meminta 10) |
| `idle` | `gc-bob` translateY 0→−3 px, 2,6 s |
| `wave` | `gc-sway` rotate ±4°, 1,2 s (badan bergoyang, **tangan tidak melambai**) |
| `happy` | pose raster `happy` + `gc-hop` −8 px 520 ms + 3 kilau bintang kuning berkedip bergiliran |
| `sad` | rotate −5°, turun 3 px, `filter: saturate(.7) brightness(.95)`, tetes biru `#60a5fa` jatuh |
| `think` | rotate +5°, 3 gelembung abu `#94a3b8` melayang |
| `talking` | `gc-talk` scale(1,02, 0,975) 320 ms bolak-balik, selama balon diketik |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` mematikan semua animasi/transisi di `.practice`; balon langsung tampil utuh |
| Balon ucapan (`PracticeGuide.vue`) | Ketik 2 huruf per 22 ms, ketuk balon untuk melihat semuanya, `aria-live="polite"` sekali dengan kalimat utuh, nama pemandu ditulis sebagai teks |
| Data | `PracticeCharacter = 'bima' \| 'sena' \| 'tegar' \| 'rani'` (union di `packages/template-kit`, plus `CHARACTERS` di `packages/core/src/practice/practice-bank.ts`). Nama, peran, dan semua kalimat berasal dari `apps/web/scripts/sites/beritakonoha/practice.json` |

### 3.5 Ukuran tampil nyata (batas bawah keterbacaan karakter)

| Konteks | Lebar elemen `.gc` |
|---|---|
| Barisan kru di menu | `clamp(4.25rem, 18vw, 8rem)`, yaitu 68–128 px (yang disorot `scale(1.12)`) |
| Avatar kartu set | lingkaran **68 px**, karakter `translateY(44%) scale(1.7)`, kepala dipotong ke lingkaran |
| `PracticeGuide` sm / md / lg | 72 / 104 / clamp(104 px, 26vw, 152 px) |
| Pelatih menempel, HP (< 1000 px) | **60 px** (paling kecil) |
| Pelatih menempel, desktop | 144 px |

**Artinya:** render 3D ini tidak pernah tampil di bawah ±60 px. Avatar kartu 68 px adalah preseden yang bagus untuk *headshot* dalam lingkaran, tetapi itu sudah batas bawahnya. Di 16–32 px, shading 3D, mata, dan pelat dahi akan lebur.

### 3.6 Masalah yang ditemukan

1. **Dokumentasi tidak sama dengan kode.** `latihan-cpns.md` menyebut pemandu "bernapas, berkedip, melambai, bicara", dan komentar `PracticeGuide.vue` menyebut "mulut bergerak". Di kode **tidak ada kedipan dan tidak ada mulut yang bergerak**; yang ada hanya badan berdenyut. Karena raster, kedipan memang tidak mungkin tanpa frame tambahan.
2. **Ekspresi negatif lemah.** `sad` dan `think` memakai **wajah tersenyum `idle`** yang hanya dimiringkan. Hasilnya, karakter tersenyum saat jawaban salah.
3. **`wave` tidak melambai.** Seluruh badan berayun, tangan diam.
4. **Artefak potongan di `rani-idle.webp`.** Ada bintik/serpihan piksel di dekat tangan kiri bawah (±x 75, y 295), sisa pemotongan dari gambar gabungan. `rani-happy.webp` bersih.
5. **Ongkos muat.** Kedua pose selalu dimuat, jadi di menu ada 8 request WebP untuk 4 tokoh. Ukuran byte belum diukur.
6. **Tidak bisa diwarnai ulang atau dibuat varian.** Token `--pc` hanya mewarnai balon dan garis, bukan karakternya.
7. **Siluet Bima dan Tegar terlalu mirip** (lihat 3.2).

### 3.7 Risiko IP pada pemandu eksisting

- Elemen yang paling berisiko adalah **ikat kepala kain dengan pelat logam berlambang di dahi** (di Naruto disebut *hitai-ate*), apalagi dipadukan dengan **rambut jabrik** (Bima, Tegar) dan **ekor ikat kepala berkibar** (Tegar). Lambang di pelatnya orisinal, tetapi kombinasi ini langsung memanggil ingatan "Naruto".
- Rekomendasi untuk tahap berikutnya:
  - **Maskot Hokage tidak memakai pelat dahi dalam bentuk apa pun.** Lambang desa dipindah ke aksesori yang lebih orisinal, misalnya peniti, bros jubah, tusuk konde, atau gesper.
  - Untuk keempat mentor, pertimbangkan migrasi bertahap: pelat logam diganti bordir lambang di kain ikat kepala atau dipindah ke dada. Ini usulan, bukan keharusan di tahap ini; keputusannya milik Orkestrator dan pemilik proyek.
- **Istilah "Hokage"** adalah ciptaan dunia Naruto, bukan kata umum bahasa Jepang. Aman sebagai panggilan atau lelucon editorial di dalam situs ("Catatan Hokage"), tetapi **jangan dijadikan nama karakter, bagian logo, atau nama yang akan didaftarkan sebagai merek**. Konsep Tahap 2 akan memakai nama karakter orisinal, dengan "Hokage" paling jauh sebagai gelar informal. Nama "Konoha" sendiri adalah keputusan brand yang sudah ada dan berada di luar cakupan audit ini.

---

## 4. Audit logo & ikon eksisting ("karcis antrean", U4)

### 4.1 Bentuk dari kode SVG

- **`ikon.svg` (viewBox 64×64):**
  - Persegi membulat `rx=12` berwarna biru tua `#0e2f56` memenuhi kanvas.
  - Di atasnya ada **karcis kuning `#ffc93c`** 48×40 (x 8–56, y 12–52) dengan sudut membulat 6 dan **takik setengah lingkaran r=5** di tengah sisi kiri dan kanan (`A5 5 0 0 0 … V37`).
  - Di tengah karcis ada monogram **"BK"** biru tua: Plus Jakarta Sans 800 yang sudah diubah ke path, tinggi huruf 15,64 unit (y 24,18–39,82), lebar total ±26,8 unit.
- **`logo-terang.svg` (238×40):** karcis kuning 48×40 tanpa latar (takik r=5 di y 15–25) berisi "BK", lalu wordmark **"Berita Konoha" berwarna putih** (path, tinggi huruf kapital ±19,4). Dipakai di header biru tua.
- **`logo-gelap.svg`:** geometri sama persis, wordmark **biru tua `#0e2f56`**, untuk latar putih.
  - Penamaan berlawanan dengan kebiasaan: "terang" berarti wordmark terang untuk latar gelap. Ini sudah benar menurut MASTER.md, tetapi perlu dicatat supaya tidak tertukar di lockup baru.
- **`ikon-512.png`:** render raster `ikon.svg` di 512 px. Sudah diperiksa visual; sesuai dengan SVG-nya.

### 4.2 Uji skala (perhitungan geometri, bukan render)

| Ukuran | Tinggi huruf "BK" | Takik karcis (diameter) | Perkiraan keterbacaan |
|---|---|---|---|
| 16 px | ±3,9 px | ±2,5 px | Terbaca sebagai kotak kuning dengan noda biru. Takik dan huruf lebur |
| 32 px | ±7,8 px | ±5 px | "BK" terbaca, karcis mulai terbaca |
| 180 px | ±44 px | ±28 px | Jelas, tetapi **sudut biru tua terpotong** di crop lingkaran; sudut karcis ±31,2/32 unit dari pusat, sangat mepet tepi lingkaran |
| 512 px | jelas | jelas | Jelas, tetapi datar tanpa "wajah" |

Kekuatan yang patut dipertahankan: **kontras kuning `#ffc93c` di atas biru tua `#0e2f56` sangat tinggi**, sehingga ikon tetap kelihatan di tab browser terang maupun gelap. Kotak latar biru tuanya menjamin kontras di mana pun ikon ditaruh.

### 4.3 Kenapa karcis "BK" kurang cukup sebagai wajah lintas medsos

1. **Tidak ada wajah.** Avatar IG, Threads, X, TikTok, YouTube, dan WA Channel semuanya dipotong lingkaran dan dilihat di ±40–110 px di daftar feed. Wajah dengan ekspresi jauh lebih cepat dikenali dan diingat daripada monogram dua huruf.
2. **Tidak ada sinyal semesta brand.** Karcis antrean berarti "loket layanan publik". Itu tepat untuk panduan administrasi, tetapi sama sekali tidak menyiratkan Konoha, desa ninja, Akademi CPNS, atau redaksi. Brief master prompt §5 meminta brand dikenali "bahkan tanpa logo"; karcis tidak membawa cerita.
3. **"BK" generik dan bertabrakan secara ingatan** dengan monogram merek global yang sudah sangat dikenal. Dua huruf tidak bisa menjadi milik eksklusif.
4. **Tidak bisa beremosi atau berpose.** Medsos butuh *reaction sticker*, sudut maskot di video, *quote card*, intro/outro. Ikon statis tidak punya state.
5. **Tidak menyambung ke pemandu chibi.** Pembaca latihan CPNS mengenal Kak Bima dkk., tetapi tidak ada benang visual dari karakter-karakter itu ke logo.
6. **Karcis juga punya batas pemakaian di MASTER.md**: "hanya untuk angka yang memang urutan … jangan dipakai sebagai hiasan". Menjadikannya wajah medsos bertentangan dengan aturan itu sendiri.

### 4.4 Batasan pipeline favicon (fakta kode)

- `PublicPage.vue` hanya memasang `{ rel: 'icon', href: meta.favicon }`. **Tidak ada** `apple-touch-icon`, `sizes`, `manifest.webmanifest`, ikon `maskable`, atau `theme-color`.
- Favicon dipakai ulang sebagai **ikon footer di depan nama site** (`chrome.site.icon`, untuk semua template) dan sebagai **avatar penulis**. Ikon baru harus tetap pantas di ±24 px di samping teks dan dalam bingkai avatar penulis.
- Upload admin hanya menerima JPEG, PNG, dan WebP. Favicon SVG hanya bisa masuk lewat skrip (`demo.ts`).
- Menambah set ikon lengkap (16/32 ICO/PNG, 180 apple-touch, 192/512 manifest, maskable) **membutuhkan perubahan kode produksi** (core SEO + `PublicPage.vue` + mungkin kolom media baru). Ini harus masuk rencana Tahap 5 dan dikerjakan Engineer, bukan oleh agent ini.

---

## 5. Aturan MASTER.md yang membatasi maskot

| Aturan saat ini | Dampak ke maskot |
|---|---|
| "Tanpa animasi kecuali buka/tutup menu"; halaman latihan adalah satu-satunya pengecualian (ADR-014) | Maskot beranimasi di beranda, artikel, atau 404 butuh **pengecualian baru yang tercatat** atau revisi MASTER oleh Creative Director |
| "Tanpa ikon/hiasan yang tidak membawa informasi"; tanpa gradien atau bayangan dekoratif | Maskot harus selalu **membawa informasi** (catatan editorial, umpan balik, empty state), bukan hiasan |
| Teks panjang selalu di atas putih; kontras isi ≥ 7:1 | Warna maskot hanya untuk ilustrasi dan aksen. Teks berwarna maskot memakai varian gelap ≥ 7:1, seperti pola `--pc-ink` |
| Tanpa mode gelap | Ikon tetap perlu diuji di UI gelap pihak ketiga (tab Chrome gelap, aplikasi medsos mode gelap) |
| Palet: biru tua `#0e2f56`, kuning `#ffc93c`, teks `#0f172a` | Keempat mentor sudah memakai ikat kepala biru tua. **Biru tua + kuning adalah jembatan warna yang sudah ada** antara logo dan kru |
| > 80% pembaca di HP Android kelas bawah, kuota terbatas | Aset maskot di halaman non-latihan harus ringan: SVG inline atau WebP kecil, dimuat malas, tanpa Lottie atau pustaka baru (ADR-014 sudah menolak Lottie dan GIF) |

---

## 6. Yang dipertahankan, berevolusi, dan ditinggalkan

| Elemen | Keputusan | Alasan |
|---|---|---|
| Empat mentor chibi (nama, peran, kalimat, warna `--pc`) | **Pertahankan** sebagai Tim Mentor Akademi CPNS | Disukai pemilik proyek dan sudah fungsional |
| Kehangatan gaya chibi (kepala besar, mata bulat, pipi merona, palet bumi) | **Pertahankan sebagai DNA keluarga.** Hokage berasal dari "keluarga visual" yang sama | Syarat evolusi alami (§6.2) |
| Rig `GuideCharacter` (viewBox 120×132, tumpuan kaki 60/126, bayangan ellipse, kelas `gc--{mood}`, pose bertumpuk via opacity) | **Pertahankan antarmukanya**, lalu perluas mood dari 5 menjadi 10 | Murah, ringan, sudah mematuhi reduced-motion |
| `PracticeGuide` (balon, ketik, ketuk untuk melengkapi, `aria-live` sekali, nama sebagai teks) | **Pertahankan** sebagai pola dialog maskot di seluruh situs | Pola A11y-nya sudah benar |
| Avatar crop lingkaran (`translateY(44%) scale(1.7)`) | **Berevolusi** menjadi aset *headshot* khusus, bukan crop dari badan penuh | Preseden bagus, tetapi crop dari raster badan tidak tajam di bawah 68 px |
| Bintang empat sudut / belah ketupat di pelat | **Berevolusi** menjadi **lambang desa resmi dalam bentuk vektor**, dipakai bersama oleh logo, maskot, dan mentor | Saat ini lambang tanpa file sumber; ini satu-satunya simbol yang sudah ada di karakter |
| Pelat logam di ikat kepala | **Tidak diwariskan ke Hokage.** Untuk mentor, pertimbangkan migrasi bertahap (3.7) | Risiko *trade dress* Naruto |
| Kuning `#ffc93c` + biru tua `#0e2f56` | **Pertahankan** sebagai warna brand inti maskot dan ikon | Kontras tinggi, sudah dikenali, nyambung ke ikat kepala kru |
| Karcis antrean | **Turunkan pangkat**: tetap sebagai ornamen fungsional (nomor langkah, peringkat) sesuai MASTER, tidak lagi menjadi wajah brand | Kuat untuk urutan, lemah sebagai identitas |
| Monogram "BK" | **Tinggalkan bertahap** sebagai ikon utama | Generik, tanpa cerita |
| Wordmark path "Berita Konoha" (Plus Jakarta Sans 800) | **Pertahankan sementara** untuk lockup header, sambil menunggu keputusan tipografi Creative Director | Sudah berupa path dan tidak bergantung font |
| Mood `sad`/`think` dengan wajah tersenyum; klaim "berkedip/mulut bergerak" | **Perbaiki** di sistem state baru, dan perbaiki dokumen yang tidak sesuai kode | Inkonsistensi emosi dan dokumen |

---

## 7. Transisi ke "Maskot-sebagai-Ikon"

Transisi ini usulan urutan. Eksekusinya diputuskan di Tahap 5.

1. **Satu sumber vektor dulu.** Buat lambang desa vektor dan *headshot* maskot vektor (2–3 warna datar + garis tegas) sebagai master. Semua ukuran ikon diturunkan dari sini, bukan dari render 3D.
2. **Tangga ikon dua tingkat:**
   - 16–32 px: siluet kepala/rambut maskot dalam bentuk paling sederhana + aksen lambang, di atas kotak biru tua yang sama seperti ikon lama. Kotak ini menjaga kesinambungan di tab browser.
   - 180–512 px dan avatar medsos: *headshot* penuh berekspresi, dalam zona aman lingkaran (±80% diameter).
3. **Kesinambungan warna.** Latar biru tua dan aksen kuning dipertahankan supaya pengguna lama tetap mengenali tab. Yang berubah hanya isinya: dari "BK" menjadi wajah.
4. **Header lockup.** Wajah/lambang maskot + wordmark "BeritaKonoha.id", dalam varian latar gelap dan terang (pakai konvensi penamaan yang lebih jelas daripada "terang/gelap").
5. **Karcis tetap hidup** di nomor langkah dan peringkat. Logo lama diarsipkan, tidak dihapus.
6. **Medsos menyusul setelah ikon web stabil**, supaya avatar di semua platform diganti serentak dengan satu master.
7. **Mentor ikut terhubung**: lambang desa vektor yang sama dipakai di pelat atau bordir mentor saat render ulang berikutnya. Dengan begitu logo, Hokage, dan kru terlihat jelas satu semesta.

---

## 8. Lore hierarki (ringan, tidak mengganggu kredibilitas)

```
                Pemimpin Desa / Pemimpin Redaksi BeritaKonoha
             (maskot utama; gelar informal "Hokage", nama orisinal)
     ── wajah situs, ikon resmi, avatar medsos, "Catatan Hokage" di artikel ──
                                   │
              Tim Mentor Akademi CPNS (Akademi Ninja)
   ┌──────────────┬──────────────┬──────────────┬──────────────┐
   Kak Bima        Prof. Sena     Mas Tegar      Mbak Rani
   TWK · penjaga   TIU · ahli     TKP · pantang  SKB · pegawai
   wawasan         strategi       menyerah       berkartu ID
   kebangsaan
```

- **Peran Pemimpin:**
  - Membuka Akademi, yaitu sapaan di slot `.practice__host` yang sekarang tanpa tokoh.
  - Memberi evaluasi atau "kelulusan" di layar hasil akhir.
  - Menulis catatan editorial di artikel dan menyampaikan pengumuman desa.
  - **Tidak mengambil alih** tugas mentor memandu tiap subtes.
- **Peran Mentor:** tetap pemandu per subtes, sesuai data `practice.json` yang sudah ada. Di luar halaman latihan, mentor hanya muncul bila konteksnya CPNS (misalnya artikel CPNS menautkan ke Akademi).
- **Sinyal visual hierarki** (prinsip untuk Tahap 2, bukan desain):
  - Pemimpin satu keluarga gaya dengan mentor, tetapi **lebih dewasa proporsinya** (±2,5–3 kepala, bukan 1,8) dan punya **penanda kepemimpinan** sendiri yang orisinal (jubah, bros lambang, atau warna kehormatan biru tua + kuning brand).
  - Mentor tetap memakai warna masing-masing.
- **Batas lore:** lore hanya bumbu di sapaan, empty state, dan latihan. Di artikel bansos, aturan pemerintah, dan bencana, maskot tampil dalam mode otoritatif dan bahasa lugas. Istilah semesta tidak menggantikan istilah resmi.

---

## 9. Batasan teknis yang mengikat desain maskot berikutnya

1. **Kompatibilitas rig.** Aset badan penuh Hokage sebaiknya bisa dimuat di rig yang sama: viewBox 120×132, gambar ±89,5×128 dengan rasio 0,699 (258×369) atau varian yang terdokumentasi, kaki di y≈126, tumpuan transform 60/126. Jika proporsinya lebih tinggi (2,5–3 kepala), perlu viewBox atau preset `IMG` sendiri.
2. **Dua jalur aset tidak boleh saling bergantung.** Mentor adalah render 3D raster dari pemilik proyek. Agent ini hanya bisa menulis SVG, dan Figma `generate_image` sengaja tidak dipakai untuk maskot di Fase 1 karena risiko kemiripan IP. Konsekuensinya:
   - Proposal harus berdiri di atas **master vektor** yang bisa dibangun Engineer tanpa file yang belum ada, supaya tidak berakhir dengan placeholder.
   - Render 3D Hokage yang serasi dengan mentor hanya menjadi lapisan opsional berikutnya.
   - Kesenjangan gaya antara 3D (mentor) dan vektor (Hokage) adalah **risiko utama** yang harus dijawab di Tahap 2.
3. **10 state vs 2 pose.** Rig raster hanya menukar 2 gambar. Sepuluh state yang beda wajahnya butuh salah satu dari dua jalan: (a) wajah vektor berlapis (mata, alis, mulut sebagai `<g>` yang ditukar via kelas CSS), atau (b) 10 file raster per tokoh. Opsi (a) lebih ringan dan bisa berkedip.
4. **Tipe data tertutup.** `PracticeCharacter` adalah union 4 nilai di `packages/template-kit` + `packages/core`. Menambah Hokage ke arena berarti mengubah kontrak paket, atau lebih baik membuat komponen maskot terpisah di luar union mentor.
5. **Ukuran minimum.** Karakter badan penuh tidak pernah di bawah 60 px. Untuk ikon di bawah 48 px wajib memakai aset ikon khusus, bukan perkecilan ilustrasi.
6. **Favicon tunggal.** Framework hanya punya satu `rel=icon` yang juga dipakai sebagai ikon footer dan avatar penulis. Set ikon lengkap butuh perubahan kode (Tahap 5/6).
7. **Reduced motion dan A11y wajib diwarisi:** `aria-hidden` pada ilustrasi, nama sebagai teks, `aria-live` sekali, animasi mati di `prefers-reduced-motion`.
8. **Lambang tanpa sumber.** Sebelum ikon dibuat, lambang desa harus punya **geometri vektor kanonis** (satu path) yang sama untuk logo, maskot, efek kilau, dan pelat mentor.

---

## 10. Pertanyaan terbuka untuk Orkestrator / pemilik proyek

1. Apakah empat mentor boleh dirender ulang nanti (lambang baru, ikat kepala tanpa pelat logam) demi mengurangi risiko *trade dress*, atau dibekukan seperti sekarang?
2. Apakah gaya Hokage wajib 3D render seperti mentor (berarti butuh pipeline render dari pemilik proyek), atau boleh vektor datar-bervolume sebagai gaya master dengan render 3D sebagai turunan?
3. "Hokage" dipakai sebatas gelar informal di UI ("Catatan Hokage"), atau dihindari sama sekali di aset publik dan medsos?
4. Isi `defaultOgImageId` BeritaKonoha di produksi saat ini apa? Perlu dicek QA/Engineer.
