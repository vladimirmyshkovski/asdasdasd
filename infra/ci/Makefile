REGISTRY  ?= ghcr.io/vladimirmyshkovski
AUTH_TAG  ?= latest
API_TAG   ?= latest
EDGEDB_TAG ?= latest

COMPOSE_FILE := $(CURDIR)/docker-compose.yml
TEST_DIR     := $(CURDIR)/../../apps/backend/api-gateway

.PHONY: up down test reset logs ps help

up:
	@echo "==> Pulling base CI images..."
	REGISTRY=$(REGISTRY) AUTH_TAG=$(AUTH_TAG) API_TAG=$(API_TAG) EDGEDB_TAG=$(EDGEDB_TAG) \
		docker compose -f $(COMPOSE_FILE) pull edgedb redis 2>/dev/null || true
	@echo "==> Starting edgedb + redis..."
	REGISTRY=$(REGISTRY) AUTH_TAG=$(AUTH_TAG) API_TAG=$(API_TAG) EDGEDB_TAG=$(EDGEDB_TAG) \
		docker compose -f $(COMPOSE_FILE) up -d edgedb redis
	@echo "==> Running init-edgedb in foreground (stdout/stderr visible in CI logs)..."
	REGISTRY=$(REGISTRY) AUTH_TAG=$(AUTH_TAG) API_TAG=$(API_TAG) EDGEDB_TAG=$(EDGEDB_TAG) \
		docker compose -f $(COMPOSE_FILE) up init-edgedb
	@echo "==> init-edgedb completed. Starting app services..."
	REGISTRY=$(REGISTRY) AUTH_TAG=$(AUTH_TAG) API_TAG=$(API_TAG) EDGEDB_TAG=$(EDGEDB_TAG) \
		docker compose -f $(COMPOSE_FILE) up -d auth cms api
	@echo "==> Waiting for stack to be ready..."
	@./scripts/wait-ready.sh

down:
	@echo "==> Stopping CI stack..."
	docker compose -f $(COMPOSE_FILE) down -v

test: up
	@echo "==> Running e2e tests..."
	@cd $(TEST_DIR) && pnpm test:e2e
	@echo "==> Tests done. Stack still running. Use 'make down' to stop."

reset: down
	@echo "==> Stack and volumes removed. Next 'make up' will be a cold start."

logs:
	docker compose -f $(COMPOSE_FILE) logs -f

ps:
	docker compose -f $(COMPOSE_FILE) ps

help:
	@echo "Targets: up, down, test, reset, logs, ps, help"
	@echo "ENV: REGISTRY, AUTH_TAG, API_TAG, EDGEDB_TAG (defaults: ghcr.io/kvads, latest, latest, latest)"
