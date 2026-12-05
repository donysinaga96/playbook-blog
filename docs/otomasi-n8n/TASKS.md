# TASKS — Otomasi Agent Konten Berbasis n8n

Daftar task ini **sengaja dipisahkan** dari [TASKS.md](../../TASKS.md) utama agar perencanaan dan pengerjaan otomasi n8n + penarikan fitur Claude API tidak tercampur dengan backlog M5 / pendapatan / dokumentasi lain.

Acuan rancangan lengkap: [arsitektur-dan-desain.md](arsitektur-dan-desain.md).

---

## Ringkasan Progres

| Fase | Status | Keterangan |
|---|---|---|
| Fase 0 — Keputusan & Persiapan | ✅ Final (5 Des 2026) | Seluruh keputusan arsitektur telah dikunci |
| Fase 1 — Penarikan Fitur Claude API | ✅ Selesai (5 Des 2026) | `examples/agent-minimal` dihapus, label netral, test lokal hijau |
| Fase 2 — API Internal Playbook untuk n8n | 🟨 Kode selesai (5 Des 2026) | Migration 0007 + 3 endpoint + test; gate lokal hijau, menunggu CI |
| Fase 3 — Infrastruktur n8n di VPS | 🟨 Kode selesai (6 Des 2026) | `compose.n8n.yml`, DB `n8n`, deploy, backup, `bin/n8n-import`; menunggu setup VPS |
| Fase 4 — Workflow Multi-Agent n8n & Uji E2E | 🟨 Workflow selesai (6 Des 2026) | Pipeline + error handler di `n8n/`, E2E lokal (mock) hijau; menunggu uji artikel nyata |
| Fase 5 — Operasional & Pembersihan Lanjutan | 🟨 5.6 selesai (6 Des 2026) | Jadwal rutin, evaluasi mutu artikel, pensiunkan `blog_agent` |

---

## Fase 0 — Keputusan & Persiapan (Final 5 Des 2026)

- [x] **0.1 Nasib halaman manual `queue/buat.vue` ("Buat dengan Claude (tanpa API)"):** **Dipertahankan** sebagai fallback salin-tempel manual (gratis, tanpa API credit); label diperbarui menjadi netral (*"Buat manual (impor JSON)"*) dan teks referensi "Claude API" dihapus.
- [x] **0.2 Provider LLM, Web Search, dan Gambar di n8n:** **Gemini API** (dengan Google Search Grounding untuk riset). Mendukung Free Tier ($0) untuk uji coba awal maupun klaim kredit API $10/bulan bawaan langganan Google AI Pro (dengan Monthly Spend Cap) tanpa mengubah arsitektur workflow.
- [x] **0.3 Mode akses UI editor n8n di VPS:** **SSH tunnel dulu** (`127.0.0.1:5678` localhost-only); migrasi ke subdomain `N8N_HOST` (Caddy + Cloudflare Access) dijadwalkan pada Fase 5 setelah pipeline stabil.

---

## Fase 1 — Penarikan Fitur Claude API (Usage Credit)

- [x] **1.1** Hapus folder `examples/agent-minimal/` (satu-satunya kode yang memakai `@anthropic-ai/sdk`, `ANTHROPIC_API_KEY`, dan perhitungan usage credit).
- [x] **1.2** Perbarui label sumber di `apps/web/app/composables/useAdmin.ts`: ubah `AGENT: 'Agent (Claude API)'` menjadi `'Agent'` dan tambahkan `N8N: 'Otomasi n8n'`.
- [x] **1.3** Perbarui/bersihkan teks referensi "Claude API" di `packages/core/src/generated/generated-repository.ts` dan (sesuai keputusan 0.1) di `apps/web/app/pages/admin/[site]/queue/buat.vue` & `queue/index.vue`.
- [x] **1.4** Jalankan unit test terkait (`generated-repository.test.ts`, `multisite-names.test.ts`) dan pastikan typecheck/lint bersih.

