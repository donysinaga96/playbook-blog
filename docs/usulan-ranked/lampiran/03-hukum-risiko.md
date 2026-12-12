# 03 — Hukum & Risiko: Arena Latihan Soal "Ranked" (HKI dan regulasi digital Indonesia)

Disusun: 12 Desember 2026 · Peran: Agen Hukum & Risiko
Penting: ini analisis risiko, **bukan nasihat hukum**. Saya bukan advokat atau konsultan HKI terdaftar. Bagian bertanda **[KONSULTASI]** sebaiknya diperiksa konsultan KI terdaftar di DJKI atau advokat sebelum diputuskan.

Penanda:
- **[V]** TERVERIFIKASI: dicek ke sumber web hari ini (URL disertakan).
- **[UU]** teks UU yang sudah umum diketahui, belum saya buka satu per satu hari ini. Cek ke JDIH sebelum dikutip.
- **[P]** PERKIRAAN/penilaian saya, belum ada sumber primer.

Konteks repo yang dibaca: `docs/adr/014-arena-latihan-soal.md`, `design-system/berita-konoha/pages/latihan-cpns.md`, gambar pemandu `templates/base/src/components/practice/guides/*.webp` (Bima, Sena, Tegar, Rani).

---

## 0. Ringkasan eksekutif (5 keputusan paling penting)

1. **Nama "Konoha" + ninja chibi berikat kepala pelat logam adalah risiko HKI terbesar**, lebih besar dari semua hal soal Dota/MLBB. Gugatan besok pagi memang tidak mungkin terjadi, tetapi: (a) merek "Berita Konoha" sulit didaftarkan dan sulit dipertahankan, (b) aset ranked yang dibangun di atas nama ini bisa harus diganti nama ketika nilainya sudah besar, (c) toko aplikasi, jaringan iklan, dan due diligence investor menilai asosiasi Naruto. **Putuskan sebelum ranked diluncurkan**: produk ranked memakai merek baru yang orisinal dan bisa didaftarkan, dan ikat kepala didesain ulang. [P] [KONSULTASI]
2. **Mekanik ranked boleh ditiru, ekspresinya tidak.** Rank, tier, divisi, bintang, musim, MMR, dan matchmaking adalah ide/sistem/metode (Pasal 41 huruf b UU 28/2014 [V]). Nama tier khas (urutan "Mythic → Mythical Honor → Mythical Glory → Mythical Immortal", urutan medali Dota "Herald…Immortal"), ikon, art, suara announcer, dan musik **jangan** ditiru. Pakai nama tier orisinal bertema Indonesia.
3. **Soal: tulis sendiri.** Jangan impor soal "bocoran"/FR CPNS, soal bimbel, atau soal dari buku tanpa izin tertulis. Soal SKD bersifat rahasia (Peraturan BKN 5/2024 [V]), dan soal buku/bimbel dilindungi hak cipta. ADR-014 sudah benar: soal pihak ketiga diimpor sebagai DRAFT. Jadikan itu gerbang wajib, dan catat sumber per soal.
4. **Pengguna anak mengubah segalanya.** Wajib ada persetujuan orang tua (UU PDP Pasal 25 [V]), PP 33/2026 berlaku **16 Januari 2027** [V], PP Tunas (PP 17/2025) sudah berlaku dengan larangan profiling anak dan iklan terpersonalisasi untuk anak [V]. Leaderboard anak harus anonim secara default, tanpa chat bebas, tanpa lokasi.
5. **Monetisasi: tanpa loot box berbayar, tanpa turnamen berbayar berhadiah uang.** Keduanya mendekati unsur perjudian (UU ITE Pasal 27 ayat (2) jo. Pasal 45 ayat (3), ancaman pidana maksimal 10 tahun; KUHP baru Pasal 426 [V]). Daftarkan PSE Lingkup Privat sebelum fitur akun dan langganan diluncurkan [V].

---

## 1. Apa yang BOLEH diambil dari Dota 2 dan Mobile Legends

### 1.1 Prinsip hukum

- **Pasal 41 UU 28/2014** [V]: tidak dilindungi hak cipta antara lain "setiap ide, prosedur, sistem, metode, konsep, prinsip, temuan atau data walaupun telah diungkapkan, dinyatakan, digambarkan, dijelaskan, atau digabungkan dalam sebuah Ciptaan". Sumber: https://id.wikisource.org/wiki/Halaman:UU_28_2014.pdf/20
  → Sistem peringkat berjenjang, divisi I–V, bintang per divisi, poin naik/turun, musim, reset musim, MMR/Elo/Glicko, matchmaking berdasarkan skor, perlindungan turun rank, dan hadiah akhir musim adalah **sistem/metode**, jadi bebas dipakai.
- Yang dilindungi adalah **ekspresi**: nama dan logo (merek, UU 20/2016), ikon rank, ilustrasi, animasi, efek suara, suara announcer, musik, teks khas, dan tata letak layar yang sangat spesifik (hak cipta, Pasal 40 UU 28/2014: karya seni rupa, permainan video, dan lain-lain [UU]).
- Preseden yang relevan [V]:
  - Riot/Tencent vs Moonton (MLBB dituduh meniru League of Legends): pengadilan Tiongkok menghukum Moonton membayar ±19,4 juta yuan pada 2018, lalu sengketa diselesaikan damai sekitar 2024. Yang dipersoalkan adalah **kemiripan konten dan aset** (hero, peta, materi promosi), bukan genre MOBA atau sistem rank. https://gamedeveloper.com/game-platforms/tencent-awarded-2-9m-in-case-against-dev-of-alleged-i-league-of-legends-i-clone · https://www.techdirt.com/tag/mobile-legends/
  - Valve vs Blizzard soal merek "DOTA" (2012): Valve memegang merek komersial "DOTA". Pelajaran: **nama** dalam genre ini dijaga ketat walau mekaniknya milik bersama. https://www.pcgamer.com/blizzard-and-valve-make-nice-over-dota-trademark
- Indonesia tidak mengenal "passing off" sebagai gugatan tersendiri. Pemilik merek terdaftar menggugat lewat UU Merek (Pasal 83: ganti rugi dan penghentian; Pasal 100: pidana), sedangkan pihak tanpa merek terdaftar memakai perbuatan melawan hukum (Pasal 1365 KUHPerdata) atau dalil persaingan curang. Merek terkenal mendapat perlindungan tambahan (Pasal 21 ayat (1) huruf b–c) [UU]. Risiko "meniru trade dress" muncul bila **kombinasi** nama tier, ikon, warna, dan animasi membuat orang mengira ada afiliasi.

### 1.2 Status merek nama tier (hasil cek)

