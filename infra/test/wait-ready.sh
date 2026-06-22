#!/usr/bin/env bash
#
# wait-ready.sh — Poll api-gateway /health until 200 or 60 attempts.
#
# Usage:
#   ./wait-ready.sh
#
# Exits 0 when /health returns 200.
# Exits 1 after 60 unsuccessful attempts (~120s wall clock).
#
set -euo pipefail

readonly HEALTH_URL="http://localhost:4000/health"
readonly MAX_ATTEMPTS=60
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
echo "==> Last 50 log lines:" >&2
docker compose -f "$(dirname "$0")/docker-compose.yml" logs --tail=50 api 2>&1 >&2 || true
exit 1
