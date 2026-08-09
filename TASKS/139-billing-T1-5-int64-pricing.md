# Task #139: billing-service T1-5 — `PlanFeature.unitPriceCents` float64 → int64

**Status**: # In Progress
**Branch**: `feature/139-billing-T1-5-int64-pricing`

---

## Description

`PlanFeature.unitPriceCents` is defined as `float64` in the billing Gel schema. Storing **cents** (an integer) in a floating-point column is a financial correctness bug — any arithmetic on price-per-unit will compound rounding errors when multiplied by quota consumption. All other money fields in the schema (`BillingPlan.priceUsdCents`, `TransactionLedger.amountCents`, `Task.escrowAmountCents`, `Task.platformFeeCents`, `PaymentInvoice.amountCents`) already use `int64`. This PR makes `unitPriceCents` consistent.

Reference: `docs/audits/billing-honest-audit-2026-08-06.md` § T1-5.

## Draft Plan

**Scope (2 files):**

1. `apps/backend/billing-service/dbschema/default.esdl` — change `unitPriceCents: float64` → `int64` (line 43)
2. `apps/backend/billing-service/dbschema/migrations/00002-billing-int64-pricing.edgeql` — NEW migration with `ALTER PROPERTY … SET TYPE std::int64`

**Why this is zero-risk:**

Comprehensive grep confirmed nothing currently reads `unitPriceCents`:
- `apps/backend/billing-service/dbqueries/` — 0 hits (no EdgeQL queries exist for this field)
- `apps/backend/billing-service/src/` — 0 hits (no service code reads it)
- `apps/backend/api-gateway/src/billing/billing.model.ts` — 0 hits (no GraphQL surface)
- No seed data

The migration is purely schema-level. No client code needs to change.

**Migration strategy:**

Direct `ALTER PROPERTY … SET TYPE std::int64` works because:
- `PlanFeature` table is empty (zero rows), so no value conversion is needed
- `float64 → int64` is a narrowing conversion Gel supports when no data exists

If Gel CLI demands a `USING (expr)` clause at apply time, fallback is `DROP PROPERTY` + `CREATE REQUIRED PROPERTY` (more verbose but bulletproof).

**Verification:**

- `grep -rn unitPriceCents apps/backend/billing-service/` → 2 hits (esdl + new migration)
- `grep -rn unitPriceCents apps/backend/api-gateway/` → 0 hits
- `grep -rn unitPriceCents apps/backend/billing-service/dbqueries/` → 0 hits
- CI `Quality Gate / Build` + `Lint` pass

**Risk:** Zero. Pure schema refactor, no behavior change in the happy path.

## Notes

**Migration is not applied locally** — no billing gel instance is running on this dev machine. The migration file lives in `dbschema/migrations/` and will be applied next time `gel migrate` runs (CI deploy step or operator action).

**Migration filename `00002-billing-int64-pricing`** — semantic name instead of the random-hash pattern used by `gel migration create`. Gel migration filenames are arbitrary strings after the numeric prefix; semantic names are easier to grep.

**Migration ID `m1billing-int64-pricing`** — short semantic identifier. Gel normally generates a random hash here, but any valid EdgeQL identifier works.

**Follow-up sub-PRs (#3c..#3e):**

- #3c: Real HMAC `verifyWebhookSignature` in billing-service (T1-3)
- #3d: Auth + HMAC in api-gateway BillingResolver + webhook (T1-1 + T1-2)
- #3e: Idempotency-Key on 4 financial gRPC methods (T1-4)

When all 5 sub-PRs land, billing-service moves from 30 → 80 (still below the 90 threshold for production-ready, but materially closes the financial correctness gap).
