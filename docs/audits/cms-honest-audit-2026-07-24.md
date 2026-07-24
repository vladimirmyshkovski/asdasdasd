# cms Honest Audit — 2026-07-24

**Scope:** `apps/backend/api-gateway/src/cms/` — full production-readiness checklist per `docs/CHECKLISTS/SERVICE_READINESS.md`.

**Method:** Grep + targeted reads across 22 src files + 4 e2e files + 117 deps audit. ~30 minutes.

**Headline:** **cms is NOT 100/100. Real score ~81/100 and NOT production-ready due to blocking §3 gap + 3 critical CVEs in §10.**

---

## Per-§ verdict (weight / claim / honest)

| § | Weight | Claim | Honest | Why |
|---|--------|-------|--------|-----|
| 1. Type Safety | 8 | 8 | **7** | 0 `as any` / `@ts-ignore` ✅, `JwtUserPayload` typed in publication/order resolvers ✅, **BUT: 0 imports from `@kvads/proto/cms/*`** — cms uses raw protobuf types via `getXServiceClientOptions()` instead of typed proto contracts (rubric: "Используются типы из `@kvads/proto/<domain>/*`, не самописные интерфейсы"). -1 |
| 2. HTTP Infra | 6 | 6 | **5** | `wrapGrpcServiceWithMetadata` in plan/content/publication services ✅. ValidationPipe global ✅. **NO `UNRECOGNIZED_ERROR_MESSAGE` constant usage in cms** — fallback `'Unrecognized error'` strings may be inline. -1 |
| 3. **Authorization (BLOCKING)** | 12 | 12 | **11** | 22 `@RequirePermission` (cms/plan 6, content 5, publication 5, order 2), all wired with `@UseGuards(ApiKeyGuard, PermissionGuard)` or `(GqlAuthGuard, PermissionGuard)` ✅. 0 stray `@Public`. **BUT: TASKS/110 sub-PR 5 added 5 new permission enums (`CmsPostRead`, `CmsPostUpdate`, `CmsPostRestore`, `CmsPostPublish`, `CmsPostResend`) but they're NOT applied — all write operations still use `CmsPostCreate`. Migration is TODO.** -1, **BLOCKING** |
| 4. Rate Limiting | 5 | 5 | **3** | Global `ThrottlerGuard` (100/60s) ✅. 4 `@Throttle({limit: 20, ttl: 60_000})` decorators (plan create+update, content create, publication create) ⚠️ **KNOWN_ISSUES #10: decorative on GQL** (all GQL ops share `/graphql`, override key never matches). Burst test documents limitation. -2 |
| 5. Security Headers | 6 | 6 | **5** | `app.use(helmet())` ✅. CORS via env ✅. Missing: explicit CSP per-route. -1 |
| 6. Input Validation | 8 | 8 | **8** | 18 DTOs, 119 `class-validator` decorators (`@IsString`, `@IsUUID`, `@IsOptional`, `@MaxLength`, etc.), 99 `@ApiProperty`. Unknown-field rejection tested in e2e. ✅ full credit |
| 7. Error Handling | 7 | 7 | **5** | 0 try/catch in cms resolvers ✅ (delegated to AllExceptionsFilter). `CmsServiceError` thrown at backend, mapped in api-gateway helpers. 3 helpers exist (plan, content, publication), **0 for order** (TASKS/109 backlog). **0 custom `kvads_cms_*` domain metrics** — global `kvads_*` metrics only. -2 |
| 8. API Documentation | 6 | 6 | **5** | 47 swagger decorator lines (`@ApiTags`, `@ApiOperation`, `@ApiBearerAuth`, `@ApiResponse`). Missing on some endpoints per spot check. -1 |
| 9. Testing | 10 | 10 | **9** | 84 cms e2e tests (plan 30 + content 22 + publication 22 + order 10). Negative perm tests ✅ (PR #107, 8 new). Validation + auth negative tests ✅. **Throttle burst test documents limitation, not verifies throttle.** -1 |
| **10. Dependencies** | **4** | 4 | **0** | **`pnpm audit` reports 47 HIGH + 3 CRITICAL vulnerabilities** in api-gateway deps (117 total). **Major finding.** No CI gate to fail on this. -4 |
| 11. Configuration | 5 | 5 | **4** | Global Zod config schema (`src/common/configs/config.ts` — `ConfigSchema = z.object({...})`) ✅. **No cms-specific config file** (`cms/<sub>/<sub>.config.ts` not found). 5 `process.env.*` refs in cms (small, low risk). -1 |
| 12. Arch Patterns | 8 | 8 | **7** | 23 `parseGRPCResponse` usages ✅. All 4 services delegate to gRPC ✅, no business in resolvers ✅. **order.service.ts still uses `firstValueFrom` (legacy pattern)** — TASKS/109 backlog explicitly defers this. -1 |
| 13. Documentation | 4 | 4 | **3** | `cms/AGENTS.md` + 4 subdomain stubs (plan/content/publication/order) ✅. **Only 25 JSDoc blocks across all cms files** — low coverage (most resolvers lack `@description`). -1 |
| 14. Migration / BC | 6 | 6 | **5** | Recent PRs additive (no HTTP-method changes, no response-shape breaks). 0 `@Deprecated` markers (none needed since no breaking changes). **Not verified:** frontend consumers (apps/frontend/app) — would need a `grep` to confirm no orphaned queries. -1 |
| 15. CI & Quality Gates | 5 | 5 | **4** | `pnpm lint` ✅ 0 errors. `pnpm build` ✅ exit 0. e2e 124/5/0 ✅. Lockfile sync ✅. **`graphql-eslint` NOT enforced on `*.resolver.ts`** — gap (config would need `parser: "@graphql-eslint/eslint-plugin"` per file). -1 |

---

## Sum

| | |
|---|---|
| **Claimed (PRODUCTION_READINESS.md)** | 100/100 |
| **Honest audit total** | **81/100** |
| **§3 blocking TODO** | yes — migration to 5 new permission enums (TASKS/110 sub-PR 5 added, not applied) |
| **Status per rubric** | **NOT production-ready** (≥85 required AND no §3 TODOs) |

Honest delta: **−19 points** from claimed 100/100:
- −4 §10 (3 critical CVEs — biggest single gap)
- −2 §4 (decorative throttling per #10)
- −2 §7 (no order helper, no domain metrics)
- −1 each: §1, §2, §3 (TODO), §5, §8, §9, §11, §12, §13, §14, §15

---

## Top 5 actionable gaps (ordered by impact)

1. **`pnpm audit` — 47 high + 3 critical CVEs (§10).** Real prod blocker. Most are likely transitive; need `pnpm audit --fix` or manual dep upgrades. Estimated: ~1h, possibly bumps many transitive versions.

2. **§3 Blocking — apply new permission enums.** TASKS/110 sub-PR 5 added `CmsPostRead`, `CmsPostUpdate`, etc. but cms code still uses `CmsPostCreate` for everything. Required to unblock the §3 production-ready gate. Estimated: ~3-4h (1 file per guard, ~22 sites).

3. **§4 GqlThrottlerGuard (§4 + KNOWN_ISSUES #10).** Either fix the throttler to actually work for GQL (~50-100 LOC, custom guard reading `Info.operation`), or revert PR #106 (−2pt honest). Decision needed.

4. **order.service.ts still on `firstValueFrom` (§12, TASKS/109 backlog).** Refactor to `parseGRPCResponse` ~1h.

5. **`graphql-eslint` not enforced on resolvers (§15).** Add `parser` block to `.eslintrc` for `*.resolver.ts` files. ~30min.

---

## Recommended scoring decision

**Option X (recommended): Update PRODUCTION_READINESS.md cms score 100 → 81.** Add blocker note about §3 (TODO) so the "production-ready" label is honest. — +net truthfulness, −19 displayed points.

**Option Y (alternative): Add a "rubric progress" sub-score.** Show 100/100 for §s explicitly audited + completion notes for §s not yet audited. — keeps the high score visible, requires UI/CI work to render.

Recommend **X** unless there's a scoring requirement to keep the visible number ≥95 (then Y).
