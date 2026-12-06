#!/usr/bin/env bash
# Perintah produksi untuk skill tulis-artikel. Semua lewat SSH ke VPS, karena
# jaringan lokal memblokir domain site (proxy TLS) dan database/R2 hanya bisa
# dijangkau dari sana.
#
#   prod.sh context                      kategori/penulis ACTIVE, tag, judul terbaru, penolakan (read-only)
#   prod.sh urls <payload.json>          status HTTP semua URL di payload, dicek dari VPS
#   prod.sh slugs <kategori/slug> ...    status URL artikel di site (200 = slug sudah dipakai)
#   prod.sh upload <file> <storageKey>   unggah gambar ke R2 (media/<storageKey>), lalu cek /media/<storageKey>
#   prod.sh upsert <folder-artikel> <RUN_ID>   tulis ke generated_articles sebagai blog_agent
#   prod.sh queue <RUN_ID>               status baris run itu di antrian
#
# Site dipilih lewat env SITE (kode site); bila kosong dibaca dari
# apps/web/scripts/sites/DEFAULT. VPS, SITE_HOST, dan ADMIN_HOST dibaca dari
# apps/web/scripts/sites/<kode>/skill.env; env dengan nama sama menimpanya.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
SITES_DIR="$ROOT/apps/web/scripts/sites"
SITE="${SITE:-$(tr -d '[:space:]' < "$SITES_DIR/DEFAULT")}"
ENV_FILE="$SITES_DIR/$SITE/skill.env"
[ -f "$ENV_FILE" ] || { echo "skill.env tidak ada untuk site '$SITE': $ENV_FILE" >&2; exit 2; }
_vps="${VPS:-}"; _host="${SITE_HOST:-}"; _admin="${ADMIN_HOST:-}"
# shellcheck disable=SC1090
. "$ENV_FILE"
VPS="${_vps:-$VPS}"; SITE_HOST="${_host:-$SITE_HOST}"; ADMIN_HOST="${_admin:-$ADMIN_HOST}"
SSH=(ssh -o BatchMode=yes -o ConnectTimeout=20 -o ServerAliveInterval=15 "$VPS")
# Situs instansi sering menolak klien tanpa User-Agent peramban; cek ini
# meniru pembaca biasa yang membuka tautan dari artikel.
UA='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'

psql_vps() { "${SSH[@]}" 'sudo -n docker exec -i blog-db-1 psql -U blog -d blog -v ON_ERROR_STOP=1 -At -F "|"'; }

cmd="${1:-}"; shift || true
case "$cmd" in
  context)
    psql_vps <<SQL
BEGIN READ ONLY;
SET ROLE blog_agent;
\echo == kategori ACTIVE (slug|induk)
SELECT c.slug, coalesce(p.slug,'-') FROM categories c LEFT JOIN categories p ON p.id = c.parent_id
 WHERE c.site_id = (SELECT id FROM sites WHERE code = '$SITE') AND c.status = 'ACTIVE' ORDER BY c.slug;
\echo == penulis ACTIVE
SELECT slug, name FROM authors WHERE site_id = (SELECT id FROM sites WHERE code = '$SITE') AND status = 'ACTIVE';
\echo == tag (nama persis)
SELECT name FROM tags WHERE site_id = (SELECT id FROM sites WHERE code = '$SITE') ORDER BY name;
\echo == judul terbaru di generated_articles
SELECT status, payload->>'category', payload->>'title' FROM generated_articles
 WHERE site_id = (SELECT id FROM sites WHERE code = '$SITE') ORDER BY generated_at DESC LIMIT 40;
\echo == alasan penolakan terbaru
SELECT external_id, review_note FROM generated_articles
 WHERE site_id = (SELECT id FROM sites WHERE code = '$SITE') AND status = 'ARCHIVED' ORDER BY reviewed_at DESC LIMIT 10;
ROLLBACK;
SQL
    ;;

  urls)
    payload="${1:?payload.json}"
    python3 - "$payload" <<'PY' | "${SSH[@]}" "while read -r u; do c=\$(curl -s -o /dev/null -L --max-time 25 -A '$UA' -w '%{http_code}' \"\$u\" || true); echo \"\${c:-000} \$u\"; done"
