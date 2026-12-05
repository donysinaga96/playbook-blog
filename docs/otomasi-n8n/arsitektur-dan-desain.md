# Arsitektur & Desain: Otomasi Agent Konten Berbasis n8n

Dokumen ini merancang pengganti fitur Claude API (usage credit) dengan pipeline otomasi agent berbasis **n8n**, menggunakan folder riset `Impl-n8n` sebagai bahan acuan dan menyesuaikannya sepenuhnya dengan arsitektur Playbook (Nuxt 4, PostgreSQL 18, Drizzle, Caddy on-demand TLS, Cloudflare R2, ADR-010, ADR-012).

---

## 1. Evaluasi Bahan Acuan (`Impl-n8n`) vs Realita Codebase Playbook

Bahan acuan `Impl-n8n` memiliki beberapa pola yang sangat baik (idempotency key, Bearer token dengan `timingSafeEqual`, penanganan status `200/201/401/404/409/422` via node Switch, isolasi DB n8n terpisah, dan ekspor workflow ke Git). Namun ada **8 kendala mendasar** bila diterapkan mentah-mentah ke Playbook, beserta solusi yang lebih baik:

| # | Bahan Acuan `Impl-n8n` | Kendala di Playbook | Solusi yang Dipilih |
|---|---|---|---|
| 1 | `POST /api/articles` menulis langsung ke tabel `articles` + membuat tabel baru `article_sources` (`00XX_articles_publisher.sql`) | Melanggar **ADR-010** dan tujuan produk: artikel AI **wajib masuk Antrian terbit** (`generated_articles`, status `READY_TO_PUBLISH`) untuk disetujui admin dulu. Playbook juga sudah memiliki `generated_articles` & `article_references`. | **Tidak membuat tabel baru `article_sources` dan tidak mengubah tabel `articles`.** Buat endpoint ingest khusus Antrian terbit yang menulis ke `generated_articles` melalui `repos.generated` dengan `source = 'N8N'`. |
| 2 | Konten disimpan sebagai `contentMarkdown` lalu dirender/disanitasi di Nuxt | Seluruh template Playbook (`ArticleView.vue`, `BlockRenderer.vue`) memakai **JSON Blocks v3** (`facts` lembar Intinya, `heading` untuk TOC & sticky rail, `list`, `link`, `quote`, `embed`, `image`) tanpa HTML/Markdown agar aman dari XSS. | Agent n8n mengirim **Payload v1 (`generatedPayloadSchema`) dengan `body.version = 3`**. Validasi ketat dijalankan di sisi Playbook sebelum masuk antrian. |
| 3 | `coverImage.url` menyimpan URL gambar eksternal mentah | Playbook menyajikan gambar dari storage sendiri (**Cloudflare R2** / `MEDIA_DIR` lewat `/media/<storageKey>`) dengan varian WebP `srcset` 320–1600 px (`writeImageVariants`). URL eksternal rawan broken link, hotlink block, dan gagal validasi `resolvePlan()` saat approve. | Sediakan endpoint **`POST /api/internal/agent/sites/:siteCode/media`**. Image Agent mengunggah binary gambar ke Playbook → validasi magic bytes (`sniffImage`) → simpan ke R2 + bangkitkan varian WebP → kembalikan `storageKey` untuk dipasang di payload. |
| 4 | Endpoint `/api/articles` terbuka di jalur HTTP publik | Menambah permukaan publik ke internet (alasan utama ADR-010 dulu menolak API ingest publik). | Pasang di bawah **`/api/internal/agent/*`** (sudah otomatis diblokir `404` oleh `deploy/Caddyfile` untuk trafik internet) **ditambah** autentikasi Bearer token (`AGENT_API_TOKEN`, `timingSafeEqual`). Pertahanan berlapis: hanya bisa diakses dari jaringan Docker internal + token valid. |
| 5 | Workflow tidak membaca konteks live dari Playbook | Agent bisa mengulang topik yang baru terbit, salah slug kategori, mengabaikan ejaan tag lama, atau mengulang kesalahan yang pernah ditolak admin (`review_note`). | Sediakan **`GET /api/internal/agent/sites/:siteCode/context`** yang mengembalikan kategori `ACTIVE`, penulis `ACTIVE`, tag, 30 judul terbaru, 20 `review_note` penolakan terakhir, dan isi `agent-spec.json` site tersebut. |
| 6 | `docker-compose.n8n.yml` mengasumsikan service `web`, network `app`, dan domain `n8n.beritakonoha.id` | Di `deploy/compose.prod.yml`: service Nuxt bernama **`app`** (port 3000), network bawaan **`default`**. Selain itu, `tests/multisite-names.test.ts` di CI **menolak** penyebutan nama site nyata (`konoha`) di `deploy/` atau `.env.example`. | Gunakan `PLAYBOOK_API_URL=http://app:3000`, network default compose `blog`, dan placeholder domain netral (`n8n.example.com`) di semua template file repo. |
| 7 | `deploy/deploy.sh` menimpa `compose.yml` & `Caddyfile` tiap deploy CI; UI n8n diekspos langsung ke internet | Risiko container n8n terhenti/orphan saat deploy, dan UI editor n8n publik menjadi target serangan jika hanya mengandalkan login n8n. | Kelola n8n via `compose.n8n.yml` yang ikut disalin `deploy.sh` dan diaktifkan secara opt-in lewat `COMPOSE_FILE` di `.env` VPS. Untuk akses UI n8n, prioritaskan **SSH tunnel** (`ssh -L 5678:127.0.0.1:5678`) atau **Cloudflare Access** di depan subdomain `N8N_HOST`. |
| 8 | VPS 4 GB RAM, `mem_limit: 1g`, `N8N_RUNNERS_ENABLED=true`, tanpa backup DB `n8n` | Postgres + Nuxt + Caddy + n8n + task runner + `tools backup`/`media:variants` bisa memicu OOM jika tidak dibatasi; jika VPS rusak, credential & riwayat DB `n8n` tidak ikut ter-backup di R2. | Tambahkan swap 2 GB di VPS, set `N8N_CONCURRENCY_PRODUCTION_LIMIT=2`, batasi retensi eksekusi 7 hari, dan ikutkan `pg_dump` database `n8n` di `backup-offsite.sh` (terpisah dari dump DB aplikasi). |

