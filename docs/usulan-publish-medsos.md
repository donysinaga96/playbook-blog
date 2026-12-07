# Usulan: publish otomatis ke X dan Threads saat artikel terbit

Ditulis 7 Des 2026 atas permintaan pemilik proyek. Status: **disetujui pemilik proyek sebagai rancangan awal (7 Des 2026)**; bisa berubah selama implementasi, dan perubahan dicatat di dokumen ini. Tujuh butir di [Keputusan yang dibutuhkan](#keputusan-yang-dibutuhkan) masih terbuka dan diputuskan saat fase 1 dimulai. Belum ada kode yang diubah. Kalau disetujui, bagian "Keputusan" di bawah dipindah menjadi ADR-014 (ADR-013 sudah dipakai rencana yang dibatalkan, lihat TASKS.md).

## Tujuan

Begitu admin menerbitkan artikel, artikel itu otomatis diposting ke akun X dan Threads milik site tersebut, tanpa kerja tambahan. Admin tetap bisa menunda, mengubah teks, atau membatalkan.

Asumsi: "thread" yang dimaksud adalah **Threads (Meta)**. Rancangan ini juga mendukung format **rantai balasan** (post pertama + balasan) di kedua platform, jadi "thread" dalam arti lain tetap tercakup. Kalau maksudnya hanya salah satu, bagian yang tidak perlu dibuang tanpa mengubah struktur.

## Temuan di kode yang menentukan rancangan

Artikel bisa menjadi tayang lewat **empat jalur**, dan salah satunya tidak punya "kejadian terbit" sama sekali:

| Jalur | Lokasi | Catatan |
|---|---|---|
| Approve hasil AI satu per satu | `generated.approve` (`mode: publish`/`schedule`/`draft`) | Satu transaksi, ADR-010 |
| Approve massal | `approve-bulk.post.ts` | Sampai 50 item, tiap item satu transaksi |
| Editor manual | `editor-repository` (`status: PUBLISHED`) | Artikel tulisan sendiri |
| **Terjadwal** | `published_at` di masa depan | **Tidak ada transisi saat waktunya tiba**: artikel "terlihat" karena `VISIBLE()` membandingkan `published_at <= now` |

Akibatnya, memasang hook di setiap endpoint publish akan melewatkan artikel terjadwal dan rawan terlewat bila jalur baru ditambahkan. Karena itu sumber kebenarannya adalah **keadaan database** ("artikel tayang dan belum punya post untuk kanal ini"), bukan kejadian di endpoint.

## Ringkasan rancangan

```
 admin approve / publish / jadwal
            │ (artikel PUBLISHED, published_at <= now)
            ▼
 ┌──────────────────────┐   tiap 30 dtk    ┌────────────────────┐
 │  Penyapu (sweeper)   │ ───────────────► │   social_posts     │  outbox: PENDING
 │  artikel tayang yang │  INSERT ... ON   │ (unik per artikel  │
 │  belum punya post    │  CONFLICT NOTHING│  dan kanal)        │
 └──────────────────────┘                  └─────────┬──────────┘
                                                     │ FOR UPDATE SKIP LOCKED
                                                     ▼
                                         ┌────────────────────────┐
                                         │ Pengirim (worker)      │
                                         │ cek artikel masih      │
                                         │ tayang → rakit caption │
                                         │ → adapter X / Threads  │
                                         └──────┬─────────┬───────┘
                                                ▼         ▼
                                           X API v2   Threads API
                                                │         │
                                  SENT / FAILED / UNCERTAIN + alert Telegram
```

Prinsip: **outbox di database** (bukan antrian Redis, selaras ADR-010 yang menolak queue), **idempotensi lewat unique constraint**, **kredensial di env** (ADR-011), **adapter dengan mode mock** (pola adapter pendapatan), dan **setiap tabel dan fungsi wajib ber-`siteId`** (aturan M1).

## Skema database (`0009_medsos.sql`)

Nomor 0007 tidak ada di folder migration; nomor berikutnya 0009. Konvensi tetap: `uuidv7()`, trigger `set_updated_at`, CHECK untuk bentuk data, composite FK `(site_id, x_id)` agar lintas site ditolak database.

### `social_channels`: satu akun medsos milik satu site

| Kolom | Isi |
|---|---|
| `id`, `site_id` | Kunci; unik `(site_id, platform)` pada versi pertama |
| `platform` | `X` atau `THREADS` |
| `account_handle` | Hanya untuk tampilan, mis. `@namaakun` |
| `status` | `ACTIVE`, `PAUSED`, `AUTH_ERROR` (otomatis saat 401/403) |
| `credentials_env` | Awalan nama env, mis. `SOCIAL_KODESITE_X`. Nilai rahasia tidak pernah masuk database (ADR-011 butir 6) |
| `mode` | `AUTO` (kirim sendiri) atau `CONFIRM` (siapkan draf, admin klik kirim) |
| `auto_from` | **Batas waktu**: hanya artikel dengan `published_at >= auto_from` yang diposting otomatis. Diisi saat kanal diaktifkan agar artikel lama tidak ikut terkirim |
| `delay_minutes` | Jeda sebelum kirim (bawaan 5). Ini "jendela batal": artikel yang ditarik atau diperbaiki dalam jeda itu tidak terposting |
| `spacing_minutes` | Jarak minimum antar post per kanal (bawaan 15), supaya approve massal 50 artikel tidak jadi 50 post sekaligus |
| `daily_limit` | Batas post per hari per kanal |
| `max_age_hours` | Artikel yang `published_at`-nya lebih tua dari ini tidak diposting otomatis (bawaan 48) |
| `format` | `SINGLE` atau `CHAIN` (post pertama + balasan) |
| `template` | Templat caption, mis. `{title}\n\n{excerpt}\n\n{url}\n{hashtags}` |
| `token_expires_at`, `last_ok_at`, `last_error` | Kesehatan kanal, tampil di admin |

CHECK menolak `config`/kolom yang memuat kunci mirip rahasia, seperti `revenue_sources` (ADR-011).

### `social_posts`: outbox sekaligus riwayat

| Kolom | Isi |
|---|---|
| `id`, `site_id`, `article_id`, `channel_id` | FK komposit `(site_id, article_id)` dan `(site_id, channel_id)` |
| `source` | `AUTO` (dari penyapu) atau `MANUAL` (tombol "Bagikan lagi") |
| `status` | `PENDING` → `SENDING` → `SENT`, atau `FAILED`, `UNCERTAIN`, `SKIPPED`, `CANCELLED` |
| `parts` | JSONB: daftar teks. Satu elemen = post tunggal, lebih = rantai balasan. Mengandung token `{url}` yang diganti saat kirim |
| `scheduled_for` | `max(published_at, now) + delay`, ditambah penjarakan antar post |
| `attempts`, `next_attempt_at` | Pengulangan dengan backoff |
| `locked_at`, `locked_by` | Sewa (lease) saat `SENDING` |
| `external_ids` | ID post di platform (satu per bagian) |
| `external_url` | Tautan ke post, ditampilkan di admin |
| `error_code`, `error_message` | Alasan terakhir gagal (tanpa token) |
| `sent_at`, `created_by` | Audit |

Indeks dan aturan:

- `UNIQUE (article_id, channel_id) WHERE source = 'AUTO'`: artikel yang sama tidak pernah diposting otomatis dua kali ke kanal yang sama, berapa kali pun penyapu jalan atau berapa replika yang hidup.
- Indeks antrian parsial: `(scheduled_for) WHERE status = 'PENDING'`.
- Trigger penjaga, meniru `generated_articles_guard`: baris `SENT` tidak bisa diubah isinya.
- Hak role `blog_app`: baca/tulis kedua tabel, tanpa DDL. Role `blog_agent` tidak diberi hak apa pun; agent tidak boleh memicu postingan.

## Titik pemicu: penyapu, bukan hook per endpoint

Penyapu menjalankan satu pernyataan SQL per tick (30 detik):

```sql
INSERT INTO social_posts (site_id, article_id, channel_id, source, status, parts, scheduled_for)
SELECT a.site_id, a.id, c.id, 'AUTO', 'PENDING', <caption dirakit di aplikasi>, ...
FROM articles a
JOIN social_channels c ON c.site_id = a.site_id AND c.status = 'ACTIVE'
WHERE a.status = 'PUBLISHED'
  AND a.published_at <= now()
  AND a.published_at >= c.auto_from
  AND a.published_at >= now() - make_interval(hours => c.max_age_hours)
  AND COALESCE((a.attributes->'social'->>'skip')::boolean, false) = false
ON CONFLICT DO NOTHING;
```

(Caption dirakit di kode TypeScript per baris, jadi kenyataannya penyapu memilih kandidat dulu, merakit, lalu insert. Sketsa SQL di atas hanya memperlihatkan syaratnya.)

Mengapa begini:

- Menangkap keempat jalur publish sekaligus, termasuk jadwal, tanpa menyentuh `approve`, `approve-bulk`, atau editor. Risiko ke alur yang sudah jalan di produksi nol pada fase 1.
- Aman diulang: `ON CONFLICT DO NOTHING` membuat penyapu idempoten.
- Tidak menyerang arsip: `auto_from` dan `max_age_hours`.
- Pembatalan per artikel lewat `articles.attributes.social.skip = true` (kolom `attributes` JSONB sudah ada; tidak perlu kolom baru di `articles`).

Percepatan opsional (fase 2): `approve` memanggil penyapu untuk artikel itu saja, supaya baris `PENDING` langsung terlihat di layar approval tanpa menunggu tick.

## Perakitan caption

Fungsi murni `buildCaption(article, channel)` di `packages/core/src/social/caption.ts`, mudah diuji tanpa jaringan.

- **Sumber teks** (tanpa LLM, jadi tanpa biaya): `title`, `excerpt` (bila kosong: `seo.description`, lalu paragraf pertama dari `body_text`), nama tag untuk hashtag.
- **Batas karakter**: X 280, Threads 500. Di X, URL dihitung 23 karakter berapa pun panjangnya. Aturan potong: excerpt dipotong di batas kata dengan "…"; **URL dan judul tidak pernah dipotong**; hashtag (maks 3) dibuang bila tidak muat.
- **`{url}` dirakit saat kirim**, bukan saat antri: slug atau domain primer bisa berubah antara antri dan kirim (jeda 5 menit, admin mengubah slug). URL dibangun dari domain primer di `site_domains` + `publicPath`.
- **UTM**: tambahkan `?utm_source=x&utm_medium=social` (dan `threads`) agar GA4 lewat GTM yang baru dipasang bisa memisahkan trafik medsos. Canonical halaman tidak berubah, jadi aman untuk SEO.
- **Sanitasi** (isi artikel berasal dari agent, perlakukan seperti input tak tepercaya): buang `@mention` dari excerpt dan judul agar post tidak menandai akun acak, batasi hashtag ke slug tag yang valid, hapus karakter kontrol.
- **Format rantai** (`CHAIN`): bagian 1 = judul + kaitan (excerpt pendek), bagian 2 = poin-poin dari heading H2 artikel (maks 3), bagian terakhir = tautan. Di X dikirim sebagai balasan berantai (`reply.in_reply_to_tweet_id`), di Threads memakai `reply_to_id`.

Fase 1 hanya teks + tautan; kartu pratinjau gambar datang dari `og:image` halaman, yang sudah diisi `useSeoMeta`. Unggah gambar langsung ada di fase 3, karena X dan Threads menanganinya sangat berbeda (X menerima byte, Threads butuh `image_url` publik) dan menambah titik gagal.

## Adapter platform

Antarmuka tunggal di `packages/core/src/social/adapters/`:

```ts
interface SocialAdapter {
  platform: 'X' | 'THREADS'
  limits: { maxChars: number; urlWeight?: number }
  publish(input: { parts: string[]; credentials: Credentials }): Promise<PublishResult>
  // PublishResult = { ok: true, ids: string[], url: string }
  //              | { ok: false, retryable: boolean, definitive: boolean, code: string, retryAfterMs?: number }
  checkCredentials(credentials: Credentials): Promise<{ ok: boolean; expiresAt?: Date; error?: string }>
}
```

- `fetch` disuntik lewat opsi (pola `createErrorNotifier({ fetchImpl })` di `alert.ts`), jadi test tidak menyentuh jaringan.
- **Mode mock** (`SOCIAL_MOCK=true`): adapter tiruan yang mengembalikan ID palsu dan mencatat ke log, seperti adapter pendapatan. Dev dan CI berjalan tanpa akun asli.
- **X**: `POST /2/tweets`. Disarankan **OAuth 1.0a user-context** (consumer key/secret + access token/secret) karena tokennya tidak kedaluwarsa dan tidak berputar, jadi cocok dengan aturan "kredensial hanya di env". OAuth 2.0 PKCE memakai refresh token yang berganti tiap dipakai, sehingga env tidak cukup.
- **Threads**: dua langkah, `POST /{user-id}/threads` (buat container, `media_type=TEXT`, `text`, `reply_to_id` untuk rantai) lalu `POST /{user-id}/threads_publish`. Token berumur panjang 60 hari dan harus diperbarui lewat endpoint refresh; token hasil refresh **harus disimpan** (lihat keputusan 3).
- Nama endpoint, batas karakter, dan kuota di atas ditulis dari pengetahuan saat ini. **Verifikasi ke dokumentasi resmi masing-masing saat implementasi**, termasuk paket dan harga API X yang berlaku (batas tulis tingkat gratis kecil, dan kebijakannya berubah-ubah).

## Pengirim, kegagalan, dan duplikasi

Post ke X atau Threads **tidak idempoten**: bila server mati setelah API berhasil tetapi sebelum database diperbarui, mengulang berarti postingan ganda. Aturannya:

1. Ambil baris dengan `FOR UPDATE SKIP LOCKED` (aman untuk lebih dari satu replika, lebih kuat dari asumsi satu replika di penjadwal pendapatan), tandai `SENDING` + `locked_at`.
2. **Periksa ulang artikel** sebelum kirim: masih `PUBLISHED` dan terlihat, kanal masih `ACTIVE`, belum melewati `max_age_hours`. Kalau tidak → `CANCELLED` dengan alasan.
3. Panggil adapter dengan timeout (5–10 detik, seperti `alert.ts`).
4. Hasil:
   - Sukses → `SENT` + `external_ids`.
   - **Gagal pasti, aman diulang** (429 dengan `Retry-After`, galat jaringan sebelum permintaan terkirim, 5xx yang jelas ditolak) → `PENDING` dengan backoff 1 menit, 5 menit, 30 menit, 2 jam, lalu `FAILED` setelah 5 percobaan.
   - **Hasil tidak pasti** (timeout atau koneksi putus setelah permintaan terkirim; sewa `SENDING` kedaluwarsa tanpa `external_ids`) → `UNCERTAIN`. **Tidak diulang otomatis.** Admin memutuskan di layar: "Sudah terkirim" atau "Kirim ulang". Ini harga yang disengaja demi tidak ada postingan ganda.
   - 401/403 → kanal `AUTH_ERROR`, semua `PENDING` kanal itu ditahan, notifikasi dikirim.
5. Notifikasi lewat saluran yang sudah ada (Telegram/webhook di `alert.ts`, dengan peredaman duplikat) untuk `FAILED`, `UNCERTAIN`, `AUTH_ERROR`, dan token Threads yang akan kedaluwarsa dalam 10 hari. `alert.ts` sekarang bernama dan berbentuk "galat 5xx"; perlu satu fungsi umum `notifyOps(text)` yang memakai notifier yang sama.

## Kode yang ditambah

Mengikuti pembagian yang sudah ada (core = logika, web = pembungkus tipis):

```
packages/db/migrations/0009_medsos.sql
packages/db/tests/integrity_test.sql          (+ uji social_*: unik, FK lintas site, trigger penjaga)
packages/core/src/social/
  types.ts  caption.ts  caption.test.ts
  social-repository.ts  social-repository.test.ts   (setiap fungsi menerima siteId)
  social-service.ts     social-service.test.ts      (penyapu + pengirim, jam dan fetch disuntik)
  adapters/x.ts  threads.ts  mock.ts  *.test.ts
packages/core/src/site/settings.ts            (tidak berubah; settings.social.x tetap tautan profil)
apps/web/server/utils/social.ts               (useSocialService, seperti useRevenueService)
apps/web/server/plugins/social-worker.ts      (opt-in SOCIAL_WORKER=true, tick 30 detik)
apps/web/server/api/admin/sites/[siteId]/social/
  channels.get.ts  channels.post.ts  channels/[id].put.ts  channels/[id]/check.post.ts
  posts.get.ts  posts/[id].put.ts  posts/[id]/send-now.post.ts  posts/[id]/cancel.post.ts
  posts/[id]/resolve.post.ts   (UNCERTAIN: sudah terkirim / kirim ulang)
apps/web/app/pages/admin/[site]/social/index.vue  (kanal + antrian + riwayat)
apps/web/scripts/social-sync.ts               (`pnpm social:run --due`, alternatif cron)
.env.example, deploy/compose.prod.yml         (env baru; lihat bawah)
docs/adr/014-publish-medsos.md
```

`tests/multisite-names.test.ts` tetap lolos karena tidak ada nama site di kode bersama; awalan env dan akun diisi per kanal di database.

### Env baru

| Env | Fungsi |
|---|---|
| `SOCIAL_WORKER=true` | Menyalakan penyapu + pengirim di proses web (opt-in, seperti `REVENUE_SCHEDULER`) |
| `SOCIAL_MOCK=true` | Adapter tiruan untuk dev/CI |
| `<credentials_env>_CONSUMER_KEY`, `_CONSUMER_SECRET`, `_ACCESS_TOKEN`, `_ACCESS_SECRET` | Kredensial X per kanal |
| `<credentials_env>_USER_ID`, `_ACCESS_TOKEN` | Kredensial Threads per kanal (benih token) |
| `SOCIAL_SECRET_KEY` | Kunci enkripsi AES-256-GCM untuk token Threads hasil refresh (lihat keputusan 3) |

## Layar admin

- **Pengaturan → Media sosial** (per site): daftar kanal, status kesehatan, tombol "Periksa koneksi", mode AUTO/CONFIRM, jeda, templat. Nilai rahasia tidak pernah tampil; yang ditampilkan hanya nama env yang belum terisi (pola ADR-011).
- **Antrian medsos**: tabel `social_posts` dengan filter status; untuk `PENDING` bisa ubah teks, "Kirim sekarang", atau "Batalkan"; untuk `UNCERTAIN` dua tombol penyelesaian; `SENT` menautkan ke post asli.
- **Layar approval** (fase 2): panel "Bagikan ke medsos" per kanal dengan centang dan pratinjau caption yang bisa disunting; dikirim bersama `ApproveInput` dan ditulis ke `social_posts` **dalam transaksi approve yang sama** (outbox atomik). Penyapu tetap menangkap yang tidak lewat panel ini.
- **Daftar artikel**: lencana status post per kanal, dan peringatan bila artikel sudah ditarik tetapi post-nya `SENT`.

## Tahapan

| Fase | Isi | Menyentuh alur approve? |
|---|---|---|
| 1 | Migration, penyapu + pengirim, adapter X dan Threads (+ mock), caption, notifikasi galat. Kanal dikelola lewat API/CLI; riwayat di layar sederhana | Tidak |
| 2 | Halaman admin penuh, panel di layar approval (outbox atomik), mode CONFIRM, percepatan penyapu | Ya, aditif |
| 3 | Unggah gambar, `Bagikan lagi`, hapus post saat artikel ditarik, caption buatan AI lewat blok opsional di payload agent (naikkan `GENERATED_PAYLOAD_VERSION`), rekap performa | Opsional |

Fase 1 sudah memenuhi permintaan ("post juga ke medsos waktu admin publish") dan sengaja tidak mengubah kode approve.

## Pengujian

- **Unit murni**: `buildCaption` (batas 280/500, URL 23 karakter, potong di batas kata, sanitasi mention, hashtag tidak muat).
- **Adapter**: `fetch` tiruan untuk sukses, 429 + `Retry-After`, 401, timeout setelah kirim (harus `UNCERTAIN`), tanda tangan OAuth 1.0a terhadap vektor uji resmi.
- **Repository** (Postgres sungguhan, seperti test repository lain): isolasi site (data site lain tidak terbaca), penyapu idempoten (dua kali jalan = satu baris), `auto_from` dan `max_age_hours` menahan artikel lama, artikel terjadwal baru masuk setelah waktunya, artikel yang ditarik selama jeda jadi `CANCELLED`, dua pengirim bersamaan tidak mengambil baris yang sama.
- **Integritas SQL** (`integrity_test.sql`): unik `(article_id, channel_id)`, FK lintas site ditolak, baris `SENT` tidak bisa diubah, CHECK kunci rahasia.
- **Browser**: alur admin di mode mock (aktifkan kanal, publish artikel, lihat `PENDING` → `SENT`).

## Risiko dan hal yang perlu diverifikasi

- **Kebijakan dan biaya API X** berubah-ubah; periksa paket yang dibutuhkan untuk menulis post dan batas bulanannya sebelum menulis adapter. Bila tidak terjangkau, kanal X dinonaktifkan tanpa mengubah sisanya (adapter terpisah).
- **Threads API** mensyaratkan aplikasi Meta dan izin `threads_content_publish`; peninjauan aplikasi bisa memakan waktu. Mulai urus akun dan aplikasi lebih awal, paralel dengan koding.
- **Konten tanpa tinjauan kedua**: artikel sudah melewati approve manusia, jadi post otomatis tidak menambah gerbang. Mode `CONFIRM` ada untuk site yang ingin tinjauan caption.
- **Duplikat**: ditangani lewat `UNCERTAIN` (butuh keputusan manusia dalam kasus langka), bukan dengan menebak.
- **Satu replika vs banyak**: `SKIP LOCKED` aman untuk banyak replika; penyapu juga idempoten. Tidak perlu syarat "satu replika" seperti penjadwal pendapatan.

## Keputusan yang dibutuhkan

1. **Arti "thread"**: Threads (Meta), rantai balasan, atau keduanya? Usulan: keduanya, dengan `format` per kanal (bawaan `SINGLE`).
2. **Mode bawaan kanal**: `AUTO` dengan jeda 5 menit (sesuai permintaan, usulan), atau `CONFIRM`.
3. **Penyimpanan token Threads**: token 60 hari harus diperbarui dan token baru harus disimpan di suatu tempat. Pilihan: (a) **usulan**: env sebagai benih, token hasil refresh disimpan terenkripsi di database (kunci `SOCIAL_SECRET_KEY`), satu-satunya rahasia di database dan itu pengecualian ADR-011 butir 6 yang harus dicatat di ADR-014; (b) tetap di env dan admin menempel token baru tiap ±50 hari (konsisten dengan ADR-011, tetapi pasti ada hari token lupa diganti, diredam notifikasi 10 hari sebelumnya).
4. **Metode otorisasi X**: OAuth 1.0a (usulan) atau OAuth 2.0.
5. **Satu akun per platform per site** pada versi pertama (usulan), atau perlu beberapa.
6. **Siapa boleh mengelola kanal**: superadmin saja (usulan, karena menyangkut akun luar) atau admin site.
7. **Kapan dikerjakan**: tidak ada dependensi ke task yang ditahan (mutu artikel, pemeriksaan fakta). Catatan: bila pemeriksaan fakta pra-terbit nanti ditambahkan di Antrian terbit, penyapu tidak perlu berubah karena ia hanya melihat artikel yang sudah tayang.