| Istilah | Asal | Cek merek | Catatan |
|---|---|---|---|
| Warrior, Elite, Master, Grandmaster, Epic, Legend, Mythic, Mythical Honor, Mythical Glory, Mythical Immortal | Urutan rank MLBB [V] https://www.oneesports.gg/mobile-legends/mobile-legends-ranks/ | Tidak ditemukan pendaftaran "MYTHICAL GLORY" di hasil pencarian USPTO/Justia [V: negatif, tidak konklusif]. PDKI tidak bisa ditelusuri otomatis (halaman butuh JavaScript). | Kata Inggris umum satu per satu. **Urutan dan gabungan** "Mythical Glory/Honor/Immortal" khas MLBB. |
| Herald, Guardian, Crusader, Archon, Legend, Ancient, Divine, Immortal | Urutan medali Dota 2 [P: pengetahuan umum] | Tidak dicek per kata. | "Ancient" juga nama bangunan inti di Dota. Urutan lengkapnya khas Dota. |
| BATTLE PASS | Istilah industri | **Ada pendaftaran USPTO atas nama Epic Games** (Reg. 7383604, 14 Mei 2024, kata + unsur desain) [V] https://markinton.com/trademark/battle-pass-88828468 | Lihat §2. |
| DOTA | Valve | Merek komersial Valve [V] (sumber di atas) | Jangan dipakai sebagai nama fitur, misalnya "mode Dota". |
| MOBILE LEGENDS, MOONTON | Moonton | Ada di USPTO [V] https://trademarks.justia.com/owners/shanghai-moonton-technology-co-ltd-4280355 | Hanya boleh disebut secara deskriptif di teks pembanding, tidak di UI/merek. |

### 1.3 Daftar AMAN / HATI-HATI / HINDARI

**AMAN** (ide/metode/kata umum)
- Sistem rank berjenjang, divisi (I–V), bintang, poin rank, MMR/rating tersembunyi, matchmaking, musim dan reset musim, perlindungan rank, hadiah akhir musim, leaderboard, streak, placement match, "promosi/degradasi".
- Kata generik satu-satu: Perunggu/Perak/Emas/Platinum/Berlian (Bronze…Diamond dipakai puluhan game), "Master", "Legenda", "Juara".
- Pola visual umum: lencana berbentuk perisai/bintang, warna logam, angka divisi Romawi. Bentuknya harus digambar sendiri.

**HATI-HATI** (boleh dengan syarat)
- Kata tunggal "Mythic", "Immortal", "Epic", "Legend", "Grandmaster", "Divine", "Ancient": boleh sebagai kata biasa, tetapi **jangan** dalam urutan yang sama dengan salah satu game, dan jangan dengan ikon mirip.
- Istilah streak "Double/Triple", "Savage", "Maniac", "Rampage", "Godlike": kata pendeknya umum, tetapi **rangkaian** "Double Kill → Triple Kill → Maniac → Savage" khas MLBB dan "Rampage/Godlike" khas Dota (asalnya Unreal Tournament). Rekaman suaranya pasti dilindungi. Buat istilah sendiri, misalnya "Beruntun 3", "Tak Terbendung", "Sempurna!".
- Menyebut "seperti MLBB" di materi pemasaran: boleh sebagai pembanding faktual, tetapi tanpa logo dan tanpa kesan didukung atau berafiliasi.
- Nama pangkat militer/polisi (Letnan, Kapten, Jenderal, Bhayangkara) sebagai nama tier untuk jalur AKMIL/AKPOL: tidak terlarang secara tegas [P], tetapi bisa memberi kesan afiliasi dengan TNI/Polri. Lebih aman dihindari.

**HINDARI**
- Urutan tier persis "Mythic/Mythical Honor/Mythical Glory/Mythical Immortal" atau "Herald…Immortal".
- Ikon rank, bingkai, efek "rank-up", font, warna khas, musik, efek suara, atau suara announcer yang ditiru atau di-trace dari game tersebut.
- Kata "Dota", "Mobile Legends", "MLBB", "Moonton", "Valve", nama hero, dan nama item sebagai nama fitur atau merek.
- "Battle Pass" sebagai nama produk. Pakai "Pass Musim", "Jalur Musim", atau "Kartu Musim".

**Rekomendasi nama tier** [P]: tema orisinal Indonesia yang bisa didaftarkan, misalnya bertema perjalanan atau alam Nusantara. Hindari kata "Tunas" karena itu nama populer PP 17/2025. Satu set nama yang unik dan konsisten bisa didaftarkan sebagai merek seri, dan itu aset.

---

## 2. Generik atau tidak: "ranked", "MMR", "season", "rank", "tier", "leaderboard", "battle pass"

| Istilah | Status | Alasan |
|---|---|---|
| rank / ranked / peringkat | **Generik** [P] | Kata kamus. Dalam bahasa game artinya "mode berperingkat". Tidak bisa dimonopoli (bandingkan Pasal 20 huruf e–f UU Merek: tidak punya daya pembeda / nama umum [V: hukumonline, lihat §8]). |
| tier, divisi, bintang | **Generik** [P] | Kata umum. |
| season / musim | **Generik** [P] | Dipakai olahraga dan TV jauh sebelum game. |
| MMR (matchmaking rating) | **Generik/deskriptif** [P] | Istilah teknis yang lazim. Elo dan Glicko adalah metode publik. |
| leaderboard / papan peringkat | **Generik** [P] | |
| battle pass | **Hati-hati** | Sudah jadi istilah industri, tetapi **Epic Games memegang pendaftaran USPTO "BATTLE PASS"** (kata + desain) [V]. Status di Indonesia belum dicek [KONSULTASI: cek PDKI]. Risiko praktisnya kecil bila dipakai deskriptif, tetapi nama lokal lebih aman. |

Catatan: "generik" artinya tidak bisa kita daftarkan dan tidak bisa dimonopoli orang lain. Jadi jangan mendaftarkan "Ranked CPNS" sebagai merek inti. Gabungkan dengan unsur pembeda.

---

## 3. RISIKO TERBESAR: "Berita Konoha" + ninja berikat kepala pelat logam

### 3.1 Fakta

