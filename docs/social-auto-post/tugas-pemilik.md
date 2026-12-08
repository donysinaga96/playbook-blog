# Daftar Tugas Bagian Pemilik (Kamu)

Dokumen ini memisahkan seluruh pekerjaan yang **hanya bisa dikerjakan oleh pemilik proyek** (urusan akun, kredensial, preferensi gaya bahasa, dan aktivasi di VPS) agar tidak bercampur dengan tugas implementasi kode.

> **Tips urutan kerja:** Kamu **tidak harus menyelesaikan semuanya sekaligus**. Bagian A dan B bisa kamu siapkan sekarang sambil kode dirancang/dibangun; Bagian C–E baru dikerjakan saat kode siap diuji.

---

## Bagian A — Menyiapkan Gaya Penulisan Caption (Prioritas Pertama)

Supaya AI bisa menghasilkan caption yang benar-benar terdengar seperti tulisanmu sendiri (bukan seperti bot atau copywriter generik):

- [ ] Buka [gaya-penulisan-caption.md](gaya-penulisan-caption.md).
- [ ] Isi bagian **Profil Gaya Tulismu** (preferensi kata ganti seperti *aku/kamu* atau tanpa kata ganti, huruf kecil semua vs kapital normal, boleh emoji atau tidak, boleh hashtag atau tidak).
- [ ] Tempelkan **5–10 contoh tulisan/caption aslimu** (bisa dari tweet/post Threads lama, chat WhatsApp saat nge-share link ke teman, atau kamu tulis contoh baru dari 5 judul artikel yang ada di `docs/judul-artikel-tata-cara.md`).
- [ ] Tentukan preferensi **jam tayang & batas harian** (mis. 07:00–21:30 WIB, maksimal 6 post X per hari).

---

## Bagian B — Menyediakan Akun X & Threads

### 1. Akun X (Twitter)
- [ ] Siapkan 1 akun X yang akan dipakai untuk site target (mis. `beritakonoha.id`).
- [ ] **Sangat disarankan** memakai akun yang sudah terverifikasi email/HP dan sudah sempat dipakai normal (scroll/like/post manual beberapa kali), **bukan** akun baru daftar lalu langsung dipakai otomasi.
- [ ] Catat handle akun (mis. `@beritakonoha`) untuk konfigurasi site.
- [ ] *(Jangan taruh password akun X di Git, `.env`, atau chat — kita memakai ekspor sesi browser).*

### 2. Akun Threads
- [ ] Siapkan 1 akun Threads (terhubung dengan akun Instagram yang sesuai).
- [ ] Pastikan profil sudah publik (tidak dikunci/private) agar link yang dibagikan bisa dilihat publik.
- [ ] Catat handle akun (mis. `@beritakonoha`).

---

## Bagian C — Setup Meta Developer App (Khusus Threads API Gratis)

Untuk memakai Threads API resmi secara gratis pada akun sendiri (tanpa perlu App Review publik yang rumit):

