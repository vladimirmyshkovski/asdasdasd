# auth Honest Audit — 2026-07-28

**Scope:** `apps/backend/api-gateway/src/auth/` — full production-readiness checklist per `docs/CHECKLISTS/SERVICE_READINESS.md`.

**Method:** Grep + targeted reads across 119 src files + 1 controller (organization) + 4 services (apikey, customrole, organization, member, team) + `main.ts` bootstrap. ~45 minutes.

**Headline:** **auth is NOT 99/100. Real honest score ~82/100 and NOT production-ready due to §12 architectural patterns + §10 remaining CVEs + §2 try/catch duplication anti-pattern. Claimed 99 was "incremental +1pt per PR" without rigorous re-audit — same inflation pattern that cms "100/100" had before its honest audit dropped to 81.**

---

## Per-§ verdict (weight / claim / honest / why)

| § | Weight | Claim | Honest | Why |
|---|--------|-------|--------|-----|
| 1. Type Safety | 8 | 8 | **7** | 0 `as any` / `@ts-ignore` / `as unknown as` ✅ (cleaner than cms). Services use proto types from `@proto/auth/*` ✅. **BUT: services return proto types directly, not DTOs** (`organization.service.ts:80` returns `CreateOrganizationResponse` proto type, controller wraps in `{ success }`). Checklist 1.4 expects `XxxResponseDto`. -1 |
| 2. HTTP Infra | 6 | 6 | **4** | `correlationIdMiddleware` ✅. `get*ServiceError()` helpers exist for 5 services ✅. **BUT: every controller method wraps in try/catch with duplicated catch body** (organization.controller.ts:78-97 pattern repeats 9 times verbatim; catch logs + rethrows, adding zero value since AllExceptionsFilter would catch anyway). Checklist 2.3 explicitly says no try/catch in controllers. -2 |
| 3. Authorization | 12 | 12 | **10** | `ApiKeyGuard` on every auth controller ✅. `PermissionGuard` only on cms/migration endpoints (auth is JWT-gated, not permission-gated) ✅. 8 `@Public()` decorators, all with comments ✅. **BUT: 4 `@RequirePermission` decorators for 119 files / 7 subdomains** seems low. Need spot-check whether any admin endpoints (delete org, change role) lack permission gate that should be there. -2 |
| 4. Rate Limiting | 5 | 5 | **4** | Global `ThrottlerGuard` (100/60s) ✅. `apikey.rest.controller.ts` has `@Throttle(10/60s)` on createKey + revokeKey ✅ with justification comments. **BUT: no `@Throttle` on login/register/password-reset/sensitive endpoints** (auth has no public login endpoint, but organization/team creation could be throttled). -1 |
| 5. Security Headers | 6 | 6 | **6** | `helmet()` configured BEFORE cors (deviation from checklist, with justification comment) ✅. CORS explicit allowlist (no `*`) ✅. Body 50mb ✅. No secrets in logs (verified via grep) ✅. Full credit. |
| 6. Input Validation | 8 | 8 | **8** | All DTOs use `class-validator` ✅. `@ApiProperty` on every DTO field ✅. ValidationPipe with `whitelist: true` + `forbidNonWhitelisted: true` ✅. Full credit (spot-check). |
| 7. Error Handling | 7 | 7 | **5** | `AllExceptionsFilter` global ✅. CorrelationId in error responses ✅. HTTP metrics interceptor (global) ✅. **BUT: 0 custom `kvads_auth_*` domain metrics** — only global `kvads_*` metrics. cms got `kvads_cms_*` via PR #114 + #116; auth has no equivalent. -2 |
| 8. API Documentation | 6 | 6 | **5** | `@ApiTags` on every controller ✅. `@ApiOperation` everywhere with `summary` + `description` ✅. Swagger security schemes (`JWT-auth`, `api-key`) configured in main.ts ✅. **BUT: some `@ApiCreatedResponse`/`@ApiOkResponse` lack `type: XxxResponseDto`** (e.g., organization.controller.ts:71-73 has `@ApiCreatedResponse({ description: ... })` without `type`). -1 |
| 9. Testing | 10 | 10 | **10** | E2E tests for organization, customrole, invitation, member, team, auth-guard (saw all 6 pass in baseline 137/5/0/142) ✅. Permission negative tests ✅ (auth-guard.e2e-spec.ts). Validation negative ✅. Auth negative (no token → 401) ✅. Full credit. |
| **10. Dependencies** | **4** | **4** | **2** | **`pnpm audit` reports 3 CRITICAL + 38 HIGH + 50 MODERATE + 24 LOW** across monorepo (auth-service share needs separate audit). PR #112 addressed api-gateway path critical/high but auth-service backend may still have CVEs. -2 |
| 11. Configuration | 5 | 5 | **4** | Global Zod config schema (`src/common/configs/config.ts`) ✅. **No auth-specific config file** (`auth/<sub>/<sub>.config.ts` not found). 5 `process.env.*` refs in auth (small, low risk). -1 |
| **12. Arch Patterns** | **8** | **8** | **4** | **Major findings**: (1) `customrole.service.ts` still uses `firstValueFrom` + `try/catch` (TASKS/109 was applied to cms/order but NOT to auth/customrole — 5 sites). (2) All other services (organization, member, team, apikey) use `parseGRPCResponse` BUT every method wrapped in `try/catch` (catch only logs + rethrows — adds nothing, should delegate to AllExceptionsFilter). (3) Dead code: `const _logger = getLogger(...)` at module scope (e.g., organization.service.ts:27, member.service.ts:16, team.service.ts:27, customrole.service.ts:16) — underscore prefix suggests deprecated/unused. (4) Services return proto types directly, not DTOs (revisted §1). -4 |
| 13. Documentation | 4 | 4 | **3** | JSDoc on public methods (apikey.rest.controller, organization.controller have good JSDoc) ✅. Inline `// Reason:` comments explain design choices ✅. **BUT: NO `apps/backend/api-gateway/src/auth/AGENTS.md` exists** (only AGENTS.md is for the whole api-gateway). Per AGENTS.md protocol, every high-complexity directory (≥12 score) should have one. auth has 119 files → definitely ≥12. -1 |
| 14. Migration / BC | 6 | 6 | **6** | Recent PRs additive (no breaking changes visible in audit). `app.module.ts` registers auth via Apollo `include: [..., ApikeyModule]`. Likely full credit (deeper investigation would require frontend consumer grep). |
| 15. CI & Quality Gates | 5 | 5 | **4** | `pnpm lint` 0 errors ✅. `pnpm build` clean ✅. e2e 137/5/0/142 ✅. **`graphql-eslint` NOT enforced on `*.resolver.ts`** — same gap as cms (gap shared across all resolvers). -1 |