- "Konoha" (木の葉) secara harfiah berarti "dedaunan" dalam bahasa Jepang. Namun bagi publik Indonesia, kata ini **hampir pasti** dibaca sebagai Konohagakure, desa ninja di Naruto (Masashi Kishimoto/Shueisha). Lebih dari itu, "Konoha" adalah **julukan satir warganet untuk Indonesia** yang asalnya dari Naruto [V] https://en.tempo.co/amp/1815556/the-reasons-why-indonesian-netizens-call-their-country-konoha · https://news.detik.com/berita/d-3494202/jokowi-optimis-bikin-indonesia-sedamai-konoha-yang-dipimpin-naruto
- Shueisha menurut satu firma hukum memiliki sekitar 240 pendaftaran/permohonan merek "NARUTO" di 32 wilayah [V, angka perkiraan sumber] https://www.marks-clerk.com/insights/articles/believe-it-registered-trade-marks-play-a-key-role-in-merchandising-and-enforcement-for-anime-brand-owners/ . Di AS, NARUTO terdaftar antara lain di kelas 9, 16, 28, **41** (pendidikan dan hiburan) [V] https://trademark.justia.com/781/77/naruto-78177865.html
- **Belum terverifikasi**: apakah "NARUTO" atau "KONOHA" terdaftar di Indonesia (PDKI tidak bisa ditelusuri otomatis). Ada permohonan "KONOHA" di USPTO (serial 97512042) yang pemiliknya tidak terlihat [V] https://trademarks.justia.com/975/12/konoha-97512042.html → **[KONSULTASI] wajib cek manual di https://pdki-indonesia.dgip.go.id** untuk "KONOHA", "NARUTO", "HOKAGE", pemohon "Shueisha", kelas 9/35/41/42.
- Pemegang hak Naruto aktif menegakkan haknya, sejauh ini terutama terhadap merchandise palsu (misalnya gugatan TV Tokyo terhadap 301 penjual) [V] https://animecorner.me/naruto-lawsuit-tv-tokyo-up-to-4-7-million-in-damages-counterfeit-copyright-trademark-infringement/
- Desain pemandu saat ini (saya lihat file WebP-nya): keempatnya memakai **ikat kepala kain biru tua dengan pelat logam berukir lambang di dahi**. Ini elemen visual paling ikonik Naruto (hitai-ate). Bima berambut cokelat **jabrik** dengan baju hijau, Tegar berambut hitam **jabrik**. Design doc sendiri sudah melarang meniru "bentuk rambut, warna baju, lambang desa". Lambangnya memang orisinal (bintang empat sudut), tetapi **bentuk rambut jabrik dan ikat kepala berpelat** tetap mengarah ke Naruto. Kombinasi nama "Konoha" dan ninja berpelat dahi membuat asosiasinya **kuat dan disengaja di mata awam**.

### 3.2 Penilaian jujur

| Aspek | Penilaian |
|---|---|
| Pelanggaran hak cipta karakter | **Rendah–sedang** [P]. Karakter chibi kita tidak menyalin tokoh tertentu. Hitai-ate juga benda historis (pelindung dahi), jadi idenya tidak dilindungi (Pasal 41). Namun gabungan rambut jabrik, ikat kepala biru berpelat, dan konteks "Konoha" membuat klaim "turunan" lebih masuk akal daripada bila berdiri sendiri. |
| Gugatan merek oleh Shueisha | **Rendah saat ini, naik seiring skala** [P]. Bila "KONOHA" tidak terdaftar di Indonesia, dasar gugatannya lemah. Bila "NARUTO" terdaftar di kelas 41, mereka masih bisa memakai dalil membonceng ketenaran. |
| **Kita gagal mendaftarkan merek sendiri** | **Sedang–tinggi** [P]. Permohonan "BERITA KONOHA" atau "KONOHA" di kelas 41 bisa ditolak pemeriksa berdasarkan **Pasal 21 ayat (3) UU 20/2016 (iktikad tidak baik: meniru/membonceng merek pihak lain)** [V: hukumonline/jurnal, lihat §8], atau dibatalkan kemudian lewat gugatan pembatalan yang **tanpa batas waktu bila ada iktikad tidak baik** (Pasal 77 ayat (2)) [UU]. Tanpa merek terdaftar, kita **tidak punya hak eksklusif** untuk melawan peniru. |
| Gangguan platform | **Sedang** [P]. Google Play dan App Store bisa menurunkan aplikasi atas aduan HKI. Jaringan iklan bisa menolak. Investor atau calon pembeli akan menandainya saat due diligence. |
| Konotasi satir | **Sedang** [P]. "Konoha = Indonesia (satir)" kurang cocok untuk produk yang membidik **abdi negara dan anak sekolah**, mitra lembaga, atau sponsor BUMN. |
| Dampak bila terjadi saat produk sudah besar | **Tinggi**: ganti nama + domain = kehilangan SEO, brand recall, dan biaya ulang aset. |

**Kesimpulan**: risiko hukum langsung saat ini kecil, tetapi risiko **aset** besar dan tumbuh setiap hari. Waktu termurah untuk berganti adalah **sebelum** fitur ranked, akun, dan merek tier diluncurkan.

### 3.3 Opsi mitigasi (urut dari paling aman)

| Opsi | Isi | Plus | Minus |
|---|---|---|---|
| **A. Rebrand total** (disarankan bila produk latihan soal adalah masa depan situs) | Nama baru orisinal yang bisa didaftarkan, domain baru, redirect 301 dari beritakonoha.id, ajukan merek **sebelum** diumumkan. | Bersih, aset bisa didaftarkan, siap investor. | Biaya migrasi SEO dan kehilangan brand lama. |
| **B. Sub-brand terpisah untuk ranked** (minimum yang saya rekomendasikan) | "Berita Konoha" tetap sebagai blog berita untuk sementara. Arena ranked diluncurkan dengan **merek baru** di domain/subdomain sendiri yang kelak bisa dipisah. | Aset utama (ranked, akun, tier) lahir bersih. | Dua merek. Asosiasi lama tetap ada selama satu atap. |
| **C. Pertahankan nama, kurangi asosiasi** | Desain ulang pemandu, tanpa klaim Naruto, ajukan merek dengan risiko ditolak. | Murah. | Risiko utama (merek tidak bisa didaftar) tetap ada. **Tidak disarankan** untuk aset jangka panjang. |

**Desain ulang ikat kepala** (berlaku untuk semua opsi):
- Ganti pelat logam di dahi dengan **iket/udeng bermotif batik** (iket Sunda, udeng Bali, destar Melayu) atau ikat kepala kain polos dengan **pin/lencana kecil di samping**, bukan pelat di tengah dahi.
- Hilangkan rambut jabrik bergaya anime shonen. Pilih rambut yang lebih realistis/beragam.
- Pertimbangkan tema "pendekar/silat Nusantara" atau "pelajar/abdi negara" ketimbang "ninja". Ninja sendiri generik, tetapi dalam konteks ini memperkuat asosiasi.
- Setelah final, catat sebagai ciptaan di DJKI (§8).

