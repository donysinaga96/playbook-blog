# 03 — Uji Render Nyata Maskot R2 (Orkestrator)

Tanggal 2026-12-11. 15 SVG di `mascot/r2/` dirender `sharp` 0.35.5 ke `mascot/r2/render/`. Semua valid, tanpa galat.

Berkas uji:
- `*-icon-SHEET.png`, `glyph-SHEET.png`: ukuran asli 16/32/48/64/180 (glif: 16/24/32/48) di latar terang & gelap, baris grayscale, zoom 6× untuk 16/24/32.
- `*-fullbody-KOMPOSIT-MENTOR.png`: maskot + Bima/Sena/Tegar/Rani (WebP produksi) pada tinggi 369, 128 (menu arena), 68 (avatar kartu).
- `*-fullbody-SILUET.png`: siluet alpha 48 px maskot vs 4 mentor.
- `*-bust.png`, `*-ekspresi.png` (10 state), `lockup-*.png`.

## Ukuran file (gzip)
| File | A Galuh | B Asih | C Ratri |
|---|---|---|---|
| bust | 3,2 KB | 2,7 KB | 3,2 KB |
| fullbody | 3,2 KB | 2,8 KB | 3,1 KB |
| icon | 2,5 KB | 1,8 KB | 2,2 KB |
| lembar 10 ekspresi | 6,2 KB | 5,9 KB | 6,5 KB |
Glif bersama 0,7 KB. Semua di bawah anggaran D1.3 (≤ 8 KB bust, ≤ 14 KB badan penuh).

## Pengamatan faktual (putusan milik Critic)
1. **Perbedaan antar-konsep nyata**: konstruksi wajah, rambut/kerudung, properti, dan postur berbeda; tidak lagi "satu wajah tiga kostum".
2. **Usia & wibawa** terbaca jelas (garis senyum, kelopak turun, uban, alis tegas).
3. **Glif Ketupat Anyam**: di 16 px terbaca sebagai satu bentuk belah ketupat kuning bertangkai di ubin biru tua; grayscale tetap satu massa terang. Tangkai di 16 px menjadi 2–3 piksel.
4. **A Galuh — uban pelipis** berupa dua pita abu vertikal di sisi wajah: di ikon 48–180 px dan lockup header terbaca seperti **headset / penutup telinga**.
5. **Gaya vs mentor 3D**: maskot tetap vektor bergaris (garis tinta gelap pada siluet luar), mentor vinyl 3D tanpa garis. Proporsi maskot ±3–3,5 kepala vs mentor ±1,8 kepala → di komposit maskot tampil sebagai "orang dewasa di antara anak-anak". Apakah ini hierarki yang tepat (pemimpin) atau tidak serasi — putusan Critic.
6. **Lockup**: wordmark dirender dengan huruf sans bulat (bukan Zilla Slab 700 yang dipilih Creative di R2, bukan juga PJS 800) → bentrok dengan K11/D1.17. Ubin wajah di lockup 64 px kecil di 360 px; versi glif di header lebih bersih.
7. C Ratri: state `confused` — lengan kanan tampak terlepas/terlipat tidak wajar.
8. B Asih: tongkat berkepala ketupat + kerudung biru tua membuat siluet terkuat; perhatikan D1.10.

## R2.1 — render ulang setelah perbaikan terarah (D2.1, D2.3, D2.13)
- #4 **tertutup**: uban Bu Galuh kini satu sapuan perak di garis rambut; di ikon 48/180 tidak lagi terbaca headset.
- #6: lockup SVG kini simbol saja; pratinjau wordmark Zilla 700 dirender dari font asli di `specimen/lockup-360.png` (lihat `specimen/README.md`): muat di 360, terpotong di 320 → D2.16.
- #7 **tertutup**: lengan `confused` C keluar dari bahu, siku ke atas, tangan di sisi kepala.
- Gelar lore di label SVG kini "Tetua Desa".
