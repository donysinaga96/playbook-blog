#!/usr/bin/env bash
# SessionStart: siapkan sesi Claude di app/web (cloud) agar skill tulis-artikel
# bisa menjalankan prod.sh. Hanya berjalan di cloud (CLAUDE_CODE_REMOTE=true);
# di laptop tidak melakukan apa-apa.
#
# Butuh env var di pengaturan environment cloud Claude:
#   VPS_SSH_KEY_B64  private key ~/.ssh/claude_cloud, base64 satu baris.
#                    Key ini khusus sesi cloud; cabut dengan menghapus baris
#                    "claude-cloud-app" di ~/.ssh/authorized_keys VPS.
set -uo pipefail
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0

ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"

if [ -n "${VPS_SSH_KEY_B64:-}" ]; then
  mkdir -p ~/.ssh && chmod 700 ~/.ssh
  printf '%s' "$VPS_SSH_KEY_B64" | base64 -d > ~/.ssh/id_ed25519 && chmod 600 ~/.ssh/id_ed25519
  # Host key VPS dari repo (sama dengan yang dipakai CI deploy).
  cat "$ROOT/deploy/known_hosts" >> ~/.ssh/known_hosts
  echo "[cloud-setup] SSH ke VPS siap."
else
  echo "[cloud-setup] VPS_SSH_KEY_B64 kosong: prod.sh (tulis ke produksi) tidak akan jalan."
fi

# sharp (dipakai cover.mjs untuk sampul) ada di dependensi apps/web.
if [ ! -d "$ROOT/node_modules" ] && command -v pnpm >/dev/null 2>&1; then
  (cd "$ROOT" && timeout 300 pnpm install --frozen-lockfile --silent >/dev/null 2>&1) \
    && echo "[cloud-setup] pnpm install selesai." \
    || echo "[cloud-setup] pnpm install gagal; jalankan manual sebelum membuat sampul."
fi
exit 0
