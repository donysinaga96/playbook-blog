# Usulan — Platform latihan ujian berperingkat ("ranked") untuk semua ujian di Indonesia

Status: **usulan, menunggu keputusan pemilik proyek** (ditulis 12 Des 2026).
Cara menyusun: empat agen bekerja terpisah lalu saling mengoreksi.

1. Agen **riset ujian** memetakan katalog ujian → [lampiran/01-katalog-ujian.md](lampiran/01-katalog-ujian.md)
2. Agen **desainer ranked** (game design + psikometri) menyusun v1 → [lampiran/arsip/02-desain-ranked-v1.md](lampiran/arsip/02-desain-ranked-v1.md)
3. Agen **hukum & risiko** (HKI, PDP, anak, monetisasi) → [lampiran/03-hukum-risiko.md](lampiran/03-hukum-risiko.md)
4. Agen **pengkritik** membaca ketiganya, menghitung ulang rumus, mengecek fakta, dan membandingkan dengan pesaing → [lampiran/04-kritik.md](lampiran/04-kritik.md)
5. Desainer merevisi. Kritik yang diterima diterapkan, dan yang ditolak dibantah dengan angka → [lampiran/02-desain-ranked.md](lampiran/02-desain-ranked.md) (v2, §14 berisi tabel tanggapan)

Dokumen ini adalah ringkasan akhirnya. Angka dan sumber lengkap ada di lampiran. Label fakta: **[V]** dicek ke sumber web 12 Des 2026, **[V-media]** dari media yang mengutip sumber resmi, **[P]** perkiraan. Ini analisis risiko, **bukan nasihat hukum**. Hal bertanda [KONSULTASI] harus dicek konsultan KI/hukum.

---

## 1. Jawaban singkat

**Bisakah ranked ala MOBA dibuat orisinal tanpa melanggar hak cipta?** Bisa.
Sistem peringkat berjenjang, divisi, poin, musim, reset, MMR/Elo, matchmaking, dan perlindungan turun rank adalah *ide, sistem, dan metode*, sehingga tidak dilindungi hak cipta (UU 28/2014 Pasal 41 huruf b [V]). Yang dilindungi adalah **ekspresinya**:

- **Tidak boleh ditiru:** nama dan urutan tier khas (Warrior…Mythical Immortal milik Mobile Legends; Herald…Immortal milik Dota 2), termasuk terjemahannya; ikon dan bingkai rank; animasi; suara announcer ("Savage", "Rampage", "Godlike"); musik; nama "Dota", "MLBB", "Moonton"; dan istilah "Battle Pass".
- **Boleh dipakai:** istilah generik seperti ranked, rank, tier, divisi, musim, MMR, dan leaderboard.

Jadi mekaniknya boleh kita pakai. Nama, gambar, dan suaranya harus buatan kita sendiri.

**Tetapi ada tiga temuan yang lebih penting daripada soal Dota/MLBB:**

1. **Risiko HKI terbesar justru ada di rumah sendiri: nama "Konoha" ditambah pemandu ninja berikat kepala berpelat logam.**
   - Bagi publik Indonesia, "Konoha" adalah desa di Naruto dan julukan satir untuk Indonesia [V].
   - Gugatan dalam waktu dekat kecil kemungkinannya. Risiko yang nyata: merek "Berita Konoha" bisa **ditolak atau dibatalkan DJKI karena iktikad tidak baik** (UU 20/2016 Pasal 21 ayat (3) dan Pasal 77 ayat (2)). Tanpa merek terdaftar, aset kita tidak bisa dilindungi dari peniru.
   - Biaya ganti nama naik setiap hari. **Putuskan sebelum ranked dibangun** (§7, keputusan K1).
2. **"Punya ranked" bukan pembeda.** JadiASN, Apta School, Impia, Quipper, Ruangguru/Brain Academy (IRT), Pahamify (ranking sekolah), dan Zenius (level dan papan skor) sudah punya ranking nasional atau leaderboard [V]. Pembeda yang bisa dipertahankan:
   - **rank yang terbukti memprediksi skor ujian asli**, dipublikasikan di halaman metodologi (belum ada pesaing yang melakukannya);
   - **bank soal orisinal yang bersih hukum**;
   - **corong blog → latihan → ranked** yang sudah kita miliki.
