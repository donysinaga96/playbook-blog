#!/usr/bin/env bash
# =====================================================================
# n8n-import.sh  -  Pasang/perbarui workflow + credential otomasi n8n
# (n8n/README.md). Terpasang sebagai /srv/blog/bin/n8n-import.
#
#   bin/n8n-import            impor workflow + credential, publish workflow galat
#   bin/n8n-import --publish  sama, lalu publish pipeline (jadwal 06:00 & 15:00 WIB aktif)
#
# Workflow diambil dari image tools versi terpasang (n8n/workflows/*.json);
# node Config dan credential diisi dari /srv/blog/.env lewat n8n/render.mjs.
# ID tetap: impor ulang memperbarui workflow/credential yang sama (Config dan
# credential yang diubah di editor n8n tertimpa nilai .env). Impor ulang juga
# bisa membuat pipeline tidak ter-publish: jalankan dengan --publish bila
# pipeline memang sudah dipakai.
# =====================================================================
set -euo pipefail
cd "${BLOG_ROOT:-/srv/blog}"
set -a
# shellcheck disable=SC1091
. ./.env
set +a

case "${COMPOSE_FILE:-}" in
  *compose.n8n.yml*) ;;
  *) echo "n8n belum diaktifkan: tambahkan COMPOSE_FILE=compose.yml:compose.n8n.yml di .env (deploy/env.n8n.example)" >&2; exit 1 ;;
esac
[ -n "$(docker compose ps --status running -q n8n)" ] || { echo "container n8n belum jalan: docker compose up -d n8n" >&2; exit 1; }

tmp=$(mktemp -d)
chmod 700 "$tmp"
cleanup() {
  rm -rf -- "$tmp"
  docker compose exec -T n8n rm -f /tmp/pbk-workflows.json /tmp/pbk-credentials.json > /dev/null 2>&1 || true
}
trap cleanup EXIT

./bin/tools n8n:render workflows > "$tmp/workflows.json"
./bin/tools n8n:render credentials > "$tmp/credentials.json"
docker compose cp "$tmp/workflows.json" n8n:/tmp/pbk-workflows.json
docker compose cp "$tmp/credentials.json" n8n:/tmp/pbk-credentials.json

docker compose exec -T n8n n8n import:credentials --input=/tmp/pbk-credentials.json
docker compose exec -T n8n n8n import:workflow --input=/tmp/pbk-workflows.json
docker compose exec -T n8n n8n publish:workflow --id=pbkErrorHandler0
if [ "${1:-}" = --publish ]; then
  docker compose exec -T n8n n8n publish:workflow --id=pbkContentPipe01
fi
# Status publish dari CLI baru dipakai server setelah restart.
docker compose restart n8n
echo "impor n8n selesai${1:+ ($1)}"
