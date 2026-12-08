# Task #175: Telegram-service gRPC docs (§8) + multi-tenancy query review (§21)

**Status**: Done
**Branch**: `feature/175-telegram-grpc-docs-multitenancy` (PR #217)
**Source**: `docs/audits/telegram-readiness-reaudit-2026-12-06.md` §8, §21; `docs/PRODUCTION_READINESS.json` → telegram-service `t3_backlog`

---

## Description

telegram-service is at 75/100. Two T3 gaps are documentation/review items that
also hide a real tenant-safety hole:

- **§8 API Documentation (−2)**: proto files are the only API reference; there
  is no per-domain README or request/response example.
- **§21 Multi-tenancy (−1)**: 6 of 44 `dbqueries/*.edgeql` have no
  `organizationId` filter. They need a written verdict each: intentional
  (system-level) or a gap with a fix.

While reviewing the channel bulk-insert queries, one exposed path turned out to
trust a caller-supplied `appId` with no tenant check:
`POST /telegram/channels` (and the `createTelegramChannels` mutation) creates a
channel for any app UUID, including another organization's.

## Changes

- `docs/telegram/grpc/`: per-proto-domain README (7 domains + index) with RPC
  tables, tenant rules and example calls.
- `docs/telegram/MULTITENANCY_QUERY_REVIEW.md`: verdict for each of the 6
  queries, evidence for call sites, and the required invariant for inserts.
- Gateway tenant boundary: `TelegramChannelService.createTelegramChannel` now
  verifies that `appId` belongs to the caller's organization before calling the
  gRPC service; controller and resolver pass the authenticated organization.
- telegram-service: `setAdminedPublicChannels` verifies every channel `appId`
  belongs to `request.organizationId` before the bulk insert.
- e2e: cross-organization channel creation is rejected with 400
  `Telegram app not found`.

## Acceptance

- `pnpm --filter api-gateway lint/build` and
  `pnpm --filter @kvads/telegram-service lint/build` green.
- telegram-service unit tests green (including the new org-check spec).
- Gateway e2e suite green in CI (self-hosted, PR image tag).
- Readiness: telegram-service **75 → 78** (§8 +2, §21 +1).

## Done (2026-12-08)

- Merged via PR #217 (squash `f51776eec`).
- `docs/telegram/grpc/` index + 7 domain READMEs; `docs/telegram/MULTITENANCY_QUERY_REVIEW.md`.
- Gateway: `POST /telegram/channels` and the `createTelegramChannels` mutation verify
  `appId` against the JWT organization before the RPC (400 on foreign app).
- telegram-service: `SetAdminedPublicChannels` verifies every `appId` against
  `request.organizationId` before the bulk insert.
- Tests: telegram-service 33/33 unit (new `channel.service.spec.ts`); gateway e2e
  cross-org test green on self-hosted CI; lint/build green.
- Readiness: telegram-service **75 → 78**.