---

## 2. Inventaris Penarikan Fitur Claude API (Usage Credit)

Hasil pemetaan seluruh codebase Playbook per 5 Des 2026:

### A. Yang Benar-Benar Memakai Claude API → Ditarik / Dihapus
1. **`examples/agent-minimal/`** (seluruh folder): satu-satunya bagian repo yang memakai `@anthropic-ai/sdk`, `ANTHROPIC_API_KEY`, dan kalkulator usage credit (`src/usage.ts`). **Aksi:** hapus dari repo setelah desain ini disetujui (riwayat tetap tersimpan di Git bila sewaktu-waktu perlu dirujuk).
2. **Label & teks UI yang menyebut "Claude API":**
   - `apps/web/app/composables/useAdmin.ts`: `AGENT: 'Agent (Claude API)'` → ubah menjadi `'Agent'` (untuk data historis) dan tambahkan `N8N: 'Otomasi n8n'`.
   - `packages/core/src/generated/generated-repository.ts` baris 575: catatan *"bukan Claude API"* → perbarui kalimatnya agar netral.

### B. Keputusan Final Pemilik Proyek (5 Des 2026)
1. **Halaman manual salin-tempel `apps/web/app/pages/admin/[site]/queue/buat.vue` ("Buat dengan Claude (tanpa API)")** beserta API `brief.get.ts`, `brief.post.ts`, `import.post.ts`:
   - **Diputuskan: Dipertahankan** sebagai fallback salin-tempel manual (gratis, tanpa API credit). Label diperbarui agar netral (*"Buat manual (impor JSON)"*) dan teks yang menyebut *"saat kredit Claude API habis"* dihapus.
2. **Role database `blog_agent` (`packages/db/scripts/agent_role.sql`, `agent_role.sh`, `AGENT_DB_PASSWORD`, `gate-content.ts`):**
   - Dengan n8n masuk lewat HTTP API internal (`/api/internal/agent/*`), n8n tidak lagi butuh koneksi SQL langsung sebagai `blog_agent`.
   - **Strategi transisi:** Biarkan `AGENT_DB_PASSWORD` kosong di produksi (`NOLOGIN`, sudah aman) selama masa transisi. Hapus skrip `blog_agent` nanti di Fase 5 setelah pipeline n8n stabil dan `gate:content` sudah mencakup seluruh pengujian API internal n8n.

