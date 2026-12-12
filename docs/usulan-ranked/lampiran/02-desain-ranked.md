# 02 — Desain Sistem Ranked (v2, revisi setelah kritik)

Penulis: agen desainer sistem ranked (game design + psikometri) · 12 Desember 2026
Status: usulan revisi. Menggantikan `02-desain-ranked.md` (v1). Masukan yang dipakai: `04-kritik.md`, `01-katalog-ujian.md`, `03-hukum-risiko.md`.
Hitungan: skrip [`skrip/sim-desain.py`](skrip/sim-desain.py) (semua angka [H] di bawah berasal dari skrip ini).
Label fakta mengikuti usulan pengkritik: **[V-resmi]** dokumen instansi, **[V-media]** media/firma hukum, **[H]** hitungan sendiri, **[P]** penilaian/perkiraan.
Nama kerja fitur: **Gelanggang**. Nama ini belum dicek di PDKI dan bergantung pada keputusan merek (ADR-016).

---

## 0. Apa yang berubah dari v1

| # | Perubahan | Sebab (kode kritik) |
|---|---|---|
| 1 | **Kelas usia tunggal** `<13 / 13–17 / ≥18`, ditambah tabel fitur × kelas usia (§9.0). **Ranked Beta hanya untuk ≥18.** | X-01, X-05, B-05 |
| 2 | **Gelombang 1 hanya SKD** (CPNS + Kedinasan, satu bank, beberapa edisi ambang). UTBK masuk Gelombang 2. TKA SD/SMP masuk Gelombang 3 sebagai produk anak terpisah. | X-17, B-04, W-05 |
| 3 | **Sebelum SKD 2–21 Feb 2027 tidak ada ranked.** Yang dikerjakan: ambang di `practice.json` diperbarui, soal orisinal, **tryout anonim yang dinilai server**, dan survei skor asli. | §4.3 kritik, B-06 |
| 4 | **Rating per subtes. R ujian diambil dari subtes terlemah** (`min`). **TKP dan semua skor berbobot dikeluarkan dari tier.** | M-01, M-04, X-15 |
| 5 | Klaim "di atas ambang BKN" dihapus. Batas tier sekarang memakai **ambang-bank** (standar redaksi berlabel). Peluang lolos ditampilkan sebagai **pita kesiapan** ditambah posisi relatif. | M-02, M-03, M-06, T-09 |
| 6 | Kolam soal dipisah menjadi **ranked / simulasi / tryout / bebas**. Simulasi **tidak** memperbarui θ. Kalibrasi awal memakai **vektor jawaban anonim**, bukan beacon per soal. | M-08, M-11 (diubah) |
| 7 | Tier dihitung dari **θ − 1σ** (bukan −2σ). Soal ditargetkan pada **P ≈ 0,75**. Ada "Nilai Ronde" dan **Mode Tenang H-7**. | M-05, M-07, M-13, W-03 |
| 8 | **Pipeline produksi & koreksi soal** menjadi fitur inti: status DILAPORKAN, SLA 72 jam, *replay* rating, dan log ralat. | T-04, T-06, M-12 |
| 9 | **Nama tier baru.** Rekomendasi: tema **"Arus"** (Mata Air → … → Cakrawala, papan **Mercusuar**, satuan **mil**, perlindungan **Jangkar**, mata uang **Kerang**). "Tunas", "Merunduk", satuan "butir", dan "Kepeng" dibuang. | §1.4 kritik, X-08 |
| 10 | Sukses diukur dari **validitas prediktif & pembelajaran**, baru setelahnya DAU. **Ranked bersifat opsional**; **Mode Belajar** menjadi default dan dilengkapi pengulangan berjarak serta tautan ke artikel blog. | B-01, T-08, W-01, W-04 |

Kritik yang **ditolak atau diubah sebagian**, dengan alasan dan angka, ada di §14. Yang terpenting:
- −2σ untuk turun tier **ditolak** karena menimbulkan histeresis ganda.
- Bilah kemajuan dari θ **ditolak**; diganti Nilai Ronde.
- Bank Beta 600 butir dengan 2 ronde/hari **ditolak**. Hitungan menunjukkan TWK 180 butir habis dalam 8–16 hari. Gerbang Beta dinaikkan menjadi ≥ 1.000 butir TWK+TIU.
- Beacon per soal **diganti** dengan vektor jawaban anonim.
- Watermark teks per pengguna **ditunda**.

---

## 1. Filosofi & model

### 1.1 Prinsip (tetap dari v1, dipertegas)

1. **Rank = kemampuan terukur pada bank kami**, bukan jam main dan bukan janji lulus. Usaha dihargai lewat jalur terpisah, yaitu Level Tekun.
2. **Lawan utamanya soal.** Soal juga punya rating (kesulitan).
3. **Ketidakpastian dihitung**, tetapi angka keyakinan **tidak pernah ditampilkan** di UI (M-03).
4. **Soal yang sudah pernah dilihat tidak menambah rank.**
5. **Tanpa taruhan dunia nyata**: tidak ada uang, sertifikat, atau jaminan.
6. **Ranked opsional.** Default produk adalah Mode Belajar (Latihan Bebas, Level Tekun, pengulangan berjarak). Ranked diaktifkan sendiri oleh pemain dewasa.

### 1.2 Perbandingan pendekatan (ringkas, tidak berubah)

Elo klasik terlalu kasar karena K-nya tetap. Glicko-2 punya volatilitas yang tidak perlu. IRT Rasch bagus tetapi berbentuk batch. 2PL/3PL butuh 500–1.000+ respons per butir. TrueSkill tidak diperlukan (merek/paten Microsoft) dan untuk tim cukup Elo kelompok. **Pilihan tetap Elo-Rasch Bayesian**: diperbarui online tiap respons, dengan kalibrasi Rasch batch sebagai audit. Bedanya di v2, kalibrasi batch juga menjadi **jalur cold start** lewat vektor jawaban tryout anonim (§8.4).

### 1.3 Rumus final

**Unit rating = subtes** (SKD: TWK, TIU). TKP tidak masuk tier (§1.5).

Per respons pemain `j` pada butir `i` dari subtes `k`:

```
p    = 1 / (1 + e^-(θjk − bi))
P    = c_f + (1 − c_f)·p          c_f per format: PG-5 0,20 · PG-4 0,25 · isian 0 (M-14)
P'   = (1 − c_f)·p·(1 − p)
I    = P'² / (P(1 − P))

σjk² ← σjk² + τ²                   τ² = 0,0002 per respons (+ derau harian kecil saat tidak aktif)
σjk²' = 1 / (1/σjk² + I)
θjk'  = θjk + σjk²'·(X − P)·P'/(P(1 − P))

butir (dijalankan job tiap 5 menit, bukan per request):
σbi²' = 1 / (1/σbi² + Σ I)          bi' = bi − σbi²'·Σ (X − P)·P'/(P(1 − P))
```

**Ambang-bank per subtes** (pengganti "ambang BKN", M-02):

```
θ*_k = θ yang membuat proporsi skor harapan pada Bentuk Acuan subtes k
       = proporsi ambang resmi edisi itu (TWK 65/150 = 0,433; TIU 80/175 = 0,457)
```

Bentuk Acuan adalah 30 butir TWK / 35 butir TIU yang mewakili kisi-kisi. Kesulitannya ditetapkan dari butir jangkar (§8.4). Untuk Bentuk Acuan contoh dengan b ~ N(0; 1) dan c = 0,2: **θ*_TWK = −1,07** dan **θ*_TIU = −0,90** [H]. Ambang resmi ternyata hanya sedikit di atas tebakan (20%), sehingga titik ini rendah pada skala bank. Karena itu posisi relatif (§9.4) wajib ditampilkan.

**Skor Tampil per subtes dan per ujian:**

```
R_k     = max(0, 1000 + 300·(θ_k − 1·σ_k − θ*_k))         (z = 1, M-05)
R_SKD   = min(R_TWK, R_TIU)                                  ("semua subtes harus lolos", M-01)
R_Lumbung_k = 1000 + 300·(θ_k − 2·σ_k − θ*_k)               (z = 2 hanya untuk syarat masuk papan teratas)
```

**Angka contoh [H]:**

