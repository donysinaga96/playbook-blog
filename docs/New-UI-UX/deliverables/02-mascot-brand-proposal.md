# 02 — Proposal Maskot, Ikon Web & Brand Lintas Platform · **Revisi R2**

Penyusun: `redesign-mascot-brand` · Tanggal: 2026-12-11 · Branch: `feat/new-ui-ux-redesign`
Dasar yang mengikat: `04-orchestrator-decisions.md` Ronde 0 + Ronde 1 (D1.1–D1.19), `03-critic-review-r1.md`, `03-cross-review-mascot.md`.
Aset R2: `docs/New-UI-UX/deliverables/mascot/r2/` (15 SVG). Aset R1 di `mascot/` dan `mascot/render/` **diarsipkan** sebagai bukti, bukan kandidat.

> **Perbaikan R2.1 (dari render Orkestrator + Ronde 2, 2026-12-11):** (1) D2.13: uban Bu Galuh bukan lagi dua pita vertikal di depan telinga (terbaca headset), melainkan satu **sapuan perak** dari belahan rambut menyusuri sisi kiri kepala ke arah sanggul, berhenti jauh di atas telinga; diterapkan di `a-galuh-{bust,fullbody,ekspresi,icon}.svg` dan simbol lockup. (2) Lengan kanan C `confused` digambar ulang: bahu tumbuh dari tepi jas, siku keluar ke atas, lengan bawah naik ke sisi kepala. (3) D2.1: gelar lore **"Tetua Desa"** menggantikan "Kepala Desa" di semua label SVG dan dokumen ini. (4) D2.3: lockup hanya simbol; wordmark Zilla Slab 700 dari font, spesifikasi di §10.3.

> **Batas jujur.** Agent ini tidak punya Bash dan tidak melihat render R2. Semua angka geometri dihitung dari koordinat SVG. Karena itu semua skor di §6 dibatasi ≤ 3 sampai Orkestrator merender (aturan Critic §5.2 no. 9).

---

## Revisi R2 — perubahan dari R1

| # | Kritik R1 | Perubahan R2 | Bukti di file |
|---|---|---|---|
| 1 | **B3**: tiga konsep = satu wajah tiga kostum | Tiga konstruksi wajah baru (bentuk kepala, mata, alis, hidung, mulut) tanpa satu path pun dari R1. Nama dan tokoh baru: **Bu Galuh**, **Bu Asih**, **Bu Ratri** | `r2/{a,b,c}-*-bust.svg`; tabel pembeda §2 |
| 2 | **B3**: tidak ada usia/wibawa | Penanda usia nyata per konsep: wajah lebih panjang, iris kecil (r 6,5–7,5 dari lebar mata ±45), kelopak setengah turun/bertudung, lipatan kelopak, garis senyum, kaki gagak, uban (sapuan dari belahan/kepang/jumput diagonal), kacamata baca bertali (B) | §3–§5 |
| 3 | **B3**: tidak ada penanda ninja | Satu penanda desa-ninja orisinal per konsep: tabung gulungan bambu (A), pelindung lengan + tongkat berkepala ketupat (B), selubung leher penutup wajah yang diturunkan (C). Tidak ada ikat kepala, pelat dahi, simbol Naruto, pirang, kuncir dua, atau tanda dahi | §3–§5, cek IP |
| 4 | **B1**: badan penuh dan 6 state tidak ada | Setiap konsep: `-fullbody.svg` (258×369, bingkai sama dengan WebP mentor, kaki di y ≈ 358) dan `-ekspresi.svg` berisi **10 state**, dengan grup ber-id `{x}-{state}-alis/-mata/-mulut/-tangan` | `r2/*-fullbody.svg`, `r2/*-ekspresi.svg` |
| 5 | **B4/D1.13**: gaya dunia lain | Garis hitam seragam dihapus. Garis memakai **warna lokal** tiap bidang + **2 tingkat bayangan** (bidang + oklusi) + 1 sorotan. Proporsi badan penuh 2,47–2,56 kepala | Semua file R2 |
| 6 | **B7/D1.3**: rig di `templates/base` | Dicabut. Master SVG berlapis = sumber desain; ekspor file statis per state ke media site; komponen generik `<img>` | §8 |
| 7 | "Pemimpin Redaksi" fiktif (D1.11) | Gelar lore **Tetua Desa** (D2.1; tokoh fiksi, tanpa padanan jabatan resmi). Blok editorial = "Catatan Redaksi" oleh tim nyata. Maskot tidak pernah menandatangani apa pun | §7 |
| 8 | Lambang ✦ = AI sparkle (D1.12) | Diganti **Ketupat Anyam**: sisi lurus, anyaman 2×2, dua helai janur | `r2/glyph.svg` |
| 9 | Ikon wajah dipaksa di 16 px | Tangga dua jalur: **16–32 px = glif**, **≥ 48 px = wajah** dalam ubin biru tua + cakram kuning | `r2/glyph.svg`, `r2/*-icon.svg` |
| 10 | Uban A terbaca pita di dahi | Tidak ada elemen terang **melintang** di dahi pada konsep mana pun | §3.3 |
| 11 | B (kerudung) jadi kandidat utama | B tetap salah satu dari 3 pilihan (D1.9/D1.10), **bukan rekomendasi utama**. Marun diganti biru tua | §4, §6 |
| 12 | Warna jenuh keempat (marun, jingga) | Hanya keluarga biru tua + kuning; sisanya netral bahan (krem, bambu, kulit, abu) | §2.3 |
| 13 | Lockup hanya untuk header biru tua (K11, D1.17) | `lockup-kop-putih.svg` + `lockup-biru-tua.svg`. R2.1: hanya simbol (glif + ubin wajah); wordmark Zilla Slab 700 dari font (D2.3) | §10.3 |
| 14 | Kedip loop, putaran 360°, efek tabur | Dihapus. Tidak ada efek di lembar ekspresi; gerak di luar arena = statis (D1.14) | §8.1 |
| 15 | `happy` dengan lidah | Semua mulut terbuka hanya menampakkan gigi atas | lembar ekspresi |
| 16 | Microcopy #14 menekan pembaca berwaktu | Diganti | §7.2 |
| 17 | Skor menggelembung | Matriks dikalibrasi: semua skor ≤ 3 sampai ada render | §6 |