### C. Aset yang Tetap Dipertahankan & Dipakai Ulang Penuh
- Tabel `generated_articles`, `article_references`, `media.source_url`, trigger `generated_articles_guard`.
- Halaman admin **Antrian terbit** (`/admin/<site>/queue` & `/admin/<site>/queue/[id]`), pratinjau template site asli, tombol *Terbitkan sekarang / Jadwalkan / Pindahkan sebagai draft / Tolak / Terbitkan yang dipilih*.
- Skema validasi `packages/core/src/generated/payload.ts` (`generatedPayloadSchema` v1) & `packages/core/src/content/blocks.ts` (body v3).
- Aturan redaksi per site: `apps/web/scripts/sites/<kode>/agent-spec.json` (`loadSiteAgentSpec()`).
- Storage media Cloudflare R2 + generator varian WebP (`packages/core/src/media/s3-storage.ts`, `apps/web/server/utils/image-variants.ts`).
- Sistem notifikasi Telegram yang sudah ada (`ALERT_TELEGRAM_BOT_TOKEN`, `ALERT_TELEGRAM_CHAT_ID`).

---

## 3. Perubahan Database Minimal (Kompatibel Mundur)

Sesuai aturan ADR-012 (migration tidak dibalik saat rollback), perubahan database cukup **satu migration kecil**:

- **`packages/db/migrations/0007_sumber_n8n.sql`**:
  - Memperbarui `CHECK` constraint `generated_articles_source_valid` agar menerima `'N8N'`:
    ```sql
    ALTER TABLE generated_articles
      DROP CONSTRAINT generated_articles_source_valid,
      ADD CONSTRAINT generated_articles_source_valid
        CHECK (source IN ('AGENT', 'CHAT', 'CLAUDE_CODE', 'N8N'));
    ```
  - Tidak menghapus nilai lama (`AGENT`, `CHAT`, `CLAUDE_CODE`) sehingga data historis dan rollback tetap aman 100%.
  - Tidak perlu kolom `idempotency_key` baru karena `generated_articles` **sudah memiliki** `UNIQUE INDEX uq_generated_articles_external ON generated_articles (site_id, external_id)` (1–200 karakter)!

---

## 4. Kontrak API Internal Playbook untuk n8n

Semua endpoint berada di bawah **`/api/internal/agent/...`**:
- **Jaringan:** hanya bisa dipanggil dari jaringan internal Docker (`http://app:3000/api/internal/agent/...`). Akses dari internet otomatis mendapat `404` dari Caddy (`@internal path /api/internal/*`).
- **Autentikasi:** wajib header `Authorization: Bearer <AGENT_API_TOKEN>`, diverifikasi memakai `crypto.timingSafeEqual`. Jika `AGENT_API_TOKEN` belum diatur di env → respons `503` (fitur ingest nonaktif, tidak pernah terbuka tanpa token).
- **Cache:** semua respons membawa `Cache-Control: no-store`.

### 4.1. `GET /api/internal/agent/sites/:siteCode/context`
Dipanggil di awal workflow n8n (Context Loader) untuk membekali Researcher, Selector, Writer, Editor, dan Fact Checker.

**Respons `200 OK`:**
```json
{
  "site": { "code": "beritakonoha", "name": "Berita Konoha", "primaryDomain": "beritakonoha.id" },
  "categories": [
    { "slug": "bantuan-sosial", "name": "Bantuan Sosial", "parentSlug": "layanan-publik" }
  ],
  "authors": [
    { "slug": "redaksi", "name": "Redaksi" }
  ],
  "tags": ["BPJS Kesehatan", "CPNS", "PKH"],
  "recentTitles": ["Cara Cek Bansos PKH 2026 ...", "..."],
  "recentSlugs": ["cara-cek-bansos-pkh-2026", "..."],
  "rejections": ["Nominal biaya di lembar Intinya belum merujuk situs resmi .go.id"],
  "spec": { "...isi agent-spec.json site tersebut (atau null)..." },
  "specBlocker": null
}
```
> Jika `specBlocker` tidak `null` (kategori/penulis `ACTIVE` di DB tidak sinkron dengan `agent-spec.json`), workflow n8n **wajib berhenti** (`stopRule`) dan mengirim notifikasi Telegram ke pemilik proyek.

