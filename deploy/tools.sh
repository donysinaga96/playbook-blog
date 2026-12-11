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
#   site:brand --site <kode> [--dry-run]    salin berkas brand (maskot, ikon) ke media site (ADR-016)
#   practice:import --site <kode> [--file -] [--publish]   soal latihan ke database
#   size                        ukuran database dan per tabel
#   log:report                  ringkasan latency/4xx/5xx per site dari log JSON (stdin)
#   psql                        konsol psql sebagai pemilik schema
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
  practice:import) cd /repo/apps/web; exec node --import tsx scripts/practice-import.ts "$@" ;;
  site:brand) cd /repo/apps/web; exec node --import tsx scripts/site-brand.ts "$@" ;;
  site:policies) cd /repo/apps/web; exec node --import tsx scripts/site-policies.ts "$@" ;;
  demo) cd /repo/apps/web; DEMO_CACHE_DIR=${DEMO_CACHE_DIR:-/tmp/demo-cache} exec node --import tsx scripts/demo.ts "$@" ;;
  size) exec psql -X -q -f "$DB_SCRIPTS/size.sql" ;;
  log:report) cd /repo/apps/web; exec node scripts/log-report.mjs "$@" ;;
  node) exec node "$@" ;;
  psql) exec psql -X "$@" ;;
  help|-h|--help)
    sed -n '3,20p' "$0" | sed 's/^# \{0,1\}//'
    ;;
  *)
    echo "perintah tidak dikenal: $cmd (lihat: tools help)" >&2
    exit 1
    ;;
esac