---

## 0. Ringkasan

| | **A · Bu Galuh** (REKOMENDASI) | **B · Bu Asih** | **C · Bu Ratri** |
|---|---|---|---|
| Gelar lore | Tetua Desa · *Penjaga Gulungan* | Tetua Desa · *Ibu Pengayom* | Tetua Desa · *Mantan Penjaga Gerbang* |
| Usia | ±48 | ±55 | ±44 |
| Watak | Tegas, presisi, humor kering | Sabar, menenangkan, humor hangat | Lugas, menyemangati, humor spontan |
| Penanda ninja orisinal | Tabung gulungan bambu di punggung + tali kulit bergesper Ketupat Anyam | Pelindung lengan kain (tekko) + tongkat bambu berkepala Ketupat Anyam | Selubung leher (penutup wajah diturunkan) dengan dua ekor kain |
| Siluet 32 px | Sanggul kiri bawah + batang diagonal kanan atas | Kubah lonceng mulus | Cincin tebal di bawah dagu + kepang kiri + ekor kain kanan |
| Pose badan penuh | Satu tangan di pinggang, satu memegang gulungan | Menggenggam tongkat, tangan lain di perut | Dua kepalan di pinggang, kaki terbuka |

**Rekomendasi: A · Bu Galuh.** Alasannya ada di §6.

---

## 1. Batasan yang mengikat

| Keputusan | Konsekuensi R2 |
|---|---|
| D0.1 mentor beku | Mentor tidak dirender ulang. Keselarasan lewat gaya garis lokal, 2 tingkat bayangan, palet, dan bingkai badan penuh yang sama |
| D0.2 master SVG berlapis, cel 1–2 tingkat | Dipenuhi: bayangan bidang + oklusi, tanpa gradien |
| D0.3 "Hokage" bukan nama/merek | Tidak muncul di file, nama, maupun label |
| D1.3 aset statis per state via `<img>` | §8 |
| D1.9 tiga konsep | Dipenuhi |
| D1.10 kerudung bukan rekomendasi utama | Dipenuhi |
| D1.11 bukan jabatan redaksi | Dipenuhi |
| D1.12 tangga ikon dua jalur + ketupat anyam | Dipenuhi |
| D1.13 gaya diuji terhadap mentor, 2,4–2,6 kepala | Dipenuhi di file; uji komposit oleh Orkestrator |
| D1.14 statis di luar arena | Dipenuhi |

---

## 2. Fondasi bersama

### 2.1 Lambang: Ketupat Anyam (`r2/glyph.svg`)

- **Bentuk:** ketupat bersisi **lurus** (bukan lengan cekung) dengan diagonal 288 unit di kanvas 512. Anyaman 2×2 dibentuk dua celah selebar 16 unit berwarna ubin; tiap kuadran diberi satu garis helai emas gelap dengan arah selang-seling (efek anyaman). Dua helai janur keluar dari sudut atas, condong ke kanan.
- **Makna:** anyaman = informasi yang dijalin rapi; ketupat = akar Nusantara yang dikenal semua daerah.
- **Grayscale:** semua kuning (`#ffd35a`, `#ffc93c`, `#f0b227`, `#e8a91f`) punya luminans 0,45–0,70, sedangkan ubin `#0e2f56` 0,03. Di grayscale glif tetap **satu bentuk terang tunggal** di atas ubin gelap; celah anyaman 16 unit = 0,5 px di 16 px, sehingga hanya terbaca sebagai penggelapan halus, bukan pemisah.
- **16 px:** badan ketupat ±9 px, janur ±2–3 px sebagai tonjolan kanan atas. **32 px:** anyaman 2×2 mulai terbaca.
- **Aturan:** tidak pernah di dahi tokoh, tidak pernah bergradien, tidak dipakai sebagai ikon tombol "AI", tidak dijadikan cap/segel verifikasi.
- **Risiko yang diakui:** (1) ketupat diasosiasikan dengan Lebaran; anyaman geometris tanpa pita dan tanpa warna hijau menjauhkannya dari ornamen musiman, tetapi konten Lebaran jangan memakai glif sebagai hiasan tambahan; (2) belah ketupat polos bisa terbaca "berlian" atau mirip pelat mentor; janur dan anyaman adalah pembedanya dan harus dicek di render 16/32 px.

### 2.2 Bahasa bentuk & teknik (mengikat ketiga konsep)

| Aspek | Spesifikasi R2 |
|---|---|
| Garis | **Warna lokal**: kulit `#9a5c3c`/`#8a5535`/`#7d4c2a`, rambut `#11131b`, biru tua `#05142a`, krem `#b09c74`, bambu `#6b5023`. Tebal 3–4 unit di kanvas 512. Tidak ada garis hitam seragam |
| Bayangan | Tingkat 1 = bayangan bidang (sisi kiri wajah/badan; cahaya dari kanan atas). Tingkat 2 = oklusi (bawah dagu di leher, bawah garis rambut, lipatan kain). Ditambah satu sorotan (tulang pipi, bahu kanan, kubah) |
| Proporsi bust | Kepala ±250–290 unit tinggi di kanvas 512. Garis mata di ±55% tinggi kepala (lebih dewasa daripada mentor) |
| Proporsi badan penuh | 2,47 (A) · 2,54 (B) · 2,56 (C) kepala. Mentor ±1,8 kepala. Hierarki dewasa vs kru muda dibangun dari proporsi, bukan ukuran gambar |
| Tangan | Tangan mitten chibi (selaras mentor), 3 bentuk: `buka`, `kepal`, `tunjuk`. Kosakata gestur sama antar-konsep (sistem), tetapi lengan dan manset berbeda per konsep |
| Rona pipi | Lebar dan pucat (opasitas 0,22–0,25), bukan elips pastel tegas |
| Larangan bentuk | Ikat kepala/pelat dahi, tanda dahi, elemen terang melintang dahi, kuncir dua, pirang, haori hijau, rompi berkantong gulungan (rompi Konoha), topi kerucut pemimpin, aksara Jepang, simbol daun/spiral |