| Kasus | Hasil |
|---|---|
| Pemain tepat di ambang-bank, σ = 1 / 0,4 / 0,3 / 0,25 / 0,19 | R = 700 / 880 / 910 / 925 / **943**. Pada v1 (−2σ) angkanya 400 / 760 / 820 / 850 / **886** |
| R = 1000 pada lantai σ (0,19) | θ ≈ ambang-bank + 0,19 → peluang mencapai ambang **pada Bentuk Acuan bank kami** ≈ **62–63%** per subtes (TWK & TIU) |
| Pemain: TWK θ 0,10 (σ 0,24), TIU θ −0,35 (σ 0,30) | R_TWK = 1278, R_TIU = 1075 → **R_SKD = 1075** (tier 4 divisi 1). Layar: "TIU menahan rank-mu" |
| Pemain baru, b = 0,5, θ = 0, σ = 1 | P = 0,502; benar → θ +0,328, salah → −0,331 (tidak berubah dari v1, sudah diverifikasi pengkritik) |
| Target P 0,66 / **0,75** / 0,80 | informasi per butir 0,170 / **0,158** / 0,141; butir sampai σ 0,30 = 60 / **65** / 72 (+8% pada 0,75) |
| Lantai σ (P 0,75) | 0,188 |
| Ronde 10 butir satu subtes, pemain mapan, P 0,75 (harapan 7,5 benar) | 5 benar **−24** · 6 **−14** · 7 **−5** · 8 **+5** · 9 **+14** · 10 **+24** R |
| Reset musim σ² + 0,2² | σ 0,188 → 0,275 → R **−26** (v1: −52) |
| Satu butir salah kunci, pemain mapan | dampak ±0,033 logit ≈ **±10 R** per pemain terdampak |

Konsekuensinya jujur dan dinyatakan di onboarding: naik satu divisi (100 R) butuh kenaikan kemampuan nyata ±0,33 logit. Untuk banyak orang itu berarti berminggu-minggu belajar. Rasa kemajuan harian datang dari **Nilai Ronde**, **rating skill**, dan **penguasaan topik** (§2.5), bukan dari R yang digelembungkan.

### 1.4 Waktu jawab

Waktu jawab tetap **tidak** masuk rumus rank, demi keadilan antara jaringan dan HP murah. Waktu dipakai untuk anti-curang dan mode Duel. Waktu diukur dari **tanda terima klien** (butir tampil), dengan batas atas dari server (T-03).

### 1.5 TKP dan skor berbobot

- TKP (1–5, kunci perkiraan redaksi, **bukan kunci BKN**), PPPK manajerial/sosiokultural (1–4), AKHLAK, dan SJT PPG **tidak masuk tier**.
- Yang ditampilkan: **Pita Kesiapan TKP** dari rata-rata nilai per butir dibandingkan ambang per butir (CPNS 166/45 = **3,69**; Kedinasan 156/45 = **3,47**). Pitanya: "Belum aman / Mendekati / Aman (perkiraan)".
- Kartu rank SKD memberi **tanda peringatan** bila pita TKP "Belum aman", agar R_SKD dari TWK+TIU tidak memberi rasa aman palsu.
- v3: Rasch *Partial Credit Model* untuk TKP, **setelah** kunci ditelaah panel ≥ 3 penelaah dan dicek terhadap pilihan peserta berkemampuan tinggi.
- Tes kecepatan (gaya Kraepelin/Pauli) hanya mencatat rekor pribadi. Tes kepribadian tidak di-rank, dan tidak ada latihan "jawaban ideal" (§2.3 kritik).

---

## 2. Struktur rank & nama

### 2.1 Syarat nama

Nama harus orisinal, urutannya bisa ditebak tanpa dihafal, puncaknya terasa keren bagi usia 17–30, aman untuk anak, tidak religius/sakral, tidak memakai pangkat TNI/Polri atau golongan PNS, tidak memakai istilah ninja, tidak memakai daftar HINDARI agen hukum (urutan MLBB/Dota/LoL/Valorant beserta terjemahannya, "Battle Pass", "Tunas"), dan **tidak bertabrakan dengan istilah produk**: *butir* (soal), *tingkat/level* (Level Tekun), *skor*, *ronde*, *poin*, *bintang*.

### 2.2 Tiga set nama

Cek WebSearch 12 Des 2026: pencarian urutan tiap set sebagai tier game/aplikasi **tidak menemukan bentrokan** (hasil negatif, tidak konklusif). PDKI belum dicek dan menunggu ADR-016. Sumber pencarian ada di §15.

**Set A — "Arus" (DIREKOMENDASIKAN): air mengalir dari mata air ke samudra**

| | |
|---|---|
| Tier 1–7 | **Mata Air → Sungai → Muara → Teluk → Laut → Samudra → Cakrawala** |
| Papan teratas (top-100) | **Mercusuar** (yang terdepan menerangi jalan yang lain) |
| Satuan poin | **mil** (R ditampilkan sebagai jarak tempuh: "1.075 mil", "+5 mil") |
| Perlindungan turun | **Jangkar** |
| Mata uang lunak | **Kerang** (alat tukar tradisional, netral, ramah anak) |
| Musim | **Musim Barat · Peralihan I · Musim Timur · Peralihan II** (musim angin para pelaut) |

Alasan:
- Urutannya diajarkan sejak IPA SD ("air mengalir dari mata air ke laut") dan ukurannya bertambah secara kasatmata.
- Puncaknya terdengar megah bagi 17–30 tahun ("aku sudah Samudra", "tembus Cakrawala").
- Identitas maritim cocok dengan Nusantara dan Jalur Rempah, dan tidak meminjam kosakata game mana pun.
- Satuan, perlindungan, mata uang, dan musim membentuk satu cerita. "Mil" menghilangkan kebutuhan "bintang/butir" karena bilah divisi cukup 0–100 mil.

Risiko:
- Urutan "Muara vs Teluk" mungkin kurang jelas bagi sebagian orang (perlu uji).
- "Samudra" dipakai banyak merek (perusahaan pelayaran; juga ada game indie Indonesia berjudul *Samudra* [P, ingatan]). Sebagai satu kata tier risikonya rendah, tetapi sebagai merek seri perlu cek PDKI.
- "Cakrawala" berakar Sanskerta. Di bahasa Indonesia artinya sehari-hari "kaki langit" (KBBI), tidak dipakai secara ritual [P].
- Kosakata bencana (badai, gelombang besar, tsunami) **sengaja tidak dipakai**.

**Set B — "Pendakian" (alternatif kuat): ketinggian = skor**

| | |
|---|---|
| Tier 1–7 | Lembah → Kaki Bukit → Lereng → Punggungan → Tebing → Puncak → **Lautan Awan** |
| Papan teratas | **Pemburu Fajar** (budaya pendaki mengejar matahari terbit di puncak) |
| Satuan | **mdpl** (R = ketinggian, mis. "1.075 mdpl") |
| Perlindungan turun | **Pasak** |
| Mata uang | **Bekal** |

Kelebihan: angka R punya makna fisik yang langsung terasa, dan budaya mendaki populer di usia 17–30. Kelemahan: urutan Punggungan/Tebing ambigu, gunung membawa asosiasi bahaya/kecelakaan, dan "Puncak" generik sehingga lemah sebagai merek seri. Nama gunung asli tidak boleh dipakai karena sebagian disakralkan.

**Set C — "Padi" (revisi tema v1)**

| | |
|---|---|
| Tier 1–7 | Benih → Kecambah → Bibit → Rumpun → Malai → Bernas → **Panen Raya** |
| Papan teratas | **Lumbung** |
| Satuan | **gantang** |
| Perlindungan turun | **Pematang** |
| Mata uang | **Gabah** |

"Tunas" dan "Merunduk" dibuang. Peribahasa "makin berisi makin merunduk" dipindah menjadi ucapan pemandu saat naik tier. Kelemahan: "Malai" dan "Bernas" asing bagi pelajar kota (uji 5 detik kemungkinan gagal), dan puncaknya kurang "keren" untuk 17–30. Paling cocok bila kelak dipakai untuk produk anak (tanpa tier kompetitif, hanya lencana pertumbuhan).

**Rekomendasi: Set A "Arus".** Set C disimpan sebagai tema **lencana penguasaan** di produk anak (Gelombang 3), sehingga kedua tema tidak bersaing di produk yang sama.

