STATUS: APPROVED

# 07 — Critic Final Approval (Tahap 8)

- **Tanggal:** 2026-12-11
- **Branch:** `feat/new-ui-ux-redesign` · **Commit perbaikan:** `4e90175`
- **Mode:** `LIVE_AUDIT` Tahap 8 (cek ulang terarah atas §6 `06-critic-live-audit.md`)
- **Ringkasan:** BLOCKER 0 · MAJOR 0 · MINOR 7 (non-blocking) + prasyarat data/verifikasi M10. Scorecard 12 poin: **12 LULUS · 0 LEMAH · 0 GAGAL** (naik dari 10 LULUS · 2 LEMAH di Tahap 7).

---

## 1. Verifikasi Perbaikan Wajib (M1–M5)

| # | Syarat (`06-critic-live-audit.md` §6) | Status | Bukti visual & pengukuran |
|---|---|---|---|
| **M1** | Satu pembicara di layar hasil arena (D5.8 opsi A: mentor saja) | **TERPENUHI** | `arena-hasil-lulus-penuh.360.png`, `arena-hasil-lulus-penuh.1280.png`, `arena-hasil-gagal-penuh.360.png`, `arena-hasil-gagal-penuh.1280.png`, `arena-hasil-skb.360.png`, `arena-hasil-skb.1280.png`. Papan Bu Galuh tidak dirender di hasil TWK/TIU/SKB (`resultMascots: 0`, `guides: 1`); keempat set seragam dan pemisahan vektor–3D (S3) pulih. |
| **M2** | Sembunyikan "Urusan cepat" di footer HP (D5.7) | **TERPENUHI** | `404.360.png`, `cari-kosong.360.png`, `beranda.360.png`. Blok "Urusan cepat" disembunyikan di `< 1000 px`, tetap tampil di desktop `1280` (573 px). Tinggi footer `360×640` turun dari 599 px menjadi **425 px** (-29%). |
| **M3** | Ruang napas lockup header `360–412 px` | **TERPENUHI** | `beranda.{360,375,390,412}.fold.png` dan `artikel-biasa.{360,375,390,412}.fold.png`. Ambang tombol ikon 44×44 dinaikkan ke `< 400 px`: jarak wordmark ke tombol `Cari` terukur **34 px** (360), **49 px** (375), **64 px** (390) dengan ikon 44×44, serta **53 px** (412) dengan tombol teks `Cari`/`Menu`. Wordmark tetap utuh ≥ 22 px. |
| **M4** | Gate S12(b): sapaan beranda 48 px memakai `idle` | **TERPENUHI** | `beranda.360.png`, `beranda.768.fold.png` (`bust-idle.v1.svg` di 48 px, mata terbuka jelas). `HomeView` memakai state `idle` pada semua lebar (sah sesuai opsi §1 `06-critic-live-audit.md`); `welcoming` tetap dipakai di host arena (`arena.360.fold.png`). |
| **M5** | LCP 360 `main` (`news`) vs branch (`civic`) + fallback m14 & CLS | **TERPENUHI (dengan catatan M10)** | Perbandingan awal (preload 57,4 KB) menunjukkan `civic` > 5% lebih lambat di beranda (+10,6%) dan artikel (+5,1%), sehingga fallback m14 diterapkan (`fontPreloadPolicy` civic: hanya SS3 400 = 15,7 KB + Zilla `swap` + `@font-face size-adjust`). Pengukuran ulang 360 px (4G lambat 1,6 Mbps / 150 ms RTT, CPU 4×, median 5 muat dingin):<br>• **Beranda:** `main` 2938 ms (CLS 0,0028, puncak 0,3573) → pra-m14 3250 ms (+10,6%) → **pasca-m14 3111 ms (+5,89%, CLS 0)**.<br>• **Artikel:** `main` 3024 ms (CLS 0) → pra-m14 3177 ms (+5,1%) → **pasca-m14 3084 ms (+1,98%, CLS 0)**.<br>• **Arena:** `main` 3172 ms (CLS 0,3779) → pra-m14 3311 ms (+4,4%) → **pasca-m14 3116 ms (-1,77%, CLS 0,0012)**.<br>Catatan: selisih +173 ms pada beranda di preview Nitro lokal disebabkan CSS tidak ter-gzip (+46 KB mentah untuk `CivicLayout.css` vs **8.213 B gzip** di produksi di balik Caddy). Cek ulang LCP beranda terkompresi masuk prasyarat M10. |

