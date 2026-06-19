#!/usr/bin/env bash
#
# run-tests.sh — Bring up the CI stack and run e2e tests against it.
#
# Usage:
#   ./run-tests.sh              Run full test suite (up + test + leave running)
#   ./run-tests.sh --teardown   Run tests, then tear down the stack
#   ./run-tests.sh --help       Show this help
#
# Environment:
#   CI=true                    Disables interactive prompts (CI mode)
#   REGISTRY, AUTH_TAG, API_TAG  Image registry + tags (see .env.example)
#
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEST_DIR="${TEST_DIR:-$SCRIPT_DIR/../../apps/backend/api-gateway}"
TEARDOWN=false

show_help() {
  cat <<'EOF'
Usage: ./run-tests.sh [options]

Bring up the CI stack and run e2e tests.

Options:
  --teardown   Tear down the stack after tests complete
  --help       Show this help message

Examples:
  ./run-tests.sh              # Run tests, leave stack running
  ./run-tests.sh --teardown   # Run tests, then tear down stack

Requirements:
  - docker compose plugin
  - pnpm
  - infra/ci/docker-compose.yml
  - apps/backend/api-gateway (test:e2e script)
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --teardown)
      TEARDOWN=true
      shift
      ;;
    --help)
      show_help
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      show_help
      exit 1
      ;;
  esac
done

cd "$SCRIPT_DIR"

echo "==> Bringing up CI stack..."
make up

echo "==> Running e2e tests from $TEST_DIR ..."
if ! (cd "$TEST_DIR" && pnpm test:e2e); then
  echo "==> Tests FAILED" >&2
  if $TEARDOWN; then
    echo "==> Tearing down stack..."
    make down
  fi
  exit 1
fi

echo "==> Tests PASSED"
if $TEARDOWN; then
  echo "==> Tearing down stack..."
  make down
fi

exit 0