**Langkah segera** [KONSULTASI]: (1) cek PDKI untuk KONOHA/NARUTO/HOKAGE dan calon nama baru, (2) minta pendapat tertulis konsultan KI soal peluang "BERITA KONOHA" terdaftar di kelas 41, (3) putuskan opsi A/B sebelum sprint ranked.

---

## 4. Hak cipta SOAL

| Sumber soal | Status | Rekomendasi |
|---|---|---|
| **Soal asli SKD CPNS (BKN/CAT)** | Bersifat **rahasia**. Peserta yang menyebarkan soal SKD bisa didiskualifikasi menurut Peraturan BKN 5/2024 [V] https://www.kompas.tv/ekonomi/549219/resmi-dari-bkn-berikut-sanksi-jika-menyebarkan-soal-tes-skd-cpns-2024 . Ada ancaman pidana umum terkait kerahasiaan (dasar pasalnya tidak jelas di sumber media) [V, lemah] https://tirto.id/apa-itu-fr-cpns-danadakah-sanksi-bagi-penyebarnya-g4XH | **Jangan pakai.** Termasuk "FR (field report)" yang ditulis ulang dari ingatan peserta: tetap turunan dari bahan rahasia dan berisiko reputasi. |
| **Soal yang dipublikasikan resmi** (contoh soal/kisi-kisi di situs BKN, SNPMB, Kemendikdasmen untuk TKA) | Pasal 43 huruf b UU 28/2014 [V]: penggandaan karya yang dilaksanakan oleh/atas nama pemerintah **tidak dianggap pelanggaran**, kecuali dinyatakan dilindungi oleh peraturan, oleh pernyataan pada ciptaannya, atau saat ciptaan itu diumumkan. Sumber: https://id.wikisource.org/wiki/Halaman:UU_28_2014.pdf/21 | **Boleh dirujuk** dengan sebut sumber lengkap. Cek dulu catatan "hak cipta dilindungi" pada dokumen. SNPMB dikelola konsorsium/BPPP; status "pemerintah"-nya perlu dicek [KONSULTASI]. Lebih aman: **tulis soal baru berdasarkan kisi-kisi**, jangan menyalin. |
| Peraturan perundang-undangan (bahan TWK/SKB) | **Tidak ada hak cipta** (Pasal 42) [V] | Bebas dikutip. Bagus untuk pembahasan. |
| **Buku latihan, bimbel, aplikasi lain** | Dilindungi (karya tulis + kompilasi) [UU]. Hukumonline: soal dari buku/karya orang lain perlu izin [V] https://www.hukumonline.com/klinik/a/hukumnya-unggah-contoh-soal-ujian-di-iwebsite-i-lt5bc61c8da802f/ . Pidana komersial: Pasal 113 ayat (3), maksimal 4 tahun dan/atau Rp1 miliar; delik aduan (Pasal 120) [UU] | **Jangan impor tanpa lisensi tertulis.** Parafrase ringan tetap berisiko bila struktur, angka, dan pilihan jawabannya sama. |
| **Soal dari "Drive"** (ADR-014: "soal dari Drive membuat banknya ratusan") | **Asal tidak jelas** [P] | Audit asal setiap file. Tanpa bukti lisensi, soal tetap **DRAFT** dan tidak diterbitkan. |
| **Soal buatan AI** | DJKI: karya **murni AI tidak dicatatkan**. Karya dengan kontribusi manusia yang signifikan bisa dilindungi atas nama manusia [V] https://rri.co.id/nasional/2792823/mengenal-hak-cipta-karya-yang-dibuat-dengan-bantuan-ai | Pakai AI sebagai **draf**, lalu redaksi manusia menyunting, memverifikasi, dan mencatat kontribusinya. Cek kemiripan terhadap soal populer (AI bisa "menghafal" soal bimbel). Tandai `origin: ai-assisted` di data. |
| Pengguna mengirim soal (UGC) | Hak tetap milik pengirim kecuali ada lisensi di S&K | S&K wajib memuat lisensi + jaminan "karya sendiri" + jalur takedown. |

**Kebijakan aman yang disarankan**
1. Setiap soal punya metadata: `source_type` (orisinal / adaptasi resmi publik / lisensi / ai-assisted), `source_ref` (URL/dokumen kisi-kisi), `author`, `reviewed_by`, `license_doc`. Tanpa `source_type` yang valid → tidak bisa `PUBLISHED`.
2. Tulis soal **orisinal** yang mengikuti **kisi-kisi resmi publik** (materi, bukan kalimat soal).
3. Label di halaman: "Soal latihan disusun redaksi berdasarkan kisi-kisi publik; bukan soal ujian resmi." ADR-014 sudah menyebut nilai TKP sebagai perkiraan; pertahankan.
4. **Prosedur takedown**: email/form aduan HKI, respons ≤ 2×24 jam, soal diarsipkan (`ARCHIVED`) selama diperiksa, log aduan.
5. Uji kemiripan berkala (deteksi duplikasi teks) terhadap sumber pihak ketiga yang diketahui.

---

## 5. Nama & logo instansi

- **Logo** BKN, KemenPANRB, Kementerian BUMN, TNI/Akmil, Polri/Akpol, SNPMB, Kemendikdasmen: **jangan dipakai** di UI, ikon tes, sampul, atau iklan. Dasarnya: risiko kesan afiliasi/menyesatkan (UU PK), Pasal 21 ayat (2) huruf b–c UU Merek (lambang lembaga nasional dan cap resmi tidak bisa dijadikan merek tanpa izin) [V: ringkasan hukumonline/jurnal], dan untuk lambang TNI/Polri ada aturan internal penggunaan atribut [P].
- **Nama** instansi dan ujian boleh dipakai secara **deskriptif** ("Latihan SKD CPNS", "Persiapan UTBK") [P], karena itu deskripsi faktual.
- **Disclaimer wajib** di setiap halaman latihan dan di footer: "Berita Konoha [atau merek baru] adalah layanan independen dan tidak berafiliasi dengan BKN, KemenPANRB, SNPMB, Kemendikdasmen, TNI, Polri, atau instansi mana pun. Soal adalah latihan, bukan soal ujian resmi. Informasi resmi: [tautan situs instansi]."
- **Larangan klaim**: "resmi", "bocoran", "kisi-kisi asli 2027", "dijamin lolos", "pasti lulus", "soal yang keluar", "kerja sama dengan BKN".
  - UU 8/1999 Perlindungan Konsumen: Pasal 9 (menawarkan jasa seolah-olah punya persetujuan/afiliasi, atau menjanjikan sesuatu yang belum pasti), Pasal 10 (pernyataan menyesatkan), Pasal 17 (iklan menyesatkan); pidana Pasal 62 maksimal 5 tahun atau Rp2 miliar [UU].
  - UU ITE Pasal 28 ayat (1) (versi UU 1/2024): pemberitahuan bohong yang menimbulkan kerugian materiel bagi konsumen [UU].
  - BKN dan Setkab berulang kali memperingatkan penipuan berkedok "simulasi soal" dan "bocoran" [V] https://setkab.go.id/termasuk-simulasi-soal-bkn-banyak-modus-penipuan-jelang-penerimaan-cpns/ → klaim seperti itu juga merusak reputasi.
