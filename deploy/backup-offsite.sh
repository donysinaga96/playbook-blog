#!/usr/bin/env bash
# =====================================================================
# backup-offsite.sh  -  Backup harian ke Cloudflare R2 (usulan M5-C).
# Dijalankan systemd timer blog-backup.timer (03:00 WIB); bisa juga manual:
#   /srv/blog/bin/backup-offsite
#
# 1. bin/tools backup  -> /srv/blog/backups (retensi lokal BACKUP_KEEP set)
#    bin/tools n8n:backup -> dump database n8n (bila ada) ke folder yang sama
# 2. rclone copy ke r2:<R2_BUCKET>/backups (file yang sudah ada dilewati)
# 3. hapus objek di R2 yang lebih tua dari R2_KEEP_DAYS (bawaan 30)
# 4. tulis backups/offsite-status (waktu + hasil) untuk dipantau:
#    OK, GAGAL, atau LOKAL-SAJA (R2 belum diatur; backup lokal tetap dibuat, exit 1)
# =====================================================================
set -euo pipefail
cd "${BLOG_ROOT:-/srv/blog}"
set -a
# shellcheck disable=SC1091
. ./.env
set +a

status() { printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$1" > backups/offsite-status; }
trap 'status GAGAL' ERR

# Backup lokal selalu dibuat dulu, juga saat R2 belum diatur (sebelumnya
# pemeriksaan R2 di awal membuat timer gagal tanpa backup sama sekali).
./bin/tools backup
# Database n8n (bila otomasi n8n dipasang): dump terpisah di folder yang sama,
# ikut terkirim ke R2. Tanpa database n8n perintah ini hanya melewatinya.
./bin/tools n8n:backup

missing=""
for v in R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_ENDPOINT R2_BUCKET; do
  [ -n "${!v:-}" ] || missing="$missing $v"
done
if [ -n "$missing" ]; then
  trap - ERR
  status "LOKAL-SAJA: R2 belum diatur ($(echo $missing))"
  echo "backup lokal selesai; offsite DILEWATI, isi di /srv/blog/.env:$missing" >&2
  exit 1
fi

export RCLONE_CONFIG_R2_TYPE=s3
export RCLONE_CONFIG_R2_PROVIDER=Cloudflare
export RCLONE_CONFIG_R2_ACCESS_KEY_ID=$R2_ACCESS_KEY_ID
export RCLONE_CONFIG_R2_SECRET_ACCESS_KEY=$R2_SECRET_ACCESS_KEY
export RCLONE_CONFIG_R2_ENDPOINT=$R2_ENDPOINT
export RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true
# rclone 1.60 (paket Ubuntu 24.04) memeriksa hasil upload dengan HEAD ?versionId=,
# yang dijawab R2 dengan 501 NotImplemented meski PUT-nya berhasil. Lewati HEAD
# itu; isi tetap dijaga Content-MD5 saat PUT (diuji dengan rclone check --download).
export RCLONE_CONFIG_R2_NO_HEAD=true

rclone copy backups "r2:$R2_BUCKET/backups" --exclude offsite-status --immutable --stats-one-line -v
rclone delete "r2:$R2_BUCKET/backups" --min-age "${R2_KEEP_DAYS:-30}d" -v
status OK
echo "backup offsite selesai"