### 4.2. `POST /api/internal/agent/sites/:siteCode/media`
Dipanggil oleh **Image Agent** untuk menyimpan gambar sampul atau gambar isi ke storage Playbook (R2 / lokal) dan membangkitkan varian WebP `srcset` secara otomatis.

- **Request:** `multipart/form-data` dengan field:
  - `file` (wajib): binary JPEG, PNG, atau WebP (maks 10 MB, maks 12000 px per sisi; dicek magic bytes `sniffImage`).
  - `slugHint` (opsional): petunjuk nama file agar `storageKey` rapi, mis. `<siteCode>/2026/12/<slug>-<rand>.webp`.
- **Respons `201 Created`:**
  ```json
  {
    "storageKey": "beritakonoha/2026/12/cara-cek-bansos-a1b2c3.webp",
    "mimeType": "image/webp",
    "width": 1280,
    "height": 720,
    "sizeBytes": 94210,
    "variantWidths": [320, 640, 960, 1280]
  }
  ```
- **Catatan:** Endpoint ini hanya menyimpan file ke object storage (belum mencatat ke tabel `media` sampai admin meng-approve artikel, konsisten dengan ADR-010 & `resolvePlan()`). Bila artikel ditolak/diarsipkan, dapat ditambahkan job pembersih file yatim nanti di Fase 5.

### 4.3. `POST /api/internal/agent/sites/:siteCode/generated`
Dipanggil oleh node **Publisher** di n8n untuk memasukkan artikel ke **Antrian terbit (`generated_articles`)**.

**Request Body:**
```json
{
  "externalId": "n8n-exec-1234-cara-cek-bansos-2026",
  "payload": {
    "version": 1,
    "title": "Cara Cek Penerima Bansos PKH 2026 Lewat Situs Resmi Kemensos",
    "slug": "cara-cek-penerima-bansos-pkh-2026",
    "excerpt": "Panduan mengecek status penerima bansos PKH 2026 melalui situs resmi cekbansos.kemensos.go.id beserta syarat dan jadwal pencairan.",
    "category": "bantuan-sosial",
    "author": "redaksi",
    "tags": ["PKH", "Kemensos", "Bantuan Sosial"],
    "format": "STANDARD",
    "cover": "cover",
    "images": [
      {
        "key": "cover",
        "storageKey": "beritakonoha/2026/12/cara-cek-bansos-a1b2c3.webp",
        "altText": "Ilustrasi pengecekan data penerima bantuan sosial secara daring",
        "credit": "Ilustrasi: Redaksi",
        "focalX": 0.5,
        "focalY": 0.5
      }
    ],
    "body": {
      "version": 3,
      "blocks": [
        { "type": "facts", "items": [{ "label": "Biaya", "value": "Gratis", "highlight": true }], "source": { "label": "Cek Bansos Kemensos", "url": "https://cekbansos.kemensos.go.id" } },
        { "type": "paragraph", "text": "..." },
        { "type": "heading", "level": 2, "text": "Syarat Penerima" },
        { "type": "list", "style": "bullet", "items": ["..."] },
        { "type": "heading", "level": 2, "text": "Langkah Pengecekan" },
        { "type": "list", "style": "numbered", "items": ["..."] },
        { "type": "link", "label": "Buka situs Cek Bansos Kemensos", "url": "https://cekbansos.kemensos.go.id" }
      ]
    },
    "references": [
      { "title": "Portal Cek Bansos Kemensos", "url": "https://cekbansos.kemensos.go.id", "publisher": "Kementerian Sosial RI", "kind": "ARTICLE" }
    ],
    "seo": {
      "description": "Langkah resmi mengecek penerima PKH 2026 di situs Kemensos, syarat terdaftar DTKS, dan peringatan anti-calo."
    }
  },
  "agentNote": "Sumber diverifikasi HTTP 200 (2 sumber resmi .go.id). Fact-check lolos. Model: <nama-model>.",
  "dryRun": false
}
```

