# Spesimen huruf 360 px (Orkestrator, 2026-12-11)

`typo-360.html` dirender Chromium (Playwright 1.49) ke `typo-360.png`. Kolom 360 px, padding 16 px, h1 28/1.15, h2 20/1.2, isi Source Sans 3 17/1.55. Empat judul terpanjang produksi.

| Huruf | PKH | PIP | BPJS TK | MPR | Total baris | Total tinggi | woff2 (latin, 1 bobot) |
|---|---|---|---|---|---|---|---|
| Zilla Slab 700 | 5 | 5 | 4 | 5 | **19** | 612 px | 26,1 KB |
| Bitter 700 | 5 | 6 | 5 | 5 | 21 | 676 px | 18,6 KB |
| Plus Jakarta Sans 800 (saat ini) | 5 | 6 | 5 | 5 | 21 | 676 px | 11,9 KB |
| Fraunces 700 | 6 | 6 | 5 | 6 | 23 | 740 px | 18,2 KB |

Catatan: Zilla Slab adalah huruf merek Mozilla (lisensi OFL, sah dipakai) — pertimbangan identitas, bukan hukum. Penilaian estetik diserahkan ke Creative Director + Critic.

## Lockup header (`lockup-360.html` → `lockup-360.png`)
Glif Ketupat Anyam R2 (32 px) + wordmark "BeritaKonoha.id" Zilla Slab 700 22 px (lebar 160 px), tombol teks 44 px "Cari" + "Menu".
- 360 kop putih: muat, tidak terpotong.
- 360 biru tua: muat ("BeritaKonoha" putih, ".id" kuning).
- **320 kop putih: ".id" terpotong oleh tombol Cari** → di < 360 px tombol wajib jadi ikon 44 px (cadangan UX), atau wordmark 19 px. QA memverifikasi di Tahap 7.
