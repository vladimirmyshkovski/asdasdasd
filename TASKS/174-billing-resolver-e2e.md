# Task #174: Billing resolver e2e + billing-service runtime wiring

**Status**: Done
**Branch**: `feature/174-billing-resolver-e2e` (PR #216)
**Source**: `docs/audits/billing-gateway-readiness-reaudit-2026-12-06.md` §9; `docs/audits/billing-honest-audit-2026-08-06.md`

---

## Description

The billing-gateway audit gap is §9: resolver operations have no
auth/permission/validation negative tests and no happy-path resolver coverage.
Only the NowPayments webhook has e2e cases.

While preparing a full-stack billing e2e, two runtime blockers surfaced:

1. `billing-service` cannot boot. Domain modules import the bare `GelModule`
   (which has no providers), and `AppModule` registers
   `GelModule.register({ database })` — a plain object — as `GEL_CLIENT`.
   `GelService.onModuleInit()` calls `client.ensureConnected()`, so the service
   fails on DI/init before serving any gRPC request.
2. api-gateway billing clients hardcode `localhost:4005` and ignore
   `BILLING_SERVICE_URL`, so a separate billing container is unreachable.

A full-stack GraphQL e2e also requires a real Gel Auth client token:
`GqlAuthGuard` calls auth-service `getCurrentAccount`, which resolves
`ext::auth::ClientTokenIdentity`; the `signAs()` JWT helper used by REST tests
is not accepted by that global. Resolver guards are therefore exercised
in-process with real `GqlAuthGuard`/`PermissionGuard` and mocked gRPC clients —
the same pattern as `nowpayments-webhook.e2e-spec.ts`.

## Changes

- Add `test/billing/billing-resolver.e2e-spec.ts`: real GraphQL module, real
  JWT auth + permission guards, mocked wallet/ledger/plan/invoice clients.
  Covers 401 (missing/invalid/expired token), 403 (role without the required
  `Billing*` permission, including deposit-without-withdraw), GraphQL
  validation errors, and happy paths for all 7 resolver operations.
- Add `billing-service/src/clients.ts` exporting `gelClient = createClient()`.
- Register `GelModule.register(gelClient)` in every billing domain module;
  remove the plain-object registration from `AppModule`.
- `main.ts`: `NestFactory.createMicroservice()` (`app.listen()`) instead of
  `NestFactory.create()` + `connectMicroservice`; the production image has no
  HTTP adapter (`@nestjs/platform-express`).
- Add `billing-service/test/app-wiring.e2e-spec.ts` compiling the real
  `AppModule` (catches missing providers).
- `client.options.ts`: billing URLs use
  `process.env.BILLING_SERVICE_URL || 'localhost:4005'`.

## Acceptance

- `pnpm --filter @kvads/billing-service test:e2e` green, including the
  AppModule wiring spec.
- `pnpm --filter api-gateway test:e2e --testPathPattern billing-resolver` green.
- `pnpm --filter api-gateway lint/build` and
  `pnpm --filter @kvads/billing-service lint/build` green.
- Readiness: billing-gateway §9 closed.

## Done (2026-12-07)

- `pnpm --filter api-gateway test:e2e -- --testPathPattern billing-resolver` →
  26/26 pass.
- `pnpm --filter @kvads/billing-service test:e2e` → 5 suites / 24 tests pass,
  including `app-wiring.e2e-spec.ts`.
- Production image built with `docker build -f apps/backend/billing-service/Dockerfile`;
  container started against a migrated `billing_repo` database and
  `WalletService/GetWallet` returned `{"entries":[]}` over gRPC.
- Lint/build clean for both packages.
- Readiness: billing-gateway **88 → 93**; billing-service unchanged at 91
  (the boot fix restores the assumed baseline).