**Validasi Server (`POST /api/internal/agent/sites/:siteCode/generated`):**
1. Validasi skema ketat `generatedPayloadSchema` (`packages/core/src/generated/payload.ts`).
2. Validasi relasional & storage `resolvePlan()` (kategori aktif, penulis aktif, file `storageKey` ada & sah, slug tidak bentrok route sistem).
3. Validasi aturan kualitas dasar yang deterministik:
   - Minimal 1 referensi di `references`.
   - Tidak ada kebocoran sintaks Markdown (`**`, `## `, `[teks](url)`) atau tag HTML (`<p>`, `<a `, `<br>`) di block teks polos.
   - Minimal 2 block `heading` level 2/3 (agar TOC & Sticky Rail aktif).
   - Bila `facts` dipakai, hanya boleh di indeks `0`.
   - Semua URL di `facts.source` dan block `link` (http/https) wajib tercantum di `references`.

**Tabel Status HTTP & Aksi di n8n (Node Switch):**

| Status | Isi Respons | Arti | Aksi di n8n |
|---|---|---|---|
| `201` | `{ id, externalId, status: "READY_TO_PUBLISH", warnings, adminReviewUrl }` | Berhasil masuk Antrian terbit | Kirim notifikasi Telegram ke pemilik proyek beserta `adminReviewUrl` |
| `200` | `{ id, externalId, status, duplicate: true, adminReviewUrl }` | Retry dari `externalId` yang sama (idempotent) | Anggap sukses, tidak buat duplikat |
| `200` (`dryRun: true`) | `{ ok: true, dryRun: true, warnings }` | Hanya pemeriksaan, tidak disimpan | Lanjut kirim tanpa `dryRun` |
| `401` | `{ statusMessage: "Unauthorized" }` | `AGENT_API_TOKEN` salah/kosong | Stop workflow, kirim alert error ke Telegram |
| `404` | `{ statusMessage: "Site tidak ditemukan" }` | `siteCode` tidak terdaftar/nonaktif | Stop workflow, cek konfigurasi site di n8n |
| `409` | `{ statusMessage: "Slug sudah dipakai", data: { kind: "conflict", issues: [{ field: "payload.slug", message }] } }` | `payload.slug` sudah dipakai artikel lain di `articles` | Tambah suffix `-2` (maks 1×) lalu retry `POST` |
| `422` | `{ statusMessage, data: { kind: "invalid", issues: [{ field: "payload.<path>", message }] } }` | Skema/aturan redaksi gagal | Kirim daftar `issues` ke **Editor Agent** untuk perbaikan otomatis (maks 1×), lalu retry; bila tetap gagal → alert Telegram |
| `503` | `{ statusMessage: "Agent API belum diaktifkan" }` | `AGENT_API_TOKEN` belum diatur di env server | Stop workflow, alert Telegram |

---

## 5. Rancangan Workflow Multi-Agent di n8n

### 5.1. Diagram Alur Pipeline

```mermaid
flowchart TD
    T1["Schedule Trigger (06:00 & 15:00 WIB)"] --> INIT["Set { siteCode, mode, manualTopics? }"]
    T2["Manual / Form Trigger (daftar judul opsional)"] --> INIT
    INIT --> CTX["1. GET /api/internal/agent/sites/:code/context"]
    CTX --> CHK_SPEC{"specBlocker == null?"}
    CHK_SPEC -- "Tidak" --> ALERT_ERR["Notif Telegram Error & Stop"]
    CHK_SPEC -- "Ya" --> RES["2. Researcher & Topic Selector Agent (Web Search + anti-duplikat recentTitles)"]
    RES --> URL1["3. Deterministic Source Fetcher (HTTP 200 check + ekstrak teks sumber)"]
    URL1 --> CHK_SRC{"Minimal 1 sumber primer HTTP 200?"}
    CHK_SRC -- "Tidak" --> ALERT_ERR
    CHK_SRC -- "Ya" --> WRI["4. Writer Agent (tulis JSON Payload v1 / Body v3 berbasis sumber terverifikasi)"]
    WRI --> VAL1["5. Code Node: Pre-Check Deterministik (kata 600-1200, no MD/HTML, min 2 H2, URL sinkron)"]
    VAL1 --> FC["6. Fact Checker Agent (bandingkan klaim angka/syarat/jadwal vs teks sumber mentah)"]
    FC --> GATE{"Lolos Fact-Check & Pre-Check?"}
    GATE -- "Tidak (attempt < 2)" --> ED["7. Editor Agent (perbaiki sesuai daftar temuan)"]
    ED --> VAL1
    GATE -- "Tidak (attempt >= 2)" --> ALERT_FAIL["Notif Telegram: Gagal Verifikasi (tidak dikirim ke antrian)"]
    GATE -- "Ya" --> IMG["8. Image Agent (opsional: buat/ambil gambar 16:9 -> POST .../media -> storageKey)"]
    IMG --> PUB["9. Publisher Node (POST .../generated, retry 3x 30s, Never Error)"]
    PUB --> SW{"Switch statusCode"}
    SW -- "201 / 200 dup" --> OK["Notif Telegram: Siap Review + link Antrian terbit"]
    SW -- "409 slug" --> FIX_SLUG["Tambah suffix -2 (1x)"] --> PUB
    SW -- "422 issues" --> FIX_422["Editor Agent perbaikan skema (1x)"] --> PUB
    SW -- "401 / 404 / 5xx" --> ALERT_ERR
```

