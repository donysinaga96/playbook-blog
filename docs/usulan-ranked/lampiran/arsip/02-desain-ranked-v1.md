# 02 — Desain Sistem Ranked "Gelanggang" (v1)

Penulis: agen desainer sistem ranked (game design + psikometri) · 12 Desember 2026
Status: usulan untuk dikritik, belum keputusan. Nama kerja fitur: **Gelanggang** (arena tanding latihan soal).

Dasar pembacaan kode (repo `playbook-blog`):

- ADR-014: soal di `practice_questions` (per site, `DRAFT/PUBLISHED/ARCHIVED`, kunci `answer` A–E atau `scores` 1–5 untuk TKP), konfigurasi di `apps/web/scripts/sites/<kode>/practice.json`, satu sesi acak dikirim **bersama HTML halaman, lengkap dengan kunci** (`PracticeQuestionView.scores`), skor dihitung di `engine.ts` dan disimpan di `localStorage` (`practice:v1:<set>`).
- Tabel `users` yang ada adalah **akun staf admin** (email, password_hash, superadmin, `site_members` OWNER/EDITOR/AUTHOR) — bukan akun pembaca.
- Infrastruktur (ADR-012): satu VPS 2 vCPU / 4 GB, satu replika aplikasi, Caddy, PostgreSQL 18, pembatas login di memori proses.
- Bank soal yang di-commit baru 50 soal (TWK 14, TIU 15, TKP 10, SKB 11); sisanya "ratusan" soal impor lokal yang hak pakainya belum diperiksa.

Kesimpulan dari kondisi ini: **ranked yang jujur tidak bisa dibangun di atas arena yang ada sekarang**, karena kunci jawaban sudah ada di browser dan tidak ada identitas pemain. Ranked butuh (a) akun pemain terpisah dari akun staf, (b) penyajian soal per butir tanpa kunci dan penilaian di server, (c) bank soal yang jauh lebih besar. Arena ADR-014 tetap hidup sebagai mode **Latihan Bebas** (tanpa akun, tanpa rank).

---

## 1. Filosofi: apa yang diukur rank

### 1.1 Prinsip

1. **Rank = kemampuan terukur, bukan jam main.** Rank naik hanya bila pemain menjawab soal **lebih baik daripada yang diharapkan dari tingkatnya sekarang**. Usaha (jumlah soal, hari aktif) dihargai lewat jalur terpisah: Level Tekun/XP (bagian 6).
2. **Lawan utama adalah soal, bukan pemain lain.** Pada game MOBA, MMR dihitung dari menang/kalah melawan pemain. Di latihan ujian, informasi terbaik adalah jawaban per butir terhadap soal yang tingkat kesulitannya diketahui. Soal juga punya "rating" (kesulitan) yang ikut diperbarui.
3. **Ketidakpastian ditampilkan, bukan disembunyikan.** Rank memakai skor konservatif (kemampuan dikurangi dua kali galat baku). Pemain baru naik cepat karena bukti bertambah, bukan karena "bonus pemain baru".
4. **Soal yang sudah pernah dilihat tidak menambah rank.** Hafalan adalah cara grinding paling murah; karena itu Ronde Peringkat hanya menyajikan soal yang belum pernah dilihat pemain itu (bagian 7–8).
5. **Rank tidak punya taruhan dunia nyata** (uang, sertifikat resmi, jaminan lulus). Ujian tanpa pengawas tidak bisa dibuat bebas curang; makin besar hadiahnya, makin besar insentif curang.

### 1.2 Perbandingan pendekatan

| Pendekatan | Cara kerja singkat | Kelebihan | Kekurangan untuk produk ini |
|---|---|---|---|
| **Elo klasik (pemain vs soal)** | Soal = "lawan" dengan rating; menang = benar. Update `θ += K(X − P)` | Sangat sederhana, online, tak butuh kalibrasi awal; terbukti di sistem latihan adaptif (Math Garden/Rekentuin, Klinkenberg dkk. 2011; tinjauan Pelánek 2016) | K tetap → pemain baru lambat konvergen, pemain lama terlalu goyang; tidak ada ukuran ketidakpastian |
| **Glicko-2** | Elo + rating deviation (RD) + volatilitas; update per periode | Ada ketidakpastian, inaktif → RD naik | Dirancang untuk periode pertandingan, bukan ratusan butir per hari; volatilitas menambah parameter yang sulit dijelaskan; tetap tidak mengikat ke model psikometri |
| **IRT Rasch (1PL)** | `P = σ(θ − b)`; kalibrasi batch (JML/MML/CML) | Skala interval, kesulitan soal bermakna, uji kecocokan butir (infit/outfit), sampel kalibrasi kecil (±100–250 respons/soal) | Batch, bukan online; butuh data dulu; asumsi daya beda sama |
| **IRT 2PL/3PL** | Tambah daya beda `a` (dan tebakan `c`) | Model lebih realistis | Butuh 500–1.000+ respons/soal agar stabil; terlalu mahal di tahap awal |
| **TrueSkill** | Bayesian untuk tim/multi-pemain | Bagus untuk 5v5 | Untuk pemain-vs-soal berlebihan; TrueSkill adalah merek & paten Microsoft (**cek agen hukum**); alternatif terbuka: OpenSkill (Weng-Lin). Untuk produk ini tidak diperlukan sama sekali (lihat 3.4) |

### 1.3 Rekomendasi: **Elo-Rasch Bayesian** ("Elo dengan ketidakpastian di atas skala Rasch")

Satu model untuk semua: probabilitas jawaban mengikuti Rasch dengan lantai tebakan tetap; pemain **dan** soal diperbarui online setiap respons dengan langkah Bayesian satu iterasi (setara Glicko, tetapi turunannya dari IRT). Kalibrasi batch Rasch dipakai sebagai **audit** berkala, bukan jalur utama.

**Rumus inti** (per respons pemain `j` pada soal `i`):

```
p   = 1 / (1 + e^-(θj − bi))                  # Rasch
P   = c + (1 − c)·p                            # c = 1/jumlah pilihan (0,20 untuk 5 opsi), tetap
P'  = (1 − c)·p·(1 − p)                        # turunan P terhadap θ
I   = P'² / (P·(1 − P))                        # informasi Fisher butir

# pemain (prior normal θ ~ N(θj, σj²)); τ² = derau proses agar rating tetap bisa bergerak
σj² ← σj² + τ²            (τ² = 0,0002 per respons)
σj²' = 1 / (1/σj² + I)
θj'  = θj + σj²' · (X − P) · P' / (P·(1 − P))

# soal (simetris, tanda dibalik)
σbi²' = 1 / (1/σbi² + I)
bi'   = bi − σbi²' · (X − P) · P' / (P·(1 − P))
```

`X` = 1 benar / 0 salah. Untuk soal berbobot (TKP 1–5) dipakai `X = (nilai − 1)/4` dan `c = 0` (lihat kelemahan 13.2).

**Contoh angka** (dihitung, skrip tidak disimpan; diganti ../skrip/sim-desain.py di v2):

