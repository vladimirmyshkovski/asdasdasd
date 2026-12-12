# Task #226: cms-service §19 — financial idempotency for order creation

**Status**: In Progress
**Branch**: `feature/226-cms-order-idempotency`
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog` §19
("Financial idempotency keys for order creation");
`docs/audits/cms-service-reaudit-2026-12-10.md` row 19.

---

## Problem

Order creation had no retry contract. A client that timed out on
`CreatePublication{Joins,Emojis}Order` and retried created a second order and a
second payment operation — the payer was charged twice. The charge also ran
before the order row existed, so a failure between the two left money taken
with no order to show for it.

## Decision

- The create RPCs accept an optional client `idempotencyKey` (UUID
  recommended; uniqueness is platform-wide).
- A retried key returns the order already stored for it, before any payment
  call.
- The lookup is scoped to the caller's organization, so a key can never read
  another tenant's order.
- The order row is inserted **before** the charge. A failed charge deletes the
  row (a failed rollback is logged, the payment error still surfaces), so a
  retry cannot pick up a free order.

## Changes

- `dbschema/default.esdl` + `migrations/00016` — `idempotencyKey: str` on
  `PublicationActionOrder` with an exclusive constraint.
- `dbqueries/order/create{Joins,Emojis,Views}Order.edgeql` — write the key;
  two new queries: lookup by key (org-scoped) and delete by id (org-scoped).
- `edgeql/queries.{js,d.ts}` — regenerated functions and arg types, applied as
  a minimal patch because the full generator rewrites ~2.5k lines against the
  newer Gel version.
- `src/order/order.service.ts` — replay lookup, insert-then-charge, rollback
  helper.
- `src/order/provider/db.provider.ts` — expose the two new queries.
- `libs/proto/src/source/proto/cms/order.proto` + generated `order.pb.ts` —
  `optional string idempotencyKey` on the three create requests.
- api-gateway REST DTOs and GraphQL inputs — optional `idempotencyKey`
  (`@IsUUID`).
- Unit spec: replay, lost insert race, charge rollback, rollback failure, and
  the no-key path.

## Non-goals

- Bull publish idempotency (`postId` read → send → write is still a check, not
  a transactional claim) — the other half of audit row 19.
- payment-service — WIP and out of scope by project rule.
- Views orders are deduplicated by the key but still never charged.

## Validation

- `pnpm --filter @kvads/cms-service test` — 17 suites / 74 tests
- `pnpm --filter @kvads/cms-service lint` — 0 errors (1 pre-existing warning)
- `pnpm --filter @kvads/cms-service build` — green
- `pnpm --filter @kvads/api-gateway lint` / `build` / `test` — green
- `pnpm readiness:check:ci` — no regressions
