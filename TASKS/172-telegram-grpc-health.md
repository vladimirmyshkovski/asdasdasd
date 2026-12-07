# Task #172: Telegram-service gRPC health check

**Status**: In Progress
**Branch**: `feat/172-telegram-grpc-health`
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §2

---

## Description

telegram-service exposed only domain RPCs; k8s/grpc-health-probe had no
`grpc.health.v1.Health/Check`. Add the standard health service.

## Changes

- `proto/health.proto` — standard `grpc.health.v1.Health` (`Check` + `Watch`).
- `HealthController` with `@GrpcMethod('Health','Check')` → `{ status: 1 }` (SERVING).
- `main.ts`: package list `['telegram','grpc.health.v1']`, health proto in `protoPath`.
- Dockerfile runner copies `proto/` next to `dist/`.
- Unit test for `Check`.

## Acceptance

- telegram-service boots with the health service registered.
- `pnpm --filter @kvads/telegram-service test` → 9 suites / 32 tests.
- Build/lint/e2e green.
- `grpc-health-probe -addr=telegram:4003` can call Check.

## Notes

- `Watch` is declared but not implemented (probes use Check); implement if streaming
  health is needed.
