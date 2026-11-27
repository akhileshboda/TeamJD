#!/bin/bash
# Build site/dist for the sandbox (http://localhost:3110), one builder at a time (agents share it).
LOCK="${TMPDIR:-/tmp}/teamjd-build.lock"
for i in $(seq 1 120); do mkdir "$LOCK" 2>/dev/null && break; sleep 2; done
trap 'rmdir "$LOCK"' EXIT
cd "$(dirname "$0")/../../.." && npm run build 2>&1 | tail -3