| Kasus | θ, σ | b | P | Benar → θ' | Salah → θ' | σ' |
|---|---|---|---|---|---|---|
| Pemain baru | 0, 1,00 | 0,5 | 0,502 | +0,328 | −0,331 | 0,936 |
| Pemain mapan | 0, 0,25 | 0,5 | 0,502 | +0,023 | −0,023 | 0,249 |

- Lantai σ (keseimbangan τ² vs informasi) ≈ **0,19 logit**: rating pemain lama tetap responsif bila ia benar-benar belajar.
- Butir yang dibutuhkan (soal adaptif, P ≈ 0,66): σ 0,40 setelah ±31 butir, 0,30 setelah ±60, 0,25 setelah ±89, 0,20 setelah ±141.

**Skor Tampil (R)** per ujian, dipetakan dari skor konservatif dan **diangkurkan ke standar ujian**:

```
R = 1000 + 300 · (θ − 2σ − θ_ambang)
```

`θ_ambang` = kemampuan yang secara harapan tepat mencapai ambang batas/standar ujian itu (bagian 5.3 dan 9.4). Arti: **R = 1000 berarti "dengan keyakinan ±97%, kemampuanmu sudah di atas ambang"**. 300 R = 1 logit.

Contoh satu Ronde Peringkat (10 soal, b 0,1–0,9, benar 7): θ 0,50 → 0,566, σ 0,300 → 0,283, R **850 → 880 (+30)**: +20 dari kemampuan, +10 dari bertambahnya bukti. Komponen "bukti" ini satu-satunya hadiah untuk aktivitas, dan habis saat σ mencapai lantai.

**Kenapa bukan rating "poin menang/kalah" ala MOBA?** Karena poin yang lepas dari ukuran kemampuan pasti bisa digrinding. Di sini rank terlihat (tier, divisi, butir) **dihitung dari R**, dengan histeresis (bagian 2.4) agar terasa seperti game tanpa berbohong.

**Waktu jawab** tidak masuk rumus rank di MVP: jaringan dan HP murah membuat waktu jawab tidak adil antarpemain. Waktu dipakai untuk anti-curang (bagian 7) dan untuk mode Duel (penentu seri). Model kecepatan-akurasi (mis. aturan skor bertaruh-tinggi Math Garden) dapat diuji di v3 khusus TIU/numerik.

---

## 2. Struktur rank

### 2.1 Tiga alternatif tema nama (semua orisinal, bernuansa Indonesia)

Syarat: urutannya harus **terasa jelas tanpa dihafal** (pemula tahu mana yang lebih tinggi), aman untuk anak, tidak religius/sakral, tidak meniru pangkat resmi.

**A. "Ilmu Padi" (direkomendasikan)** — pertumbuhan padi, dengan pesan "makin berisi makin merunduk".

| Tier | Makna | Divisi |
|---|---|---|
| 1. Benih | baru mulai | 1–3 |
| 2. Semai | mulai tumbuh | 1–3 |
| 3. Tunas | pondasi terbentuk | 1–3 |
| 4. Rumpun | kokoh; untuk ujian berambang: **di atas ambang batas** | 1–3 |
| 5. Malai | mulai berbuah | 1–3 |
| 6. Bernas | berisi penuh | 1–3 |
| 7. Merunduk | puncak; makin berisi makin rendah hati | tanpa divisi, R ditampilkan |
| Puncak papan: **Lumbung** | 100 teratas nasional per ujian per musim | peringkat #1–#100 |

Satuan posisi di dalam divisi: **butir** (5 butir per divisi). Perlindungan turun: **Pematang**. Musim: Tanam, Tumbuh, Berbulir, Panen.

**B. "Pendakian"** — Lembah, Kaki Bukit, Lereng, Punggungan, Tebing, Kawah, Puncak; papan teratas **Atap Awan**. Satuan: *langkah*; perlindungan: *pijakan*. Kelebihan: urutan paling intuitif. Kekurangan: generik, kurang khas.

**C. "Pelita"** — Percik, Lilin, Pelita, Obor, Suar, Mercusuar, Fajar; papan teratas **Kejora**. Satuan: *nyala*; perlindungan: *sumbu*. Kelebihan: metafora "menerangi" cocok untuk belajar. Kekurangan: Lilin–Pelita–Obor kurang jelas urutannya bagi anak.

Alasan A: maknanya mendidik (kerendahan hati di puncak cocok dengan semangat ASN/pelajar), urutannya jelas, kosakatanya akrab di seluruh Indonesia, memberi tema musim dan kosmetik (bulir emas, sawah berundak) tanpa meminjam dari game mana pun. Risiko A: "Benih" bisa terasa merendahkan bagi profesional senior — ditangani dengan rank privat untuk segmen profesional (bagian 9).

### 2.2 Nama yang dihindari dan alasannya

Ini analisis desain, bukan pendapat hukum. **Semua nama final perlu dicek agen hukum (pencarian merek PDKI dan kelas 9/41).**

| Kelompok | Contoh | Penilaian |
|---|---|---|
| **Identitas khas satu game — hindari** | Herald, Guardian, Crusader, Archon, Legend, Ancient, Divine, Immortal (urutan medali Dota 2); Warrior, Elite, Master, Grandmaster, Epic, Legend, Mythic, Mythical Honor/Glory/Immortal (Mobile Legends); Iron…Challenger, Emerald (urutan LoL); Ascendant, Radiant (Valorant); Predator (Apex); Conqueror, Ace (PUBG Mobile) | Satu kata mungkin generik, tetapi **urutan/kombinasinya** dan lambangnya adalah identitas yang dikenali pemain. Di Indonesia, kata-kata ML hidup dalam percakapan ("udah Mythic?"), jadi **terjemahannya juga dihindari**: Prajurit, Elit, Epik, Legenda, Mitis/Mitikal, Kemuliaan, Abadi. |
| **Generik, aman secara umum, tetapi tidak orisinal** | Perunggu, Perak, Emas, Platinum, Berlian | Dipakai maskapai, kartu kredit, olimpiade — generik. Namun urutan logam penuh + lambang perisai mirip game kompetitif. Boleh untuk lencana prestasi kecil, bukan nama tier. |
| **Mekanik khas yang namanya dihindari** | "Bintang" + "Perlindungan Bintang" (ML), "Promos/Laga Promosi" (LoL), "Medal" (Dota), "RR" (Valorant), "Savage/Maniac" (ML), "Rampage/Godlike/Unstoppable" (Dota) | Mekanik umumnya (posisi dalam divisi, perlindungan turun) adalah konsep umum game; yang dihindari adalah **nama dan presentasinya**. Karena itu: *butir* bukan bintang, *Pematang* bukan proteksi bintang, tidak ada seri promosi, seruan beruntun memakai kata sendiri ("Mantap", "Lancar Jaya", "Gemilang", "Sempurna Sepuluh"). Tidak ada kosakata membunuh (penting untuk anak). |
| **Konteks repo: dunia ninja** | Genin, Chunin, Jonin, Kage, Hokage, Akademi Ninja, "jutsu" | Site saat ini bernama Berita Konoha dan pemandunya ninja chibi berikat kepala. Pangkat ninja akan **memperkuat asosiasi ke waralaba anime tertentu**. Tema ranked sengaja non-ninja. **Tandai untuk agen hukum**: risiko asosiasi nama site + ikat kepala + ranked. |
| **Pangkat/jabatan resmi** | Tamtama, Bintara, Perwira, Jenderal; Juru, Pengatur, Penata, Pembina (nama golongan PNS); Ahli Pertama/Madya/Utama (jabatan fungsional) | Membingungkan peserta CPNS/AKMIL/AKPOL dan bisa terkesan mengklaim pangkat negara. Hindari. |
| **Religius/sakral** | Kamadhatu–Arupadhatu (Borobudur), Mahameru, istilah ibadah | Sensitif; hindari. |

