#!/usr/bin/env bash
#
# wait-ready.sh — Poll api-gateway /health until 200 or timeout (90s)
#
# Usage: ./scripts/wait-ready.sh
#
# Exits 0 when /health returns 200 + auth container is running.
# Exits 1 on timeout (90s) or if any required container is not running.
#

set -euo pipefail

readonly HEALTH_URL="http://localhost:4000/health"
readonly TIMEOUT_SECS=90
readonly INTERVAL_SECS=2
readonly COMPOSE_FILE="$(dirname "$0")/../docker-compose.yml"

# Required containers (must be running for stack to be healthy)
REQUIRED_CONTAINERS=("api" "auth" "edgedb" "redis")

echo "==> Waiting for api-gateway to be healthy at ${HEALTH_URL} (timeout: ${TIMEOUT_SECS}s)..."

start_time=$(date +%s)
while true; do
  elapsed=$(($(date +%s) - start_time))

  # Check if we've exceeded timeout
  if [ "$elapsed" -ge "$TIMEOUT_SECS" ]; then
    echo "==> TIMEOUT: api-gateway did not become healthy within ${TIMEOUT_SECS}s"
    exit 1
  fi

  # Poll /health endpoint
  if curl -sf "${HEALTH_URL}" > /dev/null 2>&1; then
    echo "==> api-gateway /health returned 200"

    # Verify required containers are running
    all_running=true
    for container in "${REQUIRED_CONTAINERS[@]}"; do
      if ! docker compose -f "$COMPOSE_FILE" ps "$container" --format json 2>/dev/null | grep -q '"State":"running"'; then
        echo "==> WARNING: container '${container}' is not running"
        all_running=false
      fi
    done

    if $all_running; then
      echo "==> Stack is ready!"
      exit 0
    else
      echo "==> Stack containers not all running yet, continuing to wait..."
    fi
  fi

  echo "==> Still waiting... (${elapsed}s elapsed)"
  sleep "$INTERVAL_SECS"
done