### 2.3 Palet & kontras

| Peran | Hex | Catatan |
|---|---|---|
| Primary | `#0e2f56` | Putih di atasnya 13,5:1; kuning di atasnya 8,8:1 |
| Keluarga biru (non-teks) | `#21497a`, `#1f4170`, `#34557d`, `#1b2a42` | Variasi nilai, bukan warna baru |
| Aksen | `#ffc93c` (+ `#e3a724`, `#a8780f` untuk bayangan/garis) | Tidak pernah teks di latar terang (1,5:1) |
| Netral bahan | krem `#efe3c8`/`#ece0c6`, bambu `#c9a35f`, kulit `#654a31`, abu rambut `#cdd2dc`/`#b9bec8` | Desaturasi; tidak bersaing dengan brand |
| Kulit | A `#e3a87e` · B `#d49a6f` · C `#c98a5c` | Tiga nada sawo matang |
| Dilarang | ungu `#55308a`, marun, jingga, hijau | K1, D1.6 |

Kontras siluet di ikon: rambut A `#262a38` vs cakram kuning ±9,5:1; kerudung B `#1f4170` vs kuning ±7,2:1; selubung C `#1b2a42` vs kuning ±9:1.

---

## 3. Konsep A — Bu Galuh, Tetua Desa · Penjaga Gulungan (REKOMENDASI)

File: `r2/a-galuh-bust.svg` · `r2/a-galuh-fullbody.svg` · `r2/a-galuh-ekspresi.svg` · `r2/a-galuh-icon.svg`

### 3.1 Nama & lore
- **Galuh** (Sunda kuno: permata, juga nama kerajaan lama). Pendek, mudah diketik. Panggilan "Bu Galuh".
- Lore: penjaga gulungan desa yang kini memimpin. Ia menyimpan setiap pengumuman dalam tabung bambu di punggungnya, jadi kebiasaannya adalah **membuka gulungan yang benar sebelum bicara**. Ini metafora lore untuk "cek sumber", **bukan** klaim bahwa maskot memverifikasi apa pun.

### 3.2 Kepribadian & suara
- Inti: tegas soal fakta, sabar soal orang. Humor kering satu kalimat.
- Pemetaan arketipe (bukan tokohnya): kuat → kuda-kuda tegak, tangan di pinggang; cerdas → membedakan "sudah pasti" vs "menunggu pengumuman"; dewasa → sapuan uban; berwibawa → kelopak setengah turun dan alis tegas; peduli → menunjuk sumber resmi; jenaka → senyum miring tipis.

### 3.3 Konstruksi wajah & penampilan
- **Kepala:** oval panjang berahang tegas, dagu persegi kecil, dahi tinggi.
- **Mata:** almond datar, kelopak atas setengah turun (menutup ±40% iris), lipatan kelopak ganda, kantung mata, dua garis kaki gagak. Iris r 7,5, satu kilau.
- **Alis:** lurus tebal, menukik ke tengah.
- **Hidung:** batang lurus dengan bayangan sisi kiri.
- **Mulut idle:** senyum tertutup, sudut kanan naik.
- **Rambut:** disisir ke belakang dengan belahan samping kanan, **sanggul samping kiri bawah** berikat tali biru tua, **uban = dua helai perak meruncing** (D2.13 final, menggantikan sapuan R2.1 yang di render masih terbaca bando/headset): berakar lebar di garis rambut tepat di samping belahan, tersisir ke belakang-kiri, dan lenyap di rambut gelap sebelum sisi kepala; lebar tidak rata, ada celah rambut gelap di antara helai, tanpa kilap putih. Sanggul gelap polos (tanpa helai perak, tanpa busur terang) dengan tali biru tua melilit **diagonal**, bukan pita vertikal di samping telinga. Larangan: uban di depan telinga, di pelipis, atau melintang dahi dengan lebar rata (semuanya terbaca aksesori: headset/bando/pita). Anting kecil ketupat.
- **Busana:** jas silang biru tua (kerah silang dengan lis kuning, kemben krem), sabuk lebar bersimpul, celana gelap, **pembebat betis**, sepatu gelap.
- **Penanda ninja:** **tabung gulungan bambu** bertutup biru tua di punggung, menonjol diagonal di atas bahu kanan, dengan tali kulit menyilang dada dan gesper Ketupat Anyam.
- **Siluet hitam:** massa kepala + benjolan sanggul kiri bawah + batang diagonal kanan atas. Tidak ada tokoh mentor atau konsep lain dengan pola "S" ini.

### 3.4 Skala ikon (`a-galuh-icon.svg`, perhitungan)
| Ukuran | Terbaca (perhitungan) | Hilang |
|---|---|---|
| 48 px | Kepala gelap Ø±20 px dengan wajah terang ±10 px, sanggul kiri, batang tabung kanan, dua garis mata | Uban, anting, gesper |
| 64 px | + sapuan uban (±1,5 px, diagonal kiri atas), alis | Anting |
| 180 / 512 px | Semua | — |
| 16–32 px | **Tidak dipakai**; ganti `glyph.svg` | — |

Aman crop lingkaran: ujung tabung berjarak ±212 unit dari pusat (< r 224 cakram).

