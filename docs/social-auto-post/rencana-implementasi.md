# Rencana Implementasi Teknis: Auto-Post Threads (API Resmi)

Dokumen ini merinci desain teknis dan tahapan implementasi yang terintegrasi dengan arsitektur `playbook` saat ini (Nuxt + PostgreSQL 18 + Drizzle + skill `.claude/skills/tulis-artikel/` + VPS 2 vCPU / 4 GB RAM). Cakupan: **Threads saja**; X dikeluarkan dari rancangan.

---

## 1. Gambaran Perubahan di Codebase

```text
playbook/
├── docs/social-auto-post/                # Rancangan & panduan (folder ini)
├── packages/
│   ├── db/migrations/
│   │   └── 0010_social_posts.sql         # Tabel social_accounts & social_posts
│   └── core/src/
│       ├── generated/payload.ts          # Tambah field opsional `social: { threads? }`
│       ├── generated/pre-insert.ts       # Validasi batas karakter & anti-pola caption
│       └── social/                       # Repository antrean social_posts + helper jadwal/stagger
├── apps/web/
│   ├── server/api/admin/...              # Endpoint review/approve + halaman status antrean social
│   └── app/pages/admin/...               # UI edit caption di queue approval & monitoring social
├── .claude/
│   ├── agents/penulis-caption.md         # Subagent pembuat caption manusiawi
│   └── skills/tulis-artikel/             # Sisipkan tahap caption setelah pemeriksa-fakta lulus
└── services/social-worker/               # Worker one-shot terpisah dari image `app`
    ├── package.json
    └── src/
        ├── index.ts                      # One-shot runner (ambil job jatuh tempo, proses, exit)
        ├── lock.ts                       # Concurrency guard (DB SKIP LOCKED + file lock)
        ├── preflight.ts                  # Cek HTTP 200 & OG meta URL artikel sebelum post
        ├── notify.ts                     # Alert Telegram saat NEEDS_AUTH / error
        └── threads/
            ├── client.ts                 # 2-step Threads Graph API publish
            └── refresh-token.ts          # Auto-refresh long-lived token (60 hari)
```

> **Kenapa `services/social-worker/` tetap dipisah?** Isolasi crash dari container `app` (Nuxt) dan `db`, serta bisa dijadwalkan sendiri lewat `systemd timer`. Tanpa Chromium, image-nya kecil; boleh memakai ulang image `tools` bila itu cukup (diputuskan saat Fase 5).

---

## 2. Rancangan Skema Database (`0010_social_posts.sql`)

Mengikuti ADR-003 (migration SQL tangan, aditif & aman rollback). Nomor mengikuti migration kosong berikutnya setelah `0009_bank_soal`.

### Tabel `social_accounts` (konfigurasi per site)
- `id` `uuid PRIMARY KEY DEFAULT uuidv7()`
- `site_id` `uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE`
- `platform` `text NOT NULL CHECK (platform IN ('THREADS'))` *(kolom dipertahankan agar platform lain bisa ditambah dengan mengubah CHECK)*
- `enabled` `boolean NOT NULL DEFAULT false`
- `handle` `text` *(mis. `@beritakonoha`)*
- `daily_limit` `smallint NOT NULL DEFAULT 6`
- `min_interval_minutes` `smallint NOT NULL DEFAULT 60`
- `active_hour_start` `smallint NOT NULL DEFAULT 7` *(WIB)*
- `active_hour_end` `smallint NOT NULL DEFAULT 22` *(WIB)*
- `auth_status` `text NOT NULL DEFAULT 'OK' CHECK (auth_status IN ('OK', 'NEEDS_AUTH'))`
- `token_expires_at` `timestamptz`
- `last_posted_at` `timestamptz`
- `last_error` `text`
- `created_at`, `updated_at`
- `UNIQUE (site_id, platform)`

*(Access token Threads **tidak** disimpan di database; disimpan di `/srv/blog/social.env` di VPS dengan izin `600`.)*

