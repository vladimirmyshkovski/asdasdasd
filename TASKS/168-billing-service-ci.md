# Task #168: Billing-service Docker build in CI

**Status**: Done
**Branch**: `build/168-billing-service-ci` (merged, PR #210, squash `d9bd2ed39`)

---

## Description

`billing-service` was the only production-ready backend service without a CI Docker build.
Its Dockerfile copies `edgeql/` (generated, gitignored) and used the wrong pnpm filter
(`billing-service` instead of `@kvads/billing-service`), so it could never build in a clean
checkout.

## Changes

- Generate `edgeql/` (1.6 MB, 102 files) and `src/app.interfaces.ts` on a temporary Gel 7.1
  instance; commit both (same policy as telegram-service's committed `edgeql/`).
- Remove `edgeql` from `apps/backend/billing-service/.gitignore`.
- Fix Dockerfile filters to `@kvads/billing-service`.
- Add `billing-service` to the Docker matrix (`build.yml` all/changed paths, `dev.yml`
  backend services). E2E still pulls only the 4 images it needs.

## Acceptance

- `billing-service` image builds in the PR Docker matrix.
- `pnpm --filter @kvads/billing-service test` + `test:e2e` stay green.
- E2E unaffected (does not pull billing image).

## Notes

- Generated files must be regenerated (`pnpm --filter @kvads/billing-service generate:edgeql`)
  after schema/query changes; document in AGENTS.

## Done (2026-12-06)

- Merged via PR #210 (squash `d9bd2ed39`); billing-service image built and e2e green.
- Found and fixed a real bug: `getIdempotencyKey` returned an object, provider read `[0]` → cache always null.
- billing-gateway readiness 87 → 88 (§15).