**Gate Fase 1:** Tidak ada lagi `@anthropic-ai/sdk`, `ANTHROPIC_API_KEY`, atau label "Claude API" aktif di aplikasi web; test relevan lulus.

---

## Fase 2 — API Internal Playbook untuk n8n (`/api/internal/agent/*`)

- [x] **2.1 Migration `packages/db/migrations/0007_sumber_n8n.sql`:** tambahkan `'N8N'` ke `CHECK` constraint `generated_articles_source_valid` (kompatibel mundur dengan nilai lama). Perbarui `GENERATED_SOURCES` di `packages/core/src/generated/payload.ts` dan skema Drizzle di `packages/db/src/schema/schema.ts`.
- [x] **2.2 Auth & konfigurasi:** buat helper `apps/web/server/utils/agent-api.ts` untuk verifikasi `Authorization: Bearer <AGENT_API_TOKEN>` memakai `crypto.timingSafeEqual` (kembalikan `503` bila env kosong, `401` bila token salah, `Cache-Control: no-store`). Tambahkan `AGENT_API_TOKEN` (kosong secara default) di `.env.example` dan `deploy/compose.prod.yml`.
- [x] **2.3 Core ingest method (`packages/core/src/generated/`):**
  - Tambahkan validator kualitas deterministik (min 1 referensi, tanpa kebocoran Markdown/HTML di teks polos, min 2 subjudul H2/H3, `facts` hanya di indeks 0, sinkronisasi URL `link`/`facts.source` ke `references`).
  - Tambahkan method `repos.generated.ingestFromAgent(siteId, { externalId, payload, agentNote, source: 'N8N', dryRun }, storage)` dengan idempotency berbasis `(site_id, external_id)` dan deteksi konflik slug (`409`).
- [x] **2.4 Endpoint konteks:** `GET /api/internal/agent/sites/[siteCode]/context` — mengembalikan metadata site, kategori/penulis `ACTIVE`, tag, `recentTitles`, `recentSlugs`, `rejections`, `spec` (`agent-spec.json`), dan `specBlocker`.
- [x] **2.5 Endpoint media:** `POST /api/internal/agent/sites/[siteCode]/media` — terima multipart image (JPEG/PNG/WebP ≤ 10 MB), cek magic bytes `sniffImage`, tulis ke `useMediaStorage()` (R2/lokal) + `writeImageVariants()`, kembalikan `{ storageKey, mimeType, width, height, sizeBytes, variantWidths }`.
- [x] **2.6 Endpoint publish ke Antrian terbit:** `POST /api/internal/agent/sites/[siteCode]/generated` — jalankan validasi penuh, tangani `201` (baru), `200` (`duplicate: true`), `404` (site), `409` (slug bentrok), `422` (`issues` per field), kembalikan `adminReviewUrl`.
- [x] **2.7 Pengujian terarah:**
  - Unit test `agent-api.test.ts` (auth token, timingSafeEqual, 503 saat env kosong).
  - Unit & repository test di `packages/core/src/generated/` (validator deterministik, `ingestFromAgent`: sukses, idempotent retry pada `READY_TO_PUBLISH` dan pada baris yang sudah `APPROVED`/`ARCHIVED`, konflik slug `409`, payload invalid `422`).
  - Tambahkan pengujian endpoint `/api/internal/agent/*` ke `apps/web/scripts/gate-content.ts` dan pastikan `/api/internal/agent/*` tetap diblokir `404` dari luar di `gate-proxy.mjs`.

**Gate Fase 2:** Seluruh unit test, `pnpm db:test`, `gate:content`, `gate:proxy`, dan `multisite-names.test.ts` hijau di CI.

> Catatan 5 Des 2026: semua hijau di lokal (lint, typecheck, `pnpm test` 831 lulus, `pnpm db:test`, `gate:content` 44, `gate:proxy` 20). Gate dicentang setelah pipeline CI hijau. Endpoint memakai token minimal 32 karakter (lebih pendek = 503). Galat 409/422 dikembalikan di `data.issues` dengan field berawalan `payload.` (mis. `payload.slug`). Saat approve, varian WebP yang sudah diunggah lewat API media ikut tercatat di `media.variant_widths`.