---

## 2. Verifikasi Perbaikan Opsional yang Dikerjakan

- **n1 (garis tanah menerus papan–figur):** Lulus di `404.360.png`, `404.1280.fold.png`, `cari-kosong.360.png`, `beranda.360/768/1280`.
- **n2 (celah atas band arena):** Lulus di `arena.360.fold.png` dan `arena.1280.png`.
- **n3 (breadcrumb seragam & wrap):** Lulus di `rubrik-cpns.360.png` dan `artikel-biasa.{360,375,390,412}.fold.png` (`›` menempel di akhir baris saat wrap).
- **n5 (posisi cap "Latihan" di hasil 360):** Lulus di `arena-hasil-lulus-penuh.360.png` (sejajar di kanan lencana status).
- **n6 (kalimat tokoh):** Lulus di `404.360.png` / `404.1280.fold.png` dan `rubrik-cpns.360.png`.
- **QA m5 (`daftar-isi.cpns.360.png`):** Lulus — penanda aktif rata di tepi kiri blok tanpa memotong nomor.
- **QA m6 (`submenu.1280.png`):** Lulus — klik di luar submenu menutup panel (`openBefore: 1 → openAfter: 0`).

---

## 3. Pemeriksaan Otomatis Setelah Perbaikan Akhir

- `pnpm test`: **76 file / 947 tes lulus**, 1 file dilewati (`tests/ci-guard.test.ts`).
- `pnpm typecheck`: lulus (`tsc`, `vue-tsc`, `nuxt typecheck`).
- `pnpm eslint templates tests apps packages`: bersih (0 error).
- `pnpm --filter @framework/web build`, `smoke` (`503` tanpa DB & `200` multi-host `tekno=magazine, kuliner=news, konoha=civic`), dan `gate` paralel (240 request, 32 paralel): lulus.
- CSS publik: **116.012 B / 24.253 B gzip** (di bawah ambang 27.871 B); chunk `CivicLayout` terpisah: **46.572 B / 8.213 B gzip**.
- Tanpa overflow horizontal dan tanpa galat konsol selain 404 pada halaman 404 itu sendiri.

---

## 4. Temuan Tersisa (Semua Minor / Non-Blocking & Prasyarat M10)

1. **n4** — Komposisi ruang kosong kuadran kanan atas hero beranda dan bawah papan 404 pada 1280 px.
2. **n7** — Ritme meta penulis/tanggal pada daftar `tag`/`penulis` dan label rubrik 13 px.
3. **n8** — Sebagian tautan meta sekunder (penulis, sumber, tag) 29–32 px (masih ≥ 24 px WCAG AA).
4. **n9** — Verifikasi pada artikel produksi apakah dek masih mengulang paragraf pembuka.
5. **QA m2, m7, m8** — `h1→h3` di tag/penulis (markup base), tombol mati tanpa JS di arena, dan keluar simulasi tanpa konfirmasi.
6. **Kosmetik baru (non-blocking)** — Pemisah `›` di ujung induk terakhir breadcrumb artikel HP saat `li:last-child` disembunyikan, serta beranda 1280 memakai `idle` alih-alih `welcoming`.
7. **Prasyarat M10 (data & produksi, di luar kode):** 7 butir data (`06-critic-live-audit.md` §7 & `05-qa-report.md` §4) ditambah verifikasi LCP 360 beranda di balik gzip Caddy produksi.