- [ ] Buka [Meta for Developers](https://developers.facebook.com/) dan login dengan akun Facebook developer kamu.
- [ ] Klik **Create App** → pilih use case **Access the Threads API**.
- [ ] Setelah App terbuat, buka menu **App Roles → Roles** → tambahkan akun Threads milikmu di bagian **Threads Testers**.
- [ ] Buka aplikasi/web **Threads** pada akun tersebut → masuk ke **Settings → Account → Website Permissions → Invitations** → klik **Accept** pada undangan tester App tadi.
- [ ] Di dashboard Meta App, catat:
  - `THREADS_APP_ID`
  - `THREADS_APP_SECRET`
- [ ] Generate **Access Token** pertama dengan permission:
  - `threads_basic`
  - `threads_content_publish`
- [ ] Tukar short-lived token (1 jam) menjadi **long-lived token (60 hari)** dan catat `THREADS_USER_ID` *(nanti kami sediakan skrip CLI pembantu agar kamu cukup tempel kode/short-lived token dan skrip yang menukarnya otomatis)*.

> Setelah long-lived token aktif di VPS, **worker akan otomatis me-refresh token setiap 45 hari** sehingga kamu tidak perlu bolak-balik mengulang langkah ini.

---

## Bagian D — Setup Sesi Login X & Kredensial di VPS (Saat Fase Implementasi Siap)

Dikerjakan setelah skrip pembantu `social:x-login` dan worker selesai dibuat:

- [ ] **Login X sekali di komputer lokalmu:**
  - Jalankan perintah pembantu (nanti disediakan, mis. `pnpm social:x-login --site beritakonoha`).
  - Jendela browser Chromium akan terbuka; login ke akun X **secara manual** seperti biasa (selesaikan 2FA/captcha bila diminta) sampai halaman beranda X terbuka.
  - Tekan Enter di terminal → skrip menyimpan file sesi (`x-session.json`) secara lokal (ter-gitignore).
- [ ] **Salin sesi X ke VPS dengan aman:**
  - Upload file sesi ke `/srv/blog/social/<kode-site>/x-session.json` lewat `scp` dan atur izin akses ketat (`chmod 600`).
- [ ] **Isi file rahasia `/srv/blog/social.env` di VPS** (dibuat dari template `.env.example` yang nanti disiapkan):
  - `THREADS_USER_ID`
  - `THREADS_ACCESS_TOKEN`
  - `THREADS_APP_SECRET`
  - Pastikan `ALERT_TELEGRAM_BOT_TOKEN` dan `ALERT_TELEGRAM_CHAT_ID` sudah terisi di `/srv/blog/.env` agar notifikasi kegagalan/sesi mati masuk ke Telegram-mu.
- [ ] **Pastikan swap VPS aktif** (bila belum ada, tambahkan 1–2 GB swap sebagai jaring pengaman RAM 4 GB saat Chromium berjalan).

---

## Bagian E — Operasional Rutin Setelah Live (Ringan)

- [ ] **Saat approve artikel di `/admin/<kode>/queue`:**
  - Baca sekilas caption X & Threads yang sudah ter-generate.
  - Edit bila ada kata yang kurang pas, lalu centang/matikan kanal yang diinginkan sebelum klik Approve.
- [ ] **Bila muncul notifikasi Telegram `NEEDS_AUTH (X)`:**
  - Ulangi perintah `pnpm social:x-login` di lokal lalu salin ulang `x-session.json` ke VPS (biasanya hanya sesekali setiap beberapa minggu/bulan), lalu klik **Retry** di dashboard admin (atau otomatis jalan di siklus berikutnya).

---

## Ringkasan Pembagian Tanggung Jawab

| Area | Tugas Kamu (Pemilik) | Tugas Implementasi (Kode / Agent) |
|---|---|---|
| **Gaya Caption** | Mengisi preferensi & 5–10 contoh tulisan asli | Membuat prompt subagent `penulis-caption`, aturan panjang karakter, dan integrasi ke `tulis-artikel` |
| **Database & Payload** | — | Migration `0009_social_posts.sql`, update `generatedPayloadSchema`, repository & validasi |
| **Admin Dashboard** | Review & klik Approve seperti biasa | Menambah editor preview caption, toggle X/Threads, pengaturan jadwal, dan halaman status antrean |
| **Threads API** | Membuat Meta App & accept tester sekali | Implementasi client 2-step publish + auto-refresh long-lived token 60 hari |
| **X Playwright** | Login manual sekali di lokal & `scp` sesi ke VPS | Script ekspor sesi lokal, worker Playwright hemat RAM, humanized typing, deteksi `NEEDS_AUTH`, screenshot error |
| **VPS & Monitoring** | Mengisi `/srv/blog/social.env` | Service/Dockerfile terpisah, `systemd timer`, lock concurrency, integrasi Telegram alert |