### 2.3 Angka-angka tier (tema A, per ujian)

| Tier | Rentang R | Divisi (100 R) | Butir |
|---|---|---|---|
| Benih | < 400 | 1: <200 · 2: 200–299 · 3: 300–399 | 5 × 20 R |
| Semai | 400–699 | 3 | 5 × 20 R |
| Tunas | 700–999 | 3 | 5 × 20 R |
| Rumpun | 1000–1299 | 3 | 5 × 20 R |
| Malai | 1300–1599 | 3 | 5 × 20 R |
| Bernas | 1600–1899 | 3 | 5 × 20 R |
| Merunduk | ≥ 1900 | — (R ditampilkan) | — |
| Lumbung | 100 R tertinggi (min. Bernas) | #1–#100 | — |

- Divisi naik ke atas (1 → 2 → 3) dengan angka Arab: lebih intuitif bagi anak dan berbeda dari konvensi angka Romawi menurun.
- Perkiraan sebaran (perlu divalidasi data musim 0): Benih–Semai ±30%, Tunas ±25%, Rumpun ±20%, Malai ±13%, Bernas ±8%, Merunduk ±4%. Karena batas tier **kriteria** (diangkurkan ke ambang), sebaran ini bisa berbeda per ujian; itu disengaja (lihat 13.6).
- Penempatan: 3 Ronde Penempatan (30 soal) sebelum tier tampil; selama itu tampil "Sedang ditempatkan" dengan pemandu, bukan "Benih 1" yang mengecilkan hati.

### 2.4 Naik, turun, dan Pematang

- **Naik divisi**: begitu R melewati batas bawah divisi berikutnya. Seketika, dengan animasi naik (mati bila `prefers-reduced-motion`).
- **Naik tier**: R melewati batas tier **dan** σ ≤ 0,30 ("cukup bukti"). Ini pengganti seri promosi: syaratnya statistik, bukan lima laga tegang.
- **Turun divisi**: hanya bila R < batas bawah − 20 (satu butir) — *Pematang divisi*.
- **Turun tier**: hanya bila R < batas bawah − 50 **dan** pemain sudah ≥ 3 ronde di tier itu — *Pematang tier*. Maksimal turun satu divisi per ronde.
- **Tidak aktif**: σ bertambah seiring waktu (τ harian) untuk perhitungan berikutnya, tetapi **tier yang tampil dibekukan** sampai pemain main lagi; ditandai "perlu pemanasan" dan ronde berikutnya bergerak lebih cepat.
- Layar hasil ronde: "+30 Skor · +1 butir · 2 butir lagi ke Tunas 2" — umpan balik ala game, angkanya asli.

### 2.5 Papan Lumbung (top-N)

- Per ujian per musim: **Lumbung Nasional** 100 besar; **Lumbung Provinsi** 20 besar; **Lumbung Kab/Kota** 10 besar (hanya tampil bila papan itu punya ≥ 30 pemain aktif).
- Syarat masuk: ≥ 30 ronde musim ini, ≥ 300 butir dinilai, aktif dalam 14 hari terakhir, nomor HP/akun terverifikasi, lolos pemeriksaan integritas (bagian 7.5).
- Urutan memakai R (sudah konservatif), seri dipecah oleh σ lebih kecil.

---

## 3. Mode permainan

| Mode | Akun | Memengaruhi rank? | Ringkas |
|---|---|---|---|
| **Latihan Bebas** (arena ADR-014) | Tidak | Tidak | Tetap seperti sekarang: sesi acak, kunci di browser, skor di localStorage. Pintu masuk SEO dan pengguna baru. |
| **Ronde Peringkat** (solo asinkron) | Ya | **Ya** — inti | 10 soal adaptif, dinilai server |
| **Simulasi Penuh** | Ya | Ya (per butir) + Peluang Lolos | Bentuk ujian asli (mis. SKD 110 soal/100 menit) |
| **Adu Cepat** (duel 1v1) | Ya | Butir: ya (hanya duel acak); menang/kalah: papan duel saja | Asinkron dulu, real-time di v3 |
| **Laga Padepokan** (regu) | Ya | Tidak langsung | Liga kelompok sekolah/instansi |
| **Tryout Akbar** mingguan | Ya | Ya (per butir) + peringkat persentil event | Jendela serentak |

### 3.1 Ronde Peringkat

- 10 butir (±6–10 menit), dipilih adaptif: target P ≈ 0,65–0,70 (SD: 0,75), sesuai kisi-kisi (mis. SKD: proporsi TWK/TIU/TKP, sebaran topik), dari soal yang **belum pernah dilihat** pemain, pemilihan *randomesque* (acak di antara 10 kandidat paling informatif) agar paparan soal tersebar.
- 1 dari 10 butir bisa **butir uji coba** (soal baru, tidak dinilai) — diungkapkan di aturan main, praktik umum ujian terstandar.
- Batas waktu per butir longgar (≈ 1,5× rata-rata waktu per butir ujian asli). Habis waktu = salah.
- Ronde yang sudah dimulai = terikat. Menutup tab tidak membatalkan ronde (anti "kabur"), tetapi ada **satu kali lanjut dalam 10 menit** untuk sinyal putus-sambung.
- Batas harian: 5 Ronde Peringkat/hari/ujian (menjaga bank soal, kesehatan, anti-bot). Latihan Bebas dan Simulasi tidak dibatasi.
- Tanpa petunjuk (hint) dan tanpa "bantuan" apa pun di mode ini.

### 3.2 Simulasi Penuh

- Bentuk tetap per ujian (jumlah soal, waktu, bobot), dari kolam soal hidup, dinilai server, bisa dilanjutkan bila koneksi putus (jawaban disimpan per butir).
- Setiap butir memperbarui θ seperti biasa (soal tetap soal). Hasil menampilkan skor gaya ujian asli + **Peluang Lolos Ambang** (9.4) + bedah per topik.

### 3.3 Adu Cepat (1v1)

- v2, asinkron ("tantang bayangan"): dua pemain dengan R mirip mengerjakan 7 butir yang sama dalam 24 jam. Menang = skor lebih tinggi, seri dipecah waktu total.
- Menang/kalah hanya mengubah **Rekor Duel** (Elo sederhana terpisah, kosmetik dan papan duel). θ diperbarui dari tiap butir — kalah duel tidak menurunkan rank lebih dari jawaban salahnya sendiri. Ini membuat kolusi (sengaja kalah) **tidak berguna untuk rank**.
- Duel dengan teman (undangan) tidak memperbarui θ sama sekali (soal bisa dibocorkan antar teman).
- v3 real-time: 5 butir × 20 detik lewat WebSocket. Catatan teknis: satu replika VPS mampu untuk ratusan duel serentak, bukan puluhan ribu.

