# Rencana Implementasi Teknis: Auto-Post X (Playwright) & Threads (API)

Dokumen ini merinci desain teknis dan tahapan implementasi yang terintegrasi dengan arsitektur `playbook` saat ini (Nuxt + PostgreSQL 18 + Drizzle + skill `.gemini/skills/tulis-artikel/` + VPS 2 vCPU / 4 GB RAM).

---

## 1. Gambaran Perubahan di Codebase

Agar tetap rapi dan terisolasi dari kode inti web:

```text
playbook/
├── docs/social-auto-post/                # (Sudah dibuat) Rancangan & panduan
├── packages/
│   ├── db/migrations/
│   │   └── 0009_social_posts.sql         # Tabel social_accounts & social_posts
│   └── core/src/
│       ├── generated/payload.ts          # Tambah field opsional `social: { x?, threads? }`
│       ├── generated/pre-insert.ts       # Validasi batas karakter & anti-pola caption
│       └── social/                       # Repository antrean social_posts + helper jadwal/stagger
├── apps/web/
│   ├── server/api/admin/...              # Endpoint review/approve + halaman status antrean social
│   └── app/pages/admin/...               # UI edit caption di queue approval & monitoring social
├── .gemini/
│   ├── agents/penulis-caption.md         # Subagent khusus pembuat caption manusiawi
│   └── skills/tulis-artikel/             # Sisipkan tahap caption setelah pemeriksa-fakta lulus
└── services/social-worker/               # Terpisah dari image `app` & `tools` (Playwright + Threads)
    ├── package.json
    ├── Dockerfile                        # Berbasis mcr.microsoft.com/playwright (hanya untuk worker)
    └── src/
        ├── index.ts                      # One-shot runner (ambil 1 job/platform, proses, exit)
        ├── lock.ts                       # Concurrency guard (DB SKIP LOCKED + file lock)
        ├── preflight.ts                  # Cek HTTP 200 & OG meta URL artikel sebelum post
        ├── notify.ts                     # Kirim alert Telegram saat NEEDS_AUTH / error
        ├── threads/
        │   ├── client.ts                 # 2-step Threads Graph API publish
        │   └── refresh-token.ts          # Auto-refresh long-lived token (60 hari)
        └── x/
            ├── login-local.ts            # Skrip interaktif di lokal pemilik untuk ekspor x-session.json
            ├── poster.ts                 # Playwright VPS: muat sesi, ketik manusiawi, tunggu card, post
            └── selectors.ts              # Selector terpusat + fallback agar mudah dirawat
```

> **Kenapa `services/social-worker/` dipisah dari `apps/web` dan image `tools`?**
> 1. Binary Chromium Playwright berukuran besar (~400–600 MB) — tidak perlu memperlambat build CI/deploy aplikasi web utama.
> 2. Isolasi RAM & crash: bila Chromium butuh memori tinggi atau timeout, tidak mengganggu container `app` (Nuxt) maupun `db` (PostgreSQL).

---

## 2. Rancangan Skema Database (`0009_social_posts.sql`)

Mengikuti ADR-003 (migration SQL tangan, aditif & aman rollback):

### Tabel `social_accounts` (konfigurasi per site & platform)
- `id` `uuid PRIMARY KEY DEFAULT uuidv7()`
- `site_id` `uuid NOT NULL REFERENCES sites(id) ON DELETE CASCADE`
- `platform` `text NOT NULL CHECK (platform IN ('X', 'THREADS'))`
- `enabled` `boolean NOT NULL DEFAULT false`
- `handle` `text` *(mis. `@beritakonoha`)*
- `daily_limit` `smallint NOT NULL DEFAULT 6`
- `min_interval_minutes` `smallint NOT NULL DEFAULT 60` *(jeda minimal antar post)*
- `active_hour_start` `smallint NOT NULL DEFAULT 7` *(WIB)*
- `active_hour_end` `smallint NOT NULL DEFAULT 22` *(WIB)*
- `auth_status` `text NOT NULL DEFAULT 'OK' CHECK (auth_status IN ('OK', 'NEEDS_AUTH'))`
- `token_expires_at` `timestamptz` *(khusus Threads long-lived token)*
- `last_posted_at` `timestamptz`
- `last_error` `text`
- `created_at`, `updated_at`
- `UNIQUE (site_id, platform)`

*(Catatan: Secret/access token Threads dan file cookie `x-session.json` **tidak** disimpan di database; keduanya disimpan di `/srv/blog/social/` di VPS dengan izin file `600`.)*

