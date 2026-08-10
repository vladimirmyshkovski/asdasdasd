# Task #142: billing-service T1-4 — Idempotency-Key on 4 financial gRPC methods

**Status**: # In Progress
**Branch**: `feature/142-billing-T1-4-idempotency-key`

---

## Description

All 4 gRPC financial methods on billing-service — `CheckAndConsumeResource`, `LockEscrowFunds`, `ReleaseEscrowFunds`, `CreateInvoice` — are vulnerable to double-charge / double-release / double-invoice when clients retry on network errors. There is no `Idempotency-Key` handling.

This PR adds client-provided idempotency keys to all 4 methods. The keys are cached keyed by `(organizationId, key)` so retried requests return the original response instead of side-effecting twice. T1-4 audit fix.

Reference: `docs/audits/billing-honest-audit-2026-08-06.md` § T1-4.

## Draft Plan

**Scope (15+ files):**

### Proto definitions (2 files)
1. `libs/proto/src/source/proto/billing/wallet.proto` — add `idempotency_key` field to:
   - `ResourceRequest` (field 4)
   - `EscrowRequest` (field 5)
   - `PayoutRequest` (field 5)
2. `libs/proto/src/source/proto/billing/invoice.proto` — add `idempotency_key` field to `InvoiceRequest` (field 5)

### Generated proto types (2 files, regenerated)
3. `libs/proto/src/target/billing/wallet.pb.ts`
4. `libs/proto/src/target/billing/invoice.pb.ts`

### Gel schema + migration (2 files)
5. `apps/backend/billing-service/dbschema/default.esdl` — add `IdempotencyKey` type with `(organizationId, key)` unique constraint + `responseJson` + `expiresAt`
6. `apps/backend/billing-service/dbschema/migrations/00003-billing-idempotency-key.edgeql` — NEW migration

### Idempotency module (3 files NEW)
7. `apps/backend/billing-service/src/idempotency/idempotency.module.ts`
8. `apps/backend/billing-service/src/idempotency/idempotency.service.ts` — `getCachedResponse(orgId, key)` + `storeResponse(orgId, key, response)` with 24h TTL
9. `apps/backend/billing-service/src/idempotency/providers/db.provider.ts`

### EdgeQL queries (2 files NEW)
10. `apps/backend/billing-service/dbqueries/idempotency/getIdempotencyKey.edgeql` — `filter organizationId, key, expiresAt > now()`
11. `apps/backend/billing-service/dbqueries/idempotency/createIdempotencyKey.edgeql` — insert with TTL

### Wallet module updates (3 files)
12. `wallet.service.ts` — accept optional `idempotencyKey` on 3 financial methods; check cache → process → store
13. `wallet.controller.ts` — pass `request.idempotencyKey` to service
14. `wallet.module.ts` — import `IdempotencyModule`

### Invoice module updates (3 files)
15. `invoice.service.ts` — same idempotency wrapper on `createInvoice`
16. `invoice.controller.ts` — pass `request.idempotencyKey` to service
17. `invoice.module.ts` — import `IdempotencyModule`

### api-gateway updates (4 files)
18. `billing.resolver.ts` — add `idempotencyKey: String` (nullable) arg to 4 mutations
19. `billing.service.ts` — pass through to gRPC clients
20. `wallet.client.ts` + `invoice.client.ts` — accept and forward `idempotencyKey` arg

## Idempotency semantics

```
client → GraphQL mutation(idempotencyKey: "uuid-v4", ...)
        → WalletGrpcService.checkAndConsumeResource({ ..., idempotencyKey })
        → gRPC: CheckAndConsumeResource { organization_id, resource_type, amount, idempotency_key }
        → billing-service:
            if idempotencyKey:
              cached = await idempotency.getCachedResponse(orgId, key)
              if cached: return cached (replay)
            result = await processInner(...)
            if idempotencyKey:
              await idempotency.storeResponse(orgId, key, result)
            return result
```

**Scope rules:**
- `CheckAndConsumeResource`, `LockEscrowFunds`, `CreateInvoice`: scoped by `(organizationId, idempotencyKey)` — the request carries organizationId directly
- `ReleaseEscrowFunds` (PayoutRequest): scoped by `(idempotencyKey)` only — PayoutRequest does not carry organizationId directly. UUID uniqueness by client-side generation makes cross-org collision astronomically unlikely. **Known limitation** — fixing properly requires adding `organization_id` to PayoutRequest, which is a future proto change.

**TTL:** 24h. Expired entries are filtered at lookup time via EdgeQL `expiresAt > std::datetime_current()` predicate. No cleanup job.

## Verification

- ✅ `grep -rn "idempotency_key" libs/proto/src/source/proto/billing/` → 4 hits (Resource, Escrow, Payout, Invoice)
- ✅ `grep -rn "idempotencyKey" libs/proto/src/target/billing/` → 4 hits
- ✅ `grep -rn "IdempotencyKey" apps/backend/billing-service/dbschema/default.esdl` → 5 hits (type + 2 indexes + constraint + comment)
- ✅ Migration `00003` creates `IdempotencyKey` type
- ✅ `idempotencyKey?:` arg added to 4 api-gateway mutations
- 🔄 CI `Quality Gate / Lint` + `Build` will validate

## Risk

| Concern | Mitigation |
|---------|------------|
| Existing callers don't send `idempotencyKey` — still works | Field is optional. Default behavior unchanged. |
| PayoutRequest dedup scope too loose (key only, not orgId) | Documented limitation. UUID uniqueness by construction. Future proto change. |
| Stale idempotency cache after deploy with logic changes | 24h TTL bounds the window. New versions should consider bumping the schema or invalidating. |
| IdempotencyService crash → can't cache | Lookups swallow errors and return `null` (treat as miss). Stores log warnings. Request proceeds normally — duplicate risk only if cache fails AND client retries within request window. |
| Concurrency: two simultaneous requests with same key | Both will see cache miss, both will process, both will store. Last-write-wins on store. T1-4 is best-effort, not strict serializability. Future improvement: row-level lock via `INSERT ... ON CONFLICT` or pessimistic SELECT FOR UPDATE. |

## Notes

**Esl DB codegen**: This PR adds new EdgeQL queries in `dbqueries/idempotency/`. The generated queries live in `apps/backend/billing-service/edgeql/` and are auto-generated. CI runs `pnpm generate` which regenerates them. They're NOT committed because they're in `.gitignore`.

**Why no idempotency for `ActivatePlan`?** The audit lists 4 financial methods — `ActivatePlan` is not in T1-4's scope. It's a subscription operation that is currently buggy for other reasons (see §12 of audit). Adding idempotency to it is a separate sub-PR.

**Why no idempotency for `getWallet` / `getLedger`?** Reads are already idempotent by definition. The audit explicitly excludes queries from T1-4.

**Known issue followup — EdgeQL param naming convention:**
The existing `.edgeql` files use snake_case for parameter names (e.g., `$organization_id`), which violates `docs/AGENT_IMPLEMENTATION_GUIDE.md` Layer 2 convention (camelCase required). The new idempotency queries use camelCase (`$organizationId`). Fixing the existing violations is a separate refactor tracked as a follow-up to #3.

**Follow-up sub-PRs:**

- #3c: T1-3 ✅ (PR #136)
- #3d: T1-1 + T1-2 ✅ (PR #137)
- #3e: T1-4 ← this PR
- Future: EdgeQL param naming refactor (camelCase migration across all .edgeql files)
- Future: Add `organizationId` to PayoutRequest for tighter idempotency scoping
