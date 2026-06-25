#!/usr/bin/env bash
# =============================================================================
# infra/scripts/build-and-push.sh
#
# Single-image Docker build + push for ghcr.io/vladimirmyshkovski.
#
# Usage:
#   ./build-and-push.sh <service-name> <tag>
#
# Supported services (dockerfile | build-context):
#   kvads-local-base   infra/local/base.Dockerfile                 .
#   api-gateway        apps/backend/api-gateway/Dockerfile         .
#   auth-service       apps/backend/auth-service/Dockerfile        .
#   cms-service        apps/backend/cms-service/Dockerfile         .
#   telegram-service   apps/backend/telegram-service/Dockerfile    .
#   app                apps/frontend/app/Dockerfile                .
#   site               apps/frontend/site/Dockerfile               .
#   init-edgedb        infra/ci/Dockerfile.init-edgedb             infra/ci
#
# Requirements:
#   - Docker >= 20.10; buildx is detected and preferred when available
#     (enables GHA cache --cache-from/--cache-to). Falls back to plain
#     `docker build` when buildx is not installed.
#   - GHCR_PAT env var: GitHub PAT with packages:write scope
#
# Registry:
#   ghcr.io/vladimirmyshkovski/<service-name>:<tag>
#
# Idempotent: re-running with the same tag overwrites the remote tag.
# =============================================================================

# NO `set -e` per project convention: explicit error checks below keep error
# messages visible. `-u` catches unset variables, `-o pipefail` surfaces pipe
# failures in the docker login pipe.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
REGISTRY="ghcr.io"
NAMESPACE="vladimirmyshkovski"

# ----------------------------------------------------------------------------
# Usage / help
# ----------------------------------------------------------------------------
show_usage() {
  cat <<EOF
Usage: $0 <service-name> <tag>

Services:
  kvads-local-base   dockerfile=infra/local/base.Dockerfile                 context=.
  api-gateway        dockerfile=apps/backend/api-gateway/Dockerfile         context=.
  auth-service       dockerfile=apps/backend/auth-service/Dockerfile        context=.
  cms-service        dockerfile=apps/backend/cms-service/Dockerfile         context=.
  telegram-service   dockerfile=apps/backend/telegram-service/Dockerfile    context=.
  app                dockerfile=apps/frontend/app/Dockerfile                context=.
  site               dockerfile=apps/frontend/site/Dockerfile               context=.
  init-edgedb        dockerfile=infra/ci/Dockerfile.init-edgedb             context=infra/ci

Registry: ${REGISTRY}/${NAMESPACE}/<service-name>:<tag>

Environment:
  GHCR_PAT   GitHub PAT with packages:write scope (required)

Examples:
  $0 init-edgedb dev
  $0 kvads-local-base main
  $0 api-gateway feature-123
EOF
}

# ----------------------------------------------------------------------------
# Service registry — portable case-statement form (bash 3+ compatible).
# Output: "<dockerfile>|<context>" relative to repo root; empty + return 1
# if the service name is unknown.
# ----------------------------------------------------------------------------
resolve_service() {
  local svc="$1"
  case "$svc" in
    kvads-local-base) echo "infra/local/base.Dockerfile|."                 ;;
    api-gateway)      echo "apps/backend/api-gateway/Dockerfile|."         ;;
    auth-service)     echo "apps/backend/auth-service/Dockerfile|."        ;;
    cms-service)      echo "apps/backend/cms-service/Dockerfile|."         ;;
    telegram-service) echo "apps/backend/telegram-service/Dockerfile|."    ;;
    app)              echo "apps/frontend/app/Dockerfile|."                ;;
    site)             echo "apps/frontend/site/Dockerfile|."               ;;
    init-edgedb)      echo "infra/ci/Dockerfile.init-edgedb|infra/ci"      ;;
    *)                return 1 ;;
  esac
}

