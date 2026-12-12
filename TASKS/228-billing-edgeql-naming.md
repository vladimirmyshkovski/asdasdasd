# Task #228: billing-service §12 — camelCase EdgeQL parameters

**Status**: In Progress
**Branch**: `feature/228-billing-edgeql-naming`
**Source**: `docs/PRODUCTION_READINESS.json` → billing-service `t3_backlog`
("§12 EdgeQL parameter naming convention refactor ($organization_id ->
$organizationId)"); `docs/AGENT_RULES.md` Rule 8.

---

## Problem

The billing-service EdgeQL queries used snake_case parameters
(`$organization_id`, `$amount_cents`, `$np_invoice_id`, …) while every schema
property and TypeScript field is camelCase. The mismatch leaked into the
generated query args and the DB providers, and broke the project-wide naming
rule for `.edgeql` files.

## Decision

Rename **every** snake_case EdgeQL parameter, not only `$organization_id`:
`$organizationId`, `$amountCents`, `$balancesJson`, `$currencyCode`,
`$currentBalanceCents`, `$escrowAmountCents`, `$executorId`, `$expiresAt`,
`$npInvoiceId`, `$npPaymentUrl`, `$planId`, `$platformFeeCents`,
`$resourceType`, `$resultJson`, `$taskId`, `$taskType`, `$transactionType`.

The committed `edgeql/queries.{js,d.ts}` are patched in the same pass: they
embed the query text and the argument keys, and a full regeneration against the
current Gel version rewrites thousands of unrelated lines.

## Changes

- 11 `dbqueries/**/*.edgeql` files — parameters renamed.
- `edgeql/queries.js` — embedded query text renamed.
- `edgeql/queries.d.ts` — argument keys renamed.
- `src/{invoice,wallet,ledger}/providers/db.provider.ts` — call sites pass the
  camelCase keys.

## Non-goals

- Any query or schema semantics; this is a rename only.
- The billing-service re-audit (the 2026-08-06 audit is stale).

## Validation

- `pnpm --filter @kvads/billing-service test` — 1 suite / 4 tests
- `pnpm --filter @kvads/billing-service lint` / `build` — green
- `pnpm readiness:check:ci` — no regressions
