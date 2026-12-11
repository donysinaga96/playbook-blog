STATUS: NEEDS_REFINEMENT

# 06 — Critic LIVE_AUDIT Tahap 7

- Tanggal: 2026-12-11. Branch `feat/new-ui-ux-redesign`, commit `2ae259c` (M9).
- Mode: `LIVE_AUDIT`. Penilaian berasal dari screenshot render nyata di `screenshots/redesigned/` (320/360/768/1280), dibandingkan dengan `screenshots/baseline/`, `FINAL-DESIGN-SPEC.md`, `04-orchestrator-decisions.md`, dan `05-qa-report.md`. Kode tidak dibaca untuk menilai, dan tidak ada kode yang diubah.
- Data contoh sintetis: sampul bergradasi dan konten halaman statis/arena berbeda dari produksi. Kekosongan konten yang berasal dari data tidak dihitung sebagai temuan kode (lihat §7).
- **Ringkasan:** BLOCKER 0 · MAJOR 5 · MINOR 9. Gate S12(a) **lulus**, Gate S12(b) **gagal tipis, jadi pakai `idle`**. QA m11 diputus menjadi MAJOR M1.

Putusan singkat: redesign ini **jauh di atas standar generik** dan sudah punya identitas sendiri. Saya belum memberi APPROVED karena tiga hal: keputusan pemilik D5.7 belum dikerjakan, layar hasil arena (puncak emosi produk) masih bicara dengan dua suara, dan lockup header di 360 px terlalu sesak. Semua perbaikan wajib kecil dan bisa diselesaikan di Tahap 8 tanpa merancang ulang.

---

## 1. Gate S12

### S12(a) — Apakah host arena terbaca "stiker"? **LULUS, host dipertahankan**
Bukti: `arena-menu.360.png`, `arena.360.fold.png`, `arena-menu.1280.png`, `arena.1280.png`.
- Bust `welcoming` berada utuh di dalam papan krem bersudut potong, dengan garis tanah di dalam papan. Tidak ada piksel bust di atas biru tua. Papan, nama "Bu Galuh", dan ucapan terbaca sebagai satu benda (papan pengumuman), bukan gambar tempelan yang melayang.
- Pemisahan dari mentor berhasil di menu. Di 360 mentor berdiri di bidang biru di bawah papan, di 1280 di kolom kanan. Skala dan garis tanahnya berbeda, jadi benturan gaya vektor dan 3D tidak menonjol.
- Risiko yang saya catat di sign-off (papan krem bersaing dengan h1) tidak terjadi: h1 putih Zilla tetap menjadi titik baca pertama.
- **Catatan:** pemisahan ini **runtuh di layar hasil** (lihat M1). S12(a) hanya meluluskan host di menu.

### S12(b) — `welcoming` di 48 px. **GAGAL TIPIS, sapaan beranda memakai `idle`**
Bukti 1:1: `beranda.768.fold.png` (bust B 48 berlaku < 1000 px), `beranda.360.png`, lembar state `screenshots/m4/aset-bust-7-state.png`.
- Di 48 px, mata tertutup `welcoming` menyusut menjadi dua garis gelap pendek. Ditambah senyum tipis yang tertutup, wajahnya terbaca "terpejam/tenang", dan sekilas mengantuk. Tangan yang melambai di tepi kiri bust menjadi gumpalan kulit tanpa makna di ukuran ini.
- Aturan gate sudah jelas: kalau ragu, pakai `idle`. Ada juga alasan konsistensi. D5.3 sudah menetapkan ikon ≤ 48 px memakai wajah `idle`, jadi sapaan 48 px di beranda sebaiknya memakai wajah yang sama dengan favicon/ikon 48 itu.
- `welcoming` tetap dipakai di ukuran ≥ 72 px (host arena B 72/120, beranda desktop B 120). Di ukuran itu mata tertutupnya terbaca sebagai senyum.
- Tindakan: ubah kunci state placement `home` untuk ukuran 48 (atau seluruh `home`, bila komponen tidak membedakan ukuran) ke `idle` di `brand.json`. Ini perubahan data, bukan kode. Masuk wajib sebagai **M4**.

