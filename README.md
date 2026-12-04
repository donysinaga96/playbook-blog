# Blog Framework

Framework web artikel multi-site / multi-template. Satu codebase dan satu schema PostgreSQL
di-deploy menjadi beberapa blog dengan tampilan berbeda. Semua template memakai komponen UI yang
sama dari `templates/base`; perbedaan antar site datang dari design token, CSS, susunan section,
serta menu dan submenu yang mengikuti konten tiap site.

Rencana lengkap, keputusan arsitektur, dan roadmap M0–M5 ada di dokumen
*Revisi Implementation Guide — Framework Web Artikel Multi-Template* (Google Drive).

## Struktur

```
apps/
  web/              Nuxt 4.6: public site + /admin + server/api
packages/
  db/               migration SQL, seed, test integritas, schema Drizzle
  core/             domain: repository data, validasi Zod, block body, view model
  template-kit/     kontrak template: defineTemplate, tipe view model, token -> CSS variable, registry
templates/
  base/             semua komponen UI default
  magazine/         template pertama
  news/             template kedua, pembuktian kontrak
docs/
  dev-setup.md                 setup development (Docker, role database, migration)
  kontrak-agent.md             kontrak payload & database untuk AI agent konten
  panduan-generate-artikel.md  aturan kerja membuat artikel dari daftar judul ke Antrian terbit
  adr/                         catatan keputusan arsitektur
```

Aturan dependency (dijaga ESLint, diuji di `tests/architecture.test.ts`):

- `templates/*` hanya boleh import `@framework/template-kit` dan `@framework/template-base`,
  tidak pernah `core` atau `db`.
- Kode Vue di `apps/web/app/` hanya boleh import tipe dari `core` dan `db`.

## Aturan multi-site

Semua site memakai codebase, database, backup, dan template yang sama. Sebelum memberi nama atau
menulis teks, tanyakan: apakah ini tetap benar untuk site kedua dengan template dan topik lain?
(Latar belakang: [docs/audit/multisite.md](docs/audit/multisite.md).)

- **Nama bersama netral.** Database, bucket, folder, image, unit systemd, perintah CLI, dan variabel
  env tidak memakai nama satu site (`blog`, `blog-backup`, `site:policies --site <kode>`).
- **Identitas site lewat data, bukan kode:** warna, huruf, dan bobot judul lewat token tema; bentuk
  dan hiasan lewat opsi tema (mis. `ornament` di template news); kata-kata yang bergantung jenis
  site lewat kosakata site (`settings.labels`, di `/admin/<site>/settings`). Spesifikasi komponen
  bersama: [design-system/komponen.md](design-system/komponen.md).
- **Teks di template bersama netral** untuk jenis site apa pun (portal panduan, resep, teknologi).
  Semua site berbahasa Indonesia.
- **Yang memang khusus satu site** tinggal di `apps/web/scripts/sites/<kode>/` (konten contoh
  `demo.ts`, nilai halaman kebijakan `kebijakan.json`) dan `design-system/<kode>/`.
- Dijaga `tests/multisite-names.test.ts`: nama site nyata di luar tempat yang diizinkan membuat
  `pnpm test` gagal. Site produksi baru ditambahkan ke daftar `REAL_SITES` di test itu.

## Mulai

Butuh Node 24 (`nvm use`), Docker, dan pnpm lewat corepack:

```bash
corepack enable pnpm
pnpm install
cp .env.example .env        # lalu ganti password
pnpm db:up                  # PostgreSQL 18.7 + migration + role aplikasi + seed
pnpm db:test                # 50 pemeriksaan packages/db
```

| Script | Fungsi |
| --- | --- |
| `pnpm check` | Lint + typecheck + test (sama dengan job `check` di CI) |
| `pnpm lint` | ESLint untuk `.ts` dan `.vue`, termasuk aturan import template (ADR-005) |
| `pnpm typecheck` | TypeScript mode strict (`tsconfig.base.json`) + vue-tsc untuk `templates/` + `nuxt typecheck` untuk `apps/web` |
| `pnpm test` | Vitest |
| `pnpm db:up` | Menyalakan database, menjalankan migration, role aplikasi, dan seed |
| `pnpm db:migrate` | Menjalankan migration baru + seed |
| `pnpm db:pull` | Membuat ulang schema Drizzle dari database (`packages/db/src/schema/`) |
| `pnpm db:test` | Uji lengkap `packages/db` di database terpisah |
| `pnpm db:psql` | Masuk psql sebagai pemilik schema |
| `pnpm db:adminer` | Adminer di http://localhost:8080 |
| `pnpm db:down` | Mematikan database (data tetap) |
| `pnpm db:reset` | Mengulang dari nol (data dev hilang) |

CI GitLab (`.gitlab-ci.yml`) menjalankan job `check` (Node 24) dan `db` (`run_all.sh` di
PostgreSQL 18.7). Keputusan arsitektur dicatat di [docs/adr/](docs/adr/README.md).

Catatan versi: TypeScript dikunci di `~6.0` karena typescript-eslint belum mendukung
TypeScript 7 (peer `typescript <6.1.0`).

Detail ada di [docs/dev-setup.md](docs/dev-setup.md) dan [packages/db/README.md](packages/db/README.md).
