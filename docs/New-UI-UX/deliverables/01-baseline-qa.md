# 01 — Baseline QA (Tahap 1, mode BASELINE)

Tanggal: 2026-12-11 · Branch `feat/new-ui-ux-redesign` · Penguji: redesign-qa-verifier

## 1. Skrip yang tersedia
- Root: `dev`, `build`, `lint` (eslint .), `typecheck` (tsc + vue-tsc templates + nuxt typecheck), `test` (vitest run), `check` (lint+typecheck+test), `db:*` (docker compose).
- apps/web: `dev` (nuxt dev, host localhost, port 3000), `build`, `typecheck`, `smoke`, `gate`, `browser-check` (Playwright, memakai host `*.localhost`), `gate:admin`, `gate:proxy`, `gate:content`.
- Browser: Playwright dengan Chromium 1148 dan 1255 di `~/.cache/ms-playwright` (sudah ada).
- Hanya `vitest run` yang dijalankan. Lint, typecheck, dan build TIDAK dijalankan di baseline ini.

## 2. Unit test baseline
Perintah: `npx vitest run --reporter=dot` (root repo)

Hasil nyata: **13 file gagal, 50 lulus, 1 dilewati (64 file). 108 test gagal, 631 lulus, 87 dilewati (826 test).** Durasi sekitar 8 detik.

Penyebab:
- 107 kegagalan: `connect ECONNREFUSED 127.0.0.1:5432`. Postgres lokal tidak berjalan. `docker` tidak ada di distro WSL ini (hanya shim Docker Desktop Windows yang tidak aktif) dan tidak ada `psql` atau `postgres`. File terdampak: `packages/core/src/{content/seed-consistency, editor/editor-repository, feeds/feeds, generated/generated-repository, repositories/repositories, repositories/user-repository, revenue/revenue-repository, site/provision, site/resolve, views/build-page, views/view-models.snapshot}.test.ts` dan `packages/db/src/client.test.ts`. Ini kendala lingkungan, bukan regresi kode. Test lain yang butuh DB mungkin dilewati (87 skipped).
- 1 kegagalan bukan karena DB: `tests/multisite-names.test.ts > kode bersama tidak menyebut beritakonoha`. Ada 16 sebutan "beritakonoha" di file kode bersama, antara lain `.claude/agents/redesign-*.md`, yang baru ditambahkan commit 9a4049f (dokumen redesign). Guard "nama bersama harus netral" ini akan gagal selama file-file itu ada di jalur yang dipindai. Perlu keputusan orkestrator: kecualikan `.claude/agents/` dan `docs/New-UI-UX/` dari pemindaian atau ubah penamaannya. Daftar lengkap 16 entri hanya terlihat sebagian (output dipotong), jalankan ulang tes itu untuk melihat semuanya.
- Snapshot: 14 snapshot ditandai "obsolete" di `view-models.snapshot.test.ts`, karena tesnya gagal sebelum sampai ke assertion (akibat DB). Tidak diubah.

Kesimpulan: baseline TIDAK hijau penuh di lingkungan ini. Seluruh suite yang tidak butuh DB lulus kecuali satu guard penamaan di atas. Hijau penuh hanya bisa dikonfirmasi setelah Postgres lokal tersedia (`pnpm db:up` di mesin ber-Docker, atau Postgres native).

## 3. Web lokal dan screenshot
Perintah: `cd apps/web && pnpm dev` (di background, PID dicatat, lalu dimatikan).
- Server Nuxt berhasil start ("Ready in 5.60s", mode multi-site, admin host `admin.localhost`).
- `curl -H "Host: beritakonoha.localhost:3000" http://localhost:3000/` mengembalikan **HTTP 500**: `Failed query: select ... from "sites"` dari `server/middleware/site.ts` (`resolveSiteRequest`). Sebab sama: tidak ada Postgres di `localhost:5432` (`DATABASE_URL` di `.env` menunjuk DB lokal `blog_dev`, bukan produksi).
- Semua halaman (Beranda, Artikel, Kategori, Latihan CPNS, pencarian, 404) akan melewati middleware yang sama, jadi tidak ada yang bisa dirender. Tidak ada percobaan menyambung ke DB produksi (dilarang).
- **Screenshot baseline BeritaKonoha: TIDAK ADA.** Folder `docs/New-UI-UX/deliverables/screenshots/baseline/` tidak dibuat karena kosong. Pengecekan overflow 320/360 tidak dapat dilakukan, tidak ada klaim apa pun tentangnya.
- Catatan: `apps/web/.browser-check/` (git-ignored, tanggal 2026-11-22) berisi screenshot lama situs demo (tekno/kuliner/admin) pada 1280 dan 390. Itu bukan BeritaKonoha dan tidak dipakai sebagai baseline.
- Dev server sudah dimatikan (PID dan anak proses), port 3000 bebas.