### 5.2. Peran Tiap Tahap (Pemisahan Tanggung Jawab)

1. **Context Loader (HTTP Request):** Memanggil Playbook sekali per run; hasilnya dipakai semua node di bawah.
2. **Researcher & Selector Agent:**
   - Bila dipicu **Schedule:** mencari topik hangat/evergreen sesuai `agent-spec.json`, membandingkan terhadap `recentTitles` agar tidak duplikat, memilih 1–2 topik terbaik.
   - Bila dipicu **Manual / Form:** memakai daftar judul dari pemilik proyek (persis alur `docs/panduan-generate-artikel.md`).
   - Memperhatikan daftar `rejections` agar tidak mengulang pola yang pernah ditolak.
3. **Deterministic Source Fetcher (HTTP Request + Code Node):**
   - Menguji setiap URL kandidat dari Researcher (wajib HTTP `200`, menolak `403/404/503`/timeout).
   - Mengambil konten teks bersih halaman sumber (mis. lewat Jina Reader `https://r.jina.ai/<url>` atau parser HTML ringan di Code Node) agar Writer dan Fact Checker bekerja dari **fakta sumber nyata**, bukan ingatan LLM.
4. **Writer Agent:**
   - Menerima `agent-spec.json` (`llmSections`), daftar kategori/penulis/tag aktif, dan bundel teks sumber terverifikasi.
   - Menghasilkan JSON terstruktur (`generatedPayloadSchema` v1, `body.version = 3`).
   - Wajib meluruskan judul clickbait di paragraf pembuka bila fakta sumber berbeda, dan mencatatnya di `agentNote`.
5. **Pre-Check Deterministik (Code Node — gratis, 0 token):**
   - Mengecek jumlah kata (600–1200 kata; 350–700 untuk berita singkat), tidak ada Markdown/HTML, minimal 2 subjudul H2/H3, `facts` hanya di indeks 0, semua URL di `link`/`facts.source` ada di `references`, dan `excerpt !== paragraph[0]`.
   - Menangkap 80% error format tanpa menghabiskan token LLM!
6. **Fact Checker Agent (Model terpisah / prompt terpisah dari Writer):**
   - Menerima draf JSON Writer + teks sumber mentah dari tahap 3.
   - Tugas khusus: memeriksa apakah ada nominal, tanggal, kuota, syarat, pasal, atau klaim yang **tidak didukung teks sumber**.
   - Menghasilkan `{ passed, issues[], factCheckSummary }` — `factCheckSummary` digabungkan ke `agentNote` agar admin di Antrian terbit bisa langsung membaca apa saja yang sudah diverifikasi!
7. **Editor Agent (Self-Healing Loop, maks 1–2 iterasi):**
   - Hanya berjalan jika Pre-Check, Fact Checker, atau respons `422` dari Publisher menemukan masalah.
   - Menerima draf + daftar temuan spesifik → mengembalikan JSON perbaikan.
