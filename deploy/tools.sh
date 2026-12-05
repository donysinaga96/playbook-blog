#!/bin/sh
# =====================================================================
# tools  -  Entry point image `tools` (Dockerfile, ADR-012). Di VPS dipanggil
# lewat /srv/blog/bin/tools <perintah> (docker compose run --rm tools ...).
#
#   migrate                     buat database bila belum ada, migration,
#                               role aplikasi + agent (tanpa seed dev)
#   backup                      packages/db/scripts/backup.sh
#   restore <set> <database>    packages/db/scripts/restore.sh
#   admin:create | site:create | site:domain | media:variants | revenue:sync  [argumen ...]
#   site:policies --site <kode>             halaman kebijakan + menu footer (scripts/sites/<kode>/)
#   demo --site <kode> [argumen]            konten contoh satu site (scripts/sites/<kode>/demo.ts)
#   size                        ukuran database dan per tabel
#   log:report                  ringkasan latency/4xx/5xx per site dari log JSON (stdin)
#   psql                        konsol psql sebagai pemilik schema
#   n8n:db-setup                role + database n8n terpisah (deploy/n8n-db-setup.sql)
#   n8n:backup                  pg_dump database n8n ke BACKUP_DIR (dilewati bila belum ada)
#   n8n:render workflows|credentials   file impor n8n dari .env (dipakai bin/n8n-import)
#
# Koneksi: PG* (pemilik schema) untuk perintah database, DATABASE_URL (role
# aplikasi) untuk skrip Node, keduanya diisi compose.prod.yml.
# =====================================================================
set -eu

DB_SCRIPTS=/repo/packages/db/scripts
cmd=${1:-help}
[ $# -gt 0 ] && shift

case "$cmd" in
  migrate)
    exists=$(echo "SELECT 1 FROM pg_database WHERE datname = :'db';" | psql -X -tA -d postgres -v db="$PGDATABASE")
    if [ -z "$exists" ]; then
      echo "database $PGDATABASE belum ada: dibuat"
      createdb "$PGDATABASE"
    fi
    SEED_DEV_DATA=false exec sh "$DB_SCRIPTS/setup.sh"
    ;;
  backup) exec sh "$DB_SCRIPTS/backup.sh" ;;
  restore) exec sh "$DB_SCRIPTS/restore.sh" "$@" ;;
  admin:create) cd /repo/apps/web; exec node --import tsx scripts/admin-create.ts "$@" ;;
  site:create) cd /repo/apps/web; exec node --import tsx scripts/site-create.ts "$@" ;;
  site:domain) cd /repo/apps/web; exec node --import tsx scripts/site-domain.ts "$@" ;;
  media:variants) cd /repo/apps/web; exec node --import tsx scripts/media-variants.ts "$@" ;;
  revenue:sync) cd /repo/apps/web; exec node --import tsx scripts/revenue-sync.ts "$@" ;;
  site:policies) cd /repo/apps/web; exec node --import tsx scripts/site-policies.ts "$@" ;;
  demo) cd /repo/apps/web; DEMO_CACHE_DIR=${DEMO_CACHE_DIR:-/tmp/demo-cache} exec node --import tsx scripts/demo.ts "$@" ;;
  size) exec psql -X -q -f "$DB_SCRIPTS/size.sql" ;;
  log:report) cd /repo/apps/web; exec node scripts/log-report.mjs "$@" ;;
  node) exec node "$@" ;;
  psql) exec psql -X "$@" ;;
  n8n:db-setup)
    : "${N8N_DB_PASSWORD:?isi N8N_DB_PASSWORD di /srv/blog/.env}"
    exec psql -X -q -d postgres -v ON_ERROR_STOP=1 \
      -v n8n_user="${N8N_DB_USER:-n8n}" -v n8n_password="$N8N_DB_PASSWORD" \
      -v n8n_db="${N8N_DB_NAME:-n8n}" -v app_db="$PGDATABASE" \
      -f /repo/deploy/n8n-db-setup.sql
    ;;
  n8n:backup)
    db=${N8N_DB_NAME:-n8n}
    exists=$(echo "SELECT 1 FROM pg_database WHERE datname = :'db';" | psql -X -tA -d postgres -v db="$db")
    if [ -z "$exists" ]; then
      echo "database $db belum ada: backup n8n dilewati"
      exit 0
    fi
    dir=${BACKUP_DIR:-/backups}
    keep=${BACKUP_KEEP:-14}
    name="n8n-$db-$(date -u +%Y%m%dT%H%M%SZ)"
    pg_dump --format=custom --no-password -d "$db" --file="$dir/$name.dump.tmp"
    mv "$dir/$name.dump.tmp" "$dir/$name.dump"
    (cd "$dir" && sha256sum "$name.dump" > "$name.sha256")
    ls -1 "$dir"/n8n-"$db"-*.sha256 2>/dev/null | sort -r | tail -n +"$((keep + 1))" | while read -r old; do
      rm -f "${old%.sha256}.dump" "$old"
      echo "hapus  $(basename "${old%.sha256}") (retensi $keep)"
    done
    echo "backup n8n selesai: $name.dump"
    ;;
  n8n:render) exec node /repo/n8n/render.mjs "$@" ;;
  help|-h|--help)
    sed -n '3,21p' "$0" | sed 's/^# \{0,1\}//'
    ;;
  *)
    echo "perintah tidak dikenal: $cmd (lihat: tools help)" >&2
    exit 1
    ;;
esac