3. **Hambatan nomor satu adalah bank soal, bukan kode.** Ranked yang jujur butuh ±1.000–1.500 soal hidup per ujian. Repo baru punya 50 soal ter-commit. Satu soal orisinal ditambah pembahasan dan telaah memakan ±45–65 menit, jadi 1.500 soal ≈ 1.100–1.600 jam kerja [P].

---

## 2. Segmentasi: empat jalur

Empat segmen dari pemilik sudah tepat sebagai pintu masuk. Ada tiga penyesuaian:

- **Satu ujian boleh tampil di beberapa jalur**, tetapi hanya punya satu "rumah". Contoh: Kedinasan dan Akmil/Akpol diikuti lulusan SMA, tetapi rumahnya Abdi Negara.
- **Pelajar dipecah per jenjang**, karena aturan anak berbeda.
- **Pengembangan diri dibatasi tiga pilar** agar tidak jadi tempat sampah.

| Jalur | Isi (contoh) | Rumah / catatan |
|---|---|---|
| **Pelajar** | **SD** (TKA SD) · **SMP** (TKA SMP) · **SMA/SMK** (TKA SMA, wajib + mapel pilihan) · **Masuk Kampus** (UTBK-SNBT, UM-PTKIN, ujian mandiri bergaya umum) · **Mahasiswa & Pascasarjana** (TPA/Bappenas-style, LPDP SBS, TOEFL-style) | Aturan anak <13 dan 13–17 berlaku (§5). TKA SD+SMP 2026 ±8,66 juta peserta, TKA SMA/SMK ±3,86 juta, UTBK 2026 871.496 pendaftar [V-media] |
| **Profesi & Karier** | Psikotes kerja (kognitif), tes masuk swasta, UKOM nakes, UKMPPD, UKPPPG, UPA advokat, uji kompetensi pajak (pengganti USKP mulai 2027), CPA/CA, BNSP populer, **Pekerja Migran** (JFT, JLPT, EPS-TOPIK) | Rank **privat** secara default. Tes kepribadian **tidak pernah** di-rank |
| **Abdi Negara** | **CPNS** (SKD TWK/TIU/TKP + SKB) · **Sekolah Kedinasan** (SKD yang sama, ambang TKP 156) · **PPPK** · **BUMN** (Rekrutmen Bersama: TKD, AKHLAK, English) · **TNI** (Akmil, Bintara, Tamtama: akademik & psikotes) · **Polri** (Akpol kini memakai CAT, Bintara, Tamtama) · **ASN Berkarier** (ujian dinas, UPKP, PBJ) | Rank selaras dengan ambang resmi, tetapi berupa **pita kesiapan**, bukan janji lolos. Tes jasmani/kesehatan/wawancara cukup jadi modul **Panduan**, bukan ranked |
| **Pengembangan Diri** | **Bahasa** (Inggris, UKBI, Jepang, Korea) · **Skill Inti** (logika, numerik, verbal, figural, pengetahuan umum) · **Kecakapan Hidup** (teori SIM, literasi keuangan, literasi digital) | **Mode Santai**: tier disembunyikan, fokus Level Tekun dan koleksi lencana |

**Fondasi teknisnya: Skill Graph lintas ujian.** Soal ditandai ke **skill global** (mis. `NUM.DERET`, `LOG.SILOGISME`, `VER.ANALOGI`, `NAS`, `SJT`), bukan ke ujian. Setiap ujian adalah **blueprint berversi per edisi** (mis. `cpns-skd@2026`: jumlah soal, waktu, bobot, ambang).

- Satu soal deret angka bisa dipakai di TIU CPNS, TPS UTBK, TKD BUMN, dan TPA.
- Pemain SKD yang kuat di numerik tidak mulai dari nol di UTBK.
- Saat aturan ujian berubah, cukup tambah edisi baru. Soalnya tidak perlu dirombak.

