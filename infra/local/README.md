# Local Development Environment

Quick start:
```bash
cd infra/local
cp .env.example .env
# Add /etc/hosts entries (see below)
docker compose up
```

## /etc/hosts entries
```
127.0.0.1 website.local
127.0.0.1 app.website.local
127.0.0.1 api.website.local
```

## Architecture

Services and networks:
- **nginx** (frontend network) — reverse proxy, routes by server_name
- **app** / **site** (frontend network) — Astro frontends with HMR
- **api** (frontend+grpc+cache+db networks) — API gateway
- **auth** / **cms** / **telegram** / **payment** (grpc+cache+db networks) — microservices
- **edgedb** (db network) — Gel database with 5 branches
- **redis** (cache network) — caching
- **minio** / **console** / **meilisearch** — storage profile (opt-in)

## Service access

| Service | URL | Port | Notes |
|---------|-----|------|-------|
| site | http://website.local | 80 | Main frontend |
| app | http://app.website.local | 80 | Second frontend |
| api | http://api.website.local | 80 | API gateway |
| auth gRPC | localhost | 4001 | Kreya testing |
| cms gRPC | localhost | 4002 | Kreya testing |
| telegram gRPC | localhost | 4003 | Kreya testing |
| payment gRPC | localhost | 4004 | Kreya testing |
| edgedb | localhost | 5656 | gel CLI |
| minio console | localhost | 9001 | Storage profile |
| meilisearch | localhost | 7700 | Storage profile |

## Kreya / gRPC testing

Ports 4001-4004 are bound to 127.0.0.1 (not0.0.0.0) for Kreya access:
- auth:127.0.0.1:4001
- cms: 127.0.0.1:4002
- telegram: 127.0.0.1:4003
- payment: 127.0.0.1:4004

Import proto files from `libs/proto/src/` into Kreya.

## EdgeDB

5 databases: auth, api, cms, telegram, payment

Connect with gel CLI:
```bash
docker compose exec edgedb gel database list
docker compose exec edgedb gel -d auth
```


## Profiles

Default: `docker compose up` (10 core services)
With storage: `docker compose --profile storage up`


## Troubleshooting

### Port conflicts
If a port is already in use, check: `docker ps` and `ss -tlnp | grep <port>`


### /etc/hosts not working
On macOS: use Safari instead of Chrome for .local domains
On Linux: verify /etc/hosts has no trailing spaces

### WSL2 paths
If running on Windows WSL2, use absolute paths in docker-compose volumes or run from WSL2 terminal.

### First-run EdgeDB errors
If edgedb fails to start on first run, remove the volume:
```bash
docker compose down -v
docker compose up
```


### Hot reload not working
For macOS Docker Desktop, ensure CHOKIDAR_USEPOLLING=true is set in compose.


## Differences from infra/development

| Feature | infra/local | infra/development |
|---------|-------------|------------------|
| Hot reload | Yes (volume mounts) | No (production images) |
| .local domains | Yes | No (.com domains) |
| EdgeDB branches | 5 (auth,api,cms,telegram,payment) | 4 (no payment) |
| Storage profile | minio + meilisearch | Full storage stack |
| gRPC ports |4001-4004 exposed | Not exposed |
