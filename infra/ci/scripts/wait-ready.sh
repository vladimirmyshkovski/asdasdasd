#!/usr/bin/env bash
#
# wait-ready.sh — Poll the api-gateway /health endpoint until 200 or 30 attempts.
#
# Usage: ./scripts/wait-ready.sh
#
# Exits 0 when /health returns 200.
# Exits 1 after 30 unsuccessful attempts (~60s wall clock).
#
set -euo pipefail

readonly HEALTH_URL="http://localhost:4000/health"
readonly MAX_ATTEMPTS=30
readonly INTERVAL_SECS=2

echo "==> Polling ${HEALTH_URL} (up to ${MAX_ATTEMPTS} attempts, ${INTERVAL_SECS}s apart)..."

attempt=1
while [ "$attempt" -le "$MAX_ATTEMPTS" ]; do
  if curl -sf "${HEALTH_URL}" > /dev/null 2>&1; then
    echo "==> api-gateway /health returned 200 (attempt ${attempt})"
    exit 0
  fi

  echo "==> attempt ${attempt}/${MAX_ATTEMPTS} failed, retrying in ${INTERVAL_SECS}s..."
  sleep "$INTERVAL_SECS"
  attempt=$((attempt + 1))
done

echo "==> TIMEOUT: api-gateway did not become healthy after ${MAX_ATTEMPTS} attempts" >&2
exit 1
