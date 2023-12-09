login:
	docker login registry.gitlab.com

build:
	docker build -t registry.gitlab.com/kv-adversting/backend/publication-service .

push:
	docker push registry.gitlab.com/kv-adversting/backend/publication-service

dev:
	yarn start:dev

test:
	yarn test

cov:
	yarn test:cov

docs:
	yarn generate:docs

migrate:
	edgedb migration create &&
	edgedb migrate