# 02 — Uji Render Nyata Konsep Maskot (Orkestrator)

Tanggal 2026-12-11. SVG di `mascot/` dirender dengan `sharp` 0.35.5 ke `mascot/render/`:
- `*-bust.png` (768 px), `*-ekspresi.png` (768 px)
- `*-icon-{16,32,64,180,512}.png`
- `*-icon-SHEET.png`: baris atas = ukuran asli 16/32/64/180 di latar terang (kiri) & gelap (kanan); baris bawah = zoom 8× nearest-neighbour dari 16 px & 32 px, crop lingkaran 180 px, dan avatar lingkaran 40 px.

Semua 9 SVG valid dan ter-render tanpa galat.

## Pengamatan faktual (bukan putusan — putusan milik Critic)

| Aspek | A · Laras | B · Kirana | C · Rinjani |
|---|---|---|---|
| 16 px | terbaca "wajah dalam cakram kuning"; tusuk-pena bintang **hilang**; uban perak tersisa 1–2 piksel terang | kubah kerudung marun membentuk siluet paling jelas; bros bintang menjadi 1 piksel kuning | massa rambut gelap bulat; sanggul & bintang **lebur** |
| 32 px | bob + garis uban terbaca; bintang jadi gumpalan kuning di kanan atas | kerudung + wajah terbaca; tahi lalat tak terlihat | ikal terbaca sebagai tekstur; rompi jingga jadi pembeda utama |
| 180 px lingkaran | aman di crop; bintang sedikit menyentuh tepi cakram | aman | sanggul + bintang mepet tepi atas cakram |
| Pembeda antar-konsep di 16 px | terutama **warna** (biru tua/marun/jingga), bukan siluet — ketiganya memakai bingkai identik ubin biru tua + cakram kuning | | |
| Rig ekspresi | 4 panel (idle/serious/happy/thinking) berganti alis-mata-mulut dengan lapisan dasar sama — **rig terbukti** di ketiga konsep | | |

## Pertanyaan terbuka yang perlu ditantang Critic
1. **Kesan usia & wibawa.** Arketipe pemilik: kuat, dewasa, berwibawa. Ketiga bust tampil muda/ramah (mata besar bulat, pipi merona, proporsi kepala besar). Apakah ini "evolusi selaras chibi" yang sah, atau kehilangan wibawa yang diminta?
2. **Generik avatar-maker?** Gaya garis tebal seragam + pipi merona + latar lingkaran pastel umum di generator avatar. Apa yang membuat salah satunya *ikonik* dan bukan sekadar avatar orang?
3. **Bingkai identik** (ubin biru tua + cakram kuning) membuat ikon lebih mirip "lencana BeritaKonoha" daripada wajah karakter di 16 px. Apakah itu justru tepat (brand mark), atau melemahkan pengenalan karakter?
4. **Konsep B (kerudung)**: siluet terkuat di 16 px dan dekat dengan pembaca; perlu penilaian sensitivitas (representasi agama pada konten jenaka/meme, politik) dan dampak pada konten medsos.
5. Keselarasan dengan 4 mentor chibi 3D (WebP) — gaya vektor datar di samping render 3D: menyatu atau tampak dari dunia lain?
