# Task #211: auth-service §7 — RPC failure metrics, Sentry capture, correlation id

**Status**: Done
**Branch**: `feature/211-auth-rpc-observability` (merged as `b5658fabf`, PR #255, 2026-12-12)
**Source**: `docs/PRODUCTION_READINESS.json` → auth-service `t3_backlog` §7; `docs/audits/auth-service-readiness-reaudit-2026-12-09-hardening.md` §7.

---

## Problem

auth-service answers RPCs with no observability of its own. The gateway records
`kvads_auth_operations_total` from outside, but a failure that the service
handles internally (an unhandled `Error` mapped to `INTERNAL`, a
`DEADLINE_EXCEEDED`, the new `PERMISSION_DENIED` for an unsigned org RPC) is
invisible unless someone reads container logs. Those logs also have no request
id, so a gateway error cannot be matched to the auth-side cause.

## Scope

- `prom-client` in auth-service:
  - `kvads_auth_service_rpc_total{method,result}` counter, labels
    `result=success|error`; default labels `service=auth-service`, `app=kvads`;
  - an opt-in HTTP metrics endpoint on `AUTH_METRICS_PORT` serving the default
    registry (`/metrics`, 404 elsewhere); unset port = no listener.
- `RpcMetricsInterceptor` (global): counts every RPC by handler name and
  success/error.
- `GlobalRpcExceptionFilter`:
  - captures unexpected errors (`Error` and `RpcException` with `INTERNAL`)
    via `captureException` from `@kvads/sentry-module`, tagged with the
    request id;
  - prefixes error logs with `x-request-id`.
- api-gateway: the `withGrpcDeadline` wrapper also forwards the ALS
  correlation id as `x-request-id`, so auth logs join the gateway request.
- Config/docs: `AUTH_METRICS_PORT` in local compose + `.env.example`;
  gRPC README observability note; auth AGENTS.md; readiness JSON/MD.

## Acceptance

- [x] `prom-client` counter exported on `AUTH_METRICS_PORT`; success and error
      RPCs increment the right `result`
- [x] gateway RPCs reach auth with `x-request-id`; auth error logs show it
- [x] an unexpected error reaches `captureException` (no-op without DSN)
- [x] `pnpm --filter @kvads/auth-service lint/build/test` — green
- [x] `pnpm --filter @kvads/api-gateway lint/build/test` — green
- [x] targeted auth e2e green in the local stack
