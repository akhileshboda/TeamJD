#!/usr/bin/env bash
# Serialize builds that write this checkout's dist. Other worktrees are independent.
set -euo pipefail
cd "$(dirname "$0")/../../.."
lock="data/ui-audit/build.lock"
mkdir -p "$(dirname "$lock")"
if ! mkdir "$lock" 2>/dev/null; then
  printf 'Build lock exists at %s/%s. Check whether another build is active before clearing it.\n' "$PWD" "$lock" >&2
  exit 1
fi
trap 'rmdir "$lock"' EXIT
npm run build