8. **Image Agent (Opsional & Fail-Soft):**
   - Menghasilkan ilustrasi editorial 16:9 (`1280×720`) atau mengambil gambar berlisensi bebas (Wikimedia Commons / Pexels / Unsplash dengan kredit + `sourceUrl`).
   - Mengunggah ke `POST /api/internal/agent/sites/:siteCode/media` → menerima `storageKey` → menyuntikkan `images` & `cover` ke payload.
   - **Fail-soft:** bila layanan gambar sedang error/limit, artikel tetap lanjut ke Publisher tanpa cover + catatan di `agentNote` agar admin tahu cover perlu dipasang manual.
9. **Publisher + Notifier:**
   - Memanggil `POST /api/internal/agent/sites/:siteCode/generated` dengan `externalId = n8n-{{ $execution.id }}-{{ $json.slug }}`.
   - `Retry On Fail`: 3× jeda 30 detik (aman karena idempotent).
   - Mengirim ringkasan ke Telegram saat sukses (dengan tautan langsung `/admin/<siteCode>/queue/<id>`) atau gagal.

### 5.3. Strategi LLM & Tool (Diputuskan: Gemini API)

Karena fitur Claude API (usage credit) ditarik, pemilik proyek memilih **Gemini** sebagai provider utama di n8n. Catatan penting terkait penagihan & langganan **Google AI Pro**:

- Kuota harian langganan web **Google AI Pro** hanya berlaku di antarmuka web (Gemini app & Google AI Studio web), **tidak** otomatis berlaku untuk panggilan API eksternal dari n8n.
- Pipeline n8n memakai **Gemini API Key** dengan dua opsi tanpa biaya bulanan tambahan:
  1. **Klaim kredit API $10/bulan bawaan Google AI Pro** di Google AI Studio (*Claim free API credits*; berlaku untuk akun utama, butuh Cloud Billing + deposit Prepay min. $5 sekali jika akun baru, dengan potongan dari kredit promo $10/bulan lebih dulu + **Monthly Spend Cap**). Mendapat rate limit tinggi, akses model kuat, dan **5.000 Google Search Grounding gratis/bulan** (Gemini 3+) / 1.500 RPD (Gemini 2.5).
  2. **Gemini API Free Tier ($0 total, tanpa billing):** cocok untuk uji coba awal dengan model kelas Flash + Google Search Grounding terbatas (hingga 500 RPD), ditambah node `Wait` antar langkah di n8n agar aman dari `429`.

| Kebutuhan | Pilihan Final | Catatan |
|---|---|---|
| **LLM (Researcher / Writer / Fact Checker / Editor)** | **Gemini API** (model cepat untuk Researcher/Editor; model kuat untuk Writer/Fact Checker) | Cukup satu credential `Gemini API Key` di n8n; bisa mulai di Free Tier lalu pindah ke Paid Key (kredit $10/bln AI Pro) tanpa ubah workflow. |
| **Web Search** | **Google Search Grounding (Gemini)** (cadangan: Tavily / Brave) | Terintegrasi langsung di Gemini API sehingga tidak perlu bayar layanan search terpisah. |
| **Web Fetch / Reader** | HTTP Request bawaan n8n + ekstraksi teks / **Jina Reader** (`r.jina.ai`) | Sekaligus memvalidasi HTTP 200 secara deterministik. |
| **Gambar Sampul** | **Wikimedia Commons / Pexels / Unsplash API** (wajib kredit) atau **Gemini Image / Imagen** | Diunggah ke Playbook `/api/internal/agent/.../media` agar masuk Cloudflare R2 + WebP `srcset`. |

### 5.4. Versi & Penyimpanan Workflow di Git
- Semua workflow diekspor sebagai JSON ke **`n8n/workflows/`** di repo ini (tanpa credential; hanya placeholder nama credential).
- Konvensi penamaan: `n8n/workflows/content-pipeline.json`, `n8n/workflows/error-handler.json`.
- Pastikan isi JSON workflow **tidak menyebut nama site nyata** (`siteCode` disimpan di n8n Variables / parameter trigger) agar tetap lulus `tests/multisite-names.test.ts`.

---

## 6. Rancangan Infrastruktur VPS (4 GB RAM, Docker Compose)

