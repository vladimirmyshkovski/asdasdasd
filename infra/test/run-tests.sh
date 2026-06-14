#!/usr/bin/env bash
#
# run-tests.sh — Bring up test stack and run e2e tests
#
# Usage:
#   ./run-tests.sh          Run full test suite (up + test + leave running)
#   ./run-tests.sh --help   Show this help
#
# Options:
#   --teardown              Tear down stack after tests complete
#   --help                  Show this help message
#
# Environment:
#   CI=true                 Disables interactive prompts (useful in CI)
#

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEARDOWN=false

show_help() {
  cat <<'EOF'
Usage: ./run-tests.sh [options]

Bring up the test stack and run e2e tests.

Options:
  --teardown   Tear down the stack after tests complete
  --help       Show this help message

Examples:
  ./run-tests.sh              # Run tests, leave stack running
  ./run-tests.sh --teardown   # Run tests, then tear down stack

Requirements:
  - docker compose plugin
  - pnpm
  - infra/test/docker-compose.yml
EOF
}

# Parse arguments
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
      echo "Unknown option: $1"
      show_help
      exit 1
      ;;
  esac
done

cd "$SCRIPT_DIR"

echo "==> Bringing up test stack..."
make up

echo "==> Running e2e tests..."
if ! pnpm test:e2e; then
  echo "==> Tests FAILED"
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
