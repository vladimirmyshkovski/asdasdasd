# Task #208: auth-service §16 — gRPC deadlines and infra status codes

**Status**: Done
**Branch**: `feature/208-auth-grpc-deadlines` (merged PR #252, squash `bd0ea05d8`)
**Source**: `docs/PRODUCTION_READINESS.json` → auth-service `t3_backlog` (§16, 2 points); `docs/audits/auth-service-readiness-reaudit-2026-12-09-hardening.md` §16.

---

## Problem

§16 scored 4/6: `GlobalRpcExceptionFilter` maps unhandled errors to `INTERNAL`,
but two gaps remain:

1. **No deadlines.** api-gateway calls auth-service without a gRPC deadline, so
   a stuck auth RPC hangs the gateway request forever. The service also ignores
   the incoming deadline, so it keeps working on a call the client already
   abandoned.
2. **No per-handler status codes.** Infrastructure failures are returned as
   `UNRECOGNIZED` / `INTERNAL` envelopes (14 sites), indistinguishable from a
   business error to the client, and the gateway maps them to 502/500 through
   per-domain helpers.

Business errors keep the documented envelope convention
(`docs/AGENT_IMPLEMENTATION_GUIDE.md` → "REST Response Convention": gRPC has no
status codes, so proto responses are `oneof { success; error }`). This task
converts the **infrastructure** failure paths only.

## Scope

### auth-service

- `src/common/rpc-error.ts` — `rpcError(message, code)` helper (same contract as
  `telegram-service/src/common/rpc-error.ts`: `RpcException` with `message` set).
- Convert the 14 `UNRECOGNIZED` / `INTERNAL` envelope returns in
  `organization.service.ts`, `apikey.service.ts`, `auth.service.ts` to
  `throw rpcError(..., status.INTERNAL)` after the existing log line.
- `src/common/interceptors/grpc-deadline.interceptor.ts` — global interceptor:
  reads `call.getDeadline()` from the gRPC context, rejects an already-expired
  call and races the handler against the remaining time with
  `DEADLINE_EXCEEDED`. Registered in `main.ts`.
- Unit specs: interceptor (no deadline, expired, exceeded, in time) + update the
  organization spec that asserted the `UNRECOGNIZED` envelope.

### api-gateway

- `src/common/grpc/with-grpc-deadline.helper.ts` — proxy that appends
  `new Metadata()` + `{ deadline }` to every call, because Nest's gRPC client
  spreads positional args before its callback. Deadline from
  `GRPC_CALL_DEADLINE_MS`, default 10 s.
- Applied to the 9 auth gRPC clients: account, organization, team, member,
  customrole, invitation, apikey (service + guard client), and
  `PermissionGuard`'s organization client.
- Unit spec for the proxy (appends metadata + deadline, passes other
  properties through).

### Docs

- `docs/auth/grpc/README.md` — deadline contract + infra error model.
- Readiness JSON/MD — §16 item closed, next_steps updated.

## Acceptance

- [x] `pnpm --filter @kvads/auth-service lint/build/test` — green (9 suites, 36 tests)
- [x] `pnpm --filter @kvads/api-gateway lint/build/test` — green (3 tests)
- [x] targeted e2e (`multi-tenant`, `invitation`, `auth-guard`) — 32/32
- [x] full `pnpm test:e2e` in the local stack — 24 suites, 303 passed, 1 skipped
- [x] no `UNRECOGNIZED` / `*_INTERNAL` envelope returns left in auth-service
      domain services (`grep` → 0)
- [x] live gRPC probe: `call.getDeadline()` is visible to the interceptor
      (`argc: 3`); a doomed call returns gRPC `INTERNAL` instead of an envelope

## Notes

The audit counted "14 sites"; the team/member/customrole/invitation services use
`*_INTERNAL` code names, so the real total was 39 across all seven domains. All
converted. Business errors keep the documented envelope convention.