### 3.4 Laga Padepokan (regu, pengganti 5v5)

5v5 real-time tidak realistis untuk pengguna berkuota terbatas dengan jadwal berbeda. Gantinya:

- Dua kelompok mendapat set 10 butir yang sama dalam jendela 48 jam. Skor regu = rata-rata 5 skor anggota terbaik (minimal 5 anggota ikut).
- Hasil memengaruhi **Liga Padepokan** (Elo tingkat kelompok), bukan rank individu. TrueSkill tidak diperlukan karena kontribusi individu sudah terukur per butir.
- Varian **Liga Kemajuan**: kelompok dinilai dari rata-rata kenaikan θ anggotanya selama musim, supaya sekolah yang lemah tetapi rajin belajar bisa juara.

### 3.5 Tryout Akbar

- Mingguan (mis. Minggu 19.00–21.00 WIB) atau menjelang ujian nyata; satu bentuk untuk semua peserta dalam jendela itu.
- Hasil: peringkat persentil event ("kamu di atas 78% peserta") + pembaruan θ per butir.
- Risiko bocor tertinggi (bentuk sama, waktu sama): soal tryout hanya dipakai sekali, lalu dipensiunkan atau masuk kolam latihan.

---

## 4. Lingkup rank: utama, per ujian, per skill

### 4.1 Tiga lapis rating

| Lapis | Apa | Untuk apa | Tampil? |
|---|---|---|---|
| **Rating skill** | θ per kompetensi atom (mis. "Penalaran Numerik – Deret", "Silogisme", "Pancasila", "Reading Inferensi") | Diagnosis kelemahan, pemilihan soal, **warm start ujian lain** | Ya, sebagai peta kemampuan (radar/bar), bukan tier |
| **Rating ujian** | θ per ujian (SKD, UTBK-SNBT, TKA SMA, UKOM Perawat, …), unidimensional per ujian | **Rank ujian** (tier, Lumbung) | Ya, tier + R |
| **Rank utama** | Bukan rating baru: ujian yang dipilih pemain sebagai "Jalur Utama" + tier tertinggi musim itu | Identitas profil, bingkai | Ya |

Setiap respons memperbarui dua hal sekaligus: rating ujian dan rating skill dari butir itu (butir punya satu skill utama; tabel Q-matrix boleh berisi skill sekunder dengan bobot di v3).

**Data saling memperkuat**: saat pemain mulai ujian baru, prior θ ujian dihitung dari rating skill yang relevan (bobot kisi-kisi), dengan σ = 0,6 (bukan 1,0). Contoh: pemain SKD dengan Penalaran Numerik kuat mulai UTBK Penalaran Kuantitatif tidak dari nol, sehingga penempatan cukup 1–2 ronde.

Kenapa rank tidak dari komposit skill? Komposit skill antarujian butuh skala yang sudah terhubung (linking) dan rawan salah; rating per ujian lebih jujur dan mudah divalidasi terhadap skor ujian asli.

### 4.2 Pemisahan populasi

- Setiap ujian adalah **Gelanggang** sendiri dengan papan sendiri. Tidak ada perbandingan R lintas ujian ("Rumpun SKD" ≠ "Rumpun TKA SD").
- Jenjang dipisah keras: akun dengan tahun lahir < 13 tahun hanya bisa masuk gelanggang anak (SD/SMP awal), dan **akun dewasa tidak bisa masuk papan anak** (mencegah orang dewasa mendominasi atau mendekati anak).
- Skala skill SD dan CPNS tidak dihubungkan (bank soal dan populasi berbeda).

---

## 5. Musim

### 5.1 Kalender

- **Musim reguler 3 bulan**: Tanam (Jan–Mar), Tumbuh (Apr–Jun), Berbulir (Jul–Sep), Panen (Okt–Des). Berlaku untuk semua ujian.
- **Musim Seleksi** (event, menimpa reguler untuk ujian terkait), dibuka sejak pengumuman resmi sampai ujian selesai:
  - CPNS/PPPK: jadwal tidak tetap tiap tahun → dibuka saat pengumuman resmi; puncak menjelang SKD.
  - UTBK-SNBT: biasanya puncak Maret–Mei (cek jadwal resmi SNPMB tiap tahun).
  - TKA (SD/SMP/SMA): mengikuti jadwal Kemendikdasmen tahun berjalan.
  - Rekrutmen Bersama BUMN, AKMIL/AKPOL, sekolah kedinasan: dibuka mengikuti pengumuman.
  - Semua tanggal harus dicek ke sumber resmi tiap tahun; jangan dikodekan keras.
- Setelah ujian nyata selesai: Musim Seleksi ditutup, hadiah dibagikan, plus **survei skor asli opsional** (bahan validasi, 9.4).

### 5.2 Reset lunak yang jujur

Reset tidak mengubah θ (kemampuan tidak hilang di pergantian musim). Yang direset adalah **keyakinan**:

```
σ² ← σ² + 0,20²      (σ 0,19 → 0,28)
```

Akibatnya R turun ±2 × 0,09 × 300 ≈ **55 R (sekitar setengah divisi)** dan pulih dalam 3–5 ronde bila kemampuannya memang tetap. Selain itu: bank soal dirotasi, batas tier disesuaikan bila ambang resmi berubah, rekor duel dan Liga Padepokan direset penuh.

Trade-off: pemain MOBA terbiasa reset besar yang memberi "rasa mendaki lagi". Di sini pendakian ulang kecil; rasa baru diberikan lewat hadiah dan misi musim, bukan dengan menurunkan rank secara palsu.

### 5.3 Hadiah musim (kosmetik saja)

- **Bingkai profil** sesuai tier puncak yang dipegang ≥ 3 ronde (bukan lonjakan sesaat), syarat ≥ 20 ronde dalam musim.
- **Lencana musim** ("Panen 2027 · Bernas · SKD") di lemari lencana.
- **Gelar** dari pencapaian, bukan tier: "Penakluk Deret Angka", "Tekun 30 Pekan", "Pembedah Soal".
- **Pose/kostum pemandu** (mis. Prof. Sena bertopi caping saat musim Tanam).
- Lumbung: bingkai beranimasi ringan + nama di "Prasasti Musim" (halaman arsip juara; anak memakai nama samaran).
- Tidak ada hadiah uang, pulsa, atau barang dari rank (insentif curang, potensi masalah undian berhadiah — **cek agen hukum** bila pemilik ingin hadiah fisik untuk event).

---

## 6. Ekonomi & motivasi

### 6.1 Dua jalur yang terpisah tegas

| | **Rank (kemampuan)** | **Level Tekun (usaha)** |
|---|---|---|
| Naik karena | menjawab lebih baik dari harapan | menyelesaikan aktivitas belajar |
| Bisa turun? | ya (dengan Pematang) | tidak pernah |
| Dibandingkan dengan orang lain? | ya, dalam gelanggang yang sama | tidak di papan publik (hanya profil) |

### 6.2 XP ("Poin Tekun") dan Level Tekun 1–100