---

## 2. Temuan berurut keparahan

### BLOCKER
Tidak ada.

### MAJOR

**M1 — Hasil arena: dua pembicara, pesan yang sama sampai 3x, dan pemisahan maskot–mentor (S3) runtuh** (QA m11)
Bukti: `arena-hasil-lulus-penuh.360.png`, `arena-hasil-lulus-penuh.1280.png`, `arena-hasil-gagal-penuh.768.png`, `arena-hasil-skb.360.png`.
- Pada TWK di atas ambang ada tiga pernyataan berurutan: label "Di atas ambang latihan (proporsional)", lalu Kak Bima "Nilaimu melewati ambang batas TWK secara proporsional…", lalu Bu Galuh "Hasil latihan di atas ambang…". TIU di bawah ambang mengalami hal yang sama: label merah, Prof. Sena "Belum lewat ambang batas…", Bu Galuh "Belum di atas ambang latihan…". Pembaca membaca vonis yang sama tiga kali sebelum sampai ke daftar topik.
- Mentor 3D (±90 px) dan bust vektor (72/120 px) ditumpuk berdekatan dengan skala hampir sama. Ini persis yang ingin dicegah S3, dan di layar inilah perbedaan gaya vektor vs 3D paling terlihat. Di 360, gelembung mentor menyempit menjadi 7 baris, dan dua tokoh memakan ±300 px sebelum "Per topik".
- Tidak konsisten antar-set: SKB (tanpa ambang) hanya menampilkan mentor. TWK/TIU/TKP menampilkan keduanya.
- **Putusan Critic:** satu suara di layar hasil. Rekomendasi saya **opsi A**: mentor menjadi satu-satunya pembicara di hasil, dan papan Bu Galuh tidak dirender di layar hasil. Alasannya: (1) kalimat mentor khusus per tes dan bisa dilakukan ("latih deret dan hitungan cepat 15 menit setiap hari"), sedangkan kalimat Bu Galuh generik dan mengulang label; (2) mentor sudah menemani dari pengarahan sampai soal, jadi wajar menutup sesi; (3) keempat set menjadi konsisten seperti SKB sekarang; (4) maskot dipakai lebih hemat dan S3 pulih. Cap "Latihan" dan label status tetap ada.
  Opsi A menyimpang dari spesifikasi §7.4/K4 (bust `celebrating`/`teaching` di hasil), jadi **Orkestrator perlu mencatat keputusan baru (D-ronde berikut)**. Bila Orkestrator memilih tetap setia pada spesifikasi (**opsi B**): Bu Galuh menjadi satu-satunya pembicara di hasil ber-ambang, gelembung mentor disembunyikan di layar hasil, dan SKB tetap mentor. Opsi B sah tetapi meninggalkan inkonsistensi antar-set. Yang **tidak boleh** adalah keadaan sekarang, yaitu keduanya bicara.

**M2 — Keputusan pemilik D5.7 belum dikerjakan: "Urusan cepat" di footer HP** (QA m9)
Bukti: `404.360.png`, `cari.360.png`, `beranda.360.png`, `tentang.360.png`, `tag.360.png`.
- Footer HP ±520–600 px dari layar 640. Di 404, cari kosong, dan beranda, enam pintu Urusan cepat muncul dua kali di satu gulir (isi halaman lalu footer).
- Keputusan pemilik mengikat: sembunyikan blok Urusan cepat di footer < 1000 px (atau di breakpoint HP yang dipakai footer), tetap tampil di desktop. Setelah itu ukur ulang tinggi footer 360.

**M3 — Lockup header 360 px terlalu sesak: ".id" hampir menyentuh tombol "Cari"**
Bukti: semua `*.360.fold.png` (mis. `tentang.360.png`, `404.360.png`, `arena.360.fold.png`).
- Di 360 px, wordmark berakhir ±3 px dari tepi tombol "Cari". Secara teknis muat (spesimen D2.16), tetapi terlihat seperti terjepit, dan itu terjadi di elemen merek pada viewport utama, di setiap halaman. Lebar 360 adalah lebar HP Android paling umum bagi audiens ini.
- Perbaikan yang diharapkan (pilih satu dan buktikan di 360/375/390/412): (a) naikkan ambang tombol ikon 44 px dari < 360 menjadi < 400 px (paling bersih, karena pola tombol ikon sudah ada dan teruji di 320); atau (b) tombol teks dipertahankan tetapi jarak wordmark–tombol ≥ 12 px dengan padding tombol dikurangi. Jangan mengecilkan wordmark di bawah 22 px.

