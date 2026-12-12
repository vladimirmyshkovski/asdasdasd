# Makefile — local e2e test stack
# ----------------------------------------------------------------------------
# One-command local e2e tests. Built from source. No ghcr.io dependency.
# ----------------------------------------------------------------------------

COMPOSE_FILE := $(CURDIR)/docker-compose.yml
TEST_DIR     := $(CURDIR)/../../apps/backend/api-gateway
SCRIPT       := $(CURDIR)/run.sh

.PHONY: up down run teardown logs ps help

# Free ports needed by the stack
PORTS = 6379 5656 4000 4001

up:
	@echo "==> Generating internal gRPC certs..."
	@bash ../certs/generate.sh $(CURDIR)/certs
	@echo "==> Freeing ports $(PORTS)..."
	@./free-ports.sh $(PORTS)
	@echo "==> Building and starting local e2e stack..."
	@docker compose -f $(COMPOSE_FILE) up -d --build
	@echo "==> Waiting for api-gateway /health..."
	@./wait-ready.sh

down:
	@echo "==> Stopping local e2e stack..."
	@docker compose -f $(COMPOSE_FILE) down -v
	@rm -rf $(CURDIR)/certs

run:
	@./$(SCRIPT)        # leave stack running after tests

teardown:
	@./$(SCRIPT) --teardown

logs:
	@docker compose -f $(COMPOSE_FILE) logs -f

ps:
	@docker compose -f $(COMPOSE_FILE) ps

help:
	@echo "Targets: up, down, run, teardown, logs, ps, help"
	@echo ""
	@echo "  make up         — build + start stack, wait for /health"
	@echo "  make down       — stop + remove volumes"
	@echo "  make run        — up + run e2e tests, leave stack running"
	@echo "  make teardown   — up + run e2e tests + down"