---

## Fase 3 — Infrastruktur n8n di VPS & Deploy

- [x] **3.1 Skrip DB terpisah:** buat `deploy/n8n-db-setup.sql` (dan helper idempotent di `deploy/tools.sh` bila perlu) untuk membuat role `n8n` + database `n8n` di container `db` tanpa akses ke database aplikasi.
- [x] **3.2 Compose override:** buat `deploy/compose.n8n.yml` yang disesuaikan dengan `deploy/compose.prod.yml` (service `app:3000`, network default compose `blog`, versi `N8N_VERSION` di-pin, `mem_limit: 1g`, `NODE_OPTIONS=--max-old-space-size=640`, `N8N_CONCURRENCY_PRODUCTION_LIMIT=2`, retensi eksekusi 7 hari, timezone `Asia/Jakarta`).
- [x] **3.3 Template env:** buat `deploy/env.n8n.example` (tanpa menyebut nama site nyata agar lulus `multisite-names.test.ts`).
- [x] **3.4 Integrasi deploy & akses UI (tahap awal SSH tunnel):**
  - Perbarui `deploy/deploy.sh` agar ikut menyalin `compose.n8n.yml` (aktif opt-in lewat `COMPOSE_FILE=compose.yml:compose.n8n.yml` di `.env` VPS).
  - Bind port `127.0.0.1:5678:5678` saja (akses lewat SSH tunnel; tanpa mengubah `Caddyfile`).
- [ ] **3.5 Backup & stabilitas RAM VPS:**
  - Tambahkan dump opsional database `n8n` di `deploy/backup-offsite.sh` ke Cloudflare R2.
  - Verifikasi/aktifkan swap 2 GB di VPS.
  - Jalankan setup perdana di VPS: buat DB `n8n`, generate `N8N_ENCRYPTION_KEY` (backup ke password manager) & `AGENT_API_TOKEN`, nyalakan container `n8n`, dan buat akun owner pertama segera.