### Tabel `social_posts` (antrean posting per artikel & platform)
- `id` `uuid PRIMARY KEY DEFAULT uuidv7()`
- `site_id` `uuid NOT NULL`
- `article_id` `uuid NOT NULL` (`FOREIGN KEY (site_id, article_id) REFERENCES articles(site_id, id) ON DELETE CASCADE`)
- `platform` `text NOT NULL CHECK (platform IN ('X', 'THREADS'))`
- `caption` `text NOT NULL` *(teks tanpa URL; URL digabung saat publish)*
- `target_url` `text NOT NULL` *(URL kanonik `https://<primary-domain>/<permalink>`)*
- `status` `text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'POSTING', 'PUBLISHED', 'FAILED', 'NEEDS_AUTH', 'CANCELLED'))`
- `scheduled_at` `timestamptz NOT NULL`
- `attempt_count` `smallint NOT NULL DEFAULT 0`
- `next_retry_at` `timestamptz`
- `remote_post_id` `text`
- `remote_post_url` `text`
- `last_error` `text`
- `screenshot_path` `text` *(lokasi screenshot debug bila Playwright gagal)*
- `published_at` `timestamptz`
- `created_at`, `updated_at`
- `UNIQUE (article_id, platform)` *(mencegah double-post artikel yang sama ke platform yang sama)*
- Index antrean: `idx_social_posts_due ON social_posts (platform, scheduled_at) WHERE status = 'PENDING'`

### Hak Akses Role DB
- `blog_agent`: **tidak diubah** (tetap hanya menulis `generated_articles`).
- `blog_app`: mendapat `SELECT, INSERT, UPDATE` pada `social_accounts` dan `social_posts`.

---

## 3. Rancangan Integrasi Generate Caption di Pipeline Artikel

### Perubahan pada `generatedPayloadSchema` (`packages/core/src/generated/payload.ts`)
Menambah field opsional `social` (agar payload lama tetap valid):
```ts
social: z
  .strictObject({
    x: z.string().trim().min(1).max(245).optional(),
    threads: z.string().trim().min(1).max(430).optional(),
  })
  .optional(),
```

### Subagent Baru: `.gemini/agents/penulis-caption.md`
- **Posisi di alur `.gemini/skills/tulis-artikel/SKILL.md`:**
  Dijalankan **setelah Langkah 3 (`pemeriksa-fakta` lulus)** — bisa paralel dengan Langkah 4 (`ilustrator-sampul`).
  - *Alasan:* (1) Tidak membuang token untuk artikel yang gagal cek fakta; (2) Caption memakai fakta yang 100% sudah terverifikasi; (3) Temperature bisa disetel lebih natural (`0.75`) tanpa memengaruhi ketepatan gaya redaksi artikel utama.
- **Masukan:**
  - `payload.json` (hanya `title`, `excerpt`, `category`, `facts`, dan ringkasan poin utama)
  - `docs/social-auto-post/gaya-penulisan-caption.md` (termasuk contoh tulisan asli pemilik)
  - 5 caption terakhir yang sudah terbit (opsional, agar pola pembuka tidak monoton/berulang)
- **Keluaran:**
  - Menulis field `social.x` dan `social.threads` ke `payload.json` (atau ke `social.json` yang digabung orkestrator sebelum `articles:check`).
- **Validasi otomatis (`pre-insert.ts` / `articles:check`):**
  - Cek panjang karakter (`x <= 235`, `threads <= 400`).
  - Cek tidak ada sintaks Markdown/HTML (`**`, `[](url)`).
  - Cek tidak ada URL hardcoded di dalam teks caption (URL akan dipasang otomatis saat publish).
  - Warning bila mengandung frasa klise AI (*"Yuk, simak"*, *"Jangan sampai ketinggalan"*, dll.).

---

## 4. Rancangan Alur Approve & Penjadwalan Cerdas (Staggering)

Saat admin membuka `/admin/<kode>/queue/<id>` dan menyetujui artikel (`mode: 'publish'` atau `'schedule'`):