Katalog lengkap (±60 ujian, penyelenggara, format, sumber) ada di [lampiran/01](lampiran/01-katalog-ujian.md).

---

## 3. Sistem ranked yang diusulkan

Nama kerja fitur: **Gelanggang**.

### 3.1 Prinsip

1. **Rank = kemampuan terukur, bukan jam main.** Rank naik hanya bila pemain menjawab **lebih baik daripada yang diharapkan dari tingkatnya**. Usaha dihargai lewat jalur terpisah, **Level Tekun** (XP), yang tidak pernah turun.
2. **Lawan utama adalah soal.** Setiap soal juga punya rating kesulitan yang ikut diperbarui. Kolusi dan "sengaja kalah" jadi tidak berguna.
3. **Soal yang sudah pernah dilihat tidak menambah rank**, supaya hafalan tidak bisa dipakai untuk grinding.
4. **Rank tidak punya taruhan dunia nyata:** tidak ada uang, pulsa, atau sertifikat. Ujian tanpa pengawas tidak bisa bebas curang, apalagi di era AI. Makin besar hadiahnya, makin besar insentif curang.
5. **Ranked opsional.** Default pengguna adalah **Mode Belajar**: pembahasan, pengulangan berjarak, dan tautan ke artikel penjelas di blog. Riset gamifikasi menunjukkan leaderboard bisa menurunkan motivasi sebagian siswa (Hanus & Fox 2015 [V]), jadi efeknya diuji dengan A/B test.

### 3.2 Model: Elo-Rasch Bayesian per subtes

Probabilitas benar mengikuti model Rasch dengan lantai tebakan (0,20 untuk 5 opsi). Kemampuan pemain (θ) dan ketidakpastiannya (σ) diperbarui setiap jawaban. Kesulitan soal (b) diperbarui oleh job tiap 5 menit.

- **Unit rating adalah subtes** (TWK, TIU, …), karena SKD mensyaratkan **setiap** subtes lolos sendiri-sendiri.
- Skor tampil per subtes: `R = 1000 + 300·(θ − σ − θ*)`, dengan θ* = ambang-bank (titik setara ambang resmi pada bank soal kita).
- **R ujian = R subtes terlemah.** Contoh: TWK 1278, TIU 1075 → R_SKD 1075, dan pemandu menulis "TIU menahan rank-mu".
- **TKP dan semua skor berbobot (1–5) tidak masuk tier**, karena kuncinya perkiraan redaksi, bukan kunci BKN. Gantinya **Pita TKP** (rata-rata per butir dibanding 166/45 = 3,69 untuk CPNS; 156/45 = 3,47 untuk Kedinasan) dan tanda peringatan di kartu rank.

Angka-angka yang sudah dihitung ulang oleh desainer **dan** pengkritik (skrip di [lampiran/skrip](lampiran/skrip)):

| | Nilai |
|---|---|
| Ronde 10 soal, pemain mapan, harapan 7,5 benar | 5 benar −24 · 7 benar −5 · 8 benar +5 · 10 benar +24 R |
| Soal sampai rank cukup yakin (σ 0,30) | ±65 soal (±7 ronde) |
| Pemain persis di ambang | R 943. Rumus v1 (−2σ) membuatnya mentok di 886 dan tak pernah mencapai tier "setara ambang", sehingga rumusnya diganti |
| Reset musim | R turun ±26 (setara seperempat divisi) |
| Satu soal salah kunci | ±10 R per pemain terdampak. Rating diputar ulang setelah kunci diperbaiki |

Naik satu divisi (100 R) butuh kenaikan kemampuan nyata ±0,33 logit, yaitu berminggu-minggu belajar. Rasa maju harian datang dari **Nilai Ronde** ("8 dari 10, +0,5 di atas harapan"), rating skill, dan penguasaan topik, bukan dari rank yang digelembungkan.

### 3.3 Nama tier: tema "Arus" (orisinal, bernuansa maritim Nusantara)

