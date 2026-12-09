# Daftar Tugas Bagian Pemilik (Kamu)

Dokumen ini memisahkan pekerjaan yang **hanya bisa dikerjakan pemilik proyek** (akun, kredensial, preferensi gaya bahasa, aktivasi di VPS) dari tugas implementasi kode. Cakupan: **Threads saja**.

> **Urutan kerja:** Bagian A bisa disiapkan sekarang. Bagian B dan C dikerjakan saat kode siap diuji (Fase 3 dan 4).

---

## Bagian A: Gaya Penulisan Caption (Prioritas Pertama)

- [ ] Buka [gaya-penulisan-caption.md](gaya-penulisan-caption.md).
- [ ] Isi **Profil Gaya Tulismu** (kata ganti *aku/kamu* atau tanpa kata ganti, huruf kecil vs kapital normal, emoji, hashtag).
- [ ] Tempelkan **5–10 contoh tulisan/caption aslimu** (post Threads lama, chat saat nge-share link ke teman, atau tulis baru dari judul di `docs/judul-artikel-tata-cara.md`).
- [ ] Tentukan **jam tayang & batas harian** (mis. 07:00–21:30 WIB, maksimal 6 post per hari).

---

## Bagian B: Akun Threads & Meta Developer App

### 1. Akun Threads
- [ ] Siapkan 1 akun Threads (terhubung ke akun Instagram yang sesuai).
- [ ] Pastikan profil **publik** (tidak private) agar link bisa dilihat umum.
- [ ] Catat handle akun (mis. `@beritakonoha`).

### 2. Meta Developer App (Threads API gratis, tanpa App Review publik)
- [ ] Buka [Meta for Developers](https://developers.facebook.com/) dan login.
- [ ] **Create App** → use case **Access the Threads API**.
- [ ] **App Roles → Roles**: tambahkan akun Threads milikmu sebagai **Threads Tester**.
- [ ] Di Threads: **Settings → Account → Website Permissions → Invitations** → **Accept** undangan tester.
- [ ] Catat dari dashboard: `THREADS_APP_ID` dan `THREADS_APP_SECRET`.
- [ ] Generate access token pertama dengan permission `threads_basic` dan `threads_content_publish`.
- [ ] Tukar short-lived token (1 jam) menjadi **long-lived token (60 hari)** dan catat `THREADS_USER_ID`. Nanti disediakan skrip CLI `social:threads-setup`: kamu cukup tempel token awal, penukaran otomatis.

> Setelah long-lived token aktif di VPS, worker me-refresh token otomatis, jadi langkah ini tidak perlu diulang.

---

## Bagian C: Kredensial di VPS (Saat Fase Implementasi Siap)

- [ ] Isi `/srv/blog/social.env` di VPS (dibuat dari template `.env.example`), lalu `chmod 600`:
  - `THREADS_USER_ID`
  - `THREADS_ACCESS_TOKEN`
  - `THREADS_APP_SECRET`
- [ ] Pastikan `ALERT_TELEGRAM_BOT_TOKEN` dan `ALERT_TELEGRAM_CHAT_ID` sudah terisi di `/srv/blog/.env` agar notifikasi kegagalan masuk ke Telegram.

---

## Bagian D: Operasional Rutin Setelah Live (Ringan)

- [ ] **Saat approve artikel di `/admin/<kode>/queue`:** baca sekilas caption Threads yang ter-generate, edit bila kurang pas, lalu approve.
- [ ] **Bila muncul alert Telegram `NEEDS_AUTH (Threads)`:** buat ulang token lewat `social:threads-setup`, perbarui `/srv/blog/social.env`, lalu klik **Retry** di dashboard admin.

---

## Ringkasan Pembagian Tanggung Jawab

| Area | Tugas Kamu (Pemilik) | Tugas Implementasi (Kode / Agent) |
|---|---|---|
| **Gaya Caption** | Mengisi preferensi & 5–10 contoh tulisan asli | Prompt subagent `penulis-caption`, aturan panjang karakter, integrasi ke `tulis-artikel` |
| **Database & Payload** | — | Migration `social_posts`, update `generatedPayloadSchema`, repository & validasi |
| **Admin Dashboard** | Review & klik Approve seperti biasa | Editor caption, toggle Threads, penjadwalan, halaman status antrean |
| **Threads API** | Membuat Meta App & accept tester sekali | Client 2-step publish + auto-refresh token 60 hari |
| **VPS & Monitoring** | Mengisi `/srv/blog/social.env` | Dockerfile/service, `systemd timer`, lock concurrency, alert Telegram |
