#!/bin/sh
# ─────────────────────────────────────────────────
# EdgeDB Multi-Database Initialization Script
# Creates separate databases for each microservice
# ─────────────────────────────────────────────────
set -e

EDGEDB_HOST="${EDGEDB_HOST:-edgedb}"
EDGEDB_PORT="${EDGEDB_PORT:-5656}"
EDGEDB_PASSWORD="${EDGEDB_PASSWORD:-secret}"

echo "Waiting for EdgeDB to be ready..."
DSN="gel://edgedb:${EDGEDB_PASSWORD}@${EDGEDB_HOST}:${EDGEDB_PORT}/main?tls_security=insecure"
until gel --dsn "$DSN" query "SELECT 1" 2>/dev/null; do
  sleep 2
done

echo "EdgeDB is ready. Creating databases..."

# Function to create a database if it doesn't exist
create_database() {
  local db_name="$1"
  local dbschema_path="$2"

  echo "  Creating database: $db_name..."
  gel --dsn "$DSN" database create "$db_name" 2>/dev/null || \
    echo "  Database '$db_name' already exists, skipping."

  # Run migrations if dbschema directory exists
  if [ -d "$dbschema_path" ]; then
    echo "  Running migrations for $db_name from $dbschema_path..."
    cd "$dbschema_path"
    gel migrate --dsn "gel://edgedb:$EDGEDB_PASSWORD@$EDGEDB_HOST:$EDGEDB_PORT/$db_name?tls_security=insecure" \
      --tls-cert-file /dev/null 2>/dev/null || true
    cd /
  fi
}

# Create databases for each microservice
create_database "auth" "/dbschema/auth"
create_database "api" "/dbschema/api"
create_database "cms" "/dbschema/cms"
create_database "telegram" "/dbschema/telegram"

echo "EdgeDB initialization complete."

# Create payment database (5th microservice)
create_database "payment" "/dbschema/payment"