**M4 — Gate S12(b): sapaan beranda 48 px memakai `idle`** (lihat §1). Perubahan data `brand.json`, lalu render ulang `beranda.360`/`beranda.768`.

**M5 — LCP 360 belum dibuktikan "tidak memburuk" (§10, m14) setelah preload melewati anggaran**
Bukti: roadmap §22 (preload 41,8 → 57,4 KB, beranda 360 3109 → 3195 ms), QA §5 (LCP tidak diukur ulang).
- Spesifikasi menuntut LCP 360 **tidak memburuk dibanding situs sekarang**. Yang ada hanya perbandingan sebelum/sesudah M9 di branch yang sama, bukan civic vs `main`/`news` dengan kondisi yang sama. Preload kini 37% di atas anggaran.
- Wajib: ukur `main` (template news) vs branch (civic) untuk beranda, artikel, dan arena di 360 (4G lambat, CPU 4x, median ≥ 5). Bila civic lebih lambat > 5%, terapkan fallback m14 (preload hanya SS3 400 + Zilla `swap` + `size-adjust`) dan ukur ulang CLS. Ini temuan verifikasi, bukan temuan visual, tetapi termasuk gerbang rilis §12.

### MINOR

| # | Temuan | Bukti | Perbaikan yang diharapkan |
|---|---|---|---|
| n1 | Papan + figur tidak tersambung: dua garis tanah terpisah dengan celah ±5 px, tanpa tali 2 px (§6; QA m4). Di 404 1280 figur dan papan tampak seperti dua benda yang kebetulan bersebelahan | `404.1280.fold.png`, `404.360.png`, `cari-kosong.360.fold.png`, `beranda.1280.fold.png` | Buat tali 2 px sesuai spec, atau jadikan garis tanah figur dan tepi bawah papan satu garis menerus |
| n2 | Arena: celah putih ±30 px + garis kuning antara garis ganda header dan band Akademi (slot breadcrumb kosong). Beranda menempelkan band langsung ke header, arena tidak, jadi tampak seperti sambungan yang rusak | `arena.360.fold.png`, `arena.1280.png` | Tempelkan band ke garis ganda header (seperti beranda), atau isi slot dengan breadcrumb |
| n3 | Breadcrumb: di 360 baris kedua diawali "›" yang menggantung; pemisah "/" di rubrik vs "›" di artikel (QA m10); item aktif 4 px lebih tinggi dari tautan | `artikel-biasa.360.fold.png`, `rubrik-cpns.360.png`, `rubrik.1280.fold.png` | Satu pemisah di semua halaman, pemisah ikut di akhir baris saat wrap, garis dasar sejajar. Di HP boleh hanya induk langsung |
| n4 | Komposisi desktop: kuadran kanan atas hero beranda kosong ±320 px karena papan maskot rata bawah; kolom kanan 404 kosong di bawah papan | `beranda.1280.fold.png`, `404.1280.fold.png` | Ratakan papan ke atas sejajar dek, atau dek selebar penuh dan papan sejajar baris Urusan cepat |
| n5 | Lembar hasil 360: cap "Latihan" berdiri sendiri di satu baris rata kiri (±110 px kosong di kanannya) | `arena-hasil-lulus-penuh.360.png` | Letakkan cap di samping label status atau menumpang tepi cincin skor |
| n6 | Kalimat tokoh: (a) 404 Bu Galuh mengulang h1 ("Halaman ini tidak ditemukan…"), padahal personality bible menjanjikan nada jenaka tipis di 404; (b) di rubrik/artikel CPNS Kak Bima berkata "berlatih bersama pemandu", padahal dialah pemandunya | `404.360.png`, `rubrik-cpns.360.png`, `artikel-cpns.360.png` | Data `brand.json` / `practice.json`, ditinjau redaksi. Contoh (a): "Alamat ini sudah tidak ada di rak kami. Coba kotak cari di atas." (b): "…lalu berlatih bersama saya." |
| n7 | Tag/penulis: tanggal kadang sebaris dengan penulis, kadang turun baris (tergantung thumb), sehingga ritme ledger pecah; label rubrik 13 px (QA m3) | `tag.360.png` | Ikuti pola ledger rubrik: rubrik + tanggal di baris atas, label 15 px |
| n8 | Target sentuh 29–32 px pada breadcrumb, penulis, sumber, dan tag (QA m1) | `artikel-biasa.360.png` | Padding vertikal sampai 44 px, tanpa mengubah tampilan teks |
| n9 | Dek artikel muncul lagi persis sebagai paragraf pertama setelah Intinya | `artikel-biasa.360.png`, `artikel-serius.360.png`, `artikel-cpns.360.png` | Kemungkinan data sintetis (ringkasan = paragraf 1). Cek di 3 artikel produksi pada pratinjau M10. Bila pola ini umum, redaksi menulis dek terpisah. Bukan perubahan kode |