# ----------------------------------------------------------------------------
# Pre-flight: argument count, service name, tag, GHCR_PAT, docker
# ----------------------------------------------------------------------------
if [ $# -ne 2 ]; then
  echo "Error: expected 2 arguments, got $#" >&2
  show_usage >&2
  exit 1
fi

SERVICE="$1"
TAG="$2"

# Tag: OCI tag grammar — leading [A-Za-z0-9_], then [A-Za-z0-9._-], max 128.
if ! printf '%s' "$TAG" | grep -qE '^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$'; then
  echo "Error: invalid tag '$TAG' (allowed: [A-Za-z0-9_][A-Za-z0-9._-]{0,127})" >&2
  exit 1
fi

RESOLVED="$(resolve_service "$SERVICE" || true)"
if [ -z "$RESOLVED" ]; then
  echo "Unknown service: $SERVICE" >&2
  show_usage >&2
  exit 1
fi

DOCKERFILE_REL="${RESOLVED%|*}"
CONTEXT_REL="${RESOLVED#*|}"

if [ -z "${GHCR_PAT:-}" ]; then
  echo "Set GHCR_PAT env var (GitHub PAT with packages:write scope)" >&2
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "Error: docker not found in PATH" >&2
  exit 1
fi

# ----------------------------------------------------------------------------
# Build mode: prefer plain `docker build`; switch to buildx + GHA cache only
# when buildx is detected. Detection runs `docker buildx version` — if the
# buildx plugin is missing this prints an error to stderr and exits non-zero.
# ----------------------------------------------------------------------------
USE_BUILDX=0
if docker buildx version >/dev/null 2>&1; then
  USE_BUILDX=1
fi

# ----------------------------------------------------------------------------
# Resolve and verify paths
# ----------------------------------------------------------------------------
DOCKERFILE_PATH="$REPO_ROOT/$DOCKERFILE_REL"
CONTEXT_PATH="$REPO_ROOT/$CONTEXT_REL"

if [ ! -f "$DOCKERFILE_PATH" ]; then
  echo "Error: dockerfile not found: $DOCKERFILE_PATH" >&2
  exit 1
fi
if [ ! -d "$CONTEXT_PATH" ]; then
  echo "Error: build context directory not found: $CONTEXT_PATH" >&2
  exit 1
fi

REMOTE_TAG="${REGISTRY}/${NAMESPACE}/${SERVICE}:${TAG}"

# ----------------------------------------------------------------------------
# Login to ghcr.io
# ----------------------------------------------------------------------------
echo "==> Logging in to ${REGISTRY} as ${NAMESPACE}..."
echo "$GHCR_PAT" | docker login "$REGISTRY" -u "$NAMESPACE" --password-stdin >/dev/null
LOGIN_EXIT=$?
if [ "$LOGIN_EXIT" -ne 0 ]; then
  echo "Error: docker login to ${REGISTRY} failed (exit ${LOGIN_EXIT})" >&2
  exit 1
fi

# ----------------------------------------------------------------------------
# Build — branch on buildx detection.
#
# buildx path: uses --cache-from/--cache-to type=gha for GHA cache compat.
#   --load puts the image into the local daemon so we can inspect its size
#   before pushing (the image is tagged with the final remote tag so the
#   subsequent `docker push` has no rename step).
#
# classic path: plain `docker build` (no GHA cache backend, since type=gha
#   is buildx-only). The tag is set on the local image for the next step.
# ----------------------------------------------------------------------------
if [ "$USE_BUILDX" -eq 1 ]; then
  BUILD_MODE="buildx (GHA cache)"
else
  BUILD_MODE="classic (no GHA cache)"
fi

echo "==> Building ${SERVICE}:${TAG}  [${BUILD_MODE}]"
echo "    dockerfile: ${DOCKERFILE_REL}"
echo "    context:    ${CONTEXT_REL}"
echo "    remote tag: ${REMOTE_TAG}"

BUILD_START=$SECONDS
if [ "$USE_BUILDX" -eq 1 ]; then
  docker buildx build \
    --file "$DOCKERFILE_PATH" \
    --tag "$REMOTE_TAG" \
    --cache-from "type=gha" \
    --cache-to "type=gha,mode=max" \
    --load \
    "$CONTEXT_PATH"
else
  docker build \
    --file "$DOCKERFILE_PATH" \
    --tag "$REMOTE_TAG" \
    "$CONTEXT_PATH"
fi
BUILD_EXIT=$?
BUILD_ELAPSED=$((SECONDS - BUILD_START))

if [ "$BUILD_EXIT" -ne 0 ]; then
  echo "Error: docker build failed (exit ${BUILD_EXIT}) after ${BUILD_ELAPSED}s" >&2
  exit 1
fi
echo "==> Build OK in ${BUILD_ELAPSED}s  [${BUILD_MODE}]"

# ----------------------------------------------------------------------------
# Inspect image size (bytes -> human)
# ----------------------------------------------------------------------------
IMAGE_SIZE_BYTES="$(docker image inspect "$REMOTE_TAG" --format '{{.Size}}' 2>/dev/null || echo 0)"
if [ "$IMAGE_SIZE_BYTES" -gt 0 ]; then
  IMAGE_SIZE_HUMAN="$(awk -v b="$IMAGE_SIZE_BYTES" 'BEGIN {
    if (b >= 1073741824) printf "%.2f GB (%d bytes)", b/1073741824, b;
    else                 printf "%.1f MB (%d bytes)", b/1048576,    b;
  }')"
else
  IMAGE_SIZE_HUMAN="unknown"
fi

# ----------------------------------------------------------------------------
# Push
# ----------------------------------------------------------------------------
echo "==> Pushing ${REMOTE_TAG}"
PUSH_START=$SECONDS
docker push "$REMOTE_TAG" >/dev/null
PUSH_EXIT=$?
PUSH_ELAPSED=$((SECONDS - PUSH_START))

if [ "$PUSH_EXIT" -ne 0 ]; then
  echo "Error: docker push failed (exit ${PUSH_EXIT}) after ${PUSH_ELAPSED}s" >&2
  exit 1
fi
echo "==> Push OK in ${PUSH_ELAPSED}s"

# ----------------------------------------------------------------------------
# Summary
# ----------------------------------------------------------------------------
TOTAL_ELAPSED=$((BUILD_ELAPSED + PUSH_ELAPSED))

echo ""
echo "========================================"
echo " BUILD + PUSH SUMMARY"
echo "========================================"
printf "  Service:      %s\n" "$SERVICE"
printf "  Tag:          %s\n" "$TAG"
printf "  Build mode:   %s\n" "$BUILD_MODE"
printf "  Image size:   %s\n" "$IMAGE_SIZE_HUMAN"
printf "  Build time:   %ss\n" "$BUILD_ELAPSED"
printf "  Push time:    %ss\n" "$PUSH_ELAPSED"
printf "  Total time:   %ss\n" "$TOTAL_ELAPSED"
printf "  Remote URI:   %s\n" "$REMOTE_TAG"
echo "========================================"

exit 0
