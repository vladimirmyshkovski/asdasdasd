# Task #224: cms-service §18 — F21 payment self-loop (treasury account)

**Status**: In Progress
**Branch**: `feature/224-cms-payment-treasury`
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog` §18
("Resolve F21 payment from == to (product decision)");
`docs/audits/cms-service-reaudit-2026-12-10.md` row 18; TASKS/91 (F21
investigation).

---

## Problem

`getBalanceByAccount` in payment-service is `sum(to == account) - sum(from == account)`.
The order flow created `createPaymentOperation({ from: organizationId, to: organizationId })`,
so the operation counted on both sides and cancelled itself out: the balance
never dropped and every joins/emojis order was effectively free.

The emoji execution path wrote **two** such self-loops (`org → org` and
`app.organizationId → app.organizationId`), so the app owner never received
anything either.

## Decision (product, confirmed 2026-12-12)

- Platform-priced orders (joins, emojis) credit the **platform treasury**
  account, configured as `PLATFORM_TREASURY_ACCOUNT_ID` (uuid). The payer's
  balance drops, the platform gets income.
- Emoji **execution** pays the **app owner** directly
  (`org → app.organizationId`), replacing the two self-loops with one real
  transfer.

## Changes

- `order/payment/treasury.ts` — `resolveTreasuryAccountId(env = process.env)`;
  throws when the env is missing or blank instead of silently falling back to a
  self-loop. Called at the top of both order-creation methods, before any
  payment RPC.
- `order/order.service.ts` — `to: treasuryAccountId` for joins and emojis
  creation; execution creates a single `org → app.organizationId` operation.
- `infra/test` + `infra/ci` compose — fixed treasury uuid for the cms service.
- Unit spec for the resolver (configured / missing / blank).

## Non-goals

- payment-service (`gateway.scheduler.ts` has the same self-loop on invoice
  confirmation) — service is WIP and out of scope by project rule.
- Idempotency keys for order creation — separate §19 task.
- Views orders never charged at all (`createPublicationViewsOrder` writes no
  payment operation); unchanged, needs a product decision.

## Validation

- `pnpm --filter @kvads/cms-service test` — 15 suites / 64 tests
- `pnpm --filter @kvads/cms-service lint` — 0 errors (1 pre-existing warning)
- `pnpm --filter @kvads/cms-service build` — green
- `pnpm readiness:check:ci` — no regressions
