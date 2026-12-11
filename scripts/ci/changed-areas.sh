#!/usr/bin/env bash
# Map changed file paths (stdin, one per line) to CI build areas.
#
# Prints one JSON object:
#   {"code": bool, "run_e2e": bool, "services": [{"service", "file"}, ...]}
#
# `code` gates the Quality Gate, `run_e2e` gates the REST e2e suite, and
# `services` is the Docker image matrix. An unrecognised path falls back to
# "everything" so a new directory can never be silently under-built.
set -euo pipefail

api_gateway=false auth=false cms=false telegram=false billing=false
app=false site=false
code=false
e2e=false
all_images=false

mark_backend_all() {
  api_gateway=true auth=true cms=true telegram=true billing=true
  code=true
  e2e=true
}

while IFS= read -r path; do
  [ -n "$path" ] || continue
  case "$path" in
    *.md) continue ;;
  esac
  case "$path" in
    apps/backend/api-gateway/*) api_gateway=true; code=true; e2e=true ;;
    apps/backend/auth-service/*) auth=true; code=true; e2e=true ;;
    apps/backend/cms-service/*) cms=true; code=true; e2e=true ;;
    apps/backend/telegram-service/*) telegram=true; code=true; e2e=true ;;
    apps/backend/billing-service/*) billing=true; code=true ;;
    apps/backend/payment-service/*) code=true ;;
    apps/backend/*) mark_backend_all ;;
    apps/frontend/app/*) app=true; code=true ;;
    apps/frontend/site/*) site=true; code=true ;;
    apps/frontend/publications/*) code=true ;;
    apps/frontend/*) app=true; site=true; code=true ;;
    libs/gql/*) api_gateway=true; app=true; site=true; code=true; e2e=true ;;
    libs/*|modules/*) mark_backend_all ;;
    package.json|pnpm-lock.yaml|pnpm-workspace.yaml|tsconfig*.json|.npmrc|nest-cli.json)
      mark_backend_all; app=true; site=true ;;
    infra/ci/*) e2e=true ;;
    infra/*) e2e=true ;;
    .github/workflows/*) e2e=true ;;
    docs/*|TASKS/*|*.md|scripts/*|.github/*|.gitignore|commitlint.config.*) : ;;
    *) mark_backend_all; app=true; site=true ;;
  esac
done

if [ "$all_images" = true ]; then
  mark_backend_all
  app=true site=true
fi

services='[]'
add() {
  services=$(jq -c --arg service "$1" --arg file "$2" \
    '. + [{"service": $service, "file": $file}]' <<<"$services")
}
if [ "$api_gateway" = true ]; then add api-gateway apps/backend/api-gateway/Dockerfile; fi
if [ "$auth" = true ]; then add auth-service apps/backend/auth-service/Dockerfile; fi
if [ "$cms" = true ]; then add cms-service apps/backend/cms-service/Dockerfile; fi
if [ "$telegram" = true ]; then add telegram-service apps/backend/telegram-service/Dockerfile; fi
if [ "$billing" = true ]; then add billing-service apps/backend/billing-service/Dockerfile; fi
if [ "$app" = true ]; then add app apps/frontend/app/Dockerfile; fi
if [ "$site" = true ]; then add site apps/frontend/site/Dockerfile; fi

jq -cn --argjson code "$code" --argjson run_e2e "$e2e" --argjson services "$services" \
  '{code: $code, run_e2e: $run_e2e, services: $services}'
