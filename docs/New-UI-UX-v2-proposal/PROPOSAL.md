# Proposal Visual v2 — Maskot, Icon Web & Gambar BeritaKonoha.id

- **Lokasi folder:** `docs/New-UI-UX-v2-proposal/` (terpisah sepenuhnya; `docs/New-UI-UX/deliverables/` **tidak diubah**)
- **Status:** Draft Preview Resolusi Kecil (640px wide, hemat token) — **Menunggu Persetujuan Arah Desain**
- **Prinsip:** Mempertahankan seluruh struktur UI/UX "Map Warga", palet resmi (`#0e2f56` navy · `#ffc93c` kuning emas · `#faf6ee`/`#ffffff` kertas), dan tipografi (`Zilla Slab` + `Source Sans 3`), sambil **menaikkan kelas visual** maskot, icon web, dan gambar editorial ke standar produk flagship.

---

## 1. Diagnosis Masalah Aset v1 (`docs/New-UI-UX/deliverables`)

| Aset | Kondisi v1 | Akar Masalah | Solusi v2 |
|---|---|---|---|
| **Maskot Bu Galuh** | SVG 2D manual datar & kaku | Digambar dari kode path SVG → **jomplang total** dengan 4 mentor Arena CPNS yang sudah bergaya **3D soft-matte vinyl chibi** (seperti Pop Mart / Pixar figurine) | Render **3D Soft-Matte Vinyl Chibi** yang **100% se-semesta** dengan 4 mentor, ramah, ekspresif, dan diekspor sebagai WebP/PNG transparan tajam |
| **Icon Web & Favicon** | Ketupat kuning di kotak biru | Terlalu literal seperti ornamen ketupat Lebaran, datar & terasa generik di ukuran kecil | Tawarkan **3 arah logo geometris modern** yang tajam di 16px–512px, tetap membawa identitas portal berita + desa/gulungan tanpa kesan musiman |
| **OG Image & Gambar** | Kanvas kosong ditempeli SVG datar | Kurang hierarki editorial, kosong, dan tidak memberi kesan media terpercaya | Komposisi editorial "Map Warga" bersih (garis ganda, stabilo kuning pada tagline) dipadukan dengan render 3D maskot berkualitas studio |

---

## 2. Opsi Maskot v2 (3D Soft-Matte Vinyl — Se-semesta dengan 4 Mentor)

Semua opsi **100% IP-safe** (tanpa ikat kepala logam, tanpa tanda dahi, tanpa simbol Naruto) dan memakai palet resmi `#0e2f56` + `#ffc93c`.

### Opsi M1 — Bu Galuh · Klasik 3D Vinyl (Rekomendasi Utama)
Preview: `previews/mascot-opsi-a-3d-klasik-640w.jpg`

- **Karakter:** Tetua Desa Penjaga Gulungan (~45–48 tahun) — berwibawa, hangat, menenangkan, dengan proporsi chibi dewasa (~2,3 kepala) yang **langsung menyatu** saat disandingkan dengan 4 mentor TWK/TIU/TKP/SKB.
- **Ciri khas:** Sanggul samping rendah dengan 2 helaian perak alami (tidak lagi terbaca bando/headset), jas silang navy berlis emas, sabuk kain, dan tabung gulungan bambu rapi di punggung dengan tali selempang gesper emas.
- **Kelebihan:** Paling setia dengan lore *FINAL-DESIGN-SPEC*, paling nyambung dengan nuansa "Desa Konoha" tanpa melanggar IP, dan tetap sangat berwibawa untuk rubrik serius (bansos/dokumen).

### Opsi M2 — Bu Galuh · Modern Civic Guide (Lebih Segar & Energik)
Preview: `previews/mascot-opsi-b-3d-modern-640w.jpg`

- **Karakter:** Versi lebih muda & modern (~36–40 tahun) — terasa seperti *chief editor* / pemandu layanan publik modern yang cerdas dan sangat mudah didekati.
- **Ciri khas:** Kacamata bulat tipis biru tua, sanggul rendah dengan tusuk konde emas, luaran haori/blazer navy modern berlis kuning, lanyard, buku/map berkas, dan tabung gulungan bambu ringkas di pinggang.
- **Kelebihan:** Daya tarik media sosial/avatar lebih *fresh* dan modern; kacamata langsung memberi kesan "ahli informasi & panduan". (Catatan: sedikit lebih mirip gaya mentor TIU yang juga berkacamata.)

---

## 3. Opsi Icon Web & Favicon v2

Preview: `previews/icon-web-3-opsi-640w.jpg`

| Opsi | Konsep | Karakter Visual | Keterbacaan 16px–32px |
|---|---|---|---|
| **I1 · Scroll-Folder Monogram** | Gulungan kertas yang membentuk monogram `BK` | Unik, editorial, bernuansa gulungan berkas | Baik (catatan: jika dipilih, huruf `B` di kiri akan dipertegas agar tidak terbaca `TK`) |
| **I2 · Civic Diamond Crest** *(Rekomendasi)* | Buku/panduan terbuka di dalam bingkai berlian emas di ubin navy | Paling **premium & otoritatif**, langsung nyambung dengan motif belah ketupat di ikat kepala 4 mentor tanpa terlihat seperti ketupat Lebaran | Sangat tajam & simetris di semua ukuran |
| **I3 · Origami News Leaf** | Lembaran koran/berita modern dengan lipatan pojok emas & aksen daun minimalis (*Konoha* = daun) | Paling **media-first**, modern, bersih, dan punya referensi halus ke nama "Konoha" | Sangat tajam & langsung terbaca sebagai situs berita |

---

## 4. Contoh Gambar OG Default v2

Preview: `previews/og-default-preview-640w.jpg`

- Memadukan tata letak editorial "Map Warga" (kertas krem `#faf6ee`, garis ganda biru tua, judul slab `BeritaKonoha.id`, stabilo kuning `#ffc93c` pada `"Urusan warga, dijelaskan sampai tuntas."`) dengan figur 3D Bu Galuh di sisi kanan.
- Pada versi produksi final, emblem di kiri atas akan diganti menggunakan **Icon Web yang disetujui** (I1, I2, atau I3).

---

## 5. Rencana Produksi Final (Setelah Disetujui)

Begitu Anda memilih kombinasi **Maskot (M1 / M2 / revisi)** dan **Icon Web (I1 / I2 / I3 / revisi)**, baru kita produksi aset kualitas penuh di folder baru ini (atau langsung siap integrasi ke `apps/web/scripts/sites/beritakonoha/brand/`):

1. **7 State Maskot Bust HD (512×512 PNG/WebP transparan, konsisten satu wajah & pencahayaan):**
   `welcoming`, `teaching`, `serious`, `confused`, `surprised`, `celebrating`, `idle` + opsional 1 pose full-body untuk Tentang/medsos.
2. **Paket Icon Web Vektor Presisi (SVG murni hasil desain ulang + ekspor PNG):**
   `favicon.svg`, `favicon-16.png`, `favicon-32.png`, `icon-48.png`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, plus lockup header kop putih & biru tua.
3. **OG Image Default HD (1200×630 ≤ 200 KB)** & **Avatar Medsos (512×512)** yang selaras dengan ikon dan maskot terpilih.
