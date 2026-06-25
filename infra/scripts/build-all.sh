#!/usr/bin/env bash
# =============================================================================
# infra/scripts/build-all.sh
#
# Orchestrate multi-image build + push in dependency order.
#
# Usage:
#   ./build-all.sh [<tag>] [--skip-base] [--dry-run]
#
# Default tag: latest
#
# Service order (dependency-respecting):
#   1. kvads-local-base   FROM for downstream services
#   2. init-edgedb        independent of base, fast build
#   3. auth-service       needs base
#   4. api-gateway        needs base
#   5. cms-service        needs base
#
# Each service is built via build-and-push.sh in this directory. On the first
# failure the orchestrator exits immediately and downstream services are
# skipped. Sequential (not parallel) to avoid disk pressure on laptops.
#
# A --dry-run prints the planned order without invoking docker.
# =============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BUILD_AND_PUSH="$SCRIPT_DIR/build-and-push.sh"

if [ ! -x "$BUILD_AND_PUSH" ]; then
  echo "Error: $BUILD_AND_PUSH not found or not executable" >&2
  exit 1
fi

# ----------------------------------------------------------------------------
# Usage / help
# ----------------------------------------------------------------------------
show_usage() {
  cat <<EOF
Usage: $0 [<tag>] [--skip-base] [--dry-run]

Arguments:
  <tag>           OCI tag for all images (default: latest)

Flags:
  --skip-base     Skip kvads-local-base (use when base is already built/pushed)
  --dry-run       Print the planned build order without invoking docker

Service order:
  kvads-local-base, init-edgedb, auth-service, api-gateway, cms-service

Examples:
  $0
  $0 dev
  $0 feature-42 --skip-base
  $0 latest --dry-run
EOF
}

# ----------------------------------------------------------------------------
# Argument parsing
# ----------------------------------------------------------------------------
TAG="latest"
SKIP_BASE=0
DRY_RUN=0

POSITIONAL=()
for arg in "$@"; do
  case "$arg" in
    -h|--help)
      show_usage
      exit 0
      ;;
    --skip-base)
      SKIP_BASE=1
      ;;
    --dry-run)
      DRY_RUN=1
      ;;
    --*)
      echo "Error: unknown flag '$arg'" >&2
      show_usage >&2
      exit 1
      ;;
    *)
      POSITIONAL+=("$arg")
      ;;
  esac
done

if [ ${#POSITIONAL[@]} -gt 1 ]; then
  echo "Error: expected at most one positional argument (tag), got ${#POSITIONAL[@]}" >&2
  show_usage >&2
  exit 1
fi

if [ ${#POSITIONAL[@]} -eq 1 ]; then
  TAG="${POSITIONAL[0]}"
fi

# Tag: non-empty check (OCI-compliant validation happens in build-and-push.sh)
if [ -z "$TAG" ]; then
  echo "Error: tag must not be empty" >&2
  exit 1
fi

# ----------------------------------------------------------------------------
# Build order
# ----------------------------------------------------------------------------
SERVICES=(kvads-local-base init-edgedb auth-service api-gateway cms-service)

if [ "$SKIP_BASE" -eq 1 ]; then
  SERVICES=(init-edgedb auth-service api-gateway cms-service)
fi

# ----------------------------------------------------------------------------
# Dry run
# ----------------------------------------------------------------------------
if [ "$DRY_RUN" -eq 1 ]; then
  printf -v BUILD_LIST '%s, ' "${SERVICES[@]}"
  echo "DRY RUN: would build: ${BUILD_LIST%, } with tag ${TAG}"
  exit 0
fi

# ----------------------------------------------------------------------------
# Execute
#
# set -e handles the "exit on first failure" requirement: if build-and-push.sh
# returns non-zero, the loop aborts and downstream services are skipped. Timing
# is recorded only for successful builds (the summary is the success artifact).
# ----------------------------------------------------------------------------
declare -a BUILT_SERVICES=()
declare -a BUILT_ELAPSED=()
TOTAL_START=$SECONDS

for service in "${SERVICES[@]}"; do
  echo ""
  echo "========================================"
  echo " Building ${service}:${TAG}"
  echo "========================================"
  SERVICE_START=$SECONDS
  "$BUILD_AND_PUSH" "$service" "$TAG"
  SERVICE_ELAPSED=$((SECONDS - SERVICE_START))
  BUILT_SERVICES+=("$service")
  BUILT_ELAPSED+=("$SERVICE_ELAPSED")
done

TOTAL_ELAPSED=$((SECONDS - TOTAL_START))

# ----------------------------------------------------------------------------
# Summary
# ----------------------------------------------------------------------------
echo ""
echo "========================================"
echo " BUILD-ALL SUMMARY (tag: ${TAG})"
echo "========================================"
printf "  %-20s %10s\n" "SERVICE" "TIME(s)"
printf "  %-20s %10s\n" "-------" "--------"
for i in "${!BUILT_SERVICES[@]}"; do
  printf "  %-20s %10s\n" "${BUILT_SERVICES[$i]}" "${BUILT_ELAPSED[$i]}"
done
printf "  %-20s %10s\n" "-------" "--------"
printf "  %-20s %10s\n" "TOTAL" "${TOTAL_ELAPSED}"
echo "========================================"

exit 0