| Tier | Rentang R | Catatan |
|---|---|---|
| 1. **Mata Air** | < 400 | angka tidak ditampilkan: "sedang mengalir" |
| 2. **Sungai** | 400–699 | 3 divisi (1 → 3, angka Arab naik) |
| 3. **Muara** | 700–999 | 3 divisi |
| 4. **Teluk** | 1000–1299 | batas bawah = setara ambang **pada bank kami** (bukan "lolos BKN") |
| 5. **Laut** | 1300–1599 | 3 divisi |
| 6. **Samudra** | 1600–1899 | 3 divisi |
| 7. **Cakrawala** | ≥ 1900 | R ditampilkan |
| Papan 100 teratas | — | **Mercusuar** |

Istilah pendukung dalam satu cerita:

- satuan poin **mil** ("+5 mil");
- perlindungan turun **Jangkar**: turun divisi bila 20 R di bawah batas, turun tier bila 50 R di bawah batas dan sudah ≥ 3 ronde di tier itu;
- mata uang lunak **Kerang**, hanya dari bermain, tidak bisa dibeli;
- musim mengikuti angin pelaut: **Musim Barat, Peralihan I, Musim Timur, Peralihan II** (3 bulan).

Selain musim reguler ada **Musim Seleksi** yang dibuka mengikuti jadwal resmi ujian (CPNS, UTBK, Kedinasan, dll.).

Alasan memilih tema ini:

- Urutannya diajarkan sejak IPA SD (air mengalir dari mata air ke laut).
- Puncaknya terdengar megah bagi usia 17–30 ("tembus Cakrawala").
- Ramah anak, tidak religius, tidak meminjam kosakata game mana pun, dan bisa didaftarkan sebagai **merek seri**.

Nama yang sengaja dibuang:

- tema padi v1: "Tunas" bentrok dengan "PP Tunas" (PP 17/2025), "Merunduk" lemah sebagai puncak, satuan "butir" bentrok dengan butir soal, dan "Kepeng" berkonotasi ritual;
- pangkat ninja (memperkuat asosiasi Naruto);
- pangkat TNI/Polri dan golongan PNS;
- urutan logam (Perunggu…Berlian).

Alternatif: Set B "Pendakian" (Lembah → … → Lautan Awan, satuan mdpl). Tema padi disimpan sebagai **lencana penguasaan** untuk produk anak.

Sebelum dikunci, ada dua langkah wajib:

1. **Cek PDKI** [KONSULTASI]. WebSearch tidak menemukan aplikasi yang memakai urutan ini, tetapi hasil negatif belum tentu aman.
2. **Uji urutan dengan 30–50 calon pengguna.** Target: ≥ 80% bisa mengurutkan dengan benar. Bila Muara/Teluk membingungkan, ganti Teluk dengan Selat.

### 3.4 Mode

| Mode | Akun | Memengaruhi rank | Isi |
|---|---|---|---|
| **Latihan Bebas** (arena yang sudah ada) | tidak | tidak | Pintu masuk SEO, pembahasan, petunjuk pemandu |
| **Tryout Anonim** (baru, pra-SKD) | tidak | tidak | Paket tetap 110 soal/100 menit, dinilai server, persentil ("di atas 64% peserta pekan ini"), pita kesiapan berlabel. Sekaligus mengumpulkan data kalibrasi |
| **Ronde Peringkat** | ya | **ya** | 10 soal adaptif (target peluang benar 0,75) dari soal yang belum pernah dilihat. Mulai 1 ronde/hari karena ukuran bank |
| **Simulasi Penuh** | ya | tidak (kolam soal terpisah) | Bentuk ujian asli, bisa dilanjutkan bila koneksi putus |
| **Adu Cepat** (duel asinkron) | ya, ≥18 | tidak (rekor duel terpisah) | 7 soal yang sama dalam 24 jam |
| **Padepokan** (regu) | ya, ≥18 | tidak (liga regu) | Pengganti 5v5. Ada **Liga Kemajuan**: juara dari kenaikan kemampuan anggota, sehingga kelompok yang lemah tetapi rajin bisa menang |
| **Tryout Akbar** | ya | lewat soal | Jendela serentak. Soalnya sekali pakai |