QA m2, m5, m6, m7, m8: saya setuju dengan klasifikasi MINOR QA dan tidak menaikkannya.

---

## 3. Scorecard 12 poin (master-prompt §13) atas render nyata

| # | Pertanyaan | Nilai | Bukti / alasan |
|---|---|---|---|
| 1 | Terlihat seperti situs generik buatan AI? | **LULUS** | Tanpa gradien UI, pill, glassmorphism, atau kartu SaaS. Baseline adalah template berita biru-kuning generik, sedangkan hasil baru memakai garis ganda, stabilo pada fakta kunci (Biaya/Ajukan/Portal), karcis bertakik, tab map h1, dan kartu ujian berperforasi. Satu-satunya yang generik adalah sampul gradasi, dan itu data sintetis |
| 2 | Identitas visual khas? | **LULUS** | Bisa dikenali tanpa logo: tab map "Bantuan Sosial", garis ganda di bawah header, ledger bertanggal di kolom kiri (`beranda.1280`), stabilo kuning. Lockup glif Ketupat Anyam + Zilla rapi di 1280 |
| 3 | Konoha terasa tanpa menjadi fan-page? | **LULUS** | Dunia desa ninja hanya di Akademi, mentor, dan tokoh. Leksikon bersih (tidak ada "Hokage/Shinobi/Misi"). Risiko lama tetap: pelat ikat kepala mentor (D0.1, [N]) |
| 4 | Maskot orisinal? | **LULUS** | Bu Galuh tanpa penanda IP terlarang, render tajam, siluet sanggul + tabung jelas di B 72/120 |
| 5 | Maskot terintegrasi natural? | **LEMAH** | Beranda, cari kosong, 404, menu arena, dan "Langkah berikutnya" di artikel: bagus, maskot menunjuk elemen nyata. Turun nilai karena layar hasil dua suara (M1), papan dan figur tidak tersambung (n1), dan kalimat 404 yang mengulang h1 (n6) |
| 6 | Layout berbeda dan editorial? | **LULUS** | Ledger bertanggal, Panduan pilihan dengan harga berstabilo, band Akademi, rubrik berpasangan. Komposisi desktop hero/404 masih lemah (n4) |
| 7 | Tipografi disengaja, nyaman di 360? | **LULUS** | Zilla 700 untuk judul dan SS3 untuk isi, ukuran isi 18 px, jarak baris lega, judul artikel 3 baris di 360 tanpa pemotongan. Celah kecil: label 13 px (n7) |
| 8 | Interaksi bermakna? | **LULUS (dari bukti QA)** | Jawaban benar/salah berlabel "Pilihanmu"/"Benar" (bukan hanya warna), bilah pemandu, dialog, salin tautan berstatus. Gerak tidak bisa dinilai dari screenshot diam; saya mengandalkan QA (sekali 260 ms, reduced-motion diam) |
| 9 | Mobile dipikirkan sejak awal? | **LEMAH** | Layar pertama sangat baik (6 pintu di 320×568). Turun nilai karena header sesak (M3), footer HP tinggi dan duplikat (M2), breadcrumb wrap (n3), dan hasil arena yang panjang (M1) |
| 10 | Profesional? | **LULUS** | Konsisten di 15 halaman × 4 viewport, tidak ada yang rusak |
| 11 | Dekorasi berlebihan? | **LULUS** | Ornamen membawa fungsi (stabilo = fakta, karcis = urutan, garis ganda = pemisah). Kilau bintang di sekitar mentor saat hasil = bawaan mentor, masih bisa diterima |
| 12 | Info publik jelas dan kredibel? | **LULUS** | Intinya + sumber resmi di atas lipatan, label "Latihan ini bukan ujian resmi", "Ketentuan resmi SKD" bersumber. Penafian di data lokal masih generik (prasyarat M10 §7) |