1. Admin melihat dua kotak edit: **Caption X** (dengan counter `panjang + 25 / 280`) dan **Caption Threads** (counter `panjang / 500`), plus toggle aktif/nonaktif per platform.
2. Saat **Approve** dijalankan di transaksi `generated-repository.ts`:
   - Jika artikel berstatus `DRAFT`, tidak membuat antrean `social_posts`.
   - Jika `PUBLISHED` atau `SCHEDULED` dan toggle platform aktif:
     - Bangun `target_url` kanonik memakai `createUrlBuilder` + domain primary site.
     - Hitung `scheduled_at` secara otomatis:
       - Mulai paling cepat `max(article.published_at, now()) + random(5..12 menit)` *(memberi waktu cache & media variants siap)*.
       - **Staggering anti-spam:** Cek jadwal terakhir yang sudah `PENDING`/`PUBLISHED` untuk `(site_id, platform)`. Pastikan jaraknya minimal `min_interval_minutes + random(0..20 menit)`.
       - **Jam aktif WIB:** Jika jatuh di luar `active_hour_start..active_hour_end` (mis. lewat jam 22:00 WIB), geser otomatis ke keesokan pagi `active_hour_start + random(5..40 menit)`.
       - **Batas harian:** Jika kuota `daily_limit` hari itu sudah penuh, geser ke hari berikutnya.

---

## 5. Detail Teknis Worker (`services/social-worker`)

### Siklus Kerja One-Shot (Dipicu `systemd timer` tiap 5–10 menit)
1. Pasang file lock `/run/social-worker.lock` (`flock -n`) — bila siklus sebelumnya masih jalan, langsung keluar.
2. **Preflight Token Threads:** Bila `token_expires_at` kurang dari 15 hari, refresh otomatis via `GET https://graph.threads.net/refresh_access_token` dan simpan token baru secara atomik.
3. Ambil maksimal **1 job `PENDING` yang jatuh tempo per platform** (`scheduled_at <= now()`, artikel masih `PUBLISHED`, akun `enabled = true` & `auth_status = 'OK'`, jam saat ini di dalam jam aktif, jumlah post hari ini `< daily_limit`, dan `now() - last_posted_at >= min_interval_minutes`).
4. **Cek URL Live (`preflight.ts`):**
   - `GET target_url` → wajib **HTTP 200** dan mengandung tag `<meta property="og:title">` & `<meta property="og:image">`.
   - Jika belum 200 (mis. baru saja deploy / delay), biarkan `PENDING` dan coba lagi 5 menit kemudian (maks 6 kali).
5. Eksekusi per platform:

#### A. Threads (`threads/client.ts`)
1. `POST https://graph.threads.net/v1.0/{THREADS_USER_ID}/threads`
   - `media_type=TEXT`
   - `text=<caption + "\n\n" + target_url>` *(atau pakai parameter `link_attachment=target_url` — diuji saat Fase 3 agar link preview muncul paling rapi)*
2. Tunggu 3 detik, lalu `POST https://graph.threads.net/v1.0/{THREADS_USER_ID}/threads_publish` dengan `creation_id`.
3. Ambil `id` hasil publish dan permalink post (`GET /{post_id}?fields=permalink`), simpan ke `social_posts.remote_post_url`, tandai `PUBLISHED`.

#### B. X via Playwright di VPS (`x/poster.ts`)
1. Cek keberadaan file sesi `/srv/blog/social/<kode-site>/x-session.json`. Bila tidak ada → set `NEEDS_AUTH` + alert Telegram.
2. Luncurkan Chromium headless dengan flag hemat RAM VPS:
   - `--no-sandbox`, `--disable-dev-shm-usage`, `--disable-gpu`, `--disable-extensions`, `--disable-background-networking`
   - Viewport `1280x800`, timezone `Asia/Jakarta`, locale `id-ID`, user-agent Chrome Linux wajar.
   - Muat `storageState: x-session.json`.
3. Buka `https://x.com/compose/post` (timeout 30 detik).
4. **Deteksi Status Login / Challenge:**
   - Bila URL redirect ke `/i/flow/login` atau muncul teks verifikasi/captcha/suspended:
     - Simpan screenshot ke `/srv/blog/social/debug/<timestamp>-needs-auth.png`.
     - Update `social_accounts.auth_status = 'NEEDS_AUTH'` dan `social_posts.status = 'NEEDS_AUTH'`.
     - Kirim alert Telegram ke pemilik. **Jangan retry dan jangan bypass captcha.**
     - Tutup browser & keluar.
5. **Posting dengan Pola Manusiawi:**
   - Fokus ke kotak editor (`[data-testid="tweetTextarea_0"]`).
   - Ketik caption dengan delay acak antar karakter/potongan teks + jeda baca 1.5–3 detik.
   - Tambahkan baris baru lalu tempel `target_url`.
   - Tunggu link card preview muncul (`[data-testid="card.wrapper"]`, timeout 8 detik; tetap lanjut meski lambat asalkan URL sudah masuk).
   - Pasang listener network untuk response GraphQL `CreateTweet`.
   - Klik tombol Post (`[data-testid="tweetButton"]`).
   - Tunggu response `CreateTweet` HTTP 200 → ekstrak `rest_id` → bangun `remote_post_url = https://x.com/<handle>/status/<rest_id>`.
   - Simpan ulang `storageState` terbaru (agar cookie refresh terjaga) secara atomik.
