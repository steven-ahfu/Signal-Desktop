#!/usr/bin/env bash
set -euo pipefail

target="${1:?usage: sign-windows.sh <target-file>}"

timestamp_url="${SIGN_TIMESTAMP_URL:-http://timestamp.digicert.com}"
digest_alg="${SIGN_DIGEST_ALG:-sha256}"
signtool_path="${SIGNTOOL_PATH:-signtool.exe}"

common_args=(
  sign
  /fd "$digest_alg"
  /td "$digest_alg"
  /tr "$timestamp_url"
)

if [[ -n "${SIGN_CERT_SHA1:-}" ]]; then
  exec "$signtool_path" "${common_args[@]}" /sha1 "$SIGN_CERT_SHA1" "$target"
fi

if [[ -n "${SIGN_PFX_FILE:-}" ]]; then
  pfx_path="$SIGN_PFX_FILE"
  if [[ -n "${SIGN_PFX_PASSWORD:-}" ]]; then
    exec "$signtool_path" "${common_args[@]}" /f "$pfx_path" /p "$SIGN_PFX_PASSWORD" "$target"
  fi

  exec "$signtool_path" "${common_args[@]}" /f "$pfx_path" "$target"
fi

cat >&2 <<'EOF'
sign-windows.sh: no signing credential configured.

Set one of:
  SIGN_CERT_SHA1=<thumbprint in Windows cert store>
or:
  SIGN_PFX_FILE=<path to .pfx>
  SIGN_PFX_PASSWORD=<optional pfx password>

Optional:
  SIGN_TIMESTAMP_URL=<RFC3161 timestamp URL>
  SIGN_DIGEST_ALG=sha256
  SIGNTOOL_PATH=<path to signtool.exe>
EOF

exit 2