---

## Sum

| | |
|---|---|
| **Claimed (PRODUCTION_READINESS.md)** | 99/100 |
| **Honest audit total** | **82/100** |
| **§3 blocking TODO** | no (PermissionGuard structure intact; concern is coverage, not blocking TODO) |
| **Status per rubric** | **NOT production-ready** (≥85 required) |

Honest delta: **−17 points** from claimed 99/100:
- −4 §12 (architectural patterns: firstValueFrom, try/catch duplication, dead code, missing DTOs)
- −2 §2 (try/catch in controllers — anti-pattern per checklist)
- −2 §7 (no kvads_auth_* domain metrics)
- −2 §10 (remaining CVEs — auth-service backend untested)
- −2 §3 (missing permission gates — needs verification)
- −1 each: §1, §4, §8, §11, §13, §15

---

## Top 5 actionable gaps (ordered by impact)

1. **§12 -4pt — Architectural patterns cleanup.** (a) Migrate `customrole.service.ts` from `firstValueFrom` to `parseGRPCResponse` (5 sites, ~30 min). (b) Remove try/catch wrapping from all 4 services + 9 controllers (rely on AllExceptionsFilter instead). ~1-2 hr. (c) Delete dead `const _logger = getLogger(...)` lines (4 sites, ~5 min). Estimated: ~2 hr.

2. **§10 -2pt — `pnpm audit` for auth-service.** Audit auth-service deps separately (not just api-gateway). Run `pnpm audit --filter @kvads/auth-service` and `pnpm audit --prod`. Apply fixes via `pnpm.overrides` or manual dep upgrades per PR #112 pattern. Estimated: ~1 hr.

3. **§7 -2pt — `kvads_auth_*` domain metrics.** Add counters/histograms for auth-specific operations (login attempts, permission checks, organization creates, member role changes) similar to cms PR #114 + #116. Register in `src/common/prometheus/metrics.module.ts` with `kvads_auth_*` prefix. Estimated: ~1 hr.

4. **§2 -2pt — Remove try/catch from controllers.** Strip duplicated try/catch wrapping from organization.controller (9 sites), likely same pattern in member/team/customrole controllers. Each handler should just call service and return. Estimated: ~1 hr.

5. **§3 -2pt — Verify permission gates on admin endpoints.** Spot-check which DELETE / role-change / invitation endpoints lack `@RequirePermission`. Add missing decorators. Estimated: ~30 min.

---

## Recommended scoring decision

**Option X (recommended): Update PRODUCTION_READINESS.md auth score 99 → 82.** Add blocker notes for §12 architectural patterns + §10 CVEs + §2 try/catch anti-pattern. — +net truthfulness, −17 displayed points. Triggers TASKS/134+ for each gap batch.

**Option Y (alternative): Add "rubric progress" sub-score** like cms had before honest audit. — keeps the high score visible but obscures reality.

Recommend **X** for consistency with cms audit (already dropped cms 100 → 81, now → 88).

---

## Cross-references

- `docs/audits/cms-honest-audit-2026-07-24.md` — the same audit approach applied to cms, revealed 81/100 honest (now 88/100 after PR #121 + #124).
- `docs/CHECKLISTS/SERVICE_READINESS.md` — the 15-§ checklist used.
- `TASKS/109-unify-grpc-service-patterns.md` — the pattern that was applied to cms/order.service but NOT to auth/customrole.service.
- `KNOWN_ISSUES.md #10` — GqlThrottlerGuard decorative throttling (resolved 2026-07-28 via PR #120 + #121 + #124).