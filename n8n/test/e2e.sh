#!/usr/bin/env bash
# =====================================================================
# e2e.sh  -  Uji ujung-ke-ujung workflow n8n tanpa API key (n8n/README.md).
#
#   pnpm build && E2E_SITE=<kode-site> [E2E_AUTHOR=<slug>] bash n8n/test/e2e.sh
#
# Topologi sama dengan VPS, di jaringan Docker database dev (pnpm db:up):
#   app  : build Playbook (apps/web/.output) dengan AGENT_API_TOKEN acak
#   mock : tiruan Gemini + Wikimedia + halaman sumber (mock-services.mjs)
#   n8n  : image versi deploy/env.n8n.example, workflow + credential diimpor
#          lewat render.mjs seperti bin/n8n-import
#
# Skenario:
#   1. Jalur normal: riset -> sumber (1 URL 404 ditolak) -> draf cacat ->
#      editor -> cek fakta -> gambar -> Antrian terbit (source N8N, sampul R2/
#      lokal, agentNote berisi hasil cek fakta). Hasil uji lalu diarsipkan.
#   2. Cek fakta selalu gagal: workflow berhenti dengan galat, tidak ada yang
#      dikirim ke antrian.
# =====================================================================
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
cd "$ROOT"
set -a
# shellcheck disable=SC1091
. ./.env
set +a

SITE=${E2E_SITE:?isi E2E_SITE dengan kode site dev (mis. site seed)}
AUTHOR=${E2E_AUTHOR:-}
N8N_VERSION=$(sed -n 's/^N8N_VERSION=//p' deploy/env.n8n.example)
DB_CID=$(docker compose ps -q db)
[ -n "$DB_CID" ] || { echo "database dev belum jalan (pnpm db:up)" >&2; exit 1; }
NET=$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{end}}' "$DB_CID")
[ -f apps/web/.output/server/index.mjs ] || { echo "jalankan pnpm build dulu" >&2; exit 1; }

TMP=$(mktemp -d)
chmod 777 "$TMP"
mkdir -m 777 "$TMP/media" "$TMP/n8n"
TOKEN=$(openssl rand -hex 32)
P=pbk-e2e
cleanup() {
  docker rm -f "$P-app" "$P-mock" "$P-n8n" > /dev/null 2>&1 || true
  docker run --rm -v "$TMP:/t" alpine:3 rm -rf /t/n8n /t/media > /dev/null 2>&1 || true
  rm -rf "$TMP"
}
trap cleanup EXIT

failures=0
check() { if eval "$2"; then echo "PASS  $1"; else echo "FAIL  $1"; failures=$((failures + 1)); fi; }
psql_owner() { docker compose exec -T db sh -c 'psql -X -q -tA -U "$POSTGRES_USER" -d "$POSTGRES_DB"' ; }

echo "== app (build) + mock + n8n $N8N_VERSION di jaringan $NET"
docker run -d --name "$P-app" --network "$NET" --network-alias app --user "$(id -u):$(id -g)" \
  -v "$ROOT/apps/web/.output:/app/.output:ro" -v "$TMP/media:/media" -w /app \
  -e DATABASE_URL="${DATABASE_URL/@localhost:/@db:}" -e SITE_MODE=multi -e ADMIN_HOST="$ADMIN_HOST" \
  -e ADMIN_SESSION_SECRET="$ADMIN_SESSION_SECRET" -e MEDIA_DIR=/media -e AGENT_API_TOKEN="$TOKEN" \
  node:24 node .output/server/index.mjs > /dev/null
start_mock() {
  docker rm -f "$P-mock" > /dev/null 2>&1 || true
  docker run -d --name "$P-mock" --network "$NET" --network-alias mock -v "$ROOT/n8n:/n8n:ro" \
    -e MOCK_BASE_URL=http://mock:5690 "$@" node:24 node /n8n/test/mock-services.mjs 5690 > /dev/null
}
start_mock
docker run -d --name "$P-n8n" --network "$NET" -v "$TMP/n8n:/data" \
  -e N8N_USER_FOLDER=/data/home -e N8N_ENCRYPTION_KEY="$(openssl rand -hex 16)" \
  -e N8N_BLOCK_ENV_ACCESS_IN_NODE=true -e N8N_DIAGNOSTICS_ENABLED=false -e GENERIC_TIMEZONE=Asia/Jakarta \
  "n8nio/n8n:$N8N_VERSION" > /dev/null

for i in $(seq 1 90); do
  # healthz menjawab sebelum migrasi selesai; impor CLI bentrok dengan migrasi itu.
  docker logs "$P-n8n" 2>&1 | grep -q "Editor is now accessible" \
    && docker exec "$P-n8n" wget -q -O /dev/null http://app:3000/api/health 2>/dev/null && break
  [ "$i" = 90 ] && { echo "n8n/app tidak siap"; docker logs --tail 30 "$P-app"; exit 1; }
  sleep 2
done

echo "== impor workflow + credential (render.mjs)"
export N8N_SITE_CODES="$SITE" N8N_AUTHOR_SLUG="$AUTHOR" N8N_PLAYBOOK_API_URL=http://app:3000 \
  N8N_GEMINI_BASE_URL=http://mock:5690/v1beta N8N_COMMONS_API_URL=http://mock:5690/w/api.php \
  N8N_TELEGRAM_CHAT_ID=12345 N8N_TELEGRAM_BOT_TOKEN=mock-bot N8N_TELEGRAM_BASE_URL=http://mock:5690
node n8n/render.mjs workflows > "$TMP/n8n/workflows.json"
AGENT_API_TOKEN=$TOKEN N8N_GEMINI_API_KEY=mock-key node n8n/render.mjs credentials > "$TMP/n8n/credentials.json" 2> /dev/null
docker exec "$P-n8n" n8n import:credentials --input=/data/credentials.json 2>&1 | grep -E "imported|rror"
docker exec "$P-n8n" n8n import:workflow --input=/data/workflows.json 2>&1 | grep -E "imported|rror"
docker exec "$P-n8n" n8n publish:workflow --id=pbkErrorHandler0 2>&1 | grep -iE "publish|rror" | head -2

# CLI execute menjalankan task broker sendiri: port lain dari server n8n (5679).
run_pipeline() { docker exec -e N8N_RUNNERS_BROKER_PORT=5682 "$P-n8n" n8n execute --id=pbkContentPipe01 > "$TMP/exec.log" 2>&1; }
started=$(echo "SELECT now();" | psql_owner)
before=$(echo "SELECT count(*) FROM generated_articles WHERE source = 'N8N';" | psql_owner)

echo "== 1. jalur normal"
if run_pipeline; then ok=0; else ok=1; fi
check "eksekusi pipeline sukses" '[ "$ok" = 0 ]'
[ "$ok" = 0 ] || grep -vE "migration|license SDK|^\s+at " "$TMP/exec.log" | tail -40
calls=$(docker exec "$P-n8n" wget -q -O - http://mock:5690/calls)
check "urutan tahap: riset, penulis, editor, cek fakta, gambar, Telegram ($calls)" '[ "$calls" = "[\"riset\",\"penulis\",\"editor\",\"cek-fakta\",\"commons\",\"telegram\"]" ]'
row=$(echo "SELECT g.id || '|' || g.status || '|' || (g.payload->>'cover') || '|' || (g.payload->'images'->0->>'storageKey') || '|' || (g.agent_note LIKE '%Cek fakta otomatis: Biaya dan langkah%')::text || '|' || (g.agent_note LIKE '%Sumber ditolak: http://mock:5690/tidak-ada (HTTP 404)%')::text
  FROM generated_articles g JOIN sites s ON s.id = g.site_id
 WHERE g.source = 'N8N' AND s.code = '$SITE' AND g.generated_at >= '$started' ORDER BY g.generated_at DESC LIMIT 1;" | psql_owner)
IFS='|' read -r gid gstatus gcover gkey gfact grejected <<< "$row"
check "hasil masuk Antrian terbit (READY_TO_PUBLISH, source N8N)" '[ "$gstatus" = READY_TO_PUBLISH ]'
check "sampul terpasang dari unggahan ($gkey)" '[ "$gcover" = cover ] && [ -f "$TMP/media/$gkey" ]'
check "varian WebP dibuat saat unggah" 'ls "$TMP/media/${gkey%.png}".w*.webp > /dev/null 2>&1'
check "agentNote memuat hasil cek fakta" '[ "$gfact" = true ]'
check "agentNote memuat sumber yang ditolak (404)" '[ "$grejected" = true ]'

echo "== 2. cek fakta selalu gagal"
start_mock -e MOCK_FACT_FAIL=1
for i in $(seq 1 30); do docker exec "$P-n8n" wget -q -O /dev/null http://mock:5690/calls 2>/dev/null && break; sleep 1; done
if run_pipeline; then ok=0; else ok=1; fi
check "eksekusi berhenti dengan galat" '[ "$ok" = 1 ] && grep -q "TIDAK dikirim" "$TMP/exec.log"'
# Workflow galat berjalan di proses yang sama, sesaat setelah pipeline gagal.
for i in $(seq 1 20); do docker exec "$P-n8n" wget -q -O - http://mock:5690/calls | grep -q telegram-galat && break; sleep 1; done
calls=$(docker exec "$P-n8n" wget -q -O - http://mock:5690/calls)
check "workflow galat mengirim notifikasi Telegram ($calls)" '[[ "$calls" == *telegram-galat* ]] && [[ "$calls" != *commons* ]]'
after=$(echo "SELECT count(*) FROM generated_articles WHERE source = 'N8N';" | psql_owner)
check "tidak ada kiriman tambahan saat gagal (sebelum $before, sesudah $after)" '[ "$after" = "$((before + 1))" ]'

if [ -n "${gid:-}" ]; then
  echo "UPDATE generated_articles SET status = 'ARCHIVED', reviewed_at = now(), review_note = 'Uji E2E n8n (dibersihkan)' WHERE id = '$gid' AND status = 'READY_TO_PUBLISH';" | psql_owner
fi

if [ "$failures" -gt 0 ]; then echo "[n8n-e2e] GAGAL: $failures pemeriksaan"; exit 1; fi
echo "[n8n-e2e] OK"