- "Ambang batas resmi" (misalnya TWK 65): boleh dikutip sebagai fakta dari peraturan, dengan sumber dan tahun (sudah dilakukan ADR-014).

---

## 6. Data pribadi & anak

### 6.1 Kerangka (status per Desember 2026)

| Aturan | Status | Inti untuk produk ini |
|---|---|---|
| **UU 27/2022 (PDP)** | Berlaku penuh sejak Oktober 2024 [UU] | **Pasal 25**: pemrosesan data anak diselenggarakan secara khusus dan **wajib mendapat persetujuan orang tua/wali** [V] https://id.wikisource.org/wiki/Halaman:UU_Nomor_27_Tahun_2022_Tentang_Perlindungan_Data_Pribadi.pdf/13 . Data anak termasuk **data spesifik** (Pasal 4 ayat (2)) [UU]. Hak menghapus dan menarik persetujuan (Pasal 8–9) [UU]. Notifikasi kegagalan pelindungan 3×24 jam (Pasal 46) [UU]. DPO (Pasal 53) [UU]. |
| **PP 33/2026** (pelaksana UU PDP) | Ditetapkan 16 Juli 2026, **berlaku 16 Januari 2027** [V] https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi | DPO wajib bila **salah satu** syarat Pasal 53 terpenuhi (setelah Putusan MK 151/PUU-XXII/2024). Notifikasi 3×24 jam sejak kegagalan dipastikan. DPIA untuk pemrosesan skala besar/teknologi baru (AI). **Denda administratif hingga 2% pendapatan tahunan** (Pasal 185) [V] https://teknologi.bisnis.com/read/20260901/84/2000533/uu-pdp-perusahaan-pelanggar-bisa-didenda-2-dari-pendapatan-ini-mekanismenya |
| Lembaga PDP | **Belum terbentuk** per Okt 2026. Perpres "tinggal menunggu persetujuan Presiden". Fungsi sementara dijalankan Ditjen Pengawasan Ruang Digital Komdigi [V] https://teknologi.bisnis.com/read/20261028/101/2016478/lembaga-pdp-sudah-harmonisasi-tinggal-tunggu-restu-prabowo | Penegakan mungkin lambat, tetapi **jangan dijadikan alasan menunda**. |
| **PP 17/2025 "PP Tunas"** | Ditetapkan 27 Maret 2025 [V] https://peraturan.bpk.go.id/Details/316698 . Penegakan mulai 28 Maret 2026, penilaian mandiri risiko PSE paling lambat 6 Juni 2026 [V, menurut pemberitaan]. Komdigi menyebut masa penyesuaian 2 tahun [V] https://voi.id/en/amp/481219 . Berlaku lintas platform, bukan hanya media sosial [V] https://teknologi.bisnis.com/read/20260416/101/1967078/komdigi-tegaskan-pp-tunas-berlaku-lintas-platform-bukan-hanya-media-sosial | Kewajiban yang dirangkum Komdigi [V: Bisnis 5 Mei 2026] https://teknologi.bisnis.com/read/20260505/101/1971394/10-kewajiban-platform-dalam-pp-tunas-yang-perlu-diketahui-pse : persetujuan orang tua, **konfigurasi privasi tinggi secara default**, informasi tidak menyesatkan, DPO, DPIA, verifikasi usia. **Dilarang**: profiling anak, mengumpulkan geolokasi presisi tanpa perlindungan, mendorong perilaku konsumtif anak lewat **iklan terpersonalisasi** [V] https://www.antaranews.com/berita/5559021/kemkomdigi-pp-tunas-pastikan-perlindungan-anak-di-platform-e-commerce . Platform wajib punya fitur pembatas kontak dengan anak [V] https://teknologi.bisnis.com/read/20260506/84/1971852/pp-tunas-wajibkan-platform-punya-fitur-yang-batasi-kontak-anak-ini-alasannya . Rincian per pasal dan peraturan menteri pelaksana belum saya baca langsung [KONSULTASI]. |

Definisi anak: < 18 tahun (UU Perlindungan Anak) [UU]. Pelajar SD sampai SMA kelas akhir = anak.

### 6.2 Implikasi desain (wajib)

1. **Gerbang usia** saat daftar (tanggal lahir). < 18 → alur persetujuan orang tua (email/OTP orang tua + catatan persetujuan). Usia 13–17 tetap butuh notifikasi/konfirmasi orang tua menurut pemberitaan PP Tunas [V, sekunder].
2. **Mode tamu tanpa akun** (seperti sekarang: skor di `localStorage`) tetap tersedia untuk anak. Tidak ada data pribadi ke server.
3. **Leaderboard**: untuk < 18, **default tidak publik** atau hanya nama samaran buatan sistem + avatar bawaan. Tanpa nama asli, foto, sekolah, kota, atau umur. Leaderboard publik dipisah per kelompok usia dan dibuat opt-in oleh orang tua.
4. **Nama tampilan**: filter kata kasar dan data pribadi (nomor HP, nama sekolah). Larang nama asli untuk anak.
5. **Chat/DM**: **tidak ada** untuk akun anak. Untuk dewasa, moderasi + tombol lapor. Komentar publik dibatasi.
6. **Lokasi**: jangan kumpulkan geolokasi presisi. Provinsi untuk leaderboard daerah hanya opt-in dan tidak untuk anak secara default.
7. **Tanpa profiling** anak untuk iklan atau rekomendasi komersial. Personalisasi belajar (soal adaptif) dinilai di DPIA dan dijelaskan ke orang tua [KONSULTASI: batas "profiling" vs "adaptive learning"].
8. **Desain tanpa jebakan** untuk anak: hindari tekanan streak, notifikasi malam, dan hukuman turun rank yang memicu kecemasan. Sediakan batas waktu harian. [P; PP Tunas menyinggung "nudge", tetapi tidak saya verifikasi langsung]
9. **Hak subjek data**: menu ekspor/hapus akun, tarik persetujuan, retensi data tertulis.
10. **Insiden**: runbook notifikasi 3×24 jam ke subjek dan otoritas. Tunjuk DPO (bisa paruh waktu/eksternal) sebelum 16 Jan 2027.
11. Kebijakan privasi berbahasa Indonesia yang mudah dipahami anak dan orang tua. DPIA sebelum peluncuran akun.

