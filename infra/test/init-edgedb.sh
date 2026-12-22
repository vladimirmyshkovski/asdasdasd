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
# 3.5 Create cms database + run migrations
# ---------------------------------------------------------------------------
CURRENT_STEP="Create cms database"
step "Creating cms database..."
if retry 3 2 gel --no-cli-update-check --dsn "$MAIN_DSN" database create cms 2>/dev/null; then
  pass "CMS database created."
else
  pass "CMS database already exists."
fi

CMS_DSN="gel://edgedb:${EDGEDB_PASSWORD}@${EDGEDB_HOST}:${EDGEDB_PORT}/cms?tls_security=insecure"

CURRENT_STEP="Run migrations for cms"
step "Running migrations for cms (schema-dir=/dbschema/cms)..."
CMS_MIGRATION_COUNT=$(retry 3 2 gel --no-cli-update-check --dsn "$CMS_DSN" query "SELECT count(schema::Migration)" -F json 2>/dev/null | jq -r '.[0]' 2>/dev/null || echo "0")
CMS_MIGRATION_COUNT=${CMS_MIGRATION_COUNT:-0}

if [ "$CMS_MIGRATION_COUNT" -gt 0 ]; then
  pass "CMS migrations already applied ($CMS_MIGRATION_COUNT migration(s) found). Skipping gel migrate."
else
  step "No CMS migrations found -- running gel migrate..."
  if retry 3 5 gel --no-cli-update-check migrate --schema-dir /dbschema/cms --dsn "$CMS_DSN"; then
    pass "CMS migrations applied successfully."
  else
    fail "CMS migrations failed."
    exit 1
  fi
fi

# ---------------------------------------------------------------------------
# 3.6 Create telegram database + run migrations
# ---------------------------------------------------------------------------
CURRENT_STEP="Create telegram database"
step "Creating telegram database..."
if retry 3 2 gel --no-cli-update-check --dsn "$MAIN_DSN" database create telegram 2>/dev/null; then
  pass "Telegram database created."
else
  pass "Telegram database already exists."
fi

TELEGRAM_DSN="gel://edgedb:${EDGEDB_PASSWORD}@${EDGEDB_HOST}:${EDGEDB_PORT}/telegram?tls_security=insecure"

CURRENT_STEP="Run migrations for telegram"
step "Running migrations for telegram (schema-dir=/dbschema/telegram)..."
TELEGRAM_MIGRATION_COUNT=$(retry 3 2 gel --no-cli-update-check --dsn "$TELEGRAM_DSN" query "SELECT count(schema::Migration)" -F json 2>/dev/null | jq -r '.[0]' 2>/dev/null || echo "0")
TELEGRAM_MIGRATION_COUNT=${TELEGRAM_MIGRATION_COUNT:-0}

if [ "$TELEGRAM_MIGRATION_COUNT" -gt 0 ]; then
  pass "Telegram migrations already applied ($TELEGRAM_MIGRATION_COUNT migration(s) found). Skipping gel migrate."
else
  step "No Telegram migrations found -- running gel migrate..."
  if retry 3 5 gel --no-cli-update-check migrate --schema-dir /dbschema/telegram --dsn "$TELEGRAM_DSN"; then
    pass "Telegram migrations applied successfully."
  else
    fail "Telegram migrations failed."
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
# 4.5 Seed second Identity + Account (test-user-2)
# ---------------------------------------------------------------------------
CURRENT_STEP="Seed second Identity + Account"
step "Seeding second Identity + Account..."

