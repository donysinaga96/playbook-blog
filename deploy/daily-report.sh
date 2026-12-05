#!/usr/bin/env bash
# =====================================================================
# daily-report.sh  -  Laporan harian latency p50/p95 per site dan ukuran
# database (M5 5.5, usulan M5-E). Terpasang sebagai /srv/blog/bin/daily-report
# dan dijalankan timer systemd blog-report.timer tiap 07:00 WIB (00:00 UTC).
#
# Hasil disimpan di /srv/blog/backups/reports/YYYY-MM-DD.txt (retensi 14 hari).
# Bila ALERT_TELEGRAM_BOT_TOKEN + ALERT_TELEGRAM_CHAT_ID atau ALERT_WEBHOOK_URL
# diisi di .env atau app.env, ringkasannya juga dikirim ke pemilik proyek.
# =====================================================================
set -euo pipefail

ROOT=${BLOG_ROOT:-/srv/blog}
cd "$ROOT"
set -a
# shellcheck disable=SC1091
[ -f ./.env ] && . ./.env
# shellcheck disable=SC1091
[ -f ./app.env ] && . ./app.env
set +a

tag=$(cat current-tag 2>/dev/null || true)
[ -n "$tag" ] || { echo "[daily-report] belum ada versi terpasang" >&2; exit 0; }
export APP_TAG=$tag

REPORT_DIR="$ROOT/backups/reports"
KEEP_DAYS=${REPORT_KEEP_DAYS:-14}
mkdir -p "$REPORT_DIR"

today=$(date -u +%Y-%m-%d)
out="$REPORT_DIR/$today.txt"

latency=$(docker compose logs app --since 24h --no-log-prefix 2>/dev/null | "$ROOT/bin/tools" log:report 2>&1 || echo "(gagal membaca log)")
dbsize=$("$ROOT/bin/tools" size 2>&1 || echo "(gagal membaca ukuran database)")
offsite=$(cat "$ROOT/backups/offsite-status" 2>/dev/null || echo "belum ada")

{
  echo "=== Laporan Harian Blog ($today UTC) ==="
  echo ""
  echo "-- Latency 24 jam terakhir per site --"
  echo "$latency"
  echo ""
  echo "-- Ukuran database dan per tabel --"
  echo "$dbsize"
  echo ""
  echo "-- Status backup offsite terakhir --"
  echo "$offsite"
} > "$out"

# Retensi laporan lama.
find "$REPORT_DIR" -maxdepth 1 -type f -name '*.txt' -mtime "+$KEEP_DAYS" -delete 2>/dev/null || true

# Kirim ringkasan ke kanal notifikasi bila dikonfigurasi (potong maks 3800 karakter).
summary=$(head -c 3800 "$out")

if [ -n "${ALERT_TELEGRAM_BOT_TOKEN:-}" ] && [ -n "${ALERT_TELEGRAM_CHAT_ID:-}" ]; then
  curl -fsS --max-time 10 -X POST \
    "https://api.telegram.org/bot${ALERT_TELEGRAM_BOT_TOKEN}/sendMessage" \
    --data-urlencode "chat_id=${ALERT_TELEGRAM_CHAT_ID}" \
    --data-urlencode "text=${summary}" > /dev/null || echo "[daily-report] gagal mengirim ke Telegram" >&2
fi

if [ -n "${ALERT_WEBHOOK_URL:-}" ]; then
  payload=$(printf '%s' "$summary" | "$ROOT/bin/tools" node -e "const s=require('fs').readFileSync(0,'utf8');process.stdout.write(JSON.stringify({text:s,content:s}))" 2>/dev/null || true)
  if [ -n "$payload" ]; then
    curl -fsS --max-time 10 -X POST -H "Content-Type: application/json" -d "$payload" \
      "$ALERT_WEBHOOK_URL" > /dev/null || echo "[daily-report] gagal mengirim ke webhook" >&2
  fi
fi

echo "[daily-report] tersimpan di $out"