6. **Tutup browser segera (`finally { await browser.close() }`)** agar RAM langsung kembali kosong.

### Penanganan Error & Retry
- Error jaringan/timeout sementara: retry dengan backoff (15 menit → 45 menit → 2 jam, maks 3 kali), lalu status `FAILED` + alert Telegram.
- Error autentikasi (`401`/`403` Threads atau login redirect/challenge X): **langsung hentikan antrean platform tersebut** (`NEEDS_AUTH`) + alert Telegram agar akun aman.

---

## 6. Tahapan Implementasi (Roadmap Fase 0–5)

### Fase 0 — Kalibrasi Gaya Caption *(Prasyarat dari Pemilik)*
- Pemilik mengisi preferensi & 5–10 contoh tulisan di [gaya-penulisan-caption.md](gaya-penulisan-caption.md).
- Uji coba generate 5 caption dari artikel yang sudah ada di `.data/article-runs/` dan poles prompt hingga rasanya benar-benar "kamu banget".

### Fase 1 — Pipeline Generate Caption (Artikel)
- Tambah field opsional `social` di `packages/core/src/generated/payload.ts` + validasi di `pre-insert.ts`.
- Buat subagent `.gemini/agents/penulis-caption.md` dan integrasikan ke `.gemini/skills/tulis-artikel/SKILL.md` (setelah `pemeriksa-fakta` lulus).
- Tambah unit test untuk validasi skema `payload.social` dan `articles:check`.

### Fase 2 — Database & Admin UI
- Buat migration `packages/db/migrations/0009_social_posts.sql` + schema Drizzle + repository `packages/core/src/social/`.
- Integrasikan pembuatan antrean `social_posts` saat `approve()` di `generated-repository.ts` (dengan logika staggering & jam aktif WIB).
- Update layar approval `/admin/<kode>/queue/<id>` (edit caption, penghitung karakter, toggle X/Threads).
- Tambah halaman monitoring `/admin/<kode>/social` (status, link hasil post, tombol Retry/Cancel/Edit).

### Fase 3 — Integrasi Threads API (Gratis)
- Buat skrip CLI pembantu penukaran token awal (`social:threads-setup`).
- Implementasi `services/social-worker/src/threads/` (2-step publish + auto-refresh token 60 hari).
- Uji end-to-end posting 1 artikel nyata ke akun Threads dan cek tampilan link preview-nya.

### Fase 4 — Integrasi X via Playwright di VPS
- Buat skrip lokal `social:x-login` untuk login manual & ekspor `x-session.json`.
- Implementasi `services/social-worker/src/x/poster.ts` + mode `--dry-run` (buka composer, ketik caption, tunggu card, ambil screenshot **tanpa klik Post** untuk verifikasi aman).
- Uji `--dry-run` dulu di lokal & VPS, lalu uji 1 post live ke X dan cek Twitter Card / OG image.

### Fase 5 — Deployment VPS & Monitoring
- Buat `Dockerfile` khusus `social-worker` + `systemd service` & `systemd timer` di VPS (`blog-social.timer`, tiap 5–10 menit) dengan batas memori (`MemoryMax=1G`).
- Hubungkan alert Telegram (`NEEDS_AUTH`, token gagal refresh, 3x gagal post).
- Pantau 7 hari pertama: cek pemakaian RAM VPS, kestabilan sesi X, kualitas link card, dan evaluasi interaksi caption.

---

## 7. Pertanyaan Keputusan Sebelum Masuk Fase 1

Beberapa keputusan kecil yang sebaiknya disepakati sebelum mulai ngoding:
1. **Multi-site:** Saat ini fokus untuk `beritakonoha` dulu, tapi struktur tabel sudah dibuat siap multi-site (`site_id`). Setuju?
2. **Default saat Approve:** Apakah toggle auto-post X dan Threads ingin **tercentang otomatis** untuk semua artikel, atau hanya untuk kategori tertentu (mis. non-hub)?
3. **Format Link di Threads:** Di Threads, link bisa tampil sebagai `link_attachment` (kartu preview bersih tanpa teks URL panjang di body) atau URL ikut tertulis di akhir teks. Kita bisa cek keduanya saat uji coba Fase 3.
