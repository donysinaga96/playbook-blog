# Runbook operasional produksi

Keputusan di balik susunan ini: [ADR-012](adr/012-infrastruktur-produksi.md).
VPS: `139.190.109.46` (Ubuntu 24.04, 2 vCPU, 4 GB). Login `ssh bangnaga@139.190.109.46`
(key saja, sudo tanpa password), lalu `sudo -i`: semua perintah di bawah
dijalankan sebagai root, kecuali disebut lain. Folder kerja: `/srv/blog`.

| Berkas di VPS | Isi |
| --- | --- |
| `/srv/blog/.env` | Rahasia + setelan (mode 600). Dibuat `bootstrap.sh`; jangan disalin ke chat atau Git |
| `/srv/blog/app.env` | Opsional: kredensial sumber pendapatan (`REVENUE_*`), dibaca app dan tools |
| `/srv/blog/compose.yml`, `Caddyfile`, `bin/` | Diperbarui otomatis setiap deploy dari image versi itu |
| `/srv/blog/current-tag`, `previous-tag` | Versi (commit SHA) terpasang dan sebelumnya |
| `/srv/blog/media/` | File media (upload admin) |
| `/srv/blog/backups/` | Backup lokal (7 set terakhir) + `offsite-status` |

## Deploy

1. Push ke `main`. Pipeline menjalankan `check`, `build`, `db`, lalu `build-image`
   (build + uji image + push ke registry).
2. Jika semua job sebelumnya lulus, job `deploy` berjalan otomatis (tetap
   memakai `resource_group: production` agar deploy tidak tumpang tindih).
   Artinya setiap push ke `main` yang lulus CI langsung tayang; yang belum
   siap produksi jangan di-push ke `main`.
3. Job login ke VPS sebagai `deploy` (key yang hanya bisa menjalankan
   deploy), lalu `bin/deploy <sha>`: pull, backup, migrate, start, cek health.
   Bila versi baru tidak sehat, versi sebelumnya otomatis dijalankan lagi dan
   job gagal.

Cek: `/srv/blog/bin/deploy status`, log aplikasi `cd /srv/blog && docker compose logs --tail 100 app`.

## Rollback

```sh
/srv/blog/bin/deploy rollback
```

Kembali ke versi di `previous-tag`. Migration tidak dibalik, jadi migration
harus kompatibel dengan versi sebelumnya (tambah, jangan hapus, dalam satu rilis).
Bila schema benar-benar harus kembali: restore backup sebelum migrate (dibuat
otomatis setiap deploy) mengikuti bagian Restore.

## Perintah tools

```sh
/srv/blog/bin/tools help
/srv/blog/bin/tools admin:create --email <email> --name "<nama>" --superadmin
/srv/blog/bin/tools admin:create --email <email> --reset-password
/srv/blog/bin/tools site:create --code <kode> --name "<nama>" --template news --domain <domain>
/srv/blog/bin/tools site:domain --site <kode>                       # daftar domain
/srv/blog/bin/tools site:domain --site <kode> --add <domain> --primary
/srv/blog/bin/tools media:variants --dry-run                        # gambar yang belum punya varian srcset
/srv/blog/bin/tools media:variants                                  # buat varian WebP 320-1600 px
/srv/blog/bin/tools practice:import --site <kode> [--publish]       # soal latihan bawaan ke database
/srv/blog/bin/tools size                                            # ukuran database
/srv/blog/bin/tools psql                                            # konsol (hati-hati)
```

`media:variants` dijalankan sekali setelah deploy yang membawa migration 0006 (varian gambar), lalu sesekali untuk gambar hasil AI. Upload lewat admin sudah membuat varian sendiri. Aman diulang: media yang sudah punya varian dilewati.

## Arena latihan soal (ADR-014)

Setelah deploy yang membawa migration 0009 (`practice_questions`; `bin/deploy` menjalankan migrate sendiri):

1. Soal bawaan redaksi (50 soal, ber-dasar hukum), langsung tayang:
   `bin/tools practice:import --site beritakonoha --publish`. Aman diulang (id sama = diperbarui).
2. Admin produksi → Halaman → Latihan Ujian CPNS → **Varian tampilan** = `practice`, simpan. Sebelum diubah halaman tampil seperti biasa, jadi urutan 1 lalu 2 aman.
3. Soal dari sumber pihak ketiga (file `practice-*.local.json`, tidak di-commit) **jangan** dipublikasikan sebelum hak tayang dan kuncinya diperiksa pemilik proyek. Impor sebagai DRAFT lewat stdin, tanpa `--publish`:
   `ssh <vps> "/srv/blog/bin/tools practice:import --site beritakonoha --file -" < practice-drive.local.json`
   Menerbitkannya nanti: ulangi perintah itu dengan `--publish`.
4. Cek `https://beritakonoha.id/p/latihan-cpns` di lebar 360 dan 1280 px; cache publik Cloudflare menahan perubahan sampai TTL habis.

