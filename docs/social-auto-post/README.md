# Rancangan Sistem Auto-Post Artikel ke X & Threads

Folder ini menyimpan seluruh rancangan, pembagian tugas, panduan gaya bahasa caption, dan rencana implementasi fitur **auto-post link artikel ke X dan Threads tanpa API berbayar**—terpisah dari task dan dokumen lain di repo ini.

---

## Ringkasan Keputusan Arsitektur

| Komponen | Pilihan Desain | Alasan Utama |
|---|---|---|
| **Threads** | **Threads API resmi (Meta)** | Gratis sepenuhnya (limit 250 post/24 jam), stabil, tidak rawan perubahan UI. |
| **X (Twitter)** | **Browser Automation (Playwright) di VPS** | API X sudah tidak punya free tier (pay-per-use, mahal untuk post berisi URL). |
| **Pembuatan Caption** | **Saat generate artikel** (langkah setelah `pemeriksa-fakta`) | Caption 100% sesuai fakta terverifikasi, terpisah dari nada formal artikel, meniru gaya tulis manusiawi pemilik. |
| **Waktu Posting** | **Setelah artikel di-approve & live HTTP 200** | Artikel hasil AI awalnya berstatus `READY_TO_PUBLISH` (belum publik). Posting baru berjalan setelah admin approve dan halaman publik + OG card siap. |
| **Eksekusi di VPS** | **Worker terpisah one-shot (systemd timer)** | VPS berkapasitas 2 vCPU / 4 GB RAM (`docs/operasional.md`). Chromium hanya hidup saat ada antrean lalu langsung ditutup agar tidak membebani Nuxt & PostgreSQL. |
| **Notifikasi & Kegagalan** | **Telegram Alert** (reuse config alert VPS) | Bila sesi X kadaluarsa (`NEEDS_AUTH`), muncul challenge/captcha, atau token Threads bermasalah, pemilik langsung diberi tahu tanpa retry membabi-buta. |

---

## Alur End-to-End

```mermaid
flowchart TD
    A["1. Generate Artikel (tulis-artikel)"] --> B["Riset → Tulis → Periksa Fakta"]
    B --> C["Generate Caption Manusiawi (X & Threads)<br/>masuk ke payload.json (field social)"]
    C --> D["Upsert ke generated_articles<br/>(READY_TO_PUBLISH)"]
    D --> E["2. Review & Approve di Admin<br/>Edit caption + pilih kanal X/Threads"]
    E --> F["Artikel PUBLISHED / SCHEDULED<br/>+ Buat antrean di tabel social_posts"]
    F --> G["3. Social Worker di VPS (timer tiap 5-10 mnt)"]
    G --> H{"Cek URL artikel<br/>HTTP 200 + OG image?"}
    H -- "Belum 200" --> I["Tunda ke siklus berikutnya"]
    H -- "OK (200)" --> J["Cabang per Platform"]
    J --> K["Threads: Meta Graph API<br/>(Gratis, 2 langkah + auto-refresh token)"]
    J --> L["X: Playwright Chromium di VPS<br/>(Sesi login tersimpan, pola ketik manusiawi)"]
    K --> M["Update status PUBLISHED + simpan URL post"]
    L --> M
    L -- "Sesi mati / Challenge" --> N["Status NEEDS_AUTH + screenshot<br/>+ Alert Telegram ke Pemilik"]
```

---

## Daftar Dokumen di Folder Ini

1. **[README.md](README.md)** — Dokumen ini: ringkasan arsitektur, alur kerja, dan indeks.
2. **[tugas-pemilik.md](tugas-pemilik.md)** — Daftar tugas yang khusus dikerjakan oleh **kamu (pemilik proyek)** secara bertahap (persiapan akun, setup Meta Developer App, contoh gaya tulis, login awal X, env VPS).
3. **[gaya-penulisan-caption.md](gaya-penulisan-caption.md)** — Aturan penulisan caption yang manusiawi, daftar larangan bahasa AI, serta slot untuk mengisi contoh tulisan aslimu sebagai acuan subagent.
4. **[rencana-implementasi.md](rencana-implementasi.md)** — Rencana teknis fase demi fase untuk implementasi kode (skema DB, payload, subagent caption, UI admin, worker Threads & Playwright X, deployment VPS, dan pengujian).

---

## Batasan & Prinsip Keamanan

- **Anti-Spam & Kesehatan Akun X:**
  - Maksimal posting wajar per hari (default: **5–8 post/hari** per akun X).
  - Jeda antar posting otomatis di-stagger minimal **45–90 menit** (dengan variasi acak) walau admin meng-approve banyak artikel sekaligus.
  - Jam tayang mengikuti jam aktif manusia (default: **07:00–22:00 WIB**).
- **Tanpa Bypass Captcha / Login Headless Berisiko:**
  - Worker **tidak** menyimpan password akun X dan tidak mencoba login otomatis dari IP VPS.
  - Sesi browser dihasilkan dari login manual pemilik di perangkat lokal lalu disalin aman ke VPS. Jika X meminta verifikasi ulang, worker berhenti rapi (`NEEDS_AUTH`) dan melapor ke Telegram.
- **Kepatuhan Arsitektur Repo:**
  - Migration DB menggunakan SQL tangan (`packages/db/migrations/0009_social_posts.sql`, ADR-003) yang kompatibel ke belakang untuk mendukung rollback.
  - Role `blog_agent` tetap dibatasi hanya menulis `generated_articles` (ADR-010); tidak diberi akses ke tabel `social_posts` atau kredensial sosial media.
  - Kredensial & file sesi sosial disimpan di luar Git (`/srv/blog/social/` mode `600`).