### 3.5 Cek IP
| Rujukan | A | Status |
|---|---|---|
| Tsunade: pirang, dua kuncir, tanda dahi, haori hijau, kalung, sake/judi | Rambut gelap beruban, satu sanggul samping, dahi polos, jas biru tua, tanpa kalung | Aman |
| Shizune (rambut gelap pendek, busana gelap) | Rambut disisir ke belakang + sanggul samping + tabung di punggung | Aman, jaga sanggul dan tabung sebagai pengenal |
| Tabung gulungan di punggung (trope ninja umum) | Bambu natural, tutup biru tua, gesper ketupat; tidak meniru gulungan besar milik tokoh tertentu | Aman. Jangan membesarkan gulungan menjadi senjata/alat pemanggil |
| Pembebat betis (trope umum) | Abu terang bergaris | Aman |
| Nama "Galuh" | Kata/nama umum Sunda | Cek PDKI kelas 9/16/41 sebelum materi promosi |

### 3.6 Brief produksi & 3D turunan
- **Jangan diubah:** sanggul samping kiri, sapuan uban dari belahan ke arah sanggul (bukan pita vertikal di pelipis), tabung bambu diagonal kanan, jas silang biru tua berlis kuning, gesper Ketupat Anyam.
- **Brief 3D (masa depan):** "Original village-leader mascot, woman about 48, chibi-adult proportions 2.5 heads, soft vinyl designer-toy render matching an existing set of chibi ninja mentors; long oval face with firm jaw, half-lidded almond eyes, small irises, straight firm brows, subtle smile lines; dark hair swept back with a side part, low side bun on her right side, silver streaks at both temples; navy cross-collar coat with yellow piping and a wide navy sash; bamboo scroll tube with navy cap carried diagonally on the back, leather strap across the chest with a small woven yellow diamond buckle; light leg wraps; one hand on hip, other holding a rolled scroll; transparent background." *Negative:* blonde, pigtails, forehead mark, headband, metal plate, green coat, kanji, leaf symbol, flak vest with scroll pockets, conical hat.

---

## 4. Konsep B — Bu Asih, Tetua Desa · Ibu Pengayom

File: `r2/b-asih-bust.svg` · `r2/b-asih-fullbody.svg` · `r2/b-asih-ekspresi.svg` · `r2/b-asih-icon.svg`

### 4.1 Nama, lore, watak
- **Asih** (kasih). Panggilan "Bu Asih". Tetua yang paling lama melayani warga, hafal semua loket. Watak: empati lebih dulu, lalu langkah demi langkah.

### 4.2 Konstruksi wajah & penampilan
- **Kepala:** persegi membulat, pipi penuh, dagu lebar.
- **Mata:** **sabit tersenyum** (kelopak bawah terangkat, garis atas ∩), iris r 7, kaki gagak 3 garis.
- **Alis:** melengkung lembut, ujung membulat, abu-cokelat.
- **Hidung:** lebar, ujung bulat, cuping terlihat.
- **Mulut idle:** senyum penuh, lesung di kedua sudut.
- **Usia:** garis tawa dalam, pipi turun (*jowl*), kantung mata, **kacamata baca bertali** di dada.
- **Kerudung:** biru tua `#1f4170` berbentuk kubah lonceng sampai dada. Tepi wajah berupa lengkung kain halus warna sama, **bukan pita kontras**. Peniti Ketupat Anyam di bawah dagu kanan.
- **Busana:** jubah krem dengan garis lurik biru tua, sabuk lebar bersimpul.
- **Penanda ninja:** **pelindung lengan kain biru tua bertali kuning (tekko)**, dan di badan penuh **tongkat bambu berkepala Ketupat Anyam**.
- **Siluet hitam:** kubah lonceng mulus. Badan penuh menambah garis vertikal tongkat.

### 4.3 Sensitivitas (alasan bukan rekomendasi utama)
Kerudung adalah identitas keagamaan. Di situs yang memuat politik dan konten jenaka, biaya tata kelolanya nyata: mode jenaka harus dikebiri, tidak boleh ada varian tanpa kerudung, stiker/meme berisiko disalahgunakan, dan konten musiman harus hati-hati. B disiapkan dengan kualitas setara agar pemilik bisa memilih dengan sadar (D1.10).

### 4.4 Cek IP
Tidak ada padanan berkerudung di Naruto. Tongkat bambu berkepala ketupat tidak meniru tongkat tokoh mana pun. Hindari kesan "kerudung sebagai tudung ninja/masker". Nama "Asih" umum; cek PDKI.

---

## 5. Konsep C — Bu Ratri, Tetua Desa · Mantan Penjaga Gerbang

File: `r2/c-ratri-bust.svg` · `r2/c-ratri-fullbody.svg` · `r2/c-ratri-ekspresi.svg` · `r2/c-ratri-icon.svg`

### 5.1 Nama, lore, watak
- **Ratri** (malam; jaga malam). Panggilan "Bu Ratri". Dulu penjaga gerbang desa, kini pemimpin. Lugas, menyemangati, humor spontan (satu-satunya yang boleh mengedip di `celebrating`).

### 5.2 Konstruksi wajah & penampilan
- **Kepala:** belah ketupat terbalik: tulang pipi lebar, dagu meruncing, dahi tinggi.
- **Mata:** almond **naik di sudut luar**, kelopak bertudung, iris r 6,5.
- **Alis:** lurus bersudut dengan tekukan tajam di ujung luar; **takik bekas luka kecil di alis kanan**.
- **Hidung:** ramping dengan sorotan batang hidung.
- **Mulut idle:** senyum miring satu sisi; garis senyum kanan lebih dalam.
- **Rambut:** hitam disisir licin ke belakang, **satu kepang tebal abu-hitam** di bahu kiri berikat biru tua dengan manik ketupat, **jumput uban diagonal** di sisi kanan, dua helai lepas membingkai wajah. Anting cincin kuning kecil.
- **Busana:** jaket biru baja `#34557d` berlis kuning raglan, sabuk bergesper Ketupat Anyam, celana gelap, pembebat lengan dan betis.
- **Penanda ninja:** **selubung leher** (kain penutup wajah ninja yang diturunkan) tebal gelap dengan dua ekor kain berkibar ke kanan. Ini juga gema syal mentor Bima dan Tegar, jadi menyambung semesta.
- **Siluet hitam:** kepala ramping di atas cincin tebal + kepang kiri + ekor kain kanan.