---

## 7. Gamifikasi & monetisasi

| Topik | Dasar | Penilaian | Rekomendasi |
|---|---|---|---|
| **Loot box/gacha berbayar** | UU ITE (UU 1/2024) Pasal 27 ayat (2): muatan perjudian; Pasal 45 ayat (3): maks. 10 tahun dan/atau Rp10 miliar [V] https://www.hukumonline.com/klinik/a/bunyi-pasal-27-ayat-2-uu-ite-2024-tentang-ijudi-online-i-lt65afa86471ccc/ . KUHP baru (UU 1/2023, berlaku 2026) Pasal 426: maks. 9 tahun atau denda kategori VI [V, sumber yang sama]. Belum ada aturan khusus loot box. Artikel di laman MA membahas gacha sebagai "perjudian terselubung" [V: judul/cuplikan] https://marinews.mahkamahagung.go.id/artikel/perspektif-hukum-pidana-terhadap-perjudian-terselubung-0tP | **Tinggi** bila bayar uang → hasil acak → hadiah bisa dijual/diuangkan. Ditambah PP Tunas (anak). | **Jangan ada gacha berbayar.** Hadiah acak hanya dari prestasi, kosmetik, tidak bisa diperjualbelikan/ditukar uang, dan peluangnya dibuka. |
| **Turnamen berhadiah uang** | Bila peserta membayar biaya masuk dan biaya itu membentuk hadiah → unsur taruhan [P]. Bila pemenang ditentukan **undian** → perlu izin **Undian Gratis Berhadiah** dari Kemensos (Permensos 3/2024) [V] https://peraturan.bpk.go.id/Details/307116/permensos-no-3-tahun-2024 . Kompetisi murni keahlian (skor tertinggi menang) tanpa unsur undian umumnya bukan UGB [P]. | Sedang | Gratis ikut. Hadiah dari sponsor/kas sendiri. Pemenang ditentukan skor, bukan undian. Untuk anak: persetujuan orang tua, hadiah non-tunai/beasiswa. Pajak hadiah dipotong sesuai PPh [P]. Bila ada undian (misalnya undian di antara peserta), urus izin Kemensos. [KONSULTASI] |
| **Iklan** | PP Tunas: larangan iklan terpersonalisasi yang mendorong perilaku konsumtif anak [V]. | Sedang–tinggi untuk segmen SD–SMA | Iklan **non-personal** (contextual) untuk pengguna < 18/tidak diketahui. Tandai halaman SD/SMP sebagai child-directed di setelan AdSense. Blokir kategori iklan judi online, pinjol, dewasa, kencan, dan "jasa joki CPNS". Pertimbangkan zona SD tanpa iklan. |
| **Langganan** | PP 80/2019 (PMSE) [UU]: informasi jelas dan benar soal harga, masa berlaku, perpanjangan otomatis, pembatalan. UU PK. | Rendah bila transparan | Harga final, opsi batal satu klik, pengingat sebelum perpanjangan. Pembelian oleh anak perlu persetujuan orang tua. Simpan bukti transaksi. |
| **PSE Lingkup Privat** | Permenkominfo 5/2020: wajib daftar. Komdigi aktif menegur dan mengancam pemutusan akses sepanjang 2026 [V] https://jdih.komdigi.go.id/produk_hukum/view/id/759/t/common · https://katadata.co.id/amp/digital/teknologi/6ab9e15feb57f/komdigi-tegur-tujuh-platform-yang-belum-daftar-berpotensi-diputus-akses | Tinggi bila punya akun/pembayaran tanpa daftar | Bentuk badan usaha + NIB (OSS), daftar PSE lewat OSS **sebelum** fitur akun/langganan. Siapkan kontak aduan konten dan prosedur takedown (Permenkominfo 5/2020). |

---

## 8. Melindungi aset kita

| Aset | Instrumen | Tindakan |
|---|---|---|
| Nama produk/merek (baru) | Merek, UU 20/2016, sistem **first-to-file** [V] https://www.hukumonline.com/berita/a/sistem-first-to-file--siapapun-bisa-daftarkan-merek-ke-djki-lt62e7a44a32b55/?page=2 | Cek PDKI → ajukan **sebelum** diumumkan. Kelas Nice: **41** (pendidikan, kuis/latihan daring, penyelenggaraan kompetisi, game daring), **9** (aplikasi unduhan), **42** (SaaS), opsional **35**. Ajukan kata dan logo terpisah. Hindari unsur deskriptif dan nama umum (Pasal 20) [V] https://www.hukumonline.com/klinik/a/langkah-hukum-jika-pendaftaran-merek-ditolak-lt5322b15aac989 |
| Nama tier (bila unik) | Merek (kelas 9/41) | Hanya bila set namanya benar-benar khas. Yang deskriptif ("Emas") tidak bisa. |
| Logo, lencana tier | Merek + hak cipta (seni rupa) | Desain orisinal, simpan file kerja (bukti pencipta), catat ciptaan. |
| Karakter pemandu | Hak cipta (seni rupa). Pencatatan DJKI bukan syarat lahirnya hak, tetapi menjadi bukti awal [UU Pasal 64] | **Cek asal gambar**: bila dibuat AI tanpa kontribusi manusia yang signifikan, DJKI tidak mencatatkannya [V]. Saran: ilustrator manusia (atau penyuntingan manusia yang substansial dan terdokumentasi), kontrak pengalihan, lalu catat di DJKI setelah desain ulang (§3.3). |
| Bank soal | Hak cipta karya tulis + **kompilasi** [UU Pasal 40] | Catat ciptaan per bundel (misalnya "Bank Soal SKD 2027 Vol. 1"). Pasang watermark/canary (soal pancingan unik untuk mendeteksi penyalinan). |
| Kode | Hak cipta program komputer | Sudah di repo. Lisensi jelas. |
| Domain | PANDI (.id), registrar | Daftarkan domain merek baru (.id, .co.id, .com) + variasi salah ketik. Kunci registrar, aktifkan auto-renew, atas nama badan usaha. |
| Konten pengguna | S&K | Lisensi non-eksklusif, bebas royalti, dapat disublisensikan untuk konten kiriman pengguna. Jaminan orisinalitas. Hak menghapus. |
| Anti-scraping | S&K + teknis | Larangan scraping, pengunduhan massal, dan pelatihan AI. Rate limit. Jangan kirim seluruh kunci jawaban ke klien sebelum jawaban dikirim (catatan: ADR-014 saat ini mengirim satu sesi lengkap bersama view model; untuk mode ranked, kunci sebaiknya divalidasi di server). |
| **Kontrak penulis soal & ilustrator** | **Pasal 36 UU 28/2014: kecuali diperjanjikan lain, Pencipta dan Pemegang Hak Cipta atas ciptaan pesanan adalah pihak yang membuatnya** [V] https://www.hukumonline.com/klinik/a/hak-cipta-software--milik-pemberi-ide-atau-pembuat-software-lt559008efdcdd0 . **Pasal 18**: karya tulis yang dialihkan dengan jual putus/tanpa batas waktu **kembali ke Pencipta setelah 25 tahun** [V, sumber yang sama/UU] | **Wajib ada perjanjian tertulis**: pengalihan hak ekonomi (atau lisensi eksklusif), jaminan orisinalitas dan bebas pihak ketiga, larangan memakai soal bimbel/rahasia, pengungkapan penggunaan AI, kerahasiaan, ganti rugi, dan izin mengubah (hak moral: pencantuman nama sesuai kesepakatan). Untuk soal (karya tulis), struktur kontrak sebaiknya memperhitungkan Pasal 18 [KONSULTASI]. |