RESULT2=$(gel --no-cli-update-check --dsn "$AUTH_DSN" query "
  WITH
    idn := (INSERT ext::auth::Identity {
      issuer := 'test-issuer',
      subject := 'test-user-2'
    }),
    acc := (INSERT auth::Account {
      identity := idn
    })
  SELECT acc { id }
" -F json 2>/dev/null) || RESULT2=""

ACCOUNT2_ID=$(echo "$RESULT2" | jq -r '.[0].id // empty' 2>/dev/null || echo "")

if [ -n "$ACCOUNT2_ID" ]; then
  pass "Second account seeded with ID: $ACCOUNT2_ID"
else
  # Account may already exist — find it by issuer/subject
  EXISTING2=$(gel --no-cli-update-check --dsn "$AUTH_DSN" query "
    SELECT auth::Account { id }
    FILTER .identity.issuer = 'test-issuer'
      AND .identity.subject = 'test-user-2'
    LIMIT 1
  " -F json 2>/dev/null)
  ACCOUNT2_ID=$(echo "$EXISTING2" | jq -r '.[0].id // empty' 2>/dev/null || echo "")
  if [ -n "$ACCOUNT2_ID" ]; then
    pass "Found existing second account: $ACCOUNT2_ID"
  else
    fail "Failed to seed or find second test account!"
    exit 1
  fi
fi

# ---------------------------------------------------------------------------
# 5. Seed Organization + CustomRoles + Members + ApiKeys
# ---------------------------------------------------------------------------
CURRENT_STEP="Seed Organization + ApiKeys"
step "Seeding Organization, Members, and ApiKeys..."

ORG_RESULT=$(gel --no-cli-update-check --dsn "$AUTH_DSN" query "
  SELECT auth::Organization { id } FILTER .name = 'Test Organization' LIMIT 1
" -F json 2>/dev/null)
ORG_ID=$(echo "$ORG_RESULT" | jq -r '.[0].id // empty' 2>/dev/null || echo "")

if [ -z "$ORG_ID" ]; then
  # Create Organization, CustomRoles, Members, and ApiKeys in one transaction
  SEED_RESULT=$(gel --no-cli-update-check --dsn "$AUTH_DSN" query "
    WITH
      org := (INSERT auth::Organization { name := 'Test Organization' }),
      owner_role := (INSERT auth::CustomRole {
        organization := org,
        name := 'Owner',
        permissions := <array<auth::Permission>>[
          auth::Permission.Owner,
          auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember, auth::Permission.OrgChangeRoles,
          auth::Permission.OrgUpdate, auth::Permission.OrgDelete, auth::Permission.ApiKeyManage,
          auth::Permission.BillingView, auth::Permission.BillingDeposit, auth::Permission.BillingWithdraw,
          auth::Permission.CmsAppConnect, auth::Permission.CmsAppDisconnect,
          auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
          auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
          auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead, auth::Permission.CmsPostResend,
          auth::Permission.TaskCreate, auth::Permission.TaskCancel, auth::Permission.TaskModerate,
          auth::Permission.TelegramAppCreate, auth::Permission.TelegramAppRead,
          auth::Permission.TelegramAppUpdate, auth::Permission.TelegramAppDelete,
          auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelRead,
          auth::Permission.TelegramChannelUpdate, auth::Permission.TelegramChannelDelete,
          auth::Permission.MediaUpload, auth::Permission.MediaRead,
        ]
      }),
      member_role := (INSERT auth::CustomRole {
        organization := org,
        name := 'Manager',
        permissions := <array<auth::Permission>>[
          auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember, auth::Permission.OrgChangeRoles,
          auth::Permission.OrgUpdate, auth::Permission.OrgDelete, auth::Permission.ApiKeyManage,
          auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
          auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
          auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead,
          auth::Permission.TaskCreate, auth::Permission.TaskCancel, auth::Permission.TaskModerate,
          auth::Permission.TelegramAppRead, auth::Permission.TelegramChannelRead,
          auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelUpdate,
          auth::Permission.MediaUpload, auth::Permission.MediaRead,
        ]
      }),
      m1 := (INSERT auth::Member {
        organization := org,
        account := (SELECT auth::Account FILTER .identity.issuer = 'test-issuer' AND .identity.subject = 'test-user-1' LIMIT 1),
        role := owner_role
      }),
      m2 := (INSERT auth::Member {
        organization := org,
        account := (SELECT auth::Account FILTER .identity.issuer = 'test-issuer' AND .identity.subject = 'test-user-2' LIMIT 1),
        role := member_role
      })
    SELECT org { id }
  " -F json 2>/dev/null)
  ORG_ID=$(echo "$SEED_RESULT" | jq -r '.[0].id // empty' 2>/dev/null || echo "")
  if [ -n "$ORG_ID" ]; then
    pass "Organization seeded with ID: $ORG_ID"
  else
    fail "Failed to seed organization!"
    exit 1
  fi
else
  pass "Organization already exists: $ORG_ID"
fi

# Create ApiKeys (UNLESS CONFLICT ensures idempotency)
CURRENT_STEP="Seed ApiKeys"
step "Seeding Owner and User ApiKeys..."

APIKEY_RESULT=$(gel --no-cli-update-check --dsn "$AUTH_DSN" query "
  WITH
    org := (SELECT auth::Organization FILTER .name = 'Test Organization' LIMIT 1),
    acct1 := (SELECT auth::Account FILTER .identity.issuer = 'test-issuer' AND .identity.subject = 'test-user-1' LIMIT 1),
    acct2 := (SELECT auth::Account FILTER .identity.issuer = 'test-issuer' AND .identity.subject = 'test-user-2' LIMIT 1),
    owner_key := (INSERT auth::ApiKey {
      organization := org,
      keyHash := 'd34025d152f609c33b91ecb6d190d72eb2f3caef2a26c1d837b282bb821c7302',
      keyPrefix := 'kvads_f1e623',
      name := 'Owner API Key',
      createdBy := acct1
    } UNLESS CONFLICT ON .keyHash),
    user_key := (INSERT auth::ApiKey {
      organization := org,
      keyHash := 'cf405dbd4772b13d6ab8745cbac2ae8f49a2c5b3866af4c4a522374908565aa1',
      keyPrefix := 'kvads_1a5505',
      name := 'User API Key',
      createdBy := acct2
    } UNLESS CONFLICT ON .keyHash)
  SELECT {
    org_id := org.id,
    owner_key_id := owner_key.id,
    user_key_id := user_key.id
  }
" -F json 2>/dev/null)
APIKEY_ORG_ID=$(echo "$APIKEY_RESULT" | jq -r '.[0].org_id // empty' 2>/dev/null || echo "")
if [ -n "$APIKEY_ORG_ID" ]; then
  pass "ApiKeys seeded successfully (org: $APIKEY_ORG_ID)"
else
  fail "Failed to seed ApiKeys!"
  exit 1
fi

# ---------------------------------------------------------------------------
# 6. Persist IDs for other containers/tests
# ---------------------------------------------------------------------------
CURRENT_STEP="Persist IDs"
echo -n "$ACCOUNT_ID" > /tmp/account_id
echo -n "$ORG_ID" > /tmp/organization_id
pass "ACCOUNT_ID written to /tmp/account_id"
pass "ORGANIZATION_ID written to /tmp/organization_id"

# ---------------------------------------------------------------------------
# 7. Verify seed
# ---------------------------------------------------------------------------
CURRENT_STEP="Verify seed"
step "Verifying seed data..."

gel --no-cli-update-check --dsn "$AUTH_DSN" query "
  SELECT {
    account_count := count(auth::Account),
    org_count := count(auth::Organization),
    member_count := count(auth::Member),
    apikey_count := count(auth::ApiKey)
  }
" -F json 2>/dev/null
pass "Seed verification query executed."

# ---------------------------------------------------------------------------
# Done
# ---------------------------------------------------------------------------
log "Init complete."
trap - ERR