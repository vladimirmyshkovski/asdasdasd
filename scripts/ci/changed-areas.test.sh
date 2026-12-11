#!/usr/bin/env bash
# Self-check for scripts/ci/changed-areas.sh — run in CI before the mapping is
# used, so a bad edit fails fast instead of under-building images.
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
script="$here/changed-areas.sh"
failed=0

check() {
  local name="$1" files="$2" expr="$3"
  local out
  out=$(printf '%s\n' "$files" | bash "$script")
  if jq -e "$expr" <<<"$out" >/dev/null; then
    echo "ok   $name"
  else
    echo "FAIL $name: $out"
    failed=1
  fi
}

check "docs only" "docs/README.md" '.code == false and .run_e2e == false and (.services | length) == 0'
check "task only" "TASKS/215-ci-changed-image-matrix.md" '.services == []'
check "service readme" "apps/backend/auth-service/README.md" '.services == [] and .code == false'
check "auth only" "apps/backend/auth-service/src/main.ts" \
  '[.services[].service] == ["auth-service"] and .run_e2e == true'
check "cms only" "apps/backend/cms-service/src/x.ts" \
  '[.services[].service] == ["cms-service"]'
check "billing only" "apps/backend/billing-service/src/x.ts" \
  '[.services[].service] == ["billing-service"] and .run_e2e == false'
check "payment only" "apps/backend/payment-service/src/x.ts" \
  '.services == [] and .code == true and .run_e2e == false'
check "app only" "apps/frontend/app/src/x.ts" \
  '[.services[].service] == ["app"] and .run_e2e == false'
check "gql shared" "libs/gql/src/x.ts" \
  '[.services[].service] == ["api-gateway", "app", "site"]'
check "proto shared" "libs/proto/src/source/proto/auth.proto" \
  '(.services | length) == 5 and .run_e2e == true'
check "modules shared" "modules/common-module/src/x.ts" \
  '(.services | length) == 5 and .run_e2e == true'
check "workspace root" "pnpm-lock.yaml" '(.services | length) == 7'
check "infra ci" "infra/ci/docker-compose.yml" \
  '.services == [] and .run_e2e == true and .code == false'
check "unknown path" "new-dir/x.ts" '(.services | length) == 7 and .run_e2e == true'
check "github workflow" ".github/workflows/dev.yml" '.services == [] and .code == false and .run_e2e == true'

if [ "$failed" -ne 0 ]; then
  echo "changed-areas self-check failed"
  exit 1
fi
echo "changed-areas self-check passed"