Kolam soal dipisah (bebas / tryout / simulasi / ranked). Tanpa pemisahan, simulasi tanpa batas menghabiskan bank 1.500 soal dalam ±14 hari.

### 3.5 Integritas

- **Penilaian di server.** Saat ini kunci jawaban ikut terkirim di HTML (ADR-014), sehingga mode ber-rank butuh API baru: satu soal dikirim tanpa kunci, dan server yang menilai.
- **Deteksi statistik:**
  - pola jawaban yang tidak wajar (person-fit);
  - pola waktu (cepat sekali sekaligus akurat sekali);
  - drift kesulitan soal (tanda soal bocor ke grup Telegram/WA → karantina otomatis);
  - kecocokan butir (sering berarti kunci salah).
- **Laporkan soal** di setiap pembahasan. Soal dengan ≥ 3 laporan otomatis keluar dari ranked. SLA tinjau 72 jam, ada log ralat publik, dan rating diputar ulang setelah koreksi.
- **Sanksi bertahap:** disembunyikan dari papan → reset R musim → larangan ranked satu musim. Ada banding, dan nama pelanggar tidak diumumkan.
- **Bantuan AI tidak bisa diberantas** di ujian tanpa pengawas. Ini diakui terbuka. Penangkalnya: rank tanpa hadiah material, dan kelak mode kelas yang diawasi guru.

### 3.6 Motivasi yang etis

- **Level Tekun** (XP): ada plafon harian lunak ("istirahat juga belajar").
- **Misi harian** dari kelemahan pemain.
- **Streak pekanan** (4 dari 7 hari aktif), bukan harian yang menghukum.
- **Mode Tenang H-7:** tier tidak turun seminggu sebelum ujian.
- Tidak ada notifikasi pukul 21.00–06.00. Ada pengingat istirahat setelah 45 menit.
- **Hadiah hanya kosmetik:** bingkai, lencana musim, gelar ("Penakluk Deret Angka"), pose pemandu.

**Dilarang:** mata uang berbayar, loot box/gacha (berbayar maupun gratis untuk anak), menjual kemudahan rank, turnamen berbayar berhadiah uang. Semua ini berisiko dianggap perjudian (UU ITE Pasal 27 ayat (2), KUHP baru Pasal 426 [V]).

---

## 4. Pemandu karakter

Empat pemandu menjadi **pemandu rumpun kompetensi** lintas jalur:

- Kak Bima: kebangsaan & literasi
- Prof. Sena: penalaran
- Mas Tegar: sikap & situasional
- Mbak Rani: profesi & teknis

Mereka **tidak** punya kekuatan gameplay di ranked (itu meniru mekanik hero dan menjadi pay-to-win terselubung). Peran mereka di ranked: membaca kelemahan sebelum ronde, bereaksi pada hasil, dan naik "keakraban" untuk membuka kalimat dan kostum kosmetik.

**Desain ulang diperlukan sebelum dipakai sebagai wajah produk:**

- Pelat logam di dahi diganti **iket/udeng/destar bermotif Nusantara**, atau ikat kepala kain dengan pin kecil di samping.
- Rambut jabrik ala shonen diganti gaya yang lebih beragam.
- Pertimbangkan tema **pendekar/pelajar Nusantara** ketimbang ninja.
- Setelah final, catatkan karakter sebagai ciptaan di DJKI.
- Sampai itu selesai, pose, kostum, dan kartu bagikan bergambar pemandu **dibekukan**.

---

## 5. Aturan usia (satu definisi untuk semua fitur)

Kelas usia: **<13 · 13–17 · ≥18**, disimpan di `learners.age_band`. Dasarnya:

