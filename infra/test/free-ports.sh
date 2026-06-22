#!/usr/bin/env bash
#
# free-ports.sh — Stop any container or process holding the given ports.
#
# Usage:
#   ./free-ports.sh 6379 5656 4000 4001
#
# What it does:
#   1. For each port: find container mapped to it → docker stop + rm
#   2. For each port: find host process binding it → kill it
#   3. Skips gracefully if port is free
#
set -uo pipefail

if [[ $# -eq 0 ]]; then
  echo "Usage: $0 <port> [port ...]" >&2
  exit 1
fi

free_port() {
  local port="$1"

  # 1. Find docker container publishing this port
  local container_id
  container_id=$(docker ps -q --filter "publish=$port" 2>/dev/null | head -1 || true)
  if [[ -n "$container_id" ]]; then
    local name
    name=$(docker inspect --format '{{.Name}}' "$container_id" 2>/dev/null | sed 's|^/||' || echo "$container_id")
    echo "    port $port: stopping docker container '$name'"
    docker stop "$container_id" >/dev/null 2>&1 || true
    docker rm "$container_id" >/dev/null 2>&1 || true
    return 0
  fi

  # 2. Find host process binding this port (e.g. system redis-server on 6379)
  if command -v ss >/dev/null 2>&1; then
    local pids
    pids=$(ss -tlnp "sport = :$port" 2>/dev/null \
      | grep -oP 'pid=\K[0-9]+' | sort -u || true)
    if [[ -n "$pids" ]]; then
      for pid in $pids; do
        local procname
        procname=$(ps -p "$pid" -o comm= 2>/dev/null || echo "unknown")
        echo "    port $port: killing host pid $pid ($procname)"
        sudo kill "$pid" 2>/dev/null \
          || kill "$pid" 2>/dev/null \
          || true
      done
      return 0
    fi
  fi

  echo "    port $port: free"
  return 0
}

echo "==> Freeing ports: $*"
for port in "$@"; do
  free_port "$port"
done
sleep 1  # let the kernel release the sockets
echo "==> Done."