import json, sys
seen = []
def walk(node, key=None):
    if isinstance(node, dict):
        for k, v in node.items(): walk(v, k)
    elif isinstance(node, list):
        for v in node: walk(v, key)
    elif key in ('url', 'sourceUrl') and isinstance(node, str) and node.startswith('http') and node not in seen:
        seen.append(node)
walk(json.load(open(sys.argv[1])))
print('\n'.join(seen))
PY
    ;;

  slugs)
    [ $# -gt 0 ] || { echo "prod.sh slugs <kategori/slug> ..." >&2; exit 2; }
    for path in "$@"; do
      code=$("${SSH[@]}" "curl -sS -o /dev/null --max-time 20 --resolve $SITE_HOST:443:127.0.0.1 -w '%{http_code}' https://$SITE_HOST/$path" || echo 000)
      if [ "$code" = 200 ]; then echo "$code $path  <- SLUG SUDAH DIPAKAI"; else echo "$code $path  (bebas)"; fi
    done
    ;;

  upload)
    file="${1:?file}"; key="${2:?storageKey}"
    [[ "$key" == "$SITE/"* ]] || { echo "storageKey wajib diawali $SITE/" >&2; exit 2; }
    [[ "$key" =~ ^[A-Za-z0-9._/-]+$ ]] || { echo "storageKey berisi karakter tidak sah" >&2; exit 2; }
    "${SSH[@]}" "sudo -n bash -c 'cd /srv/blog && set -a && . ./.env && set +a &&
      export RCLONE_CONFIG_R2_TYPE=s3 RCLONE_CONFIG_R2_PROVIDER=Cloudflare RCLONE_CONFIG_R2_ACCESS_KEY_ID=\$R2_ACCESS_KEY_ID \
        RCLONE_CONFIG_R2_SECRET_ACCESS_KEY=\$R2_SECRET_ACCESS_KEY RCLONE_CONFIG_R2_ENDPOINT=\$R2_ENDPOINT \
        RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true RCLONE_CONFIG_R2_NO_HEAD=true &&
      rclone rcat --log-level ERROR r2:\$R2_BUCKET/\${MEDIA_R2_PREFIX:-media}/$key'" < "$file"
    "${SSH[@]}" "curl -sS -o /dev/null --max-time 20 --resolve $SITE_HOST:443:127.0.0.1 -w '%{http_code} %{content_type}\n' https://$SITE_HOST/media/$key"
    ;;

  upsert)
    dir="${1:?folder artikel}"; run_id="${2:?RUN_ID}"
    python3 - "$dir" "$run_id" "$SITE" <<'PY' | psql_vps
import json, os, secrets, sys
d, run_id, site = sys.argv[1:4]
payload = json.load(open(os.path.join(d, 'payload.json')))
note = open(os.path.join(d, 'agent_note.txt')).read().strip()
ext = f"{run_id}/{payload['slug']}"
assert 0 < len(ext) <= 200, 'external_id 1-200 karakter'
tag = 'p' + secrets.token_hex(8)
q = lambda s: f'${tag}${s}${tag}$'
body = json.dumps(payload, ensure_ascii=False)
assert f'${tag}$' not in body + note
print('BEGIN;')
print('SET ROLE blog_agent;')
print(f"""INSERT INTO generated_articles (site_id, external_id, payload, agent_note)
VALUES ((SELECT id FROM sites WHERE code = {q(site)}), {q(ext)}, {q(body)}::jsonb, {q(note)})
ON CONFLICT (site_id, external_id) DO UPDATE
  SET payload = EXCLUDED.payload, agent_note = EXCLUDED.agent_note, generated_at = now()
  WHERE generated_articles.status = 'READY_TO_PUBLISH'
RETURNING external_id, status;""")
print('COMMIT;')
PY
    ;;

  queue)
    run_id="${1:?RUN_ID}"
    psql_vps <<SQL
SELECT status, source, external_id, payload->>'title' FROM generated_articles
 WHERE site_id = (SELECT id FROM sites WHERE code = '$SITE') AND external_id LIKE '$run_id/%' ORDER BY external_id;
SQL
    ;;

  *)
    sed -n '2,15p' "$0"; exit 2 ;;
esac