### 5.3 Cek IP
| Rujukan | Status |
|---|---|
| Tsunade | Tidak ada ciri yang sama. Aman |
| Kakashi (masker wajah) | Selubung **diturunkan** ke leher, tidak pernah menutup hidung/mulut; rambut gelap berkepang, bukan rambut perak berdiri. **Perlu dijaga:** jangan pernah tampilkan selubung menutup separuh wajah |
| Bekas luka | Takik kecil di alis, bukan bekas luka melintang mata atau hidung (Kakashi, Iruka). **Perlu dijaga** |
| Kepang tunggal | Trope umum; tidak ada pemimpin desa berkepang di rujukan | Aman |
| Nama "Ratri" | Kata umum Jawa | Cek PDKI |

---

## 6. Matriks evaluasi terkalibrasi (skala 1–5)

Aturan Critic §5.2 no. 9: kriteria yang belum terbukti di render **≤ 3**. Karena seluruh aset R2 belum dirender, setiap sel dibatasi 3. Angka dalam kurung adalah **prediksi desainer** yang hanya boleh dipakai setelah render membuktikannya.

| Kriteria | A Galuh | B Asih | C Ratri | Dasar prediksi |
|---|---|---|---|---|
| Memorability | 3 (4) | 3 (4) | 3 (4) | Siluet unik per konsep (§3–§5); belum diuji siluet 32 px |
| Originality (IP-safe) | 3 (4) | 3 (4) | 3 (3) | C punya dua titik jaga (selubung, luka) |
| Brand Compatibility | 3 (5) | 3 (4) | 3 (4) | A paling banyak biru tua + kuning di badan; C biru baja |
| Emotional Connection | 3 (4) | 3 (5) | 3 (4) | B paling dekat dengan pembaca rentan |
| Visual Appeal / selaras mentor | 3 (4) | 3 (3) | 3 (4) | Belum ada komposit; B paling jauh dari siluet ninja mentor |
| Icon Scalability | 3 (4) | 3 (4) | 3 (3) | Wajah ≥ 48 px saja; glif bersama untuk 16–32 px |
| Animation / state potential | 3 (4) | 3 (3) | 3 (4) | 10 state tersedia untuk ketiganya; B terbatas mode jenaka |
| Multi-platform readiness | 3 (4) | 3 (2) | 3 (4) | B butuh tata kelola meme/politik (§4.3) |
| **Total terkalibrasi** | **24** | **24** | **24** | Belum lulus ambang Critic 28/40 **menurut aturan**, bukan menurut desain |
| *Prediksi* | *(33)* | *(29)* | *(30)* | |

**Rekomendasi: A · Bu Galuh** (utama), **C · Bu Ratri** (cadangan terkuat), B tersedia sebagai pilihan pemilik.
1. **Brand dulu:** paling banyak memakai biru tua + kuning di busana, sehingga ikon baru terasa sebagai evolusi ikon "BK" lama.
2. **Lore cocok dengan produk tanpa jabatan redaksi:** "penjaga gulungan" = kebiasaan membuka sumber sebelum bicara, tanpa mengaku sebagai redaksi atau verifikator.
3. **Rentang nada paling lebar** tanpa beban sensitivitas: tegas di panduan bansos, jenaka tipis di 404.
4. **Siluet asimetris** (sanggul + tabung) bertahan di 48 px tanpa bergantung pada warna.
5. **Kelemahan yang diakui:** tabung bambu adalah properti yang bisa terpotong di crop sempit; bila render 48 px menunjukkan tabung lebur, sanggul tetap menjadi pengenal kedua.

Pilih **C** bila pemilik ingin energi Akademi lebih kuat dan gema langsung ke syal mentor. Pilih **B** bila prioritas utama adalah kedekatan emosional dan pemilik siap dengan tata kelola §4.3.

---

## 7. Personality bible & kosakata

### 7.1 Dua mode bicara (berlaku untuk ketiga konsep; nada A di bawah)
| | Mode otoritatif | Mode hangat/jenaka |
|---|---|---|
| Kapan | Panduan bansos, syarat dokumen, tenggat, peringatan penipuan | Sapaan, Akademi, hasil latihan, 404, cari kosong |
| State | `serious`, `teaching` | `welcoming`, `happy`, `celebrating`, `thinking`, `confused`, `surprised`, `disappointed` |
| Sapaan | "Anda" | "Anda" |
| Dilarang | Candaan, emotikon, istilah fiksi menggantikan istilah resmi | Mengejek, sarkasme soal kemiskinan/kegagalan, menyinggung kecepatan pembaca |