### 6.1. Penyesuaian `deploy/compose.n8n.yml`
Berbeda dengan `Impl-n8n`, konfigurasi produksi di `/srv/blog` menggunakan:
- Project name: `blog` (sama dengan `deploy/compose.prod.yml`).
- Service aplikasi: **`app`** (`PLAYBOOK_API_URL: http://app:3000`).
- Database: service **`db`** (`postgres:18.7`), dengan **role & database terpisah `n8n`** (`deploy/n8n-db-setup.sql`, dijalankan sekali sebagai superuser `blog`; role `n8n` **tidak punya akses** ke database aplikasi `blog`).
- Pin versi image secara eksplisit (`N8N_VERSION=1.x.y`, dilarang `latest`).
- Batas sumber daya aman untuk VPS 2 vCPU / 4 GB RAM:
  - `mem_limit: 1g`
  - `NODE_OPTIONS: --max-old-space-size=640`
  - `N8N_CONCURRENCY_PRODUCTION_LIMIT: "2"`
  - `EXECUTIONS_DATA_PRUNE: "true"`, `EXECUTIONS_DATA_MAX_AGE: "168"` (7 hari), `EXECUTIONS_DATA_SAVE_ON_SUCCESS: "none"` (ubah ke `"all"` sementara saat tahap pengujian), `EXECUTIONS_DATA_SAVE_ON_ERROR: "all"`
  - `N8N_ENCRYPTION_KEY`: 32-byte hex dibuat di VPS (`/srv/blog/.env`), **wajib dicadangkan di password manager** (bila hilang, semua credential n8n tidak dapat didekripsi).
  - `GENERIC_TIMEZONE: Asia/Jakarta` & `TZ: Asia/Jakarta`.

### 6.2. Akses UI Editor n8n (Keamanan — Bertahap)

- **Tahap awal (Diputuskan):** **Opsi A — SSH Tunnel** (`127.0.0.1:5678:5678` hanya di localhost VPS, akses lewat `ssh -N -L 5678:127.0.0.1:5678 bangnaga@139.190.109.46` → `http://localhost:5678`). Nol eksposur ke internet dan tidak perlu ubah `Caddyfile` dulu.
- **Tahap lanjutan (Fase 5):** Pindah ke **Opsi B — Subdomain `N8N_HOST` + Cloudflare Access + Caddy** bila sudah butuh akses browser langsung atau webhook eksternal.

| Opsi | Cara Kerja | Kelebihan | Kekurangan |
|---|---|---|---|
| **A. SSH Tunnel (Tahap awal — Aktif)** | Port `127.0.0.1:5678:5678` hanya di localhost VPS. Akses dari laptop via `ssh -N -L 5678:127.0.0.1:5678 bangnaga@139.190.109.46` lalu buka `http://localhost:5678`. | Nol eksposur ke internet, tidak butuh perubahan `Caddyfile` atau DNS, bebas brute-force. | Tidak bisa terima webhook eksternal dari internet (tapi Schedule & manual run dari laptop tetap jalan penuh). |
| **B. Subdomain `N8N_HOST` + Cloudflare Access + Caddy (Tahap lanjutan)** | Tambahkan blok `{$N8N_HOST}` di Caddyfile → `reverse_proxy n8n:5678`, dilindungi Cloudflare Access (Zero Trust login email/OTP sebelum menyentuh n8n). | Bisa dibuka dari browser mana saja & bisa menerima webhook eksternal. | Butuh setup DNS + Cloudflare Access + penyesuaian `Caddyfile` agar tidak mematahkan VPS yang belum mengisi `N8N_HOST`. |

### 6.3. Integrasi dengan `deploy.sh` dan Backup
1. **`deploy/deploy.sh`:** menyalin `compose.n8n.yml` dari image `tools` ke `/srv/blog/compose.n8n.yml`. Di `/srv/blog/.env`, bila pemilik proyek ingin mengaktifkan n8n cukup set `COMPOSE_FILE=compose.yml:compose.n8n.yml`. Dengan begitu, `deploy.sh` tetap tidak terganggu bila n8n belum diaktifkan.
2. **Swap 2 GB di VPS:** dicek/dipasang saat setup VPS agar lonjakan RAM saat `media:variants` atau `backup` bersamaan dengan run n8n tidak memicu OOM killer.
3. **Backup database `n8n`:** tambahkan dump opsional database `n8n` di `deploy/backup-offsite.sh` (bila database `n8n` ada) ke Cloudflare R2 sehingga seluruh riwayat workflow & credential terenkripsi ikut terlindungi.