### Tabel `social_posts` (antrean posting per artikel)
- `id` `uuid PRIMARY KEY DEFAULT uuidv7()`
- `site_id` `uuid NOT NULL`
- `article_id` `uuid NOT NULL` (`FOREIGN KEY (site_id, article_id) REFERENCES articles(site_id, id) ON DELETE CASCADE`)
- `platform` `text NOT NULL CHECK (platform IN ('THREADS'))`
- `caption` `text NOT NULL` *(teks tanpa URL; URL digabung saat publish)*
- `target_url` `text NOT NULL` *(URL kanonik `https://<primary-domain>/<permalink>`)*
- `status` `text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'POSTING', 'PUBLISHED', 'FAILED', 'NEEDS_AUTH', 'CANCELLED'))`
- `scheduled_at` `timestamptz NOT NULL`
- `attempt_count` `smallint NOT NULL DEFAULT 0`
- `next_retry_at` `timestamptz`
- `remote_post_id` `text`
- `remote_post_url` `text`
- `last_error` `text`
- `published_at` `timestamptz`
- `created_at`, `updated_at`
- `UNIQUE (article_id, platform)` *(mencegah double-post)*
- Index antrean: `idx_social_posts_due ON social_posts (platform, scheduled_at) WHERE status = 'PENDING'`

### Hak Akses Role DB
- `blog_agent`: **tidak diubah** (tetap hanya menulis `generated_articles`).
- `blog_app`: `SELECT, INSERT, UPDATE` pada `social_accounts` dan `social_posts`.

---

## 3. Integrasi Generate Caption di Pipeline Artikel

### Perubahan `generatedPayloadSchema` (`packages/core/src/generated/payload.ts`)
Field opsional `social` (payload lama tetap valid):
```ts
social: z
  .strictObject({
    threads: z.string().trim().min(1).max(430).optional(),
  })
  .optional(),
```

### Subagent `.claude/agents/penulis-caption.md`
- **Posisi di alur `tulis-artikel`:** setelah Langkah 3 (`pemeriksa-fakta` lulus) dan **sebelum** `ilustrator-sampul`, berurutan (bukan paralel), karena penggabung caption dan ilustrator sama-sama menulis `payload.json`. Alasan: tidak membuang token untuk artikel yang gagal cek fakta, dan caption memakai fakta yang sudah terverifikasi.
- **Masukan:** `title`, `excerpt`, `category`, `facts` dari `payload.json`; `gaya-penulisan-caption.md` (termasuk contoh tulisan pemilik); opsional 5 caption terakhir yang sudah terbit agar pola pembuka tidak monoton.
- **Keluaran:** `caption.json`; skrip `gabung-caption.py` menyalinnya ke `payload.social` (LLM tidak menyunting `payload.json`). Cek: `articles:check --social`.
- **Validasi otomatis (`pre-insert.ts` / `articles:check`):**
  - Panjang `threads <= 400`.
  - Tidak ada sintaks Markdown/HTML (`**`, `[](url)`).
  - Tidak ada URL hardcoded di teks caption.
  - Warning bila mengandung frasa klise AI (*"Yuk, simak"*, *"Jangan sampai ketinggalan"*, dll.).

---

## 4. Alur Approve & Penjadwalan (Staggering)

Saat admin menyetujui artikel di `/admin/<kode>/queue/<id>` (`mode: 'publish'` atau `'schedule'`):

1. Admin melihat kotak edit **Caption Threads** (counter `panjang / 500`) dan toggle aktif/nonaktif.
2. Saat **Approve** (transaksi di `generated-repository.ts`):
   - Artikel `DRAFT`: tidak membuat antrean `social_posts`.
   - Artikel `PUBLISHED`/`SCHEDULED` dan toggle aktif:
     - Bangun `target_url` kanonik dengan `createUrlBuilder` + domain primary site.
     - Hitung `scheduled_at`:
       - Paling cepat `max(article.published_at, now()) + random(5..12 menit)` (memberi waktu cache & varian media siap).
       - **Stagger:** jarak dari jadwal `PENDING`/`PUBLISHED` terakhir untuk `(site_id, platform)` minimal `min_interval_minutes + random(0..20 menit)`.
       - **Jam aktif WIB:** bila di luar `active_hour_start..active_hour_end`, geser ke pagi berikutnya `active_hour_start + random(5..40 menit)`.
       - **Batas harian:** bila kuota `daily_limit` penuh, geser ke hari berikutnya.