> Catatan 6 Des 2026: bagian repo selesai. `bin/tools n8n:db-setup` (role + DB `n8n`, akses ke DB aplikasi dicabut), `bin/tools n8n:backup` (ikut `bin/backup-offsite`), `deploy.sh` memasang `compose.n8n.yml` dan `bin/n8n-import` (impor workflow + credential dari `.env`). Yang tersisa di 3.5 hanya langkah di VPS (swap, `.env`, DB, owner, impor): lihat [n8n/README.md](../../n8n/README.md#setup-vps-sekali). `AGENT_API_TOKEN` dan kunci Gemini sengaja diisi belakangan; credential dibuat dengan nilai `BELUM-DIATUR` sampai `.env` diisi dan `bin/n8n-import` dijalankan ulang.

**Gate Fase 3:** Container `n8n` sehat di VPS, bisa memanggil `GET http://app:3000/api/internal/agent/sites/<kode>/context` dengan Bearer token, tidak terjangkau dari internet tanpa izin, dan penggunaan RAM VPS stabil.

---

## Fase 4 — Workflow Multi-Agent n8n & Uji End-to-End

- [x] **4.1 Workflow Error Handler (`n8n/workflows/error-handler.json`):** tangkap error global workflow n8n dan kirim ringkasan kegagalan ke Telegram.
- [x] **4.2 Workflow Pipeline Konten (`n8n/workflows/content-pipeline.json`):**
  - Trigger: Schedule (06:00 & 15:00 WIB) + Manual/Form Trigger (untuk daftar judul opsional).
  - Context Loader (`GET .../context`) + cek `specBlocker`.
  - Researcher & Selector Agent (anti-duplikat `recentTitles`, pakai `rejections`).
  - Deterministic Source Fetcher (cek HTTP 200 & ekstrak teks sumber asli).
  - Writer Agent (hasilkan JSON Payload v1, Body v3 sesuai `agent-spec.json`).
  - Code Node Pre-Check Deterministik (jumlah kata, anti Markdown/HTML, min 2 H2/H3, aturan `facts`, sinkronisasi URL).
  - Fact Checker Agent (verifikasi klaim terhadap teks sumber mentah) + Editor Self-Healing Loop (maks 1–2×).
  - Image Agent (fail-soft) → `POST .../media` → sisipkan `storageKey` ke payload.
  - Publisher Node (`POST .../generated`, retry 3× 30s) + Switch (`201`/`200`/`409` suffix retry/`422` editor retry/`401`/`404`/`5xx`).
  - Telegram Notifier (kirim judul, ringkasan fact-check, dan tautan langsung layar review Antrian terbit).
- [x] **4.3 Ekspor & versi Git:** simpan JSON workflow ke `n8n/workflows/` (tanpa credential dan tanpa nama site hardcoded) dan pastikan `multisite-names.test.ts` hijau.
- [ ] **4.4 Uji End-to-End penuh (1–2 artikel nyata):**
  - Jalankan workflow untuk 1 site → verifikasi artikel masuk Antrian terbit dengan lencana `Otomasi n8n`, gambar tampil dari R2, `canApprove = true`, pratinjau template rapi, notifikasi Telegram diterima → approve di Admin → cek tayang di web publik.

> Catatan 6 Des 2026: workflow dibangun dari kode (`n8n/src` → `node n8n/build.mjs` → `n8n/workflows/*.json`), bukan diekspor dari editor, sehingga bisa diuji (`n8n/lib.test.ts`, termasuk cek sinkron JSON). Provider: Gemini (`gemini-flash-latest`, riset dengan Google Search grounding), gambar dari Wikimedia Commons (lisensi bebas, kredit otomatis). Aturan menulis diambil dari `GET .../context` (`writing.generalRules`, `writing.siteGuidance`, `writing.answerSchema`), sumber yang sama dengan jalur manual. Uji ujung-ke-ujung dengan n8n 3.4.4 sungguhan dan tiruan Gemini/Wikimedia/Telegram (`n8n/test/e2e.sh`) hijau: draf cacat diperbaiki editor, cek fakta, sampul + varian WebP, masuk Antrian terbit sebagai `N8N`, Telegram; skenario cek fakta gagal berhenti tanpa kiriman dan memicu workflow galat. 4.4 menunggu setup VPS + kunci Gemini.

**Gate Fase 4:** Minimal 1 artikel hasil otomasi n8n berhasil melewati seluruh tahap (riset → verifikasi fakta → gambar R2 → Antrian terbit → approve admin → tayang) tanpa intervensi SQL manual.

---

## Fase 5 — Operasional, Mutu, & Pembersihan Lanjutan

- [ ] **5.1** Aktifkan jadwal otomatis (mis. 1–2 artikel/hari) dan pantau eksekusi 3–7 hari pertama (ubah `EXECUTIONS_DATA_SAVE_ON_SUCCESS` dari `all` ke `none` setelah stabil).
- [ ] **5.2** Evaluasi mutu artikel & iterasi prompt / `agent-spec.json` berdasarkan alasan penolakan (`review_note`) dari review harian.
- [ ] **5.3** Migrasi akses UI n8n dari SSH tunnel ke subdomain `N8N_HOST` lewat Caddy + Cloudflare Access (Zero Trust).
- [ ] **5.4** (Opsional) Tambahkan skrip pembersih file media yatim di R2 (file yang diunggah Image Agent untuk artikel yang akhirnya ditolak/diarsipkan).
- [ ] **5.5** (Opsional) Setelah pipeline n8n stabil dan tidak ada lagi agent yang login langsung ke Postgres, pensiunkan role `blog_agent` (`packages/db/scripts/agent_role.*`).
- [x] **5.6** Perbarui catatan status di [TASKS.md](../../TASKS.md) utama (tutup item Claude API & tautkan ke `docs/otomasi-n8n/TASKS.md`). Selesai 6 Des 2026; tautan ke `examples/agent-minimal` di dokumen lama juga dilepas.