---

## 9. Tabel risiko

Skala: Kemungkinan (K) dan Dampak (D) = Rendah/Sedang/Tinggi. Prioritas P0 = sebelum peluncuran ranked/akun, P1 = sebelum skala/monetisasi, P2 = berkelanjutan.

| # | Risiko | K | D | Mitigasi | Prioritas |
|---|---|---|---|---|---|
| R1 | Asosiasi Naruto: nama "Konoha" + ninja berpelat dahi + rambut jabrik → aduan HKI, penurunan di toko aplikasi, masalah due diligence, rebrand paksa saat aset sudah besar | Sedang (naik seiring skala) | Tinggi | Opsi A/B §3.3. Desain ulang ikat kepala dan rambut. Cek PDKI. Pendapat konsultan KI. | **P0** |
| R2 | Merek "Berita Konoha"/tier tidak bisa didaftarkan (Pasal 21 ayat (3)) atau didahului pihak lain (first-to-file) → tidak ada hak eksklusif | Sedang–Tinggi | Tinggi | Merek baru orisinal, ajukan sebelum diumumkan, kelas 9/41/42. | **P0** |
| R3 | Soal pihak ketiga/bocoran/FR/bimbel masuk bank soal → pidana hak cipta (delik aduan), aduan BKN, takedown | Tinggi (sudah ada impor dari Drive) | Tinggi | Gerbang `source_type` wajib, audit file Drive, soal orisinal, prosedur takedown. | **P0** |
| R4 | Klaim "resmi/bocoran/dijamin lolos", logo instansi → UU PK Pasal 9/10/17/62, UU ITE Pasal 28 ayat (1) | Sedang | Tinggi | Disclaimer, daftar kata terlarang untuk copywriting/AI, tanpa logo. | **P0** |
| R5 | Data anak tanpa persetujuan orang tua, leaderboard publik anak, chat → UU PDP Pasal 25, PP 33/2026 (denda ≤ 2% pendapatan), PP Tunas (sanksi hingga pemutusan akses) | Tinggi bila akun diluncurkan tanpa desain khusus | Tinggi | §6.2: gerbang usia, persetujuan orang tua, default privat, tanpa chat, DPIA, DPO. | **P0** |
| R6 | Gacha/loot box berbayar atau turnamen berbayar berhadiah uang → perjudian (UU ITE Pasal 27 ayat (2), KUHP Pasal 426) | Rendah (bila dilarang sejak desain) | Sangat tinggi | Aturan desain: tidak ada; hadiah dari prestasi; turnamen gratis. | **P0** (aturan) |
| R7 | Belum terdaftar PSE Lingkup Privat → teguran sampai pemutusan akses | Sedang | Tinggi | Badan usaha + NIB + daftar PSE via OSS sebelum akun/pembayaran. | **P1** |
| R8 | Iklan terpersonalisasi ke anak → PP Tunas | Tinggi (AdSense default personal) | Sedang | Iklan non-personal untuk < 18/tidak diketahui, child-directed tagging, blokir kategori. | **P1** |
| R9 | Meniru ekspresi MOBA (urutan tier, ikon, announcer, SFX) → klaim hak cipta/merek Moonton/Valve | Rendah | Sedang | Daftar HINDARI §1.3. Nama tier orisinal. Review aset sebelum rilis. | **P1** |
| R10 | Karakter pemandu buatan AI → hak cipta lemah/tidak bisa dicatat, kemiripan dengan data latih | Sedang | Sedang | Ilustrator manusia/penyuntingan terdokumentasi, kontrak, catat ciptaan. | **P1** |
| R11 | Tanpa kontrak penulis/ilustrator → hak tetap milik pembuat (Pasal 36), reversi 25 tahun (Pasal 18) | Tinggi bila mulai merekrut kontributor | Tinggi | Template kontrak pengalihan/lisensi. | **P1** |
| R12 | Kuis berhadiah dengan undian tanpa izin Kemensos; pajak hadiah | Rendah | Sedang | Pemenang by skor. Izin UGB bila ada undian. Potong PPh. | P2 |
| R13 | Bank soal di-scrape/disalin pesaing | Tinggi | Sedang | S&K, rate limit, validasi kunci di server untuk ranked, canary soal, pencatatan ciptaan. | P2 |
| R14 | Konten/UGC melanggar (komentar, soal kiriman) tanpa jalur takedown | Sedang | Sedang | Moderasi, form aduan, SLA takedown sesuai Permenkominfo 5/2020. | P2 |
| R15 | Fakta soal TWK/SKB usang (regulasi berubah) → keluhan konsumen dan reputasi | Sedang | Rendah–Sedang | Tanggal tinjau per soal (ADR-014 sudah mencatat dasar hukum). | P2 |
| R16 | Konotasi satir "Konoha = Indonesia" mengganggu kemitraan instansi/BUMN/sponsor | Sedang | Sedang | Ikut keputusan R1. | P1 |

---

## 10. Checklist tindakan

