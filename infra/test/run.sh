#!/usr/bin/env bash
#
# run.sh — Single-command local e2e test runner.
#
# Usage:
#   ./run.sh              # up + run tests, leave stack running
#   ./run.sh --teardown   # up + run tests + teardown stack
#   ./run.sh --help       # show help
#
# What it does:
#   1. Frees ports 6379, 5656, 4000, 4001 (stops conflicting containers)
#   2. Starts the local e2e stack (builds auth/api from source)
#   3. Waits for api-gateway /health to return 200
#   4. Runs pnpm test:e2e from apps/backend/api-gateway
#   5. Optionally tears down the stack
#
# Designed to be a 6-year-old-friendly: ONE command, no manual steps.
#
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="$SCRIPT_DIR/docker-compose.yml"
TEST_DIR="$SCRIPT_DIR/../../apps/backend/api-gateway"
TEARDOWN=false

show_help() {
  cat <<'EOF'
Usage: ./run.sh [options]

Run the local e2e test suite in one command.

Options:
  --teardown   Tear down the stack after tests complete
  --help       Show this help

What happens behind the scenes:
  1. Free ports 6379/5656/4000/4001
  2. Build auth + api from source
  3. Start 7 containers (edgedb, redis, init-edgedb, auth, cms, telegram, api)
  4. Wait for api-gateway /health
  5. Run jest e2e tests
  6. (with --teardown) Stop stack + remove volumes
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --teardown) TEARDOWN=true; shift ;;
    --help|-h)  show_help; exit 0 ;;
    *) echo "Unknown option: $1" >&2; show_help; exit 1 ;;
  esac
done

# ----------------------------------------------------------------------------
# Step 1: Free conflicting ports
# ----------------------------------------------------------------------------
echo "==> [1/5] Freeing ports (6379, 5656, 4000, 4001)..."
"$SCRIPT_DIR/free-ports.sh" 6379 5656 4000 4001 || true

# ----------------------------------------------------------------------------
# Step 2: Build and start the stack
# ----------------------------------------------------------------------------
echo "==> [2/5] Generating internal gRPC certs..."
bash "$SCRIPT_DIR/../certs/generate.sh" "$SCRIPT_DIR/certs"

echo "==> [2/5] Building and starting local e2e stack..."
docker compose -f "$COMPOSE_FILE" up -d --build

# ----------------------------------------------------------------------------
# Step 3: Wait for api-gateway /health
# ----------------------------------------------------------------------------
echo "==> [3/5] Waiting for api-gateway /health..."
"$SCRIPT_DIR/wait-ready.sh"

# ----------------------------------------------------------------------------
# Step 4: Run e2e tests
# ----------------------------------------------------------------------------
echo "==> [4/5] Running e2e tests from $TEST_DIR ..."
TEST_EXIT=0
# Run tests inside the api-gateway container where the correct pnpm install
# (with jest+import-local+dep symlinks) lives.
# - PATH extended so freshApiKey helper finds `gel` CLI via node_modules/.bin
# - AUTH_GEL_DSN uses container hostname `edgedb` instead of localhost
#   (host's localhost works for host runs, but tests inside container must
#   use the docker-compose service name)
docker exec -w /workspace/apps/backend/api-gateway kvads-e2e-api sh -c \
    'PATH="$(pwd)/node_modules/.bin:$PATH" \
     JWT_ACCESS_SECRET="ci-test-secret" \
     AUTH_GEL_DSN="gel://edgedb:secret@edgedb:5656/auth?tls_security=insecure" \
     TELEGRAM_GEL_DSN="gel://edgedb:secret@edgedb:5656/telegram?tls_security=insecure" \
     TELEGRAM_GRPC_URL="telegram:4003" \
     AUTH_GRPC_URL="auth:4001" \
     CMS_GRPC_URL="cms:4002" \
     GRPC_TLS_CA="/certs/ca.crt" \
     GRPC_TLS_CLIENT_CERT="/certs/client.crt" \
     GRPC_TLS_CLIENT_KEY="/certs/client.key" \
     pnpm test:e2e' || TEST_EXIT=$?

# ----------------------------------------------------------------------------
# Step 5: Teardown (optional)
# ----------------------------------------------------------------------------
if $TEARDOWN; then
  echo "==> [5/5] Tearing down stack..."
  docker compose -f "$COMPOSE_FILE" down -v
else
  echo "==> [5/5] Stack still running. Use 'docker compose -f $COMPOSE_FILE down -v' to stop."
fi

if [ "$TEST_EXIT" -ne 0 ]; then
  echo "==> Tests FAILED (exit $TEST_EXIT)" >&2
  exit "$TEST_EXIT"
fi

echo "==> Tests PASSED"
exit 0