Skor: 10 LULUS, 2 LEMAH, 0 GAGAL. Keduanya yang LEMAH tertutup oleh M1–M3.

---

## 4. Konsistensi antar halaman dan perbandingan dengan baseline

- **Beranda** (baseline: blok cari biru + daftar polos). Sekarang pembuka berlapis: label terbitan, dek Zilla, cari, Urusan cepat, lalu sapaan. Lompatan kualitas terbesar ada di sini.
- **Artikel** (baseline: tombol WhatsApp/Salin di atas, Intinya generik). Sekarang Intinya bergaris ganda dengan fakta berstabilo, karcis langkah, dan "Langkah berikutnya" yang menutup halaman dengan aksi. Rubrik serius (`artikel-serius`) memakai state `serious` dengan kalimat tanpa humor. Rubrik berita/politik tanpa maskot, sesuai spec.
- **Kategori**: tab map h1 adalah komponen paling khas di situs ini. Rubrik CPNS dengan kartu ajakan mentor bekerja baik.
- **Arena** (baseline: kartu bulat, tombol pill, rotasi sorotan). Sekarang kartu ujian berperforasi, tanpa pill, host di papan. Layar hasil adalah satu-satunya tempat yang mundur dari disiplin halaman lain (M1).
- **404/cari kosong/Tentang**: pola papan + Urusan cepat + rubrik konsisten. Tentang memuat "Tetua Desa · tokoh fiksi" sesuai D2.1.
- **Lintas halaman**: pemisah breadcrumb tidak konsisten (n3). Tinggi pembuka halaman berbeda (beranda band menempel header, arena bercelah, n2).

---

## 5. Penyimpangan di roadmap §14–22: putusan Critic