**Uji sebelum dikunci** (kritik §1.4, diterima): uji urutan acak dengan 30–50 calon pengguna per segmen (CPNS 18–35, mahasiswa). Targetnya ≥ 80% mengurutkan dengan benar dan ≥ 60% memilih puncak sebagai "keren/ingin dicapai". Bila Muara/Teluk gagal, ganti Teluk dengan **Selat**, lalu uji ulang.

### 2.3 Angka tier (per ujian, dari R_SKD)

| Tier (Set A) | Rentang R ("mil") | Divisi |
|---|---|---|
| Mata Air | < 400 | tanpa divisi (M-16: R di bawah 400 tidak ditampilkan; tertulis "Mata Air · sedang mengalir") |
| Sungai | 400–699 | 1–3 (100 mil per divisi) |
| Muara | 700–999 | 1–3 |
| Teluk | 1000–1299 | 1–3. **Batas bawahnya = ambang-bank + 1σ** ("setara ambang pada bank kami"), **bukan** "di atas ambang BKN" |
| Laut | 1300–1599 | 1–3 |
| Samudra | 1600–1899 | 1–3 |
| Cakrawala | ≥ 1900 | tanpa divisi; R ditampilkan |
| **Mercusuar** | 100 teratas nasional per ujian per musim (syarat di §2.6) | #1–#100 |

Divisi naik dari 1 ke 3 dengan angka Arab. Selama penempatan (3 ronde per subtes) tier belum tampil; yang tampil "Sedang memetakan arus".

### 2.4 Naik, turun, Jangkar

- **Naik divisi**: saat R_SKD melewati batas.
- **Naik tier**: R_SKD melewati batas **dan** σ semua subtes ≤ 0,30.
- **Turun divisi**: R < batas − 20 (Jangkar divisi).
- **Turun tier**: R < batas − 50 **dan** pemain sudah ≥ 3 ronde di tier itu (Jangkar tier). Turun maksimal 1 divisi per ronde.
- **Tidak aktif**: tier dibekukan dan tampil label "perlu pemanasan".
- **Mode Tenang** (§2.5): tier tidak bisa turun selama mode aktif.
- Usulan pengkritik memakai −2σ khusus untuk turun tier **ditolak**: pada lantai σ, itu menambah jarak 56 R di atas Jangkar 50 R. Pemain baru turun setelah ±106 R di bawah batas (lebih dari satu divisi), sehingga tier menjadi lengket dan tidak jujur. Satu mekanisme histeresis (Jangkar) cukup dan lebih mudah dijelaskan.

### 2.5 Rasa kemajuan tanpa menggelembungkan rank

- **Nilai Ronde** (pengganti angka R per butir, M-15): "Benar 8 dari 10 · harapan 7,5 · **+0,5 di atas harapan**". Hasilnya tidak bergantung urutan dan langsung dimengerti. Lencana kecil per ronde: "Di atas harapan", "Sesuai harapan", "Hari yang berat".
- **Rating skill & penguasaan topik** (σ lebih besar, sehingga bergerak lebih cepat): "Silogisme: dikuasai 4/6 subtopik". Topik dianggap dikuasai bila ≥ 80% benar pada 10 soal terakhir yang diberi jeda.
- **Mode Tenang H-7** (W-03): ditawarkan 7 hari sebelum tanggal ujian yang diisi pemain. Selama aktif, tier tidak turun, ronde difokuskan pada pengulangan, dan pita kesiapan diperbarui paling sering 1×/pekan.
- Bilah divisi tetap dihitung dari **R yang sama dengan tier** (usulan bilah dari θ ditolak, lihat §14). Bilah yang menunjukkan 100% padahal tier belum naik akan merusak kepercayaan.

### 2.6 Mercusuar (top-N)

- Per ujian per musim: **Nasional 100** dan **Provinsi 20** (provinsi bersifat opt-in, hanya ≥18, papan tampil bila ≥ 30 pemain aktif). **Papan kab/kota dihapus** sampai v3 (X-07).
- Syarat masuk: R_Lumbung (z = 2) di atas batas Samudra, ≥ 30 ronde, ≥ 300 butir dinilai, aktif 14 hari terakhir, akun terverifikasi HP (v2), dan lolos pemeriksaan integritas.

---

## 3. Mode permainan

| Mode | Akun | Usia | Memperbarui θ? | Kolam soal | Ringkas |
|---|---|---|---|---|---|
| **Latihan Bebas** (ADR-014) | tidak | semua | tidak | **bebas** | Seperti sekarang; ditambah antrean ulang berjarak lokal dan tautan materi |
| **Tryout Anonim** (baru, pra-SKD) | tidak | semua (konten dewasa: SKD) | tidak (vektor anonim untuk kalibrasi) | **tryout** | 110 soal/100 menit, **dinilai server**, tanpa kunci di HTML, menampilkan persentil |
| **Ronde Peringkat** | ya | ≥18 (Beta) | **ya** | **ranked** | 10 butir, **satu subtes per ronde** (default: subtes terlemah) |
| **Simulasi Penuh** | ya | ≥18 | **tidak** (M-08) | **simulasi** (paket tetap, bekas tryout) | Skor gaya SKD + pita kesiapan; paket boleh diulang setelah 60 hari |
| **Adu Cepat** | ya | ≥18 | butir: ya (hanya duel acak) | ranked | v2 asinkron; menang/kalah hanya mengubah Rekor Duel |
| **Laga Padepokan** | ya | ≥18 | tidak | simulasi | Liga kelompok (Elo kelompok); Liga Kemajuan |
| **Kelas Guru** (v3) | ya | 13–17 dengan persetujuan / sekolah | opsional | ranked/simulasi | Diawasi guru; satu-satunya ranked yang bisa diberi bobot sekolah |

### 3.1 Ronde Peringkat (aturan final Beta)

- 10 butir dari satu subtes. Target P ≈ 0,75 (Mode Tantangan opsional: 0,65). Pemilihan *randomesque* di antara 10 kandidat. Butir harus belum pernah dilihat pemain itu.
- Kisi-kisi topik dalam subtes dijaga. Maksimal 2 butir per bacaan.
- 1–2 butir uji coba per ronde. **Tidak pernah sebagai butir pertama**, dan diungkapkan sesudah ronde ("Soal #7 adalah soal uji coba") serta di S&K (W-07, X-13).
- Batas waktu per butir 1,5× rata-rata ujian asli. Profil aksesibilitas memberi pengali 1,3× (T-01).
- Koneksi putus: **satu** butir per ronde yang terputus sebelum dijawab **tidak dinilai** (tetapi tetap dianggap sudah dilihat). Selebihnya, habis waktu = salah. Ini kompromi antara T-03 dan celah "putuskan koneksi saat soal sulit".
- **Batas Beta: 1 Ronde Peringkat per hari** (bergantian subtes), bukan 2. Alasannya ada di §8.3.

### 3.2 Tryout Anonim (fitur pra-SKD, ADR-015)

- Paket tetap 110 soal (TWK 30, TIU 35, TKP 45). Klien menerima soal **tanpa kunci**, menyimpan jawaban lokal, lalu mengirim semuanya di akhir (atau per subtes) ke `POST /api/practice/tryout/:paket/submit`. Server menilai dan mengembalikan skor, kunci, dan pembahasan.
- Identitas yang disimpan hanya token sesi acak (hash) di `localStorage`. Tidak ada email, IP mentah, atau lokasi. Rate limit per IP dilakukan di memori seperti pembatas login ADR-012.
- Hasilnya: skor gaya SKD (berlabel "perkiraan"), **persentil di antara percobaan pertama paket itu**, dan pita kesiapan.
- Dari sisi data, setiap percobaan pertama adalah **satu vektor jawaban lengkap satu orang**. Vektor seperti ini cukup untuk kalibrasi Rasch batch dan untuk menghubungkan paket lewat butir jangkar. Beacon per soal tidak bisa melakukan itu.

### 3.3 Adu Cepat, Padepokan, Tryout Akbar

- Isinya sama seperti v1 dengan dua perubahan: hanya **≥18**, dan event mingguan memakai **jendela 24 jam** (adil untuk WIB/WITA/WIT, W-06).
- Tidak ada hadiah material pada event tanpa pengawas (X-12). Hadiah hanya untuk event yang diawasi (kelas/mitra).