- Jawab satu butir (mode apa pun, dengan akun): 2 XP. Membuka pembahasan ≥ 5 detik: +1. Ronde/simulasi selesai: 10–40. Misi: 20–40. Ulang soal yang salah dan benar: +3 (menghargai belajar dari kesalahan).
- **Plafon harian lunak**: setelah 300 XP, XP × 0,2 (anak: 150 XP). Menghindari grinding tidak sehat; layar memberi tahu "Hari ini sudah tekun sekali, istirahat juga belajar."
- Level membuka kosmetik dasar dan pose pemandu; tidak membuka keunggulan di ranked.

### 6.3 Misi harian dan pekanan

3 misi harian dipilih dari kelemahan pemain, contoh: "Selesaikan 1 Ronde Peringkat", "Bedah 5 soal yang salah", "Latih topik terlemahmu: Silogisme (5 soal)". Satu misi pekanan ("Simulasi penuh 1×"). Misi bisa diganti 1×/hari.

### 6.4 Siram Harian (streak yang tidak menghukum)

- Dasar streak **pekanan**: target 4 dari 7 hari aktif → pekan "tersiram". Rekor = pekan beruntun. Hari kosong bukan kegagalan.
- Penghitung hari tetap tampil, dengan **2 hari jeda otomatis per pekan**.
- **Pupuk**: diperoleh dari misi (tidak bisa dibeli), menyelamatkan satu hari yang terlewat dalam 48 jam.
- Bila putus: "Rekor terbaikmu tetap 23 pekan. Mulai lagi hari ini?" — tanpa ikon sedih yang menyalahkan.
- Notifikasi: tidak ada pengingat streak pukul 21.00–06.00; untuk anak, notifikasi hanya ke akun orang tua (opsional).

### 6.5 Mata uang dan aturan etis

- Satu mata uang lunak, **Kepeng**, hanya didapat dari bermain (level, misi, musim). Dipakai untuk kosmetik dengan harga pasti.
- **Tidak ada**: mata uang berbayar, loot box/gacha (berbayar maupun gratis untuk akun anak), hadiah acak berbayar, pembelian kemudahan rank (hint di ranked, "tambah nyawa", "jimat XP"), iklan berhadiah untuk anak.
- Bila ada langganan (keputusan bisnis): hanya konten (pembahasan video, simulasi tambahan, analitik, tanpa iklan). **Kolam soal ranked terpisah dari kolam soal premium**, supaya pelanggan tidak "melihat duluan" soal ranked. Kuota Ronde Peringkat sama untuk semua.
- **Cek agen hukum**: perjudian/undian (KUHP, UU ITE), perlindungan anak di ranah digital (PP 17/2025 "PP Tunas"), data pribadi anak (UU PDP 27/2022), perlindungan konsumen untuk klaim "peluang lolos".

---

## 7. Anti-curang & integritas

### 7.1 Penilaian di server (perubahan terhadap ADR-014)

- Ronde Peringkat/Simulasi/Duel/Tryout: klien menerima **satu butir tanpa kunci**, mengirim jawaban, server menilai dan baru mengembalikan kunci + pembahasan. Butir yang sudah disajikan dihitung "terlihat" walau tidak dijawab.
- Ini butuh: akun pemain, API publik baru (ADR-014 menolak API publik — perlu **ADR-015**), sesi/cookie pemain, tabel respons.
- Latihan Bebas tetap mengirim kunci di HTML (tidak apa-apa: tidak ada rank). Soal Latihan Bebas dan soal ranked **berasal dari kolam terpisah**; soal ranked yang pensiun boleh turun ke Latihan Bebas.

### 7.2 Ancaman dan penangkal

| Ancaman | Penangkal | Sisa risiko |
|---|---|---|
| **Soal bocor/disalin** (tangkapan layar ke grup Telegram/WA) | Bank besar, batas paparan (butir dengan tingkat paparan > 20% dalam 7 hari diturunkan prioritasnya), *randomesque*, rotasi per musim, **deteksi drift**: CUSUM residu (X − P) per butir; bila kesulitan turun tajam (Δb < −0,5) → karantina otomatis. Soal generatif/isomorf untuk TIU numerik (angka diganti, struktur sama). | Tidak bisa dicegah, hanya diperpendek umurnya. Biaya terbesar: produksi soal. |
| **Bantuan AI/mesin pencari** (foto layar → chatbot) | Batas waktu per butir; pola waktu: akurasi tinggi pada soal sulit dengan waktu seragam ±15–30 dtk; perpindahan tab (Page Visibility) dicatat sebagai sinyal lemah | **Ancaman terbesar 2026 dan tidak bisa diberantas di ujian tanpa pengawas.** Karena itu rank tanpa hadiah material, dan mode diawasi (kelas) di v3. |
| **Jawaban terlalu cepat** | Waktu minimum per butir dari panjang teks (± 25 karakter/detik + 2 dtk). Tebakan cepat yang salah = salah biasa (supaya tidak bisa "lewati soal sulit tanpa risiko"); tebakan cepat yang benar = bobot update dikurangi + ditandai | Pembaca super cepat bisa salah tandai → hanya sinyal, bukan sanksi otomatis |
| **Bot** | Batas 5 ronde/hari, rate limit per akun/IP, verifikasi HP untuk papan & duel, pola waktu mekanis | Bot berbasis AI tetap mungkin; dampaknya hanya pada papan |
| **Akun ganda (smurf)** | Melawan soal → smurf tidak merugikan orang lain kecuali di duel/papan; σ tinggi akun baru membuatnya cepat terkoreksi; 1 nomor HP = 1 akun terverifikasi; graf akun–perangkat (>3 akun per perangkat → tandai) | Fingerprint perangkat punya isu privasi — **cek agen hukum (UU PDP)** |
| **Joki** (akun dimainkan orang lain — lumrah di ranked ML) | Lonjakan θ + pergantian perangkat/IP + person-fit buruk → tinjau; tidak ada hadiah material sehingga insentif rendah | Sulit dibuktikan |
| **Kolusi duel** | Menang/kalah tidak memengaruhi θ; maksimal 3 duel peringkat/hari untuk pasangan yang sama; pola satu pihak selalu menyerah → tandai | — |
| **Kolusi tryout serentak** | Klaster akun dengan urutan jawaban dan waktu identik | — |

### 7.3 Deteksi statistik (job harian)

- **Person-fit** (statistik lz*) per ronde/pekan: pola "sulit benar, mudah salah".
- **Model waktu respons** (log-normal, van der Linden): kecepatan pemain vs intensitas waktu butir; outlier ganda (cepat sekali + akurat sekali).
- **Kecocokan butir**: infit/outfit MNSQ di luar 0,7–1,3 atau korelasi butir-total < 0,15 → tinjau (sering berarti **kunci salah**). Tombol "Laporkan soal" di setiap pembahasan.
- **Drift butir** (di atas).

### 7.4 Sanksi bertahap

Tandai → disembunyikan dari papan (pemain tetap main) → R musim direset → larangan ranked 1 musim. Ada banding lewat formulir. Tidak ada pengumuman nama pelanggar.

### 7.5 Pemeriksaan sebelum Lumbung

Pemain yang akan masuk Lumbung otomatis diperiksa (person-fit, waktu, perangkat). Yang mencurigakan ditahan "dalam peninjauan" (tidak terlihat publik) sampai staf memutuskan.

