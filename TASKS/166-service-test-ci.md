# Task #166: Test CI coverage for billing/telegram-service

**Status**: In Progress
**Branch**: `test/166-telegram-service-tests`
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §9; billing T3 CI gap

---

## Description

Two gaps:
- `billing-service` is not in `build:sequential` or the Docker matrix (`edgeql/` is
  generated), so its tests never run in CI.
- `telegram-service` had only `config.spec.ts`; the `GlobalRpcExceptionFilter` was untested.

## Changes

- New `global-rpc-exception.filter.spec.ts` (4 cases): raw Error → INTERNAL, structured
  RpcException passthrough, string RpcException, unknown throw.
- `quality-gate.yml`: run `billing-service test` + `test:e2e` and
  `telegram-service test` after build. Billing tests are mocked and need no Gel.

## Acceptance

- `pnpm --filter @kvads/telegram-service test` → 2 suites / 7 tests.
- `pnpm --filter @kvads/billing-service test` → 4 tests.
- `pnpm --filter @kvads/billing-service test:e2e` → 23 tests.
- CI quality-gate executes both steps.
