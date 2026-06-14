#!/bin/bash
# init-edgedb.sh — Seed test Account without custom IDs
# T9: e2e test infrastructure
# Gel Auth Extension does NOT allow custom IDs on ext::auth::Identity.
# We create with auto-generated IDs and known issuer/subject.
set -euo pipefail

# ---------------------------------------------------------------------------
# Defaults
# ---------------------------------------------------------------------------
EDGEDB_HOST="${EDGEDB_HOST:-edgedb}"
EDGEDB_PORT="${EDGEDB_PORT:-5656}"
EDGEDB_PASSWORD="${EDGEDB_PASSWORD:-secret}"

MAIN_DSN="gel://edgedb:${EDGEDB_PASSWORD}@${EDGEDB_HOST}:${EDGEDB_PORT}/main?tls_security=insecure"
AUTH_DSN="gel://edgedb:${EDGEDB_PASSWORD}@${EDGEDB_HOST}:${EDGEDB_PORT}/auth?tls_security=insecure"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
log() { echo "[$(date '+%H:%M:%S')] $*"; }
step() { log "[STEP] $1"; }
pass() { log "[PASS] $1"; }
fail() { log "[FAIL] $1" >&2; }

# ---------------------------------------------------------------------------
# Trap: log INIT FAILED with last exit code on any error
# ---------------------------------------------------------------------------
INIT_FAILED=0
trap 'INIT_FAILED=$?; log "[INIT FAILED] Exit code: $INIT_FAILED at step: $CURRENT_STEP" >&2; exit $INIT_FAILED' ERR

# ---------------------------------------------------------------------------
# Retry wrapper: retry up to $1 times with $2s backoff for command in $3...
# ---------------------------------------------------------------------------
retry() {
  local max_attempts=$1; local delay=$2; shift 2
  local attempt=1
  while true; do
    if "$@"; then return 0; fi
    if (( attempt >= max_attempts )); then
      log "[RETRY] Command failed after $max_attempts attempts: $*"
      return 1
    fi
    log "[RETRY] Attempt $attempt/$max_attempts failed, waiting ${delay}s..."
    sleep "$delay"
    ((++attempt))
  done
}

# ---------------------------------------------------------------------------
# 1. Wait for Gel to be available (with retry)
# ---------------------------------------------------------------------------
CURRENT_STEP="Wait for Gel"
step "Waiting for Gel to be available..."
if retry 5 3 gel --no-cli-update-check --dsn "$MAIN_DSN" query "SELECT 1" > /dev/null 2>&1; then
  pass "Gel is ready."
else
  fail "Gel did not become available in time."
  exit 1
fi

# ---------------------------------------------------------------------------
# 2. Create auth database if it doesn't exist
# ---------------------------------------------------------------------------
CURRENT_STEP="Create auth database"
step "Creating auth database..."
if retry 3 2 gel --no-cli-update-check --dsn "$MAIN_DSN" database create auth 2>/dev/null; then
  pass "Auth database created."
else
  # 0 exit = created, non-zero = already exists — both are fine
  pass "Auth database already exists (or created by concurrent init)."
fi

# ---------------------------------------------------------------------------
# 3. Run migrations for auth
# ---------------------------------------------------------------------------
CURRENT_STEP="Run migrations for auth"
step "Running migrations for auth (schema-dir=/dbschema/auth)..."

# Check if migrations are already applied by querying schema::Migration
MIGRATION_COUNT=$(retry 3 2 gel --no-cli-update-check --dsn "$AUTH_DSN" query "SELECT count(schema::Migration)" -F json 2>/dev/null | jq -r '.[0]' 2>/dev/null || echo "0")
MIGRATION_COUNT=${MIGRATION_COUNT:-0}

if [ "$MIGRATION_COUNT" -gt 0 ]; then
  pass "Migrations already applied ($MIGRATION_COUNT migration(s) found). Skipping gel migrate."
else
  step "No migrations found — running gel migrate..."
  if retry 3 5 gel --no-cli-update-check migrate --schema-dir /dbschema/auth --dsn "$AUTH_DSN"; then
    pass "Migrations applied successfully."
  else
    fail "Migrations failed."
    exit 1
  fi
fi

# ---------------------------------------------------------------------------
# 4. Seed test Identity + Account
# ---------------------------------------------------------------------------
CURRENT_STEP="Seed test Identity + Account"
step "Seeding test Identity + Account..."

# Try to insert; if it fails because identity already exists (unique constraint
# on issuer+subject), fall back to selecting the existing account.
RESULT=$(gel --no-cli-update-check --dsn "$AUTH_DSN" query "
  WITH
    idn := (INSERT ext::auth::Identity {
      issuer := 'test-issuer',
      subject := 'test-user-1'
    }),
    acc := (INSERT auth::Account {
      identity := idn
    })
  SELECT acc { id }
" -F json 2>/dev/null) || RESULT=""

ACCOUNT_ID=$(echo "$RESULT" | jq -r '.[0].id // empty' 2>/dev/null || echo "")

if [ -n "$ACCOUNT_ID" ]; then
  pass "Account seeded with ID: $ACCOUNT_ID"
else
  # Account may already exist — find it by issuer/subject
  EXISTING=$(gel --no-cli-update-check --dsn "$AUTH_DSN" query "
    SELECT auth::Account { id }
    FILTER .identity.issuer = 'test-issuer'
      AND .identity.subject = 'test-user-1'
    LIMIT 1
  " -F json 2>/dev/null)
  ACCOUNT_ID=$(echo "$EXISTING" | jq -r '.[0].id // empty' 2>/dev/null || echo "")
  if [ -n "$ACCOUNT_ID" ]; then
    pass "Found existing account: $ACCOUNT_ID"
  else
    fail "Failed to seed or find test account!"
    exit 1
  fi
fi

# ---------------------------------------------------------------------------
# 5. Persist ACCOUNT_ID for other containers/tests
# ---------------------------------------------------------------------------
CURRENT_STEP="Persist ACCOUNT_ID"
echo -n "$ACCOUNT_ID" > /tmp/account_id
pass "ACCOUNT_ID written to /tmp/account_id"

# ---------------------------------------------------------------------------
# Done
# ---------------------------------------------------------------------------
log "Init complete."
trap - ERR