---

## 8. Kebutuhan data minimum

### 8.1 Pemain

Dari simulasi rumus di atas (soal adaptif, P ≈ 0,66):

| Galat baku θ | Butir | Status |
|---|---|---|
| 0,40 | ±30 (3 ronde) | selesai penempatan, tier "sementara" |
| 0,30 | ±60 (6 ronde) | boleh naik tier |
| 0,25 | ±90 | rank stabil (±1 divisi) |
| 0,20 | ±140 | mendekati lantai |

### 8.2 Soal

- Rasch: galat baku b ≈ 1/√(N × ±0,2). N = 100 → ±0,22 logit; N = 200 → ±0,16; N = 400 → ±0,11. Rujukan praktis (Linacre): ±100 respons untuk stabil ±½ logit, ±250 untuk kalibrasi "definitif". 2PL/3PL penuh butuh 500–1.000+ respons/butir → ditunda (v3, hanya butir matang).
- **Status butir**: DRAFT → UJI COBA (tidak dinilai, sampai N ≥ 100) → HIDUP → KARANTINA → PENSIUN.

### 8.3 Ukuran bank

- Ronde hanya menyajikan soal yang belum dilihat. Pemain rajin (5 ronde/hari, 90 hari) bisa melihat 4.500 butir; realistisnya pemain aktif ±1 ronde/hari = ±900 butir/musim.
- **Minimum untuk membuka ranked satu ujian**: ±1.500 butir HIDUP dengan sebaran kesulitan merata (±200 per pita tier), mis. SKD: TWK 450, TIU 600, TKP 450. Ideal 3.000+.
- Bila soal belum-dilihat di pita kemampuan pemain habis: Ronde Peringkat dijeda untuk pemain itu ("Bank soal untuk tingkatmu habis musim ini — lanjut Simulasi/Latihan"). Jujur, dan menjadi batas alami.
- Bank saat ini (50 soal ter-commit + ratusan soal impor yang hak pakainya belum diperiksa) **jauh di bawah syarat**. Hambatan nomor satu proyek ini adalah produksi dan lisensi soal, bukan kode.

### 8.4 Cold start

1. **Kesulitan awal dari redaksi**: setiap butir diberi label mudah/sedang/sulit → b₀ = −1/0/+1, σ_b = 0,8.
2. **Sinyal anonim dari Latihan Bebas** (murah, bisa sekarang): kirim `navigator.sendBeacon` berisi (id soal, benar/salah) tanpa identitas, dibatasi laju. Memberi proporsi benar klasik → b₀ = logit(1 − p). Bias seleksi diketahui (pengunjung sukarela, kunci terlihat setelah menjawab), cukup sebagai prior.
3. **Musim 0 "Uji Gelanggang" (beta)**: semua rank berlabel "Beta", tanpa papan publik, pemain dan soal diperbarui bersamaan. Selesai bila ≥ 70% butir HIDUP punya N ≥ 100.
4. **Butir jangkar**: ±100 butir per ujian yang paling bersih dikunci b-nya setelah musim 0, menjaga skala tidak melayang antar musim.
5. Hitungan kasar: 1.500 butir × 150 respons = 225.000 respons = 22.500 ronde; dengan 1.500 pemain aktif × 1,5 ronde/hari ≈ 10 hari.

---

## 9. Perbedaan per segmen

### 9.1 Anak (SD, < 13 tahun)

- Bukan "ranked" kompetitif, melainkan **Tangga Penguasaan**: lencana per skill berbasis kriteria ("menguasai pecahan"), tier hanya naik dalam musim (tidak ada turun yang terlihat; θ tetap jujur di balik layar untuk pemilihan soal), target P ≈ 0,75.
- Tidak ada papan publik, tidak ada nama asli; nama samaran otomatis ("Tunas Kenari 482"). Papan hanya di **kelas** yang dibuat guru (kode kelas), nama sesuai kelas.
- Akun dibuat/disetujui orang tua; dasbor orang tua (waktu belajar, kemajuan), batas waktu harian, tanpa chat, tanpa pertemanan dengan orang asing, tanpa duel acak.
- Tanpa streak harian; hanya target pekanan yang lembut.
- **Cek agen hukum**: persetujuan orang tua, data anak, PP Tunas.

### 9.2 Pelajar SMP/SMA/SMK & mahasiswa

- Ranked penuh. Di bawah 18 tahun: nama samaran default, profil privat default, persetujuan orang tua sesuai hukum (cek agen hukum).
- **Liga Sekolah/Kampus** per kab/kota dan provinsi (sekolah diverifikasi lewat NPSN/akun guru); Liga Kemajuan agar sekolah daerah bisa bersaing.
- Gelanggang: TKA SD/SMP/SMA, UTBK-SNBT (per subtes dan komposit), ujian mandiri (gaya umum, **jangan memakai nama/logo PTN tanpa izin** — cek agen hukum).

### 9.3 Profesional/karier

- **Rank privat secara default**: hanya pemain yang melihat. Bisa membagikan lencana secara eksplisit (kartu gambar), bukan profil publik.
- Fitur kelompok perusahaan: atasan/HR hanya melihat **agregat** (min. 5 anggota), tidak pernah skor individu tanpa persetujuan individu per item.
- Nama ujian bermerek (TOEFL®, IELTS™, dll.) hanya dipakai secara deskriptif ("latihan gaya …"); **cek agen hukum**.
- Psikotes kepribadian (gaya DISC/MBTI-like) **tidak di-rank** — tidak ada jawaban benar; menjadikannya rank merusak kejujuran dan mengajari orang "memalsukan" kepribadian. Tes kecepatan (gaya Kraepelin/Pauli) punya skala sendiri (kecepatan, ketelitian, ketahanan), bukan θ Rasch.
- UKOM nakes: rank per profesi (perawat, bidan, farmasi…), soal harus ditinjau ahli (risiko klinis).

### 9.4 Abdi Negara: selaras ambang batas nyata

- Batas tier **Rumpun = R 1000 = di atas ambang batas dengan keyakinan ±97%** per subtes (TWK/TIU/TKP), memakai ambang resmi tahun berjalan di `practice.json` (saat ini 65/80/166).
- **Peluang Lolos Ambang** (Simulasi Penuh & profil):

```
Untuk subtes k dengan bentuk acuan (butir mewakili kisi-kisi):
  E_k(θ)   = Σ w·P_i(θ)                         # skor harapan
  Var_k    = Σ w²·P_i(1 − P_i) + (dE_k/dθ)²·σ²  # variasi hari-H + ketidakpastian θ
  Peluang_k = Φ((E_k − T_k) / √Var_k)
Peluang SKD ≈ Π Peluang_k   (anggap bebas; sebenarnya berkorelasi positif → angka ini sedikit pesimis)
```

