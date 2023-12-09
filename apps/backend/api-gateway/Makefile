login:
	docker login registry.gitlab.com

build:
	docker build -t registry.gitlab.com/kv-adversting/backend/api-gateway .

push:
	docker push registry.gitlab.com/kv-adversting/backend/api-gateway

dev:
	pnpm start:dev

test:
	pnpm test

cov:
	pnpm  test:cov

docs:
	pnpm generate:docs

migrate:
	edgedb migration create &&
	edgedb migrate