- **UU PDP Pasal 25** [V]: anak = di bawah 18, dan data anak butuh persetujuan orang tua.
- **PP 33/2026** [V-media, beberapa sumber]: berlaku **16 Jan 2027**. Pasal 38 mewajibkan persetujuan orang tua yang **diverifikasi**, bukan sekadar tombol setuju.
- **PP 17/2025 "PP Tunas"** [V-media]: melarang profiling anak, geolokasi yang tidak semestinya, dan teknik *nudge*.
- **Permenkomdigi 9/2026** [V-media]: aturan teknis PP Tunas. Anak <13 hanya boleh memakai produk berisiko rendah yang dirancang untuk anak. Larangan iklan terpersonalisasi untuk anak baru terkonfirmasi sebagian, jadi teks pasalnya perlu dibaca [KONSULTASI].

| Fitur | <13 | 13–17 | ≥18 |
|---|---|---|---|
| Latihan Bebas, Tryout Anonim | ya | ya | ya |
| Akun | produk anak terpisah, dibuat orang tua/guru (2028) | dengan persetujuan orang tua terverifikasi + DPIA (2028) | **Beta Mei 2027** |
| Tier & Ronde Peringkat | tidak (lencana penguasaan) | tier **norma** dalam kelas usia, privat | ya |
| Papan nasional / provinsi | tidak | tidak | ya / opt-in |
| Duel acak, Padepokan, Rival | tidak | tidak | ya |
| Streak terlihat, notifikasi push | tidak | ringkasan pekanan ke orang tua | ya, dengan jam tenang |
| Iklan | **tidak** | **tidak** | non-personal, di luar ranked |

---

## 6. Peta jalan dengan gerbang go/no-go

| Periode | Fokus | Gerbang |
|---|---|---|
| **Des 2026 – Feb 2027** (pra-SKD CPNS 2–21 Feb 2027 [V-media]) | **Tanpa akun, tanpa ranked.** (1) `practice.json` Berita Konoha masih mengutip KepmenPANRB 321/2024 → ganti ke **674/2026** (nilainya tetap 65/80/166) + edisi Kedinasan (TKP 156). (2) 400–600 soal SKD orisinal berpembahasan. (3) **Tryout Anonim** 110/100 dinilai server, persentil, pita kesiapan. (4) Survei sukarela skor SKD asli setelah hasil keluar (1–7 Mar). | **G0** ambang diperbarui · **G1** (10 Jan) ≥ 220 soal tryout ditelaah 2 orang · **G2** ≥ 300 pasangan skor asli |
| **Mar – Jun 2027** | **Ranked Beta, khusus ≥18, SKD saja**: akun `learners` (terpisah dari akun staf), API `/api/arena/*`, Elo-Rasch per subtes, layar admin tinjau soal, A/B ranked vs Mode Belajar | **G3** (target Mei): merek diputuskan, ≥ 1.050 soal TWK+TIU hidup, ≥ 2 penelaah, kebijakan privasi + DPO + PSE terdaftar, backup teruji |
| **H2 2027** | **Musim 1 resmi** (papan Mercusuar, provinsi opt-in, Padepokan, Adu Cepat) untuk siklus Kedinasan/CPNS berikutnya | **G4** (target Sep): ≥ 1.500 soal, korelasi rank vs skor SKD asli **r ≥ 0,5** (n ≥ 300), A/B tidak merugikan belajar. Bila r < 0,4: **no-go** |
| **2028** | Gelombang 2: **UTBK-SNBT** (≥18 dulu; 13–17 setelah alur orang tua + DPIA). Gelombang 3: **TKA SD/SMP** sebagai produk anak terpisah. Lalu BUMN, PPPK, Polri/TNI akademik, LPDP/TPA (hampir 100% memakai ulang skill yang sama) | **G5** kepatuhan remaja · **G6** kepatuhan produk anak |

**Jalur kritisnya adalah produksi soal:**

```
kisi-kisi resmi → spesifikasi → draf (manusia/AI, asal dicatat) → cek kemiripan
→ telaah isi → telaah bahasa → uji coba → HIDUP
```

Pada 100 soal/pekan, gerbang G3 tercapai sekitar April 2027, tanpa cadangan waktu. Karena itu kontrak penulis dan penelaah adalah keputusan paling mendesak setelah merek.

**Metrik keberhasilan (urut prioritas):**

