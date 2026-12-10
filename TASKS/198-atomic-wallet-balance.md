# Task #198: billing-service — atomic wallet balance updates

**Status**: Done — merged in PR #242
**Branch**: `feature/198-atomic-wallet-balance`
**Source**: T3 `§12 row-level lock on invoice during credit` in
[`docs/PRODUCTION_READINESS.json`](../docs/PRODUCTION_READINESS.json)

---

## Problem

`markInvoicePaid` already stops a replayed webhook from crediting the same
invoice twice, but the balance itself was updated with a read-modify-write:
parse `balancesJson`, add, `UPDATE`. Two webhooks for **different** invoices of
one organization, arriving together, both read the same balance and the second
write drops the first credit (lost update). The same pattern was used by
`checkAndConsumeResource` and `lockEscrowFunds`, where it can overspend a
balance instead of losing a credit.

## Scope

1. `WalletDatabaseProvider.applyBalanceDelta(organizationId, resourceType,
   deltaCents)` — one method that reads, applies the delta, rejects a negative
   result and writes the new JSON **inside `client.transaction()`**. Gel runs
   the transaction serially and the JS client retries it on a serialization
   conflict, so concurrent writers to one wallet serialize instead of
   overwriting each other. It creates the wallet when missing.
2. `invoice.service.ts` — credit through `applyBalanceDelta`, ledger
   `currentBalanceCents` comes from the returned balance.
3. `wallet.service.ts` — debit (`checkAndConsumeResource`) and
   `lockEscrowFunds` use the same method; the existing `insufficient` /
   `wallet_unavailable` messages are preserved.
4. Tests — provider-level tests with a fake transaction (credit merge,
   below-zero refusal, wallet creation, unavailable wallet) and updated
   service tests asserting the delta call and ledger balance.
5. Readiness — drop the fixed T3 entry from the JSON and the Markdown mirror.

## Acceptance

- [x] `pnpm --filter @kvads/billing-service test:e2e` — 6 suites / 28 tests
- [x] `pnpm --filter @kvads/billing-service test` — 4 tests
- [x] `pnpm --filter @kvads/billing-service lint` / `build` — green
- [x] `node scripts/readiness-check.js` — no regressions

## Notes

- `balancesJson` is a `str` column, so EdgeQL cannot increment a key in one
  statement; the transaction + automatic retry is the supported mechanism.
- Known limit (documented in the provider): `organizationId` still has no
  unique constraint, so two concurrent *first* credits can create two wallets.
  Fixing that is a schema change + migration, out of scope while billing is WIP.
- `lockEscrowFunds` still returns `locked: true` on insufficient funds — the
  pre-existing service-level limitation, unchanged here.

## Result

Merged in PR #242. All wallet balance writes (invoice credit, resource
debit, escrow lock) go through `WalletDatabaseProvider.applyBalanceDelta`,
which applies the delta inside a Gel transaction; the client retries on a
serialization conflict. The T3 row-level-lock entry is removed from
`PRODUCTION_READINESS.json`/`.md` (score unchanged at 91/100, T3 unscored).