**Sebelum membangun/merilis ranked (P0)**
- [ ] Cek PDKI manual: KONOHA, NARUTO, HOKAGE, pemohon Shueisha (kelas 9/35/41/42); simpan tangkapan layar + tanggal. [KONSULTASI]
- [ ] Putuskan opsi merek (A rebrand total / B sub-brand ranked). Brainstorm 5–10 nama, cek PDKI dan domain, ajukan merek **sebelum** diumumkan.
- [ ] Brief desain ulang pemandu: hapus pelat logam di dahi (ganti iket/udeng batik atau pin samping), hapus rambut jabrik ala shonen. Perbarui `design-system/.../latihan-cpns.md`.
- [ ] Nama tier orisinal (bukan urutan MLBB/Dota), tanpa "Battle Pass"; istilah streak sendiri; tanpa SFX/announcer tiruan.
- [ ] Bank soal: tambah field `source_type`, `source_ref`, `author`, `reviewed_by`, `license_doc`. Blokir `PUBLISHED` tanpa sumber valid. Audit semua impor dari Drive.
- [ ] Halaman "Sumber & Kebijakan Soal" + form aduan HKI/takedown (SLA ≤ 2×24 jam).
- [ ] Disclaimer "tidak berafiliasi" di semua halaman latihan + footer. Daftar kata terlarang ("resmi", "bocoran", "dijamin lolos", "pasti keluar") untuk penulis dan prompt AI/agent artikel.
- [ ] Hapus/hindari logo instansi di semua aset.
- [ ] Aturan desain tertulis: tanpa gacha berbayar, tanpa turnamen berbayar, hadiah tidak bisa diuangkan.
- [ ] Desain akun anak: gerbang usia, persetujuan orang tua, leaderboard anak privat/samaran, tanpa chat, tanpa lokasi, tanpa profiling iklan.

**Sebelum akun, iklan skala besar, atau langganan (P1)**
- [ ] Badan usaha + NIB (OSS); daftar PSE Lingkup Privat.
- [ ] Tunjuk DPO; DPIA; kebijakan privasi (bahasa sederhana, versi anak/orang tua); runbook insiden 3×24 jam. Target sebelum **16 Januari 2027** (PP 33/2026 berlaku).
- [ ] Penilaian mandiri risiko PP Tunas (cek format dan tenggat terbaru di Komdigi). [KONSULTASI]
- [ ] AdSense: iklan non-personal untuk < 18/tidak diketahui, child-directed pada halaman SD/SMP, blokir kategori sensitif (judi, pinjol, dewasa, joki CPNS).
- [ ] S&K: lisensi UGC, larangan scraping/pelatihan AI, aturan nama tampilan, sanksi kecurangan, hukum yang berlaku (Indonesia), penyelesaian sengketa.
- [ ] Template kontrak penulis soal & ilustrator (pengalihan hak/lisensi eksklusif, jaminan orisinalitas, pengungkapan AI, Pasal 18). [KONSULTASI]
- [ ] Pencatatan ciptaan DJKI: karakter (setelah desain ulang), logo/lencana tier, bank soal per volume.
- [ ] Domain merek baru (.id/.co.id/.com + typo), atas nama badan usaha, auto-renew, kunci registrar.
- [ ] Langganan: harga final, perpanjangan otomatis yang jelas, batal satu klik, persetujuan orang tua untuk pembelian anak (PP 80/2019, UU PK).

**Berkelanjutan (P2)**
- [ ] Tinjau soal tiap kali ketentuan CPNS/UTBK/TKA baru terbit.
- [ ] Uji kemiripan berkala bank soal vs sumber pihak ketiga; canary soal.
- [ ] Log aduan takedown dan moderasi.
- [ ] Pantau: pembentukan Lembaga PDP, peraturan menteri pelaksana PP Tunas, RUU Hak Cipta (uji publik Mei 2026, termasuk soal AI) [V] https://rri.co.id/nasional/2792823/mengenal-hak-cipta-karya-yang-dibuat-dengan-bantuan-ai , dan regulasi loot box.
- [ ] Bila ada undian berhadiah: izin UGB Kemensos (Permensos 3/2024).

---

## 11. Yang belum bisa saya verifikasi (perlu dicek manusia/konsultan)

1. Status merek **KONOHA / NARUTO / BATTLE PASS / MYTHICAL GLORY** di **Indonesia** (PDKI butuh JavaScript dan tidak terindeks mesin pencari).
2. Teks pasal-per-pasal PP Tunas dan peraturan menteri pelaksananya (laman Bisnis/Kontan menolak akses otomatis; saya memakai ringkasan media dan JDIH).
3. Status hukum soal contoh resmi SNPMB (konsorsium/BPPP) terhadap Pasal 43 huruf b.
4. Apakah gambar pemandu dibuat dengan AI dan seberapa besar kontribusi manusianya.
5. Tarif PNBP merek/pencatatan ciptaan terbaru dan KBLI yang tepat untuk OSS.

## Sumber utama (terverifikasi hari ini)
- UU 28/2014 Pasal 41–42: https://id.wikisource.org/wiki/Halaman:UU_28_2014.pdf/20 · Pasal 43–44: https://id.wikisource.org/wiki/Halaman:UU_28_2014.pdf/21
- UU 27/2022 Pasal 25: https://id.wikisource.org/wiki/Halaman:UU_Nomor_27_Tahun_2022_Tentang_Perlindungan_Data_Pribadi.pdf/13
- PP 33/2026: https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi
- PP 17/2025: https://peraturan.bpk.go.id/Details/316698 · https://jdih.komdigi.go.id/produk_hukum/view/id/965/t/peraturan-pemerintah-nomor-17-tahun-2025
- UU ITE Pasal 27 ayat (2)/KUHP Pasal 426: https://www.hukumonline.com/klinik/a/bunyi-pasal-27-ayat-2-uu-ite-2024-tentang-ijudi-online-i-lt65afa86471ccc/
- Permensos 3/2024: https://peraturan.bpk.go.id/Details/307116/permensos-no-3-tahun-2024
- PSE: https://jdih.komdigi.go.id/produk_hukum/view/id/759/t/common
- DJKI & AI: https://rri.co.id/nasional/2792823/mengenal-hak-cipta-karya-yang-dibuat-dengan-bantuan-ai
- Konoha sebagai julukan Indonesia: https://en.tempo.co/amp/1815556/the-reasons-why-indonesian-netizens-call-their-country-konoha
- Merek NARUTO (AS): https://trademark.justia.com/781/77/naruto-78177865.html · portofolio global: https://www.marks-clerk.com/insights/articles/believe-it-registered-trade-marks-play-a-key-role-in-merchandising-and-enforcement-for-anime-brand-owners/
- BATTLE PASS (Epic, AS): https://markinton.com/trademark/battle-pass-88828468
- Riot/Tencent vs Moonton: https://gamedeveloper.com/game-platforms/tencent-awarded-2-9m-in-case-against-dev-of-alleged-i-league-of-legends-i-clone
- Valve vs Blizzard (DOTA): https://www.pcgamer.com/blizzard-and-valve-make-nice-over-dota-trademark
- Sanksi penyebaran soal SKD: https://www.kompas.tv/ekonomi/549219/resmi-dari-bkn-berikut-sanksi-jika-menyebarkan-soal-tes-skd-cpns-2024
