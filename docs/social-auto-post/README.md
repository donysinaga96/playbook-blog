# Rancangan Sistem Auto-Post Artikel ke Threads

Folder ini menyimpan rancangan, pembagian tugas, panduan gaya caption, dan rencana implementasi fitur **auto-post link artikel ke Threads lewat API resmi Meta (gratis)**, terpisah dari task dan dokumen lain di repo ini.

> **Keputusan cakupan:** hanya Threads. X (Twitter) sengaja **dikeluarkan dari rancangan**: API-nya berbayar, dan otomasi lewat browser melanggar ketentuan X serta berisiko membuat akun kena sanksi. Bila nanti X diperlukan, tambahkan sebagai rancangan terpisah.

---

## Ringkasan Keputusan Arsitektur

| Komponen | Pilihan Desain | Alasan Utama |
|---|---|---|
| **Platform** | **Threads API resmi (Meta)** | Gratis (limit 250 post/24 jam), stabil, tidak rawan perubahan UI. |
| **Pembuatan Caption** | **Saat generate artikel** (langkah setelah `pemeriksa-fakta`) | Caption 100% sesuai fakta terverifikasi, terpisah dari nada formal artikel, meniru gaya tulis manusiawi pemilik. |
| **Waktu Posting** | **Setelah artikel di-approve & live HTTP 200** | Artikel hasil AI awalnya `READY_TO_PUBLISH` (belum publik). Posting baru berjalan setelah admin approve dan halaman publik + OG card siap. |
| **Eksekusi di VPS** | **Worker one-shot ringan (systemd timer)** | Hanya HTTP call ke Graph API, tanpa Chromium, jadi nyaris tidak membebani VPS 2 vCPU / 4 GB (`docs/operasional.md`). |
| **Notifikasi & Kegagalan** | **Telegram Alert** (reuse config alert VPS) | Bila token Threads bermasalah atau post gagal berulang, pemilik langsung diberi tahu tanpa retry membabi-buta. |

---

## Alur End-to-End

```mermaid
flowchart TD
    A["1. Generate Artikel (tulis-artikel)"] --> B["Riset → Tulis → Periksa Fakta"]
    B --> C["Generate Caption Manusiawi (Threads)<br/>masuk ke payload.json (field social)"]
    C --> D["Upsert ke generated_articles<br/>(READY_TO_PUBLISH)"]
    D --> E["2. Review & Approve di Admin<br/>Edit caption + toggle Threads"]
    E --> F["Artikel PUBLISHED / SCHEDULED<br/>+ Buat antrean di tabel social_posts"]
    F --> G["3. Social Worker di VPS (timer tiap 5-10 mnt)"]
    G --> H{"Cek URL artikel<br/>HTTP 200 + OG image?"}
    H -- "Belum 200" --> I["Tunda ke siklus berikutnya"]
    H -- "OK (200)" --> K["Threads: Meta Graph API<br/>(2 langkah + auto-refresh token)"]
    K --> M["Update status PUBLISHED + simpan URL post"]
    K -- "Token bermasalah (401/403)" --> N["Status NEEDS_AUTH<br/>+ Alert Telegram ke Pemilik"]
```

---

## Daftar Dokumen di Folder Ini

1. **[README.md](README.md)**: ringkasan arsitektur, alur kerja, dan indeks.
2. **[tugas-pemilik.md](tugas-pemilik.md)**: tugas yang hanya bisa dikerjakan **pemilik proyek** (akun Threads, Meta Developer App, contoh gaya tulis, env VPS).
3. **[gaya-penulisan-caption.md](gaya-penulisan-caption.md)**: aturan caption manusiawi, daftar larangan bahasa AI, dan slot contoh tulisan aslimu.
4. **[rencana-implementasi.md](rencana-implementasi.md)**: rencana teknis per fase (skema DB, payload, subagent caption, UI admin, worker Threads, deployment VPS, pengujian).

---

## Batasan & Prinsip Keamanan

- **Batas wajar posting:** default **6 post/hari**, jeda antar post di-stagger minimal **60 menit** (dengan variasi acak) walau admin meng-approve banyak artikel sekaligus, jam tayang **07:00–22:00 WIB**. Ini jauh di bawah limit API Threads; tujuannya agar timeline tidak terlihat seperti spam.
- **Token:** `THREADS_ACCESS_TOKEN` long-lived (60 hari) di-refresh otomatis oleh worker. Bila refresh gagal atau API membalas 401/403, worker berhenti (`NEEDS_AUTH`) dan melapor ke Telegram.
- **Kepatuhan Arsitektur Repo:**
  - Migration DB memakai SQL tangan (ADR-003), aditif dan kompatibel ke belakang untuk rollback. Nomor migration mengikuti urutan berikutnya yang kosong (terakhir saat ini `0009_bank_soal`, jadi `0010_social_posts.sql`).
  - Role `blog_agent` tetap hanya menulis `generated_articles` (ADR-010); tidak diberi akses ke `social_posts` atau kredensial sosial media.
  - Kredensial disimpan di luar Git (`/srv/blog/social.env`, mode `600`).
