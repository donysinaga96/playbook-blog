# Halaman Latihan CPNS (`/p/latihan-cpns`, viewKey `practice`)

Aturan halaman ini menimpa [MASTER.md](../MASTER.md). Disusun 8 Des 2026 atas permintaan pemilik proyek: halaman latihan soal yang interaktif, ditemani pemandu animasi untuk setiap jenis tes. Keputusan teknisnya: [ADR-014](../../../docs/adr/014-arena-latihan-soal.md).

## Yang berbeda dari MASTER

| Aturan MASTER | Di halaman ini | Alasan |
|---|---|---|
| Tanpa animasi kecuali buka/tutup menu | Pemandu bergerak (bernapas, berkedip, melambai, bicara, melompat saat benar, menunduk saat salah), pilihan jawaban bergetar/berdenyut, cincin skor terisi, konfeti bila lolos | Pemandu yang hidup adalah inti permintaan; latihan terasa menemani, bukan formulir |
| Tanpa ikon atau hiasan yang tidak membawa informasi | Empat karakter pemandu (ilustrasi SVG) | Karakter membedakan jenis tes dan membawa umpan balik (ekspresi + kalimat) |
| Kolom isi 680 px | Arena sampai 960 px; block isi halaman di bawahnya tetap 680 px | Di desktop pemandu menempel di samping soal |
| Bayangan hanya untuk laci menu | Bayangan tipis pada kartu tes yang disorot dan pada pemandu yang menempel di HP | Menandai elemen yang bisa diketuk / yang menutupi isi saat digulir |

## Yang tetap berlaku

- Semua gerak mati bila `prefers-reduced-motion: reduce`; balon ucapan langsung tampil utuh.
- Kalimat pemandu diumumkan sekali lewat `aria-live`; ilustrasi `aria-hidden`, nama pemandu selalu ditulis sebagai teks.
- Warna tidak menjadi satu-satunya pembawa arti: setiap pilihan yang dinilai diberi label teks ("Benar", "Pilihanmu", "Nilai 4"), hasil diberi status tertulis.
- Teks selalu di atas putih atau biru tua. Warna karakter hanya untuk garis, aksen, dan ilustrasi; teks berwarna karakter memakai varian gelapnya (≥ 7:1).
- Target sentuh ≥ 44 px (pilihan jawaban, tombol, nomor soal); tanpa scroll ke samping di 320–360 px (diuji 360 dan 1280 px).
- Tombol berupa teks. Papan ketik: A–E memilih, panah kiri/kanan pindah soal.

## Pemandu

| Tes | Pemandu | Karakter | Warna garis / teks |
|---|---|---|---|
| TWK | Pak Komo | komodo, syal merah putih | `#4f8a3c` / `#2c5320` |
| TIU | Prof. Uhu | burung hantu berkacamata | `#8b5e3c` / `#55361f` |
| TKP | Mbak Utan | orangutan, slayer kuning | `#c8641e` / `#7d340b` |
| SKB | Bang Noa | anoa, kartu identitas pegawai | `#5b5e6e` / `#2f313a` |

Di HP (< 1000 px) pemandu menempel di atas soal agar petunjuk dan reaksinya selalu terlihat; di desktop menempel di kolom kiri.