### 7.2 Microcopy contoh (≤ 120 karakter, tanpa fakta pemerintah; ditinjau redaksi)
1. Beranda pagi (`welcoming`): "Selamat pagi. Mau mengurus apa hari ini? Ketik saja, nanti saya tunjukkan jalannya."
2. Beranda malam (`idle`): "Masih terjaga? Panduannya tidak ke mana-mana. Istirahat dulu juga boleh."
3. Akhir panduan bansos (`serious`): "Cek status hanya lewat kanal resmi yang ditautkan di atas. Abaikan pesan berantai yang minta foto KTP."
4. Akhir panduan (`teaching`): "Intinya ada di ringkasan atas. Bagikan ke keluarga yang sedang mengurus hal yang sama."
5. Cari kosong (`confused`): "Belum ketemu untuk «{kata}». Coba kata yang lebih pendek, misalnya «KTP» saja."
6. 404 (`surprised`): "Lho, halaman ini sudah pindah atau memang tidak ada. Coba cari di sini."
7. Error server (`disappointed`): "Ada yang macet di sisi kami, bukan di Anda. Coba muat ulang sebentar lagi."
8. Akademi pembuka (`welcoming`): "Selamat datang di Akademi. Pilih subtes, para mentor sudah menunggu di pos masing-masing."
9. Di atas ambang (`celebrating`): "Di atas ambang latihan. Pertahankan ritmenya, lalu coba mode Simulasi."
10. Di bawah ambang (`disappointed` → `teaching`): "Belum lewat ambang kali ini, itu wajar. Ulangi dulu soal yang belum tepat."
11. **Pengganti #14 R1** (`idle`, Akademi): "Tidak perlu terburu-buru. Soal yang dipikirkan baik-baik biasanya lebih awet diingat."
12. Lore (Tentang, opsional): "Di desa kami, gulungan dibuka dulu sebelum bicara. Kebiasaan itu yang kami bawa ke setiap panduan."

### 7.3 Pagar interaksi (dipertahankan dari R1, diperketat)
1. Tidak muncul di artikel politik, bencana, duka, kriminal, korban, SARA.
2. Tidak bercanda tentang kelayakan bansos, kemiskinan, nilai ujian, institusi.
3. Tidak mengaku resmi; tidak pernah menjadi tanda verifikasi, cap, atau segel.
4. Bukan chatbot; semua kalimat ditulis redaksi.
5. **Bukan penulis, bukan penanda tangan, bukan avatar penulis, bukan jabatan redaksi** (D1.11). Blok "Catatan Redaksi" ditandatangani tim nyata dan tampil tanpa wajah maskot.
6. Satu kemunculan per layar di luar Akademi.
7. Tidak menutupi teks, tidak memblokir tombol, tanpa suara.

### 7.4 Leksikon (selaras D1.16)
| Istilah | Putusan |
|---|---|
| Hokage | Tidak pernah dipakai di UI, file, handle |
| Tetua Desa | Gelar lore tokoh (D2.1); hanya di arena dan halaman Tentang, dengan keterangan "tokoh fiksi". Di tempat lain cukup nama ("Bu Galuh") |
| Kepala Desa | Tidak dipakai (jabatan pemerintahan nyata) |
| Catatan Redaksi | Label blok editorial (tim nyata) |
| Shinobi | Tidak dipakai |
| Akademi | Eyebrow di Latihan CPNS; label menu tetap "Latihan CPNS" |
| Arsip / Misi / Pengumuman Desa | Tidak dipakai sebagai label |

---

## 8. Sistem 10 ekspresi & strategi teknis (selaras D1.3)

### 8.1 State (sudah digambar di `r2/*-ekspresi.svg`)

| State | Alis | Mata | Mulut | Tangan (kosakata bersama) | Pemicu | Gerak |
|---|---|---|---|---|---|---|
| `idle` | Netral per konsep | Bawaan | Senyum tertutup | A pegang tali · B tangan bertaut · C lengan bersilang | Bawaan | Statis |
| `happy` | Naik | Tertutup melengkung | Terbuka, gigi atas | Telapak terbuka terangkat | Jawaban benar | Arena saja: lompat 6 px sekali |
| `thinking` | Satu naik | Melirik ke atas | Mengerucut ke samping | Kepalan di bawah dagu | Loading, menimbang | Statis |
| `serious` | Turun ke tengah | Kelopak lebih turun | Garis lurus | Telunjuk terangkat | Peringatan | Statis |
| `surprised` | Tinggi | Terbuka lebar, iris mengecil | "o" | Dua telapak terangkat | 404 | Arena saja |
| `teaching` | Satu naik | Menatap pembaca | Terbuka kecil | Menunjuk ke samping + memegang gulungan | Pembahasan, langkah berikutnya | Arena: ganti `src` |
| `celebrating` | Tinggi | Tertutup (C: mengedip) | Lebar, gigi atas | Kepalan tinggi | Lolos ambang | Arena: satu kali ≤ 900 ms |
| `confused` | Tidak sejajar | Satu menyipit | Bergelombang | Menggaruk sisi kepala | Cari kosong | Statis |
| `disappointed` | Ujung dalam naik | Kelopak turun, melirik ke bawah | Melengkung turun | Telapak di dada | Di bawah ambang, galat | Statis |
| `welcoming` | Naik lembut | Tertutup lembut | Senyum terbuka kecil | Telapak terbuka "silakan" | Sapaan | Statis |

Pemetaan `engine.ts`: `idle→idle`, `wave→welcoming`, `happy→happy`, `sad→disappointed`, `think→thinking`.

### 8.2 Jalur aset (D1.3)

```
design-system/berita-konoha/maskot/        ← master berlapis (sumber desain), boleh bernama site
  galuh-master.svg                         ← dari r2/a-galuh-ekspresi.svg (grup ber-id per state)
  glif.svg, ikon-wajah.svg, lockup-*.svg
apps/web/scripts/sites/beritakonoha/
  export-brand-assets.ts                   ← memecah master: 1 file per state (bust & badan penuh), favicon, apple-touch, manifest, OG, avatar
media site (/media/beritakonoha/maskot/)
  bust-{state}.svg (+ .webp)               ← ≤ 8 KB gzip per file
  badan-{state}.svg (+ .webp)              ← ≤ 14 KB gzip per file
templates/<netral>/components/MascotSlot   ← <img src> dari ChromeView.mascot; tanpa v-html, tanpa path karakter
```