- **Kelemahan besar yang harus diakui di layar**: kesulitan bank kita **belum terhubung** dengan kesulitan soal BKN. Sampai ada data validasi (survei skor SKD asli, sukarela, setelah ujian), tampilkan **pita kesiapan** ("Belum siap / Mendekati / Siap / Sangat siap"), bukan persen. Setelah ±300 pasangan (θ kita, skor asli), skala dikalibrasi dan persen boleh tampil dengan rentang ("62–75%").
- Selalu tulis: lolos ambang ≠ diterima (ada perangkingan formasi, SKB, dll.). AKMIL/AKPOL/kedinasan: rank hanya mencakup tes akademik/psikotes tertulis, tidak kesehatan/jasmani/wawancara.
- PPPK, BUMN (Rekrutmen Bersama), kedinasan: gelanggang masing-masing; ambang mengikuti pengumuman resmi, atau "standar redaksi" berlabel jelas bila tidak ada.

### 9.5 Pengembangan diri

- **Mode Santai default**: rating ada (untuk memilih soal yang pas), tier tersembunyi kecuali pemain menyalakan. Fokus pada Level Tekun, Siram Harian, koleksi lencana, kuis tematik (literasi keuangan, bahasa, logika).

---

## 10. Fitur sosial

- **Padepokan**: kelompok buatan pemain (maks. 50 anggota, nama dimoderasi daftar kata). **Gelanggang Sekolah/Kampus/Instansi**: kelompok terverifikasi (guru/admin instansi). Kata "padepokan" generik (tempat belajar silat); tidak memakai istilah ninja.
- **Papan regional**: provinsi dan kab/kota dari domisili yang dinyatakan pemain (ubah 1×/musim); papan baru tampil bila ≥ 30 pemain aktif; anak tidak muncul di papan regional.
- **Rival**: opsional; sistem menyarankan 3 pemain dengan R mirip dan gelanggang sama; yang dibandingkan adalah **kemajuan pekanan**, bukan skor mentah. Rival bisa disembunyikan kapan saja.
- **Bedah Ronde** (replay pembahasan): setiap ronde bisa dibuka ulang — jawabanmu, waktu per butir, kunci, pembahasan, komentar pemandu, dan perubahan R per butir ("butir ini +6 karena soalnya sulit"). Untuk duel: berdampingan setelah keduanya selesai.
- **Kartu bagikan** (WhatsApp/IG): gambar tier + kemajuan, **tanpa isi soal** (anti-bocor), nama samaran bila pemain < 18.
- **Tanpa chat bebas** di MVP–v2 (biaya moderasi, keselamatan anak). Duel memakai stiker pemandu baku ("Semangat!", "Salut!").

---

## 11. Kaitan dengan pemandu karakter

Empat pemandu ADR-014 sudah punya peran yang pas; di Gelanggang mereka menjadi **pemandu rumpun kompetensi** lintas ujian, bukan "hero" dengan kekuatan.

| Pemandu | Rumpun kompetensi (lintas segmen) | Contoh gelanggang |
|---|---|---|
| Kak Bima | Wawasan kebangsaan, sejarah, bahasa & literasi | TWK, PPKn/IPS TKA, literasi UTBK |
| Prof. Sena | Penalaran: numerik, verbal, figural, logika | TIU, Penalaran Umum/Kuantitatif UTBK, psikotes kerja (bagian kognitif) |
| Mas Tegar | Sikap, karakter, situasional | TKP, tes situasional kerja, persiapan wawancara |
| Mbak Rani | Profesi & teknis | SKB, UKOM, sertifikasi profesi |

Aturan desain:

- **Tanpa kekuatan gameplay.** Tidak ada "skill aktif" yang mengubah skor (hapus pilihan, tambah waktu) di mode ranked — itu pay-to-win terselubung dan meniru mekanik hero. Di Latihan Bebas, pemandu boleh memberi petunjuk (sudah ada `hint`).
- **Keakraban**: XP di rumpun seorang pemandu menaikkan tingkat keakraban → membuka kalimat baru, pose (file `<karakter>-<pose>.webp` sudah didukung), kostum musim. Murni kosmetik dan naratif.
- **Saran Taktik** sebelum ronde: pemandu membaca rating skill terlemah ("Silogismemu tertinggal, 2 soal di ronde ini dari sana").
- **Layar hasil**: pemandu bereaksi pada perubahan R, bukan pada menang/kalah ("Naik 30! Bukti kemampuanmu bertambah").
- **Pemandu baru per segmen** (desain orisinal, tim ilustrasi): pendamping anak yang lebih muda dan lembut untuk SD; pemandu bahasa Inggris; pemandu santai untuk pengembangan diri. Hindari pemandu baru yang memperkuat tema ninja (ikat kepala, desa, gulungan jurus).
- Nama/kalimat pemandu tetap datang dari konfigurasi site (ADR-014), jadi site lain bisa memberi nama sendiri.
- **Cek agen hukum**: kemiripan karakter ninja + nama site "Konoha" dengan waralaba anime; makin besar fitur (ranked, kosmetik, kartu bagikan), makin terlihat.

---

## 12. Rencana teknis bertahap

### 12.1 MVP — "Musim Uji Gelanggang SKD"

Lingkup:

- Satu gelanggang: **SKD CPNS** (TWK/TIU/TKP), satu site.
- Akun pemain: tabel **`learners`** terpisah dari `users` (staf). Login tanpa password: tautan email sekali pakai atau Google (OTP WhatsApp berbiaya → v2). Cookie sesi terenkripsi seperti admin, tetapi **tabel sesi di DB** (pemain jauh lebih banyak; pembatas di memori ADR-012 cukup selama satu replika).
- **ADR-015** baru: API publik `/api/arena/*` (mulai ronde, ambil butir, kirim jawaban, akhiri ronde, profil). Rate limit per akun + IP.
- Penilaian dan update Elo-Rasch di server (TypeScript murni di `packages/core/src/arena/`, mudah dites seperti `engine.ts`).
- Status butir + kolom kalibrasi; butir uji coba; batas harian; rank "Beta" tanpa papan publik; Level Tekun dasar; Bedah Ronde.
- Beacon anonim dari Latihan Bebas untuk b₀.
- Payload: satu butir ±1–3 KB gzip, satu ronde ±20–30 KB termasuk pembahasan — lebih hemat kuota daripada halaman arena sekarang (±120 KB HTML).

### 12.2 v2 — "Musim pertama resmi"

- Papan Lumbung (nasional/provinsi/kab-kota) sebagai *materialized view* yang di-refresh tiap 5 menit.
- Simulasi Penuh + pita kesiapan → Peluang Lolos setelah validasi; Tryout Akbar mingguan.
- Gelanggang kedua & ketiga (UTBK-SNBT, TKA SMA), rating skill + warm start.
- Padepokan & Gelanggang Sekolah, Liga Kemajuan, Adu Cepat asinkron, misi, Siram Harian, Kepeng & kosmetik.
- Job anti-curang harian (person-fit, waktu, drift, klaster), alur karantina & banding; layar admin tinjau soal (ADR-014 mencatat belum ada).
- Persetujuan orang tua + mode anak; verifikasi HP untuk papan.
- Partisi tabel respons per bulan.

### 12.3 v3

- Duel real-time WebSocket (Nitro/crossws), kemungkinan butuh replika kedua → penyimpanan sesi/pembatas bersama (Redis/PG).
- Mode kelas diawasi (guru membuka sesi berkode di kelas) — satu-satunya ranked yang bisa diberi bobot "resmi" untuk sekolah.
- 2PL untuk butir matang (N ≥ 1.000), Q-matrix multi-skill, soal generatif TIU, model kecepatan-akurasi.
- Validasi prediktif tahunan terhadap skor ujian nyata; publikasi metodologi.