---

## 5. Detail Teknis Worker (`services/social-worker`)

### Siklus Kerja One-Shot (`systemd timer` tiap 5–10 menit)
1. Pasang file lock `/run/social-worker.lock` (`flock -n`); bila siklus sebelumnya masih jalan, langsung keluar.
2. **Preflight token:** bila `token_expires_at` kurang dari 15 hari, refresh via `GET https://graph.threads.net/refresh_access_token` dan simpan token baru secara atomik.
3. Ambil maksimal **1 job `PENDING` jatuh tempo** (`scheduled_at <= now()`, artikel masih `PUBLISHED`, akun `enabled = true` & `auth_status = 'OK'`, jam saat ini di dalam jam aktif, post hari ini `< daily_limit`, `now() - last_posted_at >= min_interval_minutes`).
4. **Cek URL live (`preflight.ts`):** `GET target_url` wajib **HTTP 200** dan memuat `og:title` & `og:image`. Bila belum, biarkan `PENDING` dan coba lagi 5 menit kemudian (maks 6 kali).
5. **Publish ke Threads (`threads/client.ts`):**
   1. `POST https://graph.threads.net/v1.0/{THREADS_USER_ID}/threads` dengan `media_type=TEXT`, `text=<caption>` dan `link_attachment=<target_url>` (atau URL di akhir teks; format diuji di Fase 3).
   2. Tunggu ±3 detik, lalu `POST .../threads_publish` dengan `creation_id`.
   3. `GET /{post_id}?fields=permalink`; simpan ke `social_posts.remote_post_url`, tandai `PUBLISHED`.

### Penanganan Error & Retry
- Error jaringan/timeout sementara: retry dengan backoff (15 menit → 45 menit → 2 jam, maks 3 kali), lalu `FAILED` + alert Telegram.
- Error autentikasi (`401`/`403`): hentikan antrean (`NEEDS_AUTH`) + alert Telegram.

---

## 6. Roadmap Fase 0–5

### Fase 0: Kalibrasi Gaya Caption *(prasyarat dari pemilik)*
- Pemilik mengisi [gaya-penulisan-caption.md](gaya-penulisan-caption.md).
- Uji generate 5 caption dari artikel di `.data/article-runs/` dan poles prompt sampai terasa "kamu banget".

### Fase 1: Pipeline Generate Caption *(selesai di kode; menunggu contoh gaya dari pemilik)*
- Field `social` di `payload.ts` + validasi di `pre-insert.ts`.
- Subagent `penulis-caption` dan integrasi ke `SKILL.md` (setelah `pemeriksa-fakta` lulus).
- Unit test skema `payload.social` dan `articles:check`.

### Fase 2: Database & Admin UI
- Migration `0010_social_posts.sql` + schema Drizzle + repository `packages/core/src/social/`.
- Pembuatan antrean saat `approve()` (stagger, jam aktif WIB, kuota harian).
- Layar approval: edit caption, counter, toggle Threads.
- Halaman `/admin/<kode>/social` (status, link hasil post, Retry/Cancel/Edit).

### Fase 3: Integrasi Threads API
- CLI `social:threads-setup` (tukar token awal → long-lived).
- `services/social-worker/src/threads/` (2-step publish + auto-refresh).
- Uji end-to-end 1 artikel nyata; bandingkan `link_attachment` vs URL di teks.

### Fase 4: Deployment VPS & Monitoring
- `systemd service` + `timer` (`blog-social.timer`, tiap 5–10 menit), `MemoryMax=512M`.
- Alert Telegram (`NEEDS_AUTH`, refresh token gagal, 3x gagal post).
- Pantau 7 hari pertama: kualitas link preview, kestabilan token, interaksi caption.

*(Fase 5 pada versi sebelumnya, yaitu Playwright untuk X, dihapus.)*

---

## 7. Keputusan yang Masih Terbuka

1. **Multi-site:** fokus `beritakonoha` dulu; skema sudah siap `site_id`.
2. **Default toggle saat approve:** otomatis tercentang untuk semua artikel, atau per kategori?
3. **Format link:** `link_attachment` atau URL di akhir teks (diuji di Fase 3).