---

## 4. Lingkup rating

| Lapis | Isi | Tampil |
|---|---|---|
| Rating skill | θ per kompetensi atom (Q-matrix, skill utama per butir) | peta kemampuan + penguasaan topik |
| **Rating subtes** | θ_TWK, θ_TIU (SKD); per subtes UTBK nanti | R_k sebagai lencana subtes |
| Rank ujian | R_SKD = min_k R_k (aturan konjungtif). Untuk ujian komposit (UTBK): kombinasi berbobot resmi | tier + mil |
| Jalur Utama | ujian pilihan pemain + tier puncak musim | profil |

- **Edisi ambang** per ujian, di tabel `exam_editions`:
  - CPNS umum (KepmenPANRB 674/2026: 65/80/166).
  - Kedinasan (KepmenPANRB 406/2026: 65/80/**156**).
  - Edisi kumulatif (cumlaude/diaspora 311 dengan TIU ≥ 85; disabilitas & Papua 286 dengan TIU ≥ 60) [V-media, katalog]. Edisi kumulatif memakai aturan R gabungan + syarat TIU (v2).
  - Karena TKP di luar tier, R_SKD CPNS dan Kedinasan **sama**. Bedanya hanya di pita TKP.
- **Warm start lintas ujian** hanya dipakai untuk **memilih butir penempatan**. Tidak memengaruhi R yang tampil (X-18). Biasnya diukur pada 200 pemain pertama sebelum dipercaya.
- Populasi dipisah per ujian dan per kelas usia (§9.0). Tidak ada perbandingan R lintas ujian.

---

## 5. Musim

- **Musim reguler 3 bulan** (Set A): Musim Barat (Jan–Mar), Peralihan I (Apr–Jun), Musim Timur (Jul–Sep), Peralihan II (Okt–Des).
- **Musim Seleksi** (event) mengikuti pengumuman resmi; tanggal tidak dikodekan keras. Untuk siklus CPNS 2026: daftar 27 Nov–21 Des 2026, **SKD 2–21 Feb 2027**, hasil 1–7 Mar 2027, SKB 30 Mar–6 Apr 2027 [V-media, cek SSCASN]. **Siklus ini dipakai untuk mengumpulkan data, bukan untuk ranked** (§12.1).
- **Reset lunak**: θ tetap, σ² + 0,2² → R −26 (seperempat divisi), pulih dalam 2–4 ronde. Rekor duel dan liga kelompok direset penuh.
- **Hadiah** hanya kosmetik: bingkai (tier puncak yang dipegang ≥ 3 ronde, ≥ 20 ronde dalam musim), lencana musim, gelar pencapaian, Prasasti Musim untuk Mercusuar. Produksi kosmetik pemandu **dibekukan** sampai desain ulang karakter selesai (X-11).
- "Pass musim" tidak dijual. Kalau ada jalur hadiah musim, namanya "Jalur Musim" dan gratis, tidak memakai istilah "Battle Pass".

---

## 6. Ekonomi & motivasi

- **Level Tekun (XP)**, tidak pernah turun. Sumbernya: jawab (2), buka pembahasan ≥ 5 dtk (+1), ulang soal salah lalu benar (+3), selesai ronde/simulasi (10–40), misi (20–40). Plafon lunak 300 XP/hari (setelah itu ×0,2).
- **Misi**: 3 per hari dipilih dari kelemahan (hanya ≥18; untuk <18 tidak ada profiling, §9). Misi opsional dan tidak kedaluwarsa dalam pekan berjalan.
- **Arus Pekanan** (pengganti Siram Harian): target 4 dari 7 hari. Penghitung harian disembunyikan secara default. Pemulihan 1 hari dalam 48 jam bisa diperoleh dari misi (tidak dijual). **Untuk <18: tidak ada streak yang terlihat** (X-04).
- **Pengulangan berjarak** (W-04): soal salah masuk antrean ulang 1-3-7-14 hari (Leitner) di Latihan Bebas. Tanpa akun disimpan di `localStorage`; dengan akun disimpan di server.
- **Tautan materi**: setiap node skill menaut ke artikel penjelas di blog (aset SEO yang sudah ada). Setelah ronde muncul "Perbaiki 3 topik terlemah", berisi materi singkat dan 5 soal Latihan Bebas.
- **Kerang** (mata uang lunak) hanya didapat dari bermain dan dipakai untuk kosmetik berharga pasti. **Tidak ada** mata uang berbayar, loot box/gacha, hadiah acak, penjualan kemudahan rank, atau iklan berhadiah.
- **Iklan** (X-09, B-03): **tidak ada** di mode ranked, layar hasil, profil, dan semua halaman yang dilihat akun <18. Iklan non-personal hanya di blog dan Latihan Bebas umum.
- **Model pendapatan** (B-02) adalah keputusan pemilik. Usulan yang selaras: freemium dewasa (simulasi tambahan, analitik, pembahasan video; **kolam soal premium terpisah dari kolam ranked**), lisensi B2B bank soal/kelas, dan iklan kontekstual di blog.
- Pengingat istirahat setiap 45 menit sesi aktif untuk semua usia (W-06).

---

## 7. Integritas

### 7.1 Penilaian di server

- **Tryout Anonim** (pra-SKD) adalah langkah pertama: menilai di server tanpa akun.
- **Ranked/simulasi/duel** (Beta): satu butir tanpa kunci → jawaban → nilai. Butir yang sudah disajikan dianggap "dilihat".
- **Latihan Bebas tetap mengirim kunci di HTML** karena tidak ada rank. Kolam bebas tidak pernah berisi butir ranked yang masih hidup.

### 7.2 Ancaman → penangkal

| Ancaman | Penangkal | Catatan v2 |
|---|---|---|
| Bocor (Telegram/WA) | batas paparan, *randomesque*, deteksi drift (CUSUM residu; Δb < −0,5 → karantina), isomorf TIU | Butir yang pernah tampil di tryout anonim diberi tanda `was_public` dan dipantau lebih ketat |
| Bantuan AI | batas waktu, pola waktu, Page Visibility sebagai sinyal lemah; **tanpa hadiah material** | Diakui tidak bisa diberantas di ujian tanpa pengawas |
| Terlalu cepat | waktu minimum dari panjang teks. Tebakan cepat salah = salah; tebakan cepat benar = bobot dikurangi dan ditandai | — |
| Bot / akun ganda | 1 ronde/hari (Beta), rate limit, verifikasi HP untuk papan/duel (v2) | **Tanpa fingerprint perangkat** di Beta. Graf perangkat hanya bila lolos kajian hukum, dan **tidak pernah** untuk <18 (X-03) |
| Joki | lonjakan θ + person-fit + pergantian perangkat → tinjau | — |
| Kolusi duel / tryout | menang/kalah tidak mengubah θ; deteksi klaster | — |
| **Kunci salah** | status **DILAPORKAN** otomatis (≥ 3 laporan atau infit > 1,5 → keluar dari ranked), SLA tinjau 72 jam, **replay rating** pemain terdampak (±10 R per butir untuk pemain mapan), notifikasi "Soal dikoreksi, R kamu +8", **log ralat publik** | M-12, T-04 |
| Fakta usang (TWK) | `legal_basis`, `valid_until` per butir; job pekanan menandai | T-05 |

Watermark berupa variasi **teks** per pengguna (T-10) **ditunda**: variasi teks dapat mengubah kesulitan butir dan menambah biaya penulisan. Yang dipakai: urutan opsi per pengguna (sudah ada di `engine.ts`) dan log set butir per pengguna untuk penelusuran.

### 7.3 Deteksi statistik dan sanksi

Isinya sama dengan v1: person-fit lz*, model waktu log-normal, infit/outfit, drift. Sanksinya bertahap, ada banding, dan tidak ada pengumuman nama. Data waktu respons dipakai agregat dan dihapus ≤ 90 hari.

---

## 8. Kebutuhan data

### 8.1 Pemain (target P 0,75) [H]

| σ | butir | status |
|---|---|---|
| 0,40 | 34 | penempatan selesai (±3 ronde per subtes) |
| 0,30 | 65 | boleh naik tier |
| 0,25 | 96 | stabil ±1 divisi |
| 0,20 | 153 | mendekati lantai 0,19 |

SKD punya dua subtes ber-tier, jadi angka ini berlaku **per subtes**. Penempatan penuh = ±6 ronde, yaitu ±6 hari dengan batas 1 ronde/hari. Itu lambat. Sebagai penangkal, penempatan tidak terkena batas harian (maks. 3 ronde penempatan/hari).

### 8.2 Butir [H]

Galat baku b ≈ 1/√(0,18·N): N 50 → 0,33 · **100 → 0,24** · 200 → 0,17 · 400 → 0,12. Butir masuk HIDUP bila N ≥ 100 (dari vektor tryout atau slot uji coba). Butir jangkar butuh N ≥ 400.

### 8.3 Ukuran bank dan habisnya [H]

Hitungan memakai jendela soal yang relevan bagi satu pemain (P 0,60–0,88, atau dilebarkan ke 0,50–0,95) dengan sebaran b ~ N(0; 1,1):

| Bank per subtes | Butir di jendela sempit / lebar | Habis pada 10 butir/hari/subtes | Habis pada 5 butir/hari/subtes |
|---|---|---|---|
| TWK 180 | 80 / 121 | **8 / 12 hari** | 16 / 24 hari |
| TIU 240 | 106 / 161 | 11 / 16 hari | 21 / 32 hari |
| TWK 450 | 199 / 302 | 20 / 30 hari | **40 / 60 hari** |
| TIU 600 | 266 / 403 | 27 / 40 hari | **53 / 81 hari** |

(Jendela bergeser bila kemampuan naik, jadi angka ini batas bawah.)

Keputusan:
- **Gerbang Ranked Beta**: ≥ **1.050 butir HIDUP TWK+TIU** (TWK 450, TIU 600), dengan batas 1 ronde/hari (rata-rata 5 butir/subtes/hari). Dengan itu Beta 8 pekan bertahan untuk pemain rajin.
- Usulan pengkritik (600 butir termasuk TKP 180, 2 ronde/hari) **ditolak**: TWK habis dalam 8–16 hari. Lagi pula butir TKP tidak dipakai di tier, jadi 180 butir TKP itu tidak menambah daya tahan ranked. Butir TKP masuk kolam simulasi/tryout.
- **Musim resmi**: ≥ 1.500 butir HIDUP TWK+TIU ditambah templat isomorf TIU (deret, aritmetika, perbandingan) yang dikalibrasi per templat.
- Bila butir tak-terlihat di jendela habis: ronde ditunda dengan pesan jujur dan diarahkan ke Simulasi/Latihan.

### 8.4 Cold start (diubah)

1. **b₀ redaksi** (mudah/sedang/sulit → −1/0/+1, σ_b 0,8).
2. **Vektor anonim dari Tryout Anonim** (Jan–Feb 2027). Contoh: 5 paket × 110 butir = 550 butir. Bila tiap paket dikerjakan 1.000 kali, setiap butir punya N ≈ 1.000 (SE b ≈ 0,07). Dijalankan Rasch batch (JML/CML) sekali sepekan, lalu ±100 butir terbaik dipilih sebagai **jangkar skala** dan **Bentuk Acuan** (θ* dihitung dari sini). Butir tryout kemudian turun ke kolam simulasi. Sebagian kecil dipakai sebagai jangkar di kolam ranked (ditandai `was_public`).
3. **Musim 0 Beta**: butir ranked baru dinilai **bersamaan** dengan pemain (prior b₀, σ_b 0,8), dikaitkan ke skala lewat 10–20% butir jangkar per ronde. Slot uji coba 2/10.
4. **Throughput butir baru setelah Beta** [H]: dengan slot uji coba 2 per ronde, DAU 300 / 1.000 / 1.500 menghasilkan **9 / 30 / 45 butir baru** per hari yang mencapai N = 100. Klaim v1 "±10 hari" hanya berlaku untuk musim 0 dan dengan DAU 1.500. **Angka trafik arena saat ini belum ada di dokumen mana pun** (M-10). Ambil dari log Caddy/analitik sebelum G3.
5. Beacon per soal di Latihan Bebas **opsional**, prioritas rendah: hanya memberi proporsi benar klasik yang bias seleksi dan tidak bisa menautkan skala.

---

## 9. Segmen & usia

### 9.0 Fitur × kelas usia (satu sumber kebenaran; kolom `learners.age_band`)

| Fitur | <13 | 13–17 | ≥18 |
|---|---|---|---|
| Latihan Bebas, Tryout Anonim (tanpa akun) | ya (konten jenjangnya) | ya | ya |
| Akun | v3, produk anak terpisah, dibuat orang tua/guru | v2+, **persetujuan orang tua terverifikasi** (PP 33/2026 Ps. 38) + DPIA | **Beta** |
| Pemilihan soal adaptif | hanya tingkat kesulitan, didokumentasikan di DPIA | sama | ya |
| Misi dari kelemahan, Saran Taktik, Rival | tidak | tidak | ya |
| Tier & Ronde Peringkat | tidak (lencana penguasaan) | v2+: tier **norma** dalam kelas usia, privat default | ya |
| Mercusuar nasional / provinsi | tidak | tidak / tidak | ya / opt-in |
| Papan kab/kota | tidak | tidak | **dihapus s.d. v3** |
| Duel acak / Padepokan bebas | tidak | tidak | ya (v2) |
| Kelas guru (papan dalam kelas) | v3 | v2+ (sekolah setuju) | — |
| Streak terlihat, notifikasi push | tidak | tidak (ringkasan pekanan ke orang tua) | ya, dengan jam tenang 21.00–06.00 |
| Iklan | tidak | tidak | non-personal, di luar ranked |
| Fingerprint perangkat, lokasi | tidak | tidak | hanya bila lolos kajian hukum |

### 9.1 SD (<13), Gelombang 3

Produk anak terpisah (subdomain sendiri) yang dirancang berisiko rendah (Permenkomdigi 9/2026 [V-media]). Isinya Tangga Penguasaan bertema padi (Set C sebagai lencana), tanpa tier kompetitif, tanpa iklan, tanpa interaksi antarpengguna, target P 0,80.

### 9.2 13–17 (SMP/SMA), Gelombang 2+

Hanya setelah ada alur persetujuan orang tua terverifikasi, DPIA, dan penilaian risiko PP Tunas. Tier norma (persentil dalam kelas usia dan ujian), tampilan utama "naik X sejak bulan lalu" (W-02), tanpa papan regional/antarsekolah publik. Papan sekolah publik hanya agregat (≥ 30 siswa, sekolah setuju). Tryout remaja maksimal pukul 20.00 waktu setempat.

### 9.3 Profesional

Rank privat default. Kelompok perusahaan hanya melihat agregat (≥ 5 anggota). Nama ujian bermerek hanya deskriptif. Tes kepribadian tidak di-rank.

### 9.4 Abdi Negara: kesiapan, bukan janji

- **Pita Kesiapan per subtes** dihitung pada Bentuk Acuan bank: `Peluang_k = Φ((E_k(θ) − T_k)/√(Var_k + (E_k')²σ²))`. Contoh [H]: TIU θ = ambang-bank + 0 / +0,2 / +0,4 / +0,6 → 50% / 63% / 75% / 85%.
- Yang ditampilkan **hanya pita**: "Belum siap" (< 40%), "Mendekati" (40–70%), "Siap menurut latihanmu di sini" (≥ 70%). **Tidak ada "Sangat siap" dan tidak ada persen** sebelum validasi (T-09). Pita SKD = pita subtes terburuk, ditambah pita TKP. Pembaruan maksimal 1×/pekan.
- **Posisi relatif** (M-06): "Skormu di atas 64% peserta tryout pekan ini", berlabel populasi kami. Selalu ada catatan: "Lolos ambang ≠ lolos seleksi; peringkat 3× formasi sering menuntut skor jauh di atas ambang; sebagian pesaing memakai nilai SKD 2024." Sebaran skor publik resmi hanya dipakai **agregat**. Pengumuman berisi nama tidak di-scrape.
- **Validasi**: survei skor SKD asli sukarela setelah 1–7 Mar 2027. Survei menaut ke token tryout anonim **hanya dengan persetujuan eksplisit** (data pseudonim, **cek agen hukum**). Bias "yang lolos lebih rajin melapor" dikoreksi dengan membandingkan sebaran skor publik.
- Persen hanya boleh tampil (berupa rentang) bila r ≥ 0,6, n ≥ 300, dan Brier ≤ 0,20 (gerbang G4).
- Pita tidak boleh dipakai dalam iklan.

### 9.5 Pengembangan diri

Mode Santai: tier tersembunyi, P 0,80, fokus pada Level Tekun dan koleksi.

---

## 10. Sosial (hanya ≥18 sampai v2+)

- **Padepokan** (maks. 50 anggota, nama dimoderasi) dan Liga Kemajuan.
- **Rival** opsional, dibandingkan dari kemajuan pekanan.
- **Bedah Ronde** berisi jawaban, waktu, kunci, pembahasan, komentar pemandu, dan **Nilai Ronde**, tanpa angka R per butir.
- **Kartu bagikan** tanpa isi soal.
- Tanpa chat bebas; duel hanya memakai stiker baku.
- Penilaian mandiri risiko PP Tunas dilakukan **sebelum** fitur sosial dibuka untuk siapa pun di bawah 18 (X-06).

---

## 11. Pemandu

- Peran tetap: Kak Bima (kebangsaan & literasi), Prof. Sena (penalaran), Mas Tegar (sikap/situasional), Mbak Rani (profesi/teknis). Pemandu hanya membimbing, tanpa kekuatan gameplay di ranked.
- **Dibekukan sampai desain ulang** (ikat kepala berpelat dan rambut jabrik, risiko R1 agen hukum): pose, kostum, dan kosmetik pemandu baru, serta kartu bagikan yang menampilkan pemandu.
- Kalimat pemandu tetap datang dari konfigurasi site (ADR-014). Peribahasa padi dan kalimat "Rank naik bila kemampuanmu naik" menjadi naskah pemandu.

---

## 12. Peta jalan berwaktu dengan gerbang go/no-go

### 12.1 Des 2026 – Feb 2027: pra-SKD (tanpa akun, tanpa ranked)

| Waktu | Pekerjaan | Gerbang |
|---|---|---|
| s.d. 19 Des | `apps/web/scripts/sites/beritakonoha/practice.json`: label "2024" dan "KepmenPANRB 321/2024" → **KepmenPANRB 674/2026** (nilai 65/80/166 tetap). Tambah edisi **Kedinasan** (TKP 156, Kepmen 406/2026). Disclaimer "tidak berafiliasi" | **G0**: ambang terbit, dicek dengan sumber resmi |
| 15 Des – 31 Jan | Pipeline soal (§12.5) mulai: target **400–600 soal orisinal SKD** + pembahasan + metadata (`origin`, penulis, penelaah). Audit impor Drive; yang tak berlisensi tetap DRAFT | ≥ 2 penulis + 1 penelaah dikontrak (Pasal 36/18 UU HC) |
| 15 Des – 10 Jan | **ADR-015: penilaian server tanpa akun.** Endpoint tryout, tabel `tryout_sessions/responses`, paket tetap 110/100 tanpa kunci di HTML | — |
| 10 Jan – 21 Feb | **Tryout Anonim live** (≥ 2 paket pada 10 Jan, ≥ 5 pada 1 Feb), persentil, pita kesiapan berlabel, antrean ulang berjarak lokal, tautan skill → artikel. Kalibrasi Rasch batch pekanan | **G1** (10 Jan): ≥ 220 butir tryout ditelaah 2 orang; uji beban lewat |
| Jan | **ADR-016 merek** (Opsi A/B agen hukum) dan **ADR-017 kebijakan usia** diputuskan pemilik. Uji urutan nama tier | keputusan tertulis |
| 22 Feb – 15 Mar | Survei skor SKD asli (hasil 1–7 Mar), sukarela, menaut ke token tryout bila diizinkan | **G2**: ≥ 300 pasangan → validasi awal; bila < 300, kumpulkan lagi di siklus berikutnya (ranked tetap jalan dengan pita) |

### 12.2 Mar – Jun 2027: Ranked Beta (≥18)

- ADR-018: akun pemain (`learners` terpisah dari `users` staf), sesi di DB, gerbang usia ≥18, login tautan email/Google.
- API `/api/arena/*`, Elo-Rasch per subtes (`packages/core/src/arena/`, TS murni dan teruji seperti `engine.ts`), kolam terpisah, Simulasi Penuh (tidak memperbarui θ), Level Tekun, Nilai Ronde, Mode Tenang, layar admin tinjau soal + DILAPORKAN + replay + log ralat.
- **G3 (go Beta, target Mei 2027)**, semua harus terpenuhi:
  - merek diputuskan dan nama tier lolos uji urutan;
  - ≥ 1.050 butir HIDUP TWK+TIU (N ≥ 100 atau tertaut jangkar);
  - ≥ 2 penelaah aktif;
  - kebijakan privasi + kontak DPO + PSE terdaftar (cek agen hukum);
  - backup terenkripsi dan uji restore (T-12);
  - DAU arena ≥ 300 (bila kurang, Beta tetap jalan tetapi musim 0 diperpanjang).
- Beta: opt-in, tanpa papan publik, 8 pekan, A/B ranked vs Mode Belajar (W-01).

### 12.3 H2 2027: Musim 1 resmi SKD (Musim Timur / Peralihan II)

- Mercusuar nasional + provinsi (opt-in), verifikasi HP untuk papan, Padepokan, Adu Cepat asinkron, job anti-curang harian, isomorf TIU, edisi kumulatif.
- Siap untuk siklus Kedinasan/CPNS berikutnya (jadwal mengikuti pengumuman; Kedinasan biasanya Q2–Q3 [P]). Peserta Kedinasan 16–17 tahun tetap memakai tryout anonim sampai alur remaja siap.
- **G4 (go musim resmi, target Sep 2027)**:
  - ≥ 1.500 butir HIDUP TWK+TIU;
  - validasi r(θ, skor SKD asli) ≥ 0,5 dengan n ≥ 300 → pita boleh disebut "tervalidasi". Bila r ≥ 0,6 dan Brier ≤ 0,20, persen (rentang) boleh tampil;
  - A/B Beta: Δθ per 100 butir kelompok ranked **tidak lebih buruk** dari kontrol (non-inferior), dan indikator kesejahteraan tidak memburuk;
  - SLA laporan soal tercapai ≥ 90%.
  - Bila r < 0,4: **no-go**. Ranked tetap Beta dan bank/model ditinjau.

### 12.4 2028

- **Gelombang 2, UTBK-SNBT** (puncak biasanya Mar–Mei, cek SNPMB). Untuk ≥18 (alumni/gap year) bila G4 lulus. Untuk 13–17 hanya setelah **G5**: alur persetujuan orang tua terverifikasi, DPIA, penilaian risiko PP Tunas, dan tier norma.
- **Gelombang 3, TKA SD/SMP** sebagai produk anak terpisah, setelah **G6**: kepatuhan produk berisiko rendah, akun orang tua/guru, tanpa iklan.
- v3: Kelas Guru (diawasi), PCM untuk TKP (setelah panel), 2PL untuk butir N ≥ 1.000, duel real-time (butuh penyimpanan bersama dan replika kedua), validasi prediktif tahunan + halaman metodologi.

### 12.5 Pipeline soal (fitur inti, T-06)

```
kisi-kisi resmi → spesifikasi butir (skill, tingkat, format, media, legal_basis)
→ draf (manusia/AI; origin dicatat) → cek kemiripan (soal populer/bimbel)
→ telaah isi (penelaah ke-2) → telaah bahasa → DRAFT
→ uji coba (tryout anonim / slot uji coba) → HIDUP → (DILAPORKAN/KARANTINA) → PENSIUN
```

Perkiraan biaya: ±1.100–1.600 jam per 1.500 butir [P, pengkritik]. Dengan draf berbantuan AI bisa turun ±30–40%, tetapi telaah tidak bisa dipangkas. **Ini jalur kritis seluruh peta jalan.** Dengan 100 butir/pekan, gerbang G3 (1.050 TWK+TIU) baru tercapai ±11 pekan setelah produksi stabil, yaitu sekitar akhir Maret/April 2027. Target Mei untuk Beta karena itu realistis tetapi tanpa cadangan waktu.

### 12.6 Skema (perubahan dari v1)

```
tryout_sessions   id, site_id, paket_id, token_hash, started_at, finished_at, first_attempt bool,
                  scores jsonb (per subtes), consent_survey bool          (tanpa email/IP/lokasi)
tryout_responses  session_id, question_id, choice smallint null, score real, rt_client_ms
learners          + age_band ('U13','13-17','18+'), birth_date_verified_at, guardian_link_id,
                  province_code NULL (opt-in), regency_code DIHAPUS, privacy jsonb
exams             + exam_subtests (exam_id, code, scoring 'binary'|'weighted', ranked bool, ref_form jsonb)
exam_editions     exam_id, code ('cpns-2026','kedinasan-2026','kumulatif-disabilitas-2026'),
                  rule 'per-subtest'|'cumulative', thresholds jsonb, legal_ref, valid_from
practice_questions + pool ('free'|'tryout'|'sim'|'ranked'), calib_status (+'REPORTED'),
                  format ('mc5','mc4','short'), guess_c real, media ('text'|'image'|'audio'),
                  bytes int, legal_basis, valid_until, was_public bool, is_anchor bool,
                  b, b_sigma, n_responses, exposure_7d, isomorph_template_id
ratings           scope ('subtest'|'skill'), …  (R_SKD dihitung saat dibaca: min atas subtes)
item_reports      question_id, learner_id/null, reason, created_at, resolved_at, outcome
rating_corrections question_id, old_key, new_key, run_at, affected int, mean_delta_r real
```

Catatan kinerja sama dengan v1: parameter butir di-update lewat job, bukan per request. Anggaran kuota **≤ 50 KB per ronde tanpa audio**; pemandu dimuat malas dan bisa dimatikan (T-02).

### 12.7 Metrik keberhasilan (urut prioritas, T-08)

1. **Validitas**: r(θ subtes, skor asli), Brier/reliabilitas pita.
2. **Pembelajaran**: Δθ per 100 butir, % topik dikuasai.
3. **Mutu bank**: % butir dilaporkan/karantina, waktu koreksi.
4. **Kesejahteraan**: % sesi > 60 menit, % sesi 22.00–05.00, churn setelah turun tier.
5. DAU, D7/D30, konversi.

Pembeda produk adalah **bukti bahwa rank-nya benar** (halaman metodologi publik), bukan keberadaan ranked itu sendiri. Pesaing seperti JadiASN, Apta, Quipper, Pahamify, dan Zenius sudah punya ranking.

---

## 13. Kelemahan yang tersisa

1. **Ujian tanpa pengawas** tetap bisa dicurangi dengan AI. Rank hanya sejujur pemainnya.
2. **Aturan min** membuat rank ditentukan subtes terlemah: jujur terhadap SKD, tetapi latihan di subtes terkuat tidak menaikkan rank. Ini disengaja (mendorong ke kelemahan), tetapi bisa terasa menjengkelkan. Penangkalnya lencana subtes dan Nilai Ronde.
3. **TKP di luar tier** berarti rank SKD tidak mencakup subtes yang paling sering menggagalkan peserta. Penangkalnya pita TKP dan tanda peringatan. Tetap ada risiko pemain membaca "Teluk" sebagai "aman".
4. **Ambang-bank bergantung pada Bentuk Acuan** yang kita pilih. Bila banknya lebih mudah daripada soal BKN, semua orang tampak lebih siap. Hanya validasi skor asli yang bisa memperbaikinya, dan datanya bias sukarela.
5. **Rank bergerak lambat** bagi pemain mapan (±5–24 R per ronde). Ini pilihan sadar demi kejujuran. Pemain yang mengharapkan rasa MOBA bisa kecewa.
6. **Vektor tryout anonim** bisa dicemari pengguna yang mengirim asal-asalan. Penangkalnya: hanya percobaan pertama, buang vektor dengan waktu terlalu cepat, dan bobot robust. Data pseudonim untuk survei tetap perlu kajian hukum.
7. **Produksi soal adalah jalur kritis**. Bila ±100 butir/pekan tidak tercapai, semua gerbang mundur.
8. **Batas 1 ronde/hari** terasa pelit. Itu adalah konsekuensi ukuran bank, bukan pilihan desain ideal.
9. **Hanya ≥18** di Beta berarti peserta Kedinasan usia 16–17 dan pasar UTBK tertunda.
10. Satu VPS dan satu replika tetap membatasi fitur real-time.

---

## 14. Tanggapan atas kritik

D = diterima · S = diubah sebagian · T = ditolak

| Kode | Temuan (ringkas) | Sikap | Alasan / angka |
|---|---|---|---|
| X-01, X-05, B-05 | Definisi usia tidak konsisten; MVP ≥18 | **D** | §9.0 menjadi satu sumber kebenaran. Biayanya: Kedinasan 16–17 tertunda (dicatat §13.9) |
| X-02, X-07 | Liga sekolah/lokasi mengungkap remaja; papan kab/kota | **D** | Papan kab/kota dihapus s.d. v3; provinsi opt-in ≥18; sekolah hanya agregat |
| X-03 | Profiling anak, fingerprint | **D** | Tanpa fingerprint di Beta; <18 tanpa misi kelemahan/Rival; adaptif hanya tingkat soal |
| X-04 | Teknik *nudge* | **D** | Tanpa streak terlihat dan tanpa push untuk <18; misi tidak kedaluwarsa |
| X-06 | Interaksi orang asing | **D** | Fitur sosial hanya ≥18, setelah penilaian risiko |
| X-08 | "Tunas" | **D** | Dibuang dari semua set; nama samaran tidak memakai kata tier |
| X-09, B-03 | Iklan | **D** | Aturan tertulis §6 |
| X-10, X-11 | Merek dulu; bekukan kosmetik pemandu | **D** | G3 mensyaratkan ADR-016; kosmetik dibekukan |
| X-12, X-13 | Hadiah material; pengungkapan uji coba | **D** | §3.3, §3.1 |
| X-14 | Katalog "Gold II — 82%" | **D** | Desain menjadi acuan; tanpa logam, tanpa persen sebelum validasi |
| X-15, M-04 | Skor berbobot / TKP ke Rasch biner | **D** | Dikeluarkan dari tier; diganti pita TKP 3,69 / 3,47 per butir; PCM di v3 |
| X-16 | Speed test | **D** | Rekor pribadi saja |
| X-17, B-04, W-05 | Gelombang 1 terlalu luas | **D** | SKD saja; UTBK di G5; SD di G6 |
| X-18 | Warm start lintas ujian | **D** | Hanya memilih butir penempatan |
| X-19, T-02 | Media/kuota | **D** | Kolom `media`, `bytes`; ≤ 50 KB/ronde |
| X-20, X-21 | SIM, nama segmen | **D** | Masuk daftar cek PDKI/disclaimer (di luar lingkup ranked SKD) |
| M-01 | θ tunggal vs ambang per subtes | **D** | Rating per subtes, R_SKD = min. Contoh: 1278/1075 → 1075 |
| M-02 | θ_ambang tidak diketahui | **D** | Ambang-bank berlabel: θ*_TWK −1,07, θ*_TIU −0,90 pada Bentuk Acuan contoh |
| M-03 | "97%" terlalu yakin | **D** | Tidak ada angka keyakinan di UI |
| M-05 | −2σ membuat frustrasi | **S** | **Diterima**: tier dari θ−1σ (pemain di ambang: R 943 vs 886); −2σ untuk syarat Mercusuar. **Ditolak**: −2σ untuk turun tier. Pada lantai σ itu menambah 56 R di atas Jangkar 50 R, sehingga pemain baru turun setelah ±106 R di bawah batas (> 1 divisi) dan tier menjadi lengket/tidak jujur |
| M-06 | Lolos ambang ≠ lolos formasi | **S** | Posisi relatif + catatan diterima. Memakai sebaran skor publik resmi **hanya agregat**: pengumuman hasil berisi nama peserta tidak di-scrape (data pribadi) |
| M-07 | Rank terasa beku | **S** | (a) dan (c) diterima: rating skill, penguasaan topik, onboarding jujur. **(b) bilah dari θ ditolak**: bilah dan tier harus satu besaran, kalau tidak bilah bisa menunjukkan 100% tanpa naik. Diganti **Nilai Ronde** (benar vs harapan) yang tidak bergantung urutan |
| M-08 | Simulasi memakan kolam ranked | **D** | Kolam terpisah; Simulasi **tidak** memperbarui θ (lebih sederhana dan lebih tahan hafalan daripada bobot 0,5) |
| M-09 | Bank 1.500 terlalu banyak / sedikit; Beta 600 | **S** | Isomorf dan pesan jujur diterima. **Beta 600 (termasuk TKP 180) dengan 2 ronde/hari ditolak**: [H] TWK 180 → 80–121 butir di jendela → habis **8–12 hari** pada 10 butir/hari. Gerbang Beta menjadi **1.050 TWK+TIU** dengan 1 ronde/hari → 40–81 hari |
| M-10 | Throughput uji coba; trafik belum diketahui | **D** | [H] 2 slot/ronde: DAU 300/1.000/1.500 → 9/30/45 butir baru/hari. Trafik nyata menjadi syarat G3 |
| M-11 | Beacon tidak membantu kolam ranked | **S** | Masalahnya diterima. **Solusinya diganti**: bukan beacon per soal (hanya p-value, tanpa penautan skala), melainkan **vektor jawaban lengkap dari Tryout Anonim yang dinilai server**. Ini memungkinkan Rasch batch, butir jangkar, dan Bentuk Acuan. Sekaligus membuat persentil tryout tidak bisa dipalsukan dengan membaca kunci di HTML (persentil dari beacon/kunci di klien mudah dicemari) |
| M-12, T-04 | Koreksi kunci, moderasi | **D** | DILAPORKAN, SLA 72 jam, replay (±10 R/pemain mapan per butir), log ralat |
| M-13 | Target P terlalu berat | **D** | P 0,75 (+8% butir: 65 vs 60 sampai σ 0,3); 0,80 untuk SD/Santai; 0,65 sebagai Mode Tantangan |
| M-14 | c per format | **D** | `guess_c` per butir |
| M-15 | Urutan update | **D** | Nilai Ronde berbasis residu |
| M-16 | R negatif | **D** | max(0, …); R < 400 disembunyikan |
| M-17 | Testlet | **D** | v2 (UTBK), PCM testlet |
| W-01 | Ranked bisa menurunkan motivasi | **D** (dengan catatan) | Ranked opsional + A/B. Catatan: Hanus & Fox 2015 adalah satu kelas mahasiswa dan buktinya campuran, jadi keputusan akhir diambil dari A/B kita sendiri, bukan dari satu studi |
| W-02 | Siswa lemah menumpuk di bawah | **D** | Tier norma untuk 13–17, tampilan Δθ pribadi |
| W-03 | Kecemasan H-7 | **D** | Mode Tenang; pita maks. 1×/pekan |
| W-04 | Mekanisme belajar tipis | **D** | Leitner 1-3-7-14, skill → artikel blog, "Perbaiki 3 topik" |
| W-06, W-07 | Adiksi; etika uji coba | **D** | Jendela 24 jam, pengingat 45 menit; uji coba bukan butir pertama dan diungkap setelah ronde |
| B-01 | Ranked bukan *moat* | **D** | Metrik validitas di depan; halaman metodologi |
| B-02 | Model pendapatan | **S** | Usulan diberikan (§6), tetapi ini keputusan pemilik, bukan desain |
| B-06 | CPNS musiman | **D** | Siklus Feb 2027 = siklus data |
| B-07 | Biaya OTP | **D** | Verifikasi HP hanya untuk pengguna papan/duel |
| T-01 | Aksesibilitas | **D** | Pengali waktu 1,3×, edisi ambang disabilitas, WCAG 2.2 AA, uji TalkBack |
| T-03 | Koneksi putus | **S** | Waktu dari tanda terima klien diterima. "Terputus = tidak dinilai" dibatasi 1 butir per ronde dan butirnya tetap dianggap dilihat; tanpa batas, itu menjadi cara melewati soal sulit |
| T-05, T-06, T-07, T-08, T-09, T-11, T-12, T-13, T-14 | Fakta usang, pipeline, biaya, metrik, risiko pita, DIF, backup, hapus akun, decision log | **D** | §7.2, §12.5, §12.7, §9.4; ADR-015 (penilaian server tanpa akun), ADR-016 (merek), ADR-017 (usia), ADR-018 (akun & ranked). Tabel biaya bulanan diserahkan ke pemilik/bisnis |
| T-10 | Watermark teks per pengguna | **T** (ditunda) | Variasi teks mengubah kesulitan butir (merusak kalibrasi) dan menggandakan biaya penulisan. Cukup urutan opsi + log set butir |
| Nama: "Merunduk", "butir", "Kepeng" | Puncak lemah; bentrok istilah; konotasi ritual | **D** | Diganti seluruhnya (Set A). Usulan pengkritik "Bulir Emas" tidak dipakai karena "bulir" terlalu mirip "butir" di layar kecil |
| Urutan pengerjaan pra-SKD (§4.3 kritik) | Tanpa ranked; tryout tanpa akun; beacon + persentil | **S** | Semua diterima, kecuali tryout tanpa akun dibuat **dinilai di server** (ADR-015). Alasannya: persentil dari tryout yang kuncinya ada di HTML bisa dipalsukan, dan vektor lengkap jauh lebih berguna untuk kalibrasi daripada beacon |

---

## 15. Sumber cek nama (WebSearch 12 Des 2026, hasil negatif, tidak konklusif)

- Set A: pencarian "Mata Air / Sungai / Muara / Samudra" sebagai tier game hanya menemukan halaman kualitas udara dan dokumen teknis, misalnya [IQAir Muara](https://www.iqair.com/indonesia/north-sumatra/muara) dan [Permen PU 39/1989](https://jdih.pu.go.id/internal/assets/assets/produk/PermenPUPR/1989/04/Permen39-1989.pdf) (definisi sungai "dari mata air sampai muara"). Pencarian "Cakrawala/Samudra" sebagai liga aplikasi belajar menemukan liga tanpa nama di [ELSA Speak FAQ](https://elsaspeak.com/faqs/leaderboard-feature-how-does-the-leaderboard-work) dan [Chess.com leagues](https://www.chess.com/id/leagues/stone) (nama liga berbeda). Pencarian "Cakrawala/Mercusuar" sebagai bimbel CPNS hanya menemukan [Apta School](https://apps.apple.com/qa/app/bimbel-cpns-pppk-apta-school/id6468435096), [MisiPNS](https://play.google.com/store/apps/details?id=com.misipns.app), [Viracun](https://apps.apple.com/us/app/id6753882484), dan [daftar Katadata](https://katadata.co.id/amp/lifestyle/varia/6aee5aa01d6d5/12-link-latihan-soal-tes-cpns-2026-gratis-tiu-twk-tkp); tidak ada yang bernama Cakrawala/Mercusuar.
- Set B: pencarian "Lembah / Lereng / Puncak" tier hanya menemukan grade jalur pendakian Kemenhut ([JawaPos](https://www.jawapos.com/travelling/2508230521/daftar-peringkat-jalur-pendakian-gunung-di-indonesia-dari-grade-i-hingga-v-pendaki-pemula-wajib-tahu)) dan urutan rank game lain ([Riot LoL](https://support.riotgames.com/id-id/league-of-legends/gameplay/ranked-tiers-divisions-and-queues), [Wild Rift](https://support.riotgames.com/id-id/wild-rift/gameplay/ranked-overview), [Detik HoK](https://inet.detik.com/esport/d-7410743/rank-tier-honor-of-kings-hok-epic-lebih-tinggi-dari-mythic)); tidak ada yang memakai kata-kata ini.
- Set C: pencarian "Benih / Kecambah / Bibit / Rumpun" hanya menemukan kuis pertanian dan modul gamifikasi Kemdikbud tanpa nama tier ([LMS SPADA](https://lmsspada.kemdikbud.go.id/mod/resource/view.php?id=106458), [Wayground](https://wayground.com/admin/quiz/5ea69d8bfc761b001b729ffd/pembibitan)).
- Semua set **wajib dicek di PDKI** (kelas 9/41) setelah ADR-016. Hasil pencarian web bukan jaminan bebas merek.