### 12.4 Skema tabel inti (ringkas, Drizzle/PG)

```
learners          id uuid pk, site_id, email (unik per site, nullable bila anak via orang tua),
                  display_name, pseudonym, birth_year smallint, segment text,
                  province_code, regency_code, guardian_id → learners?, privacy jsonb,
                  phone_verified_at, status, created_at
learner_sessions  id, learner_id, token_hash, expires_at, created_at
exams             id, site_id, code ('skd-cpns'), segment, title, blueprint jsonb (proporsi skill/topik),
                  standard jsonb (ambang per subtes + sumber + tahun), status
skills            id, site_id, code ('tiu-deret'), title, parent_id
practice_questions  (tambah kolom) exam_id, skill_id, pool ('free'|'ranked'|'tryout'),
                  calib_status ('DRAFT'|'PRETEST'|'LIVE'|'QUARANTINE'|'RETIRED'),
                  b real, b_sigma real, n_responses int, is_anchor bool, exposure_7d int,
                  author_difficulty smallint, rights_checked_at
seasons           id, site_id, code ('2027-tanam'), kind ('regular'|'selection'), exam_id null,
                  starts_at, ends_at, tier_bounds jsonb, reset_sigma real
ratings           learner_id, scope ('exam'|'skill'), scope_id, season_id,
                  theta real, sigma real, n int, r_display int, tier smallint, division smallint,
                  peak_r int, frozen_r int, updated_at      pk(learner_id, scope, scope_id, season_id)
rounds            id, learner_id, exam_id, season_id, mode ('ranked'|'sim'|'duel'|'tryout'),
                  status ('OPEN'|'DONE'|'ABANDONED'), started_at, ended_at,
                  theta_before, theta_after, r_before, r_after, flags jsonb
responses         id, round_id, learner_id, question_id, served_at, answered_at, rt_client_ms,
                  choice smallint null, score real, p_expected real, rated bool, flags smallint
                  (partisi per bulan; indeks unik (learner_id, question_id) untuk "sudah dilihat")
xp_ledger         id, learner_id, amount, reason, ref_id, created_at
season_results    learner_id, season_id, exam_id, peak_tier, peak_r, final_r, rank_national, rewards jsonb
groups / group_members  (v2)  duels (v2)  integrity_flags (v2)
```

Catatan kinerja (1 VPS): satu jawaban = 1 insert `responses` + update `ratings` (2 baris: ujian & skill). **Parameter soal tidak diupdate per jawaban** (baris panas, kunci baris berebut); job tiap 5 menit memproses respons baru per butir. 10.000 pemain harian × 30 butir ≈ 300.000 request/hari ≈ 3–4/detik rata-rata, puncak ±40/detik: aman untuk Nitro + PG di 2 vCPU. Respons ±150 byte/baris → ±50 MB/bulan per sejuta respons plus indeks.

---

## 13. Kelemahan rancangan ini & trade-off

1. **Ujian tanpa pengawas tidak bisa bebas curang**, terutama terhadap bantuan AI. Rank hanya sejujur pemainnya. Mitigasi: tanpa hadiah material, deteksi statistik, mode kelas diawasi. Bila pemilik ingin hadiah besar untuk Tryout Akbar, desain ini tidak cukup.
2. **Rasch adalah penyederhanaan.** Daya beda dianggap sama; c tetap 0,2 hanya pendekatan; TKP (pilihan berbobot berdasar perkiraan redaksi, **bukan kunci resmi BKN**) dipaksa ke skala 0–1 dan validitasnya paling lemah — label "perkiraan" harus ikut ke rank TKP. Soal berbasis bacaan (UTBK literasi) melanggar independensi lokal → maksimal 2 butir per bacaan per ronde.
3. **Skor konservatif (θ − 2σ) membuat awal terasa lambat** dan angka "Tunas" bisa mengecewakan orang yang sebenarnya sudah di ambang. Mitigasi: status penempatan, pesan pemandu yang menjelaskan "bukti". Trade-off sadar: lebih baik meremehkan daripada memberi rasa aman palsu menjelang SKD.
4. **Bank soal adalah hambatan utama** (ribuan butir per ujian, hak pakai, peninjauan ahli). Kode bisa siap jauh sebelum bank siap. Tanpa bank cukup, ranked akan cepat kehabisan soal atau mengulang soal (dan rank berubah jadi ukuran hafalan).
5. **Akun menambah gesekan** dan menjauhkan sebagian pengunjung SEO. Karena itu Latihan Bebas tanpa akun dipertahankan sebagai corong.
6. **Batas tier berbasis kriteria** membuat sebaran tier berbeda antar ujian (mis. 40% peserta SKD bisa "Rumpun" bila banknya mudah). Alternatif norma (persentil) lebih "game" tapi kehilangan makna "di atas ambang". Saya memilih kriteria untuk abdi negara dan norma (persentil musim lalu) untuk ujian tanpa ambang resmi — konsisten di dalam gelanggang, tidak antar gelanggang.
7. **Peluang Lolos bisa disalahpahami sebagai jaminan** dan belum tervalidasi terhadap soal resmi. Tampilkan pita dulu, persen setelah validasi; selalu berlabel perkiraan (**cek agen hukum: klaim pemasaran**).
8. **Waktu jawab tidak dipakai di rank** → TIU yang sangat bergantung kecepatan sedikit terlalu murah hati. Dipilih demi keadilan jaringan/HP.
9. **Reset lunak kecil** terasa kurang "segar" dibanding MOBA; rasa baru harus datang dari konten musim.
10. **Adaptif P ≈ 0,65 berarti pemain salah ±1/3 soal** — bisa terasa berat; untuk anak 0,75, untuk Mode Santai 0,8 (dengan informasi lebih rendah, rank lebih lambat stabil).
11. **Gamifikasi dapat menggeser motivasi** dari belajar ke angka. Penangkal: XP untuk membedah soal, Liga Kemajuan, pemandu yang menekankan proses; tetapi ini tetap risiko perilaku yang perlu diamati (retensi vs nilai nyata).
12. **Fingerprint perangkat, verifikasi HP, domisili, tahun lahir** = data pribadi; minimalkan dan tanyakan agen hukum sebelum dikumpulkan.
13. **Satu replika VPS** membatasi duel real-time dan papan sangat ramai; v3 butuh penyimpanan bersama.

### Daftar untuk agen hukum (ringkas)

Merek nama tier/fitur (PDKI); asosiasi tema ninja + "Konoha" + ranked; TrueSkill (merek/paten, bila dipakai); nama ujian bermerek (TOEFL, IELTS, nama PTN, BKN/logo instansi); undian/perjudian & larangan loot box; PP Tunas + UU PDP (anak, persetujuan orang tua, fingerprint, lokasi); klaim "peluang lolos" (perlindungan konsumen); hak pakai soal impor dan soal bocoran pihak lain; hadiah fisik event; pengungkapan butir uji coba tidak dinilai di syarat & ketentuan.
