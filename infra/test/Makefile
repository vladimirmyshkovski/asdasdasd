.PHONY: up down test reset logs ps help

# Default: bring up stack and run tests
test: up
	@echo "==> Running e2e tests..."
	@cd $(CURDIR) && pnpm test:e2e
	@echo "==> Tests done. Stack still running. Use 'make down' to stop."

up:
	@echo "==> Building and starting test stack..."
	@docker compose -f $(CURDIR)/docker-compose.yml up -d --build
	@./scripts/wait-ready.sh

down:
	@docker compose -f $(CURDIR)/docker-compose.yml down

reset: down
	@docker compose -f $(CURDIR)/docker-compose.yml down -v
	@echo "==> Volumes removed. Next 'make up' will be a cold start."

logs:
	@docker compose -f $(CURDIR)/docker-compose.yml logs -f

ps:
	@docker compose -f $(CURDIR)/docker-compose.yml ps

help:
	@echo "Available targets:"
	@echo "  up      - Build and start the test stack, wait for api-gateway /health"
	@echo "  down    - Stop and remove containers (keep volumes)"
	@echo "  test    - Bring up stack, run e2e tests, leave stack running"
	@echo "  reset   - Tear down stack and remove volumes (cold start next time)"
	@echo "  logs    - Follow docker compose logs"
	@echo "  ps      - Show running containers"
	@echo "  help    - Show this help message"