Rollback varian: kembalikan Varian tampilan ke kosong; tabel soal boleh dibiarkan.

## Domain baru untuk site

1. DNS: record A domain (dan `www`) ke IP VPS. Bila memakai Cloudflare, proxy
   **mati** (awan abu-abu) agar Caddy bisa menerbitkan sertifikat.
2. `bin/tools site:domain --site <kode> --add <domain> --primary`, lalu
   `--add www.<domain>` sebagai alias. Domain lama tetap alias dan diarahkan 301.
3. Buka `https://<domain>`: permintaan pertama memicu penerbitan sertifikat
   (beberapa detik).

Host admin pindah ke domain asli: ubah `ADMIN_HOST` di `.env`, lalu
`cd /srv/blog && APP_TAG=$(cat current-tag) docker compose up -d app`. Sesi
admin yang sedang login ikut berakhir.

## Monitoring dan laporan harian

- **Notifikasi galat 5xx** (`apps/web/server/utils/alert.ts`): otomatis mengirim ringkasan galat 5xx ke Telegram (`ALERT_TELEGRAM_BOT_TOKEN` + `ALERT_TELEGRAM_CHAT_ID`) dan/atau webhook JSON (`ALERT_WEBHOOK_URL`) di `/srv/blog/.env` atau `/srv/blog/app.env`. Diredam per `(site, path, status)` selama `ALERT_COOLDOWN_SEC` detik (bawaan 300). Kosong = nonaktif.
- **Laporan harian latency & ukuran database**: otomatis 07:00 WIB (`systemctl list-timers blog-report.timer`) lewat `/srv/blog/bin/daily-report`. Hasil disimpan di `/srv/blog/backups/reports/YYYY-MM-DD.txt` (retensi 14 hari) dan dikirim ke kanal notifikasi bila diisi.
- Manual: `/srv/blog/bin/daily-report`, atau `docker compose logs app --since 24h --no-log-prefix | /srv/blog/bin/tools log:report`.

## Backup

- Otomatis 03:00 WIB (`systemctl list-timers blog-backup.timer`), ke
  `/srv/blog/backups` lalu Cloudflare R2. Hasil terakhir:
  `cat /srv/blog/backups/offsite-status`.
- Manual: `/srv/blog/bin/backup-offsite` (atau lokal saja: `bin/tools backup`).
- Log: `journalctl -u blog-backup.service -n 50`.

## Restore

Restore selalu ke database BARU; database yang sedang dipakai tidak pernah ditimpa.

```sh
cd /srv/blog
# 1. Bila set hanya ada di R2, salin dulu (lihat backup-offsite.sh untuk env rclone):
#    rclone copy r2:<bucket>/backups/<set>.* backups/
# 2. Pulihkan + periksa (checksum, jumlah baris per tabel, file media):
bin/tools restore <set> blog_restore_YYYYMMDD
# 3. Pakai database itu: ubah DB_NAME di .env, lalu
APP_TAG=$(cat current-tag) docker compose up -d app
```

Media hasil restore ada di dalam container tools dan ikut terbuang; untuk
memulihkan media juga: `docker compose run --rm -e MEDIA_RESTORE=/media tools restore ...`
dengan folder `media/` dikosongkan dulu (pindahkan isinya, jangan dihapus
sebelum restore terbukti).

## Rotasi secret

- `ADMIN_SESSION_SECRET`: ganti nilai di `.env` (`openssl rand -hex 48`), lalu
  `docker compose up -d app`. Semua admin harus login ulang.
- Password database `blog_app`: ganti `APP_DB_PASSWORD` di `.env`, jalankan
  `bin/tools migrate` (memasang ulang password role), lalu `docker compose up -d app`.
- Key CI deploy: buat key baru, ganti baris di `/home/deploy/.ssh/authorized_keys`
  (pertahankan awalan `command=...,restrict`) dan variabel `DEPLOY_SSH_KEY` di GitLab.
- Kunci R2: buat token baru di Cloudflare, ganti `R2_*` di `.env`, hapus token lama.

## Bila ada masalah

| Gejala | Periksa |
| --- | --- |
| Situs tidak bisa dibuka | `bin/deploy status`; `docker compose logs --tail 100 app caddy` |
| Sertifikat tidak terbit | Domain sudah ada di `site:domain`? DNS sudah ke IP VPS dan proxy Cloudflare mati? `docker compose logs caddy` |
| Semua POST admin 403 | Request tidak lewat Caddy (X-Forwarded-Proto hilang) atau `ADMIN_HOST` tidak sama dengan host yang dibuka |
| Login admin terkunci untuk semua orang | `TRUST_PROXY` harus `true` di compose (sudah bawaan) |
| Disk penuh | `df -h`; `docker system df`; backup lokal dibatasi `BACKUP_KEEP` |