| Penyimpangan | Putusan |
|---|---|
| §16 titik "i" ketupat tidak dibuat; wordmark Zilla polos | **Diterima.** Malah sesuai m1 ("tanpa modifikasi huruf") |
| §17/§18 wordmark sebagai `<img>` varian warna tetap (D5.4) | **Diterima.** Render tajam di kop putih dan footer gelap |
| §18 judul sorotan HP tidak "menggantung", gambar tidak full-bleed; Urusan cepat 4 kolom baru mulai 1000 px | **Diterima.** Sorotan HP tetap kuat. Skor `localStorage` yang tidak tampil di beranda memang sesuai m3 |
| §19 animasi masuk maskot lewat IO + keyframes (D5.6) | **Diterima** (keputusan pemilik). Tidak terlihat di screenshot; mengandalkan QA |
| §19 tepi atas Intinya 604–608 px di 320×568 | **Diterima.** Batas spec ≤ 640 px terpenuhi; di 360×640 572 px |
| §20 tag/penulis h1 → h3, tag tanpa breadcrumb, 404 tanpa "Terbaru", cari tanpa total, kategori tanpa sorotan | **Diterima** sebagai [N]/opt-in base. Tidak merusak tampilan |
| §21 arena tanpa breadcrumb, tanpa "Skor terbaik · tanggal", tanpa hitung-naik skor | **Diterima.** Celah visual akibat tanpa breadcrumb dicatat di n2 |
| §21 "Bahan bacaan" kosong karena `practice.reading` belum diisi | **Diterima untuk kode, wajib untuk rilis**: jembatan arena ↔ artikel (§7.4, UX §7) adalah bagian spec. Isi `reading` dengan artikel yang benar-benar terbit sebelum aktivasi (prasyarat M10 #6) |
| §21 maskot hasil + cap tidak ada pada SKB | **Diterima.** Sekaligus menjadi dasar opsi A di M1 |
| §22 preload 57,4 KB (> 41,8 KB) | **Diterima bersyarat** M5 |
| §22 LCP lab > 2,5 dtk | Tidak dinilai sebagai regresi sampai M5 membandingkan dengan `main` |
| §22 footer HP D5.5 tidak diubah | **Tidak diterima**: D5.7 mengikat → M2 |

---

## 6. Daftar perbaikan

### Wajib sebelum APPROVED (Tahap 8)
1. **M1** — satu pembicara di layar hasil arena. Orkestrator mencatat pilihan opsi A (rekomendasi: mentor saja) atau opsi B (Bu Galuh saja di hasil ber-ambang). Render ulang hasil TWK lulus, TIU gagal, dan SKB di 360/1280.
2. **M2** — D5.7: sembunyikan "Urusan cepat" di footer HP. Render ulang `404.360`, `cari-kosong.360`, `beranda.360`, dan laporkan tinggi footer 360.
3. **M3** — ruang napas lockup header di 360 (ambang tombol ikon < 400 px, atau jarak ≥ 12 px). Render 360/375/390/412 untuk beranda dan artikel.
4. **M4** — `home` 48 px memakai `idle` (data `brand.json`). Render ulang `beranda.360`/`beranda.768`.
5. **M5** — ukur LCP 360 `main` vs branch dengan kondisi yang sama. Bila civic lebih lambat > 5%, terapkan fallback m14 lalu ukur ulang LCP dan CLS.

### Opsional (disarankan, tidak menahan status)
- n1 tali/garis tanah menerus · n2 celah atas band arena · n3 breadcrumb seragam · n4 komposisi kolom kanan desktop (beranda, 404) · n5 posisi cap di 360 · n6 kalimat tokoh (data, redaksi) · n7 ritme meta tag/penulis · n8 target 44 px pada tautan kecil · QA m2, m5–m8.
- Urutan saran bila waktu terbatas: n2 → n3 → n1 → n6 (paling terlihat dengan biaya paling kecil).

### Syarat agar status menjadi APPROVED
Wajib 1–5 selesai, dengan screenshot render ulang di path yang disebut di atas plus angka LCP. Critic cukup melakukan cek ulang terarah atas berkas tersebut; audit penuh tidak perlu diulang.

---

## 7. Prasyarat data M10 (bukan temuan kode; dicek ulang di pratinjau 360 langkah 6)
1. Penafian footer/Tentang "BeritaKonoha bukan situs pemerintah." (data lokal masih "Situs ini…").
2. Menu `shortcuts` 6–8 butir termasuk "Latihan CPNS"; pastikan label pendek supaya tidak memecah 3 baris di 320 ("Cek penerima bansos" sudah 3 baris di 320).
3. `brand.json`: kunci `home` → `idle` (M4) dan kalimat n6 ditinjau redaksi.
4. `practice.reading` terisi dengan artikel terbit (jembatan arena).
5. OG bawaan, meta description beranda, dan halaman kebijakan yang ditaut footer (QA §4).
6. Konten halaman arena produksi: baseline memuat "Tiga materi SKD" dan "Sumber resmi" (SSCASN, BKN, KemenPANRB), sedangkan render lokal hanya "Cara berlatih". Pastikan isi produksi tampil utuh di civic.
7. Selama jeda antara deploy dan aktivasi `civic`, maskot sudah tampil di template `news` (`news-sebelum-aktivasi-arena.360.png`). Dengan token produksi (biru tua) ini bisa diterima, tetapi jalankan `site:brand` segera (runbook §22.1 langkah 2) dan buat jeda sesingkat mungkin.