## 4. Kendala dan langkah agar baseline lengkap
1. Sediakan Postgres lokal (Docker di mesin lain atau Postgres native dengan `DATABASE_URL` di `.env`), jalankan migrasi (`pnpm db:migrate`), dan seed site beritakonoha (lihat `apps/web/scripts/sites/beritakonoha/demo.ts`, `pnpm --filter @framework/web demo`, hanya ke DB lokal).
2. Jalankan `pnpm dev`, lalu skrip Playwright dengan host `beritakonoha.localhost:3000` (Chromium sudah terpasang).
3. Ulangi `vitest run` untuk memastikan 107 kegagalan DB hilang.
4. Putuskan penanganan guard `tests/multisite-names.test.ts`.
Mode VERIFY pasca-implementasi akan menghadapi hambatan yang sama bila DB belum tersedia.

---

## Addendum Orkestrator — Baseline dari situs produksi (2026-12-11)

Karena dev server lokal tidak bisa jalan tanpa Postgres, Orkestrator mengambil baseline **baca-saja** dari `https://beritakonoha.id` (tanpa login, tanpa menulis apa pun).

Kendala lingkungan yang diatasi (dicatat agar Tahap 7 bisa mengulang):
- Resolver DNS WSL belum mengenali domain (NS sudah pindah ke Cloudflare). Chromium dijalankan dengan `--host-resolver-rules=MAP beritakonoha.id 104.21.32.88` (IP dari DNS Google).
- Chromium Playwright 1148 butuh `libnss3`, `libnspr4`, `libasound2` yang tidak terpasang dan sudo tidak tersedia → paket `.deb` diekstrak ke `~/.local/chromelibs` dan dipakai lewat `LD_LIBRARY_PATH`.
- Jaringan memakai proxy inspeksi TLS korporat (`Forward Trust CA`, sudah dipercaya sistem di `/etc/ssl/certs/corp-ca.pem`). CA itu diimpor ke NSS db terisolasi di scratchpad (`HOME` sementara), tanpa mengubah konfigurasi pengguna.
- Perintah: `LD_LIBRARY_PATH=~/.local/chromelibs/usr/lib/x86_64-linux-gnu PLAYWRIGHT_BROWSERS_PATH=~/.cache/ms-playwright HOME=<scratch>/chromehome node shot.mjs <outdir>`.

Hasil (17 screenshot di `screenshots/baseline/`, metrik mentah di `screenshots/baseline/_metrics.json`):

| Halaman | Path | 1280 | 360 | 320 | h1 | Overflow |
|---|---|---|---|---|---|---|
| Beranda | `/` | 200 | 200 | 200 | **0** | tidak |
| Artikel | `/bantuan-sosial/panduan-pkh-…` | 200 | 200 | 200 | 1 | tidak |
| Kategori | `/category/bantuan-sosial` | 200 | 200 | — | 1 | tidak |
| Latihan CPNS | `/p/latihan-cpns` | 200 | 200 | 200 | 1 | tidak |
| Cari | `/search?q=bansos` | 200 | 200 | — | 1 | tidak |
| Cari kosong | `/search?q=zzzqxqxtidakada` | 200 | 200 | — | 1 | tidak |
| 404 | `/halaman-yang-tidak-ada-xyz` | 404 | 404 | — | 1 | tidak |

Temuan baseline:
- **Beranda tidak memiliki `<h1>`** (SEO/A11y) — harus diperbaiki di redesign.
- Tidak ada horizontal overflow pada 320 & 360; tidak ada gambar rusak; tidak ada console error selain 404 yang memang diharapkan.
- Header mobile 320px: tombol "Cari" dan "Menu" bertumpuk dua baris di samping logo, nav tab horizontal terpotong ("Panduan…") tanpa indikator scroll.
- Rute pencarian aktual adalah `/search` (bukan `/cari`).

Catatan untuk Orkestrator/pemilik: guard `tests/multisite-names.test.ts` gagal karena kata "beritakonoha" di `.claude/agents/redesign-*.md` (commit 9a4049f). Ini perlu keputusan pemilik — tidak disentuh di Fase 1.
