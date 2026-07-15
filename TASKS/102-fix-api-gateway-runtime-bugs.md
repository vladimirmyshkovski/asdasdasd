# Task #102: Fix api-gateway runtime bugs surfaced by PR #66 CI

**Status**: In Progress (PR opened on `feature/fix-infra-runtime-bugs`)
**Branch**: `fix/infra-runtime-bugs`
**Predecessors**: Task #99 (PR #67 — CI infra) + Task #100 (PR #68 — Dockerfile) + Task #101 (PR #69 — libs/gql).

---

## Discovered during PR #66 CI verification

When PR #66 was rebased onto current develop and the full `dev.yml` pipeline ran end-to-end (matrix 6/6 PASS → e2e starts), three pre-existing runtime bugs surfaced that had been hidden by the previously failing build-matrix (outdated `latest` image).

### Bug 1 — `infra/ci/Makefile` ignored `TAG` env var

**Symptom:** `make -C infra/ci up` succeeded but api-gateway failed `/health` check (30 attempts, exit 2).

**Root cause:** Makefile defined and forwarded three separate variables (`AUTH_TAG`, `API_TAG`, `EDGEDB_TAG`) to `docker compose up`. But `infra/ci/docker-compose.yml` reads a single `TAG` variable (`image: ghcr.io/.../{api-gateway,auth-service,cms-service}:${TAG:-latest}`). The Makefile silently used `latest`, masking the PR-source image flow from Tasks #99/#100/#101.

**Fix:** Collapse Makefile to single `TAG` variable matching compose contract.

### Bug 2 — `MetricsModule` APP_INTERCEPTOR dep injection

**Symptom:** `api-gateway` crashed with `UnknownDependenciesException: Nest can't resolve dependencies of the HttpMetricsInterceptor (?, PROM_METRIC_KVADS_HTTP_REQUEST_DURATION_SECONDS)`.

**Root cause:** `APP_INTERCEPTOR` was registered in `AppModule`, but its injected deps (the `@willsoto/nestjs-prometheus` providers via `@InjectMetric`) live in `MetricsModule`. APP_INTERCEPTOR is resolved at the root scope — `@Global()` alone doesn't bring the providers into the right look-up scope for global providers.

**Fix:** Move `APP_INTERCEPTOR` registration into `MetricsModule` (using `useExisting` for the single shared instance). Interceptor and its deps now live in the same module.

### Bug 3 — `PermissionGuard` couldn't resolve `ORGANIZATION_SERVICE_NAME`

**Symptom:** `UnknownDependenciesException: Nest can't resolve dependencies of the PermissionGuard (?, Reflector)` (interpreted by Nest as "OrganizationService at index [0] is available in the MemberModule").

**Root cause:** `PermissionGuard` (used via `@UseGuards` in 7 controllers/resolvers across auth and CMS modules) injects `@Inject(ORGANIZATION_SERVICE_NAME)`. That gRPC client was registered only inside `OrganizationModule` (non-@Global), so it was invisible from other modules — and `@UseGuards` instantiates the guard at the controller's scope, not at OrganizationModule's.

**Fix:** Added `AuthGrpcClientsModule` (tiny `@Global()` module that registers `ORGANIZATION_SERVICE_CLIENT_OPTIONS` via `ClientsModule`). Imported once in `AppModule`. Client now globally available; PermissionGuard can resolve from any scope.

## Scope IN

- `infra/ci/Makefile` — collapse to single `TAG` variable
- `apps/backend/api-gateway/src/common/prometheus/metrics.module.ts` — register APP_INTERCEPTOR here
- `apps/backend/api-gateway/src/app.module.ts` — drop APP_INTERCEPTOR provider + import AuthGrpcClientsModule
- `apps/backend/api-gateway/src/auth/auth-grpc-clients.module.ts` (NEW) — `@Global()` helper for auth gRPC clients

## Scope OUT

- DTO decorators work (PR #66's actual purpose) — stays on `fix/97-e2e-dto-decorators`
- `freshApiKey` test isolation — deferred
