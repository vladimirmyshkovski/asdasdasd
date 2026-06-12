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
until gel instance status --host "$EDGEDB_HOST" --port "$EDGEDB_PORT" 2>/dev/null; do
  sleep 2
done

echo "EdgeDB is ready. Creating databases..."

# Function to create a database if it doesn't exist
create_database() {
  local db_name="$1"
  local dbschema_path="$2"

  echo "  Creating database: $db_name..."
  gel database create "$db_name" --host "$EDGEDB_HOST" --port "$EDGEDB_PORT" 2>/dev/null || \
    echo "  Database '$db_name' already exists, skipping."

  # Run migrations if dbschema directory exists
  if [ -d "$dbschema_path" ]; then
    echo "  Running migrations for $db_name from $dbschema_path..."
    cd "$dbschema_path"
    gel migrate --dsn "edgedb://edgedb:$EDGEDB_PASSWORD@$EDGEDB_HOST:$EDGEDB_PORT/$db_name" \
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
