#!/usr/bin/env bash
# Alma Atelier Themes — macOS / Linux One-Click Installer
# Local run : bash install.sh
# Remote run: curl -fsSL https://raw.githubusercontent.com/benweilu316/atelier-theme-studio/main/install.sh | bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"
PY="$(command -v python3 || command -v python || true)"
if [ -z "$PY" ]; then
  echo "Error: Python 3.8+ is required." >&2
  exit 1
fi

if [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/install.py" ]; then
  exec "$PY" "$SCRIPT_DIR/install.py" --open-studio "$@"
fi

REPO_URL="${ALMA_ATELIER_REPO:-https://github.com/benweilu316/atelier-theme-studio.git}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
git clone --depth 1 "$REPO_URL" "$TMP_DIR"
"$PY" "$TMP_DIR/install.py" --open-studio "$@"
