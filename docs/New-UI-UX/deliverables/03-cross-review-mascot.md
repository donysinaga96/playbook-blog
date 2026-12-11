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
