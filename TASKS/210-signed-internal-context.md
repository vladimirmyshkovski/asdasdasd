# Task #210: auth-service — signed internal context for org-scoped gRPC RPCs

**Status**: Done
**Branch**: `feature/210-signed-internal-context` (merged PR #254, squash `8404fd781`)
**Source**: `docs/PRODUCTION_READINESS.json` → auth-service `t3_backlog` §3; `docs/audits/auth-service-readiness-reaudit-2026-12-09-hardening.md` §3.

---

## Problem

auth-service is an internal, trusted-hop service: it reads `organizationId` from
the request payload and does not authenticate the caller. The gateway is the
authorization point, but nothing prevents a caller that can reach `:4001` from
claiming another tenant's `organizationId`. The audit offered "service-level
authorization for mutating RPCs (or signed internal context)"; dedicated
`OrgUpdate`/`OrgDelete`/`ApiKeyManage` permissions landed in #203, the signature
is the missing half.

## Scope

- `@kvads/common-module` → `lib/security/internal-context.ts`:
  - `INTERNAL_CONTEXT_HEADER = 'x-internal-context'`;
  - `signInternalContext(organizationId, secret, now?)` → `body.signature`,
    body is base64url(JSON `{ organizationId, exp }`), HMAC-SHA256, TTL 60 s;
  - `verifyInternalContext(token, secret, now?)` → payload or `null`
    (constant-time compare, expiry with 30 s clock skew);
  - unit spec (round-trip, tampered body/signature, expired, wrong secret).
- api-gateway → `withGrpcDeadline` (the wrapper on all nine auth clients) also
  appends `x-internal-context` signed over the `organizationId` the gateway
  authorized and is about to send. Nothing is signed when the request has no
  org, or when `INTERNAL_CONTEXT_SECRET` is unset (dev).
- auth-service → `InternalContextInterceptor`:
  - a request that carries a non-empty `organizationId` must present a valid
    token, otherwise `PERMISSION_DENIED`;
  - the token's `organizationId` overwrites the payload value (defense in
    depth against tampering);
  - a present-but-invalid token is rejected for every RPC;
  - requests without an org (account, login, health, invitation-by-token) are
    unchanged.
- Config: `INTERNAL_CONTEXT_SECRET` in `infra/test` + `infra/ci` compose (api
  and auth), `.env.example` entries. Both services throw at boot in
  `NODE_ENV=production` when it is missing; auth logs a warning and disables
  enforcement outside production when unset (local dev keeps working).
- Docs: `docs/auth/grpc/README.md` tenant contract, readiness JSON/MD,
  auth-service AGENTS.md config note.

## Acceptance

- [x] `pnpm --filter @kvads/common-module lint/build` — green
- [x] `pnpm --filter @kvads/auth-service lint/build/test` — green
- [x] `pnpm --filter @kvads/api-gateway lint/build/test` — green
- [x] targeted auth e2e (`multi-tenant`, `invitation`, `auth-guard`, `apikey`,
      `customrole`) green with the secret configured
- [x] full `pnpm test:e2e` — green (25 suites, 310 passed)
- [x] a raw gRPC call with an org and no signature is rejected with
      `PERMISSION_DENIED`; the gateway path still succeeds
- [x] no auth/payload contract change for callers that carry no org

## Notes

- The auth production image needed two fixes found by CI: pre-build
  `@kvads/common-module` (it compiled against the committed `dist`, which does
  not contain the new module) and declare it as a runtime dependency — only
  then does `pnpm deploy --prod` ship it.
- The signature is appended by the existing `withGrpcDeadline` wrapper, so no
  auth call site changed. A call site that appends its own `Metadata` would
  need merging instead; none do today.
- Secret rotation restarts both sides together; the 60 s TTL bounds the window
  in which the old secret still verifies.