- **Di luar arena:** satu `<img>` statis, `aria-hidden`, kalimat sebagai teks. Tanpa kedip, tanpa loop, maksimal satu animasi masuk ≤ 260 ms dan tidak di atas lipatan (D1.14).
- **Di arena:** ganti state = ganti `src`; pra-muat state yang dipakai halaman (`idle`, `welcoming`, `celebrating`, `disappointed`, `teaching`).
- **Ukuran perkiraan (belum diukur):** bust R2 ±10–14 KB mentah per file setelah dipecah (satu state, tanpa lembar) → ±3–5 KB gzip; badan penuh ±9 KB mentah → ±3–4 KB gzip. Wajib diukur saat ekspor.
- **Multi-site:** `ChromeView.mascot = null` untuk site lain; tidak ada byte maskot di bundel bersama.

### 8.3 Integrasi Akademi (K13)
- Maskot badan penuh berdiri **paling kiri** barisan, satu bingkai 258×369 dengan mentor, di atas "teras" 8–12 px agar sedikit lebih tinggi. Hierarki berasal dari proporsi 2,5 kepala vs 1,8 kepala, bukan dari medali kecil.
- Hasil latihan: maskot `celebrating`/`disappointed` badan penuh, mentor subtes di sampingnya dalam `happy`/`idle`.
- Union `PracticeCharacter` tidak disentuh.

---

## 9. Penempatan (masukan untuk tabel tunggal milik UX, D1.15)

Default mengikuti UX §9. Kolom aset memakai file R2.

| Halaman | Boleh? | 360 | 1280 | State | Aset | Gerak |
|---|---|---|---|---|---|---|
| Header | Ikon | glif 32–40 | wajah 48 | — | `lockup-*` | Statis |
| Beranda, setelah h1 | Ya | ≤ 72 (bust) | ≤ 120 badan penuh, di bawah lipatan bila tidak muat | `welcoming`/`idle` | bust/badan | Statis |
| Artikel layar pertama, Intinya, dekat iklan | **Tidak** | — | — | — | — | — |
| Artikel "Langkah berikutnya" (panduan non-politik) | Ya | ≤ 56 (ikon wajah) | 56–72 bust | `teaching` | ikon/bust | Statis |
| Catatan Redaksi | **Tanpa maskot** | — | — | — | — | — |
| Kategori umum, pencarian berhasil, kebijakan | **Tidak** | — | — | — | — | — |
| Cari kosong / 404 | Ya | 96 badan penuh | 144 badan penuh | `confused`/`surprised` | badan | Statis |
| Akademi menu/sapaan | Ya | 96–128 badan penuh | 176 badan penuh | `welcoming` | badan | Masuk sekali |
| Akademi hasil | Ya | 128 | 176 | `celebrating`/`disappointed` | badan | Sekali |
| Footer, favicon | Ikon | glif | glif/wajah | — | glif | Statis |

---

## 10. Sistem identitas

### 10.1 Tangga ikon
| File | Ukuran | Sumber |
|---|---|---|
| `favicon.svg`, `favicon.ico` (16/32) | 16–32 | `glyph.svg` |
| `favicon.ico` (48) | 48 | `a-galuh-icon.svg` |
| `apple-touch-icon.png` | 180 | ikon wajah, ubin tanpa sudut membulat |
| `icon-192/512.png` | 192/512 | ikon wajah |
| `icon-maskable-512.png` | 512 | ikon wajah, isi diperkecil 80% di atas biru tua penuh |
| `og-default.png` | 1200×630 | kiri: lockup biru tua; kanan: badan penuh `welcoming`; isi penting di tengah 630×630 |
| `theme-color` | — | `#0e2f56` dari token |

### 10.2 Glif
Lihat §2.1. Satu glif untuk ketiga konsep: glif adalah **merek**, wajah adalah **karakter** (Critic §7.3).

### 10.3 Lockup (`r2/lockup-kop-putih.svg`, `r2/lockup-biru-tua.svg`)
**R2.1 (D2.3):** wordmark gambar tangan R2 **dicabut**. Kedua file kini hanya berisi simbol: `simbol-glif` (glif Ketupat Anyam) dan `simbol-wajah` (ubin wajah Bu Galuh). Wordmark final = **Zilla Slab 700**, dikonversi ke path oleh Engineer dari berkas font (OFL), lalu dirakit menurut spesifikasi berikut. Pratinjau dengan font asli dirender Orkestrator.

| Aturan | Nilai |
|---|---|
| Teks | `BeritaKonoha.id`, satu kata, tanpa spasi; "Berita" dan "Konoha" sama-sama Zilla Slab 700 (pembeda bobot R2 dihapus) |
| Warna, kop putih | "BeritaKonoha" `#0e2f56`; ".id" `#4b515f` |
| Warna, latar biru tua | "BeritaKonoha" `#ffffff`; ".id" `#ffc93c` |
| Tinggi simbol (S) | S = 2,0 × tinggi kapital (H) Zilla Slab 700. H dibaca dari `OS/2.sCapHeight` font, bukan ditebak |
| Jarak simbol–wordmark | 0,25 × S (glif 36 px → 9 px) |
| Penjajaran vertikal | Tengah tinggi kapital wordmark = tengah vertikal simbol (bukan rata garis dasar) |
| Ruang bebas | 0,5 × S di keempat sisi; tidak ada elemen lain di dalamnya |
| Rata | Selalu rata kiri. Jangan di tengah di atas garis kop ganda (D1.5) |
| Simbol di header | **Glif saja**, di semua lebar (D2.3). Ubin wajah hanya ≥ 48 px di luar header: Tentang, OG, avatar medsos, hero Akademi |
| Lebar header 360 | Anggaran: 360 − 32 padding − 2 × 44 tombol Cari/Menu − 2 × 8 jarak = **224 px** untuk lockup. Glif 32–36 px + jarak 8–9 px → wordmark **≤ 180 px**. Ukuran huruf diturunkan sampai lebar terukur dari font ≤ 180 px; bila H < 14 px, pakai glif 32 px dan pertahankan H ≥ 14 px dengan mengurangi jarak tombol, bukan memotong ".id" |
| Desktop 1280 | Glif 40 px, H ±20 px |
| Larangan | Mengubah huruf/spasi antarhuruf, memberi efek, menaruh glif di antara kata, memakai ubin wajah di header |

