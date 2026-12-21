# Task #173: Billing-service migration chain repair

**Status**: Done
**Branch**: `feature/173-billing-migrations`
**Source**: prerequisite for billing resolver negative e2e (`docs/PRODUCTION_READINESS.json` §9)

---

## Description

Billing-service migration chain is not applyable: `00002` and `00003` both point
`ONTO m1zkay2`, `00004` points `ONTO m1billing-int64-pricing`, and hashes
`m1billing-*` are hand-written, not Gel hashes. `gel migrate` on an empty database
fails immediately.

`00005-billing-audit-log-m1nipcw.edgeql` is a valid generated migration:
`m1nipcw76... ONTO m1zkay22...`, and its hash matches the final ESDL state.

## Changes

- Deleted bogus `00002-billing-int64-pricing.edgeql`,
  `00003-billing-idempotency-key.edgeql`, `00004-billing-plan-period.edgeql`.
- Renamed `00005-billing-audit-log-m1nipcw.edgeql` → `00002-billing-audit-log-m1nipcw.edgeql`
  (content unchanged).
- Resulting chain: `00001-m1zkay2` → `00002-m1nipcw`.

## Acceptance

- `gel migrate` on an empty database applies both migrations.
- `gel migration status` → `Database is up to date. Last migration: m1nipcw76...`.
- Final schema is unchanged (hash matches the previously committed `00005`).

## Done

Merged in PR #215 → `840b641e5` (2026-12-07).

- 2026-12-07: clean-DB migrate verified locally (`billing_repo`); status up to date.
