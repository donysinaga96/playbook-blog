# Halaman Latihan CPNS (`/p/latihan-cpns`, viewKey `practice`)

Aturan halaman ini menimpa [MASTER.md](../MASTER.md) dan menggabungkan aturan arena bersama (`ADR-014`, `templates/base/src/components/practice/PracticeArena.vue`) dengan skin visual `templates/civic/src/styles/arena.css`.

## Yang berbeda dari MASTER

| Aturan MASTER | Di halaman ini | Alasan |
|---|---|---|
| Tanpa karakter 3D dan loop gerak | Empat mentor ninja chibi 3D (`Kak Bima`, `Prof. Sena`, `Mas Tegar`, `Mbak Rani`) di `templates/base/src/components/practice/guides/` | Pemandu membedakan jenis tes dan memberi umpan balik kontekstual |
| Garis ganda biru tua di latar putih | Band pembuka Akademi biru tua *full-bleed* bergaris ganda kuning (`--cv-mark`) menempel langsung di bawah header | Menandai zona interaktif Akademi tanpa memutus keterbacaan |
| Tanpa cap di halaman lain | Satu-satunya cap lingkaran bergaris ganda **"Latihan"** hanya muncul saat skor melewati ambang latihan proporsional | Penghargaan visual yang jelas namun tetap menegaskan status latihan |

## Pemisahan Host Maskot dan Mentor

- **Menu awal (`stage === 'menu'`):** Maskot **Bu Galuh** (`welcoming`, `72 px` HP / `120 px` desktop) tampil di dalam papan tugas krem (`.practice__host--mascot`), terpisah secara bidang dan skala dari barisan 4 mentor di biru tua.
- **Layar hasil (`stage === 'result'`):** Hanya **mentor** set yang bersangkutan menjadi satu-satunya pembicara (keputusan D5.8 opsi A) untuk menjaga satu suara yang spesifik per tes dan mencegah benturan gaya vektor–3D.
- **Kartu ujian:** Disusun sebagai stub mentor ber-perforasi vertikal (`#set-<key>` sebagai sasaran tautan dalam dari artikel/rubrik), tanpa rotasi sorotan otomatis dan tanpa *pill* atau konfeti.

## Yang tetap berlaku

- Satu `<h1>` per tahap dan satu wilayah `aria-live="polite"` terpusat.
- Semua gerak mati bila `prefers-reduced-motion: reduce`; dialog konfirmasi `alertdialog` mengelola fokus dan mendukung `Esc`.
- Warna tidak menjadi satu-satunya pembawa arti: pilihan jawaban memakai label tertulis (`"Benar"`, `"Pilihanmu"`, `"Nilai 1–5"`), status hasil memakai teks lengkap (`"Di atas ambang latihan (proporsional)"` / `"Belum mencapai ambang latihan"`).
- Target sentuh `≥ 44 px` untuk seluruh opsi A–E, tombol navigasi, peta nomor soal, dan tautan; kontrol keyboard `A–E` serta panah kiri/kanan berfungsi di tahap soal.
- `localStorage` memakai kunci `practice:v1:<key>`; mengulang soal yang belum tepat saja tidak menimpa skor terbaik.