Ukuran simbol di file: glif 128 px (`translate(40 100) scale(0.25)`), ubin wajah 240 px (`translate(320 40) scale(0.46875)`); latar 640×320.

### 10.4 Kit medsos (struktur R1 dipertahankan)
| Platform | Aset |
|---|---|
| Semua | Avatar = ikon wajah 1080 (satu avatar sama di semua platform) |
| IG carousel 1080×1350 | Sampul: judul + bust kanan bawah ≤ 38% lebar; tanpa cap/segel (D1.5) |
| IG/WA stiker | 10 PNG transparan 512, satu per state, tanpa kerudung-varian (B) |
| Reels/TikTok | Badge pojok 180 di zona aman; intro 1,2 dtk ketupat menganyam → bust `welcoming` |
| X/Threads | Kartu kutipan: medali `serious`/`teaching`; sumber resmi selalu tertulis |
| YouTube | Avatar 800; thumbnail: maskot di sepertiga kanan |
| WA Channel | `serious` untuk peringatan penipuan |
| Sampul artikel | Tanpa maskot bawaan |

### 10.5 Do & Don't
**Do:** ekspor dari master; glif ≤ 32 px, wajah ≥ 48 px; state sesuai konteks; nama dan kalimat sebagai teks; sumber resmi di kartu fakta.
**Don't:** ikat kepala/pelat/tanda dahi; elemen terang melintang dahi; selubung C menutupi wajah; glif sebagai cap/segel atau ikon "AI"; maskot sebagai penulis/penanda tangan; maskot di artikel politik/bencana; gradien/neon; kata "Hokage".

---

## 11. Risiko & pertanyaan terbuka

| # | Risiko | Mitigasi |
|---|---|---|
| R1 | Garis lokal + 2 bayangan masih terasa "datar" di samping vinyl 3D | Komposit Orkestrator (B4). Cadangan: tambah satu sorotan lembut per bidang (tetap tanpa gradien) |
| R2 | Ketupat terbaca "berlian"/Lebaran | Cek 16/32 px; janur + anyaman wajib; tidak dipakai sebagai ornamen musiman |
| R3 | Tabung A terpotong di crop sempit | Sanggul sebagai pengenal kedua |
| R4 | Selubung C dikaitkan dengan masker Kakashi | Selubung selalu turun; rambut berkepang gelap |
| R5 | B: sensitivitas (§4.3) | Bukan rekomendasi utama |
| R6 | Wordmark bergantung pada keputusan huruf display | Selesai (D2.3): Zilla Slab 700 dari font, dirakit menurut §10.3 |
| Q1 | Pemilik memilih A, B, atau C? | Rekomendasi A, cadangan C |
| Q2 | Nama tokoh dicek PDKI? | Ya, sebelum ganti avatar |

---

## 12. Daftar file R2 & yang perlu dicek saat render

| File | viewBox | Isi |
|---|---|---|
| `mascot/r2/glyph.svg` | 512 | Glif Ketupat Anyam (16–32 px), bersama |
| `mascot/r2/a-galuh-bust.svg` | 512 | Bust idle, id `mata/alis/mulut/tangan` |
| `mascot/r2/a-galuh-fullbody.svg` | 258×369 | Badan penuh, transparan |
| `mascot/r2/a-galuh-ekspresi.svg` | 1600×800 | 10 state, id `a-{state}-{alis,mata,mulut,tangan}` |
| `mascot/r2/a-galuh-icon.svg` | 512 | Ikon wajah ≥ 48 px |
| `mascot/r2/b-asih-{bust,fullbody,ekspresi,icon}.svg` | sama | Konsep B |
| `mascot/r2/c-ratri-{bust,fullbody,ekspresi,icon}.svg` | sama | Konsep C |
| `mascot/r2/lockup-kop-putih.svg` | 640×320 | R2.1: simbol saja (`simbol-glif`, `simbol-wajah`) di putih |
| `mascot/r2/lockup-biru-tua.svg` | 640×320 | Sama, di biru tua |

Semua file mandiri (tanpa gambar/font/CSS eksternal). Label lembar ekspresi memakai `DejaVu Sans, Arial, sans-serif`. File lockup tidak memuat teks. `xlink:href` dipakai demi librsvg/sharp.

**Cek render yang diminta:**
1. `glyph.svg` 16/32 px warna + grayscale: satu bentuk? janur terlihat? terbaca ketupat, bukan berlian/kado?
2. `*-icon.svg` 48/64/180: tiga konsep bisa dibedakan dalam siluet hitam 32/48 px? wajah tidak terpotong di crop lingkaran?
3. Komposit `*-fullbody.svg` + `guides/{bima,sena,tegar,rani}-idle.webp` pada tinggi 128 dan 369 px: kaki sejajar, gaya menyatu atau "stiker"?
4. Lembar ekspresi di 72 px per panel: `serious` vs `disappointed` dan `happy` vs `welcoming` cukup berbeda?
5. Pratinjau lockup (simbol + Zilla Slab 700 asli) di lebar 360: lebar wordmark ≤ 180 px dengan H ≥ 14 px? ubin glif terlihat di putih?
6. Validitas: semua `<use>` dan `clip-path` ter-resolve di sharp (A memakai clipPath tali; ekspresi memakai clipPath panel).
7. R2.1: `a-galuh-icon.svg` 48/180 px dan pratinjau lockup: sapuan uban tidak lagi terbaca headset/pita? `c-ratri-ekspresi.svg` panel `confused`: lengan kanan menyambung dari bahu?