1. validitas (korelasi dengan skor asli, kalibrasi pita);
2. pembelajaran (kenaikan kemampuan per 100 soal);
3. mutu bank (laporan, karantina, waktu koreksi);
4. kesejahteraan (sesi > 60 menit, sesi malam);
5. baru setelah itu DAU, retensi, dan konversi.

**Model pendapatan yang selaras hukum:**

- freemium dewasa (simulasi tambahan, analitik, pembahasan video; kuota ranked sama untuk semua);
- B2B (lisensi bank soal atau kelas untuk sekolah, bimbel, dan instansi);
- iklan kontekstual non-personal hanya di blog dan zona dewasa.

---

## 7. Keputusan yang diminta dari pemilik proyek

| # | Keputusan | Rekomendasi | Disetujui? |
|---|---|---|---|
| K1 | **Merek**: (A) rebrand total, (B) sub-brand baru untuk platform latihan/ranked dengan domain sendiri dan Berita Konoha tetap sebagai blog, (C) tetap "Konoha" | **Minimal B, sebelum ranked dibangun.** Ajukan merek baru ke DJKI (kelas 9, 41, 42) **sebelum** diumumkan. Calon nama yang selaras dengan tema "Arus": *Arungi*, *Nakhoda*, *Gelanggang* (**belum dicek PDKI**) [KONSULTASI] | |
| K2 | Nama tier "Arus" (Mata Air → Cakrawala, Mercusuar, mil, Jangkar, Kerang) | Setuju, dengan syarat lolos cek PDKI dan uji urutan 30–50 orang | |
| K3 | Gelombang 1 = SKD saja (CPNS + Kedinasan); Ranked Beta ≥18 Mei 2027 | Setuju | |
| K4 | Pra-SKD: Tryout Anonim tanpa akun (butuh ADR-015: penilaian di server) | Setuju, mulai pekan ini | |
| K5 | Anggaran dan kontrak penulis/penelaah soal (target 100 soal/pekan; kontrak dengan pengalihan hak cipta, karena tanpa itu hak cipta karya pesanan tetap milik pembuatnya, UU HC Pasal 36 [V]) | Putuskan anggaran per soal | |
| K6 | Audit soal impor dari Drive: hanya soal orisinal atau berizin tertulis yang boleh terbit; isian `source_type` wajib; tidak ada soal "bocoran/FR" | Setuju (Peraturan BKN 5/2024: soal SKD rahasia [V]) | |
| K7 | Desain ulang ikat kepala/rambut pemandu | Setuju, sebelum kosmetik atau kartu bagikan | |
| K8 | Model pendapatan: freemium dewasa + B2B, tanpa iklan di zona <18, tanpa gacha | Setuju | |
| K9 | Kepatuhan: badan usaha, pendaftaran PSE Lingkup Privat, DPO, kebijakan privasi, DPIA sebelum akun pemain dibuka | Wajib sebelum G3 [KONSULTASI] | |

Setelah disetujui, keputusan teknis dicatat sebagai ADR:

- **ADR-015:** penilaian di server dan API arena
- **ADR-016:** merek
- **ADR-017:** kebijakan usia
- **ADR-018:** akun pemain

---

## 8. Yang masih belum pasti

- Status merek KONOHA/NARUTO/HOKAGE, nama tier, dan calon merek di **PDKI**. Harus dicek manual karena situsnya tidak bisa dibaca otomatis.
- Teks pasal PP 33/2026, PP 17/2025, dan Permenkomdigi 9/2026, khususnya soal iklan untuk anak. Sumber yang dibaca masih sekunder.
- **TKA wajib untuk SNBP 2027**: baru pernyataan MRPTNI. Info resmi SNPMB 2027 terbit 14 Des 2026.
- Jadwal SKD rinci dan ambang Kedinasan 156 masih dari media atau PDF hasil scan. Cek ke SSCASN/JDIH sebelum ditampilkan.
- Status Rekrutmen Bersama BUMN 2027, PPPK 2027, dan apakah Akmil sudah memakai CAT.
- Kecepatan produksi soal yang realistis. Ini baru bisa diketahui setelah 2–3 pekan produksi berjalan.
