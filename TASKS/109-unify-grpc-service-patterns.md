# Task #109: Unify gRPC service patterns (replace `Observable + firstValueFrom` with `parseGRPCResponse`)

**Status**: 🟡 Backlog — surfaced during Task #97 cms audit (see `.omo/drafts/97-cms-api-gateway-readiness-audit.md`)
**Branch**: TBD
**Scope**: api-gateway domain services (plan, content, publication, + potentially telegram, billing, media, payment)

---

## TL;DR

`apps/backend/api-gateway/src/cms/content/content.service.ts` uses **`<service>.Observable + firstValueFrom()`** pattern while `plan.service.ts` and `publication.service.ts` use **`parseGRPCResponse()`** from common-module.

Both work, but mixed patterns in the same domain make it harder to:
- Add new domain (which pattern to copy?)
- Add `@Inject(GRPC_CLIENT)` interceptors (would need 2 paths)
- Onboard new engineers (1 documented way vs pick one)

Per `apps/backend/api-gateway/AGENTS.md`:
> gRPC client options — `parseGRPCResponse()` from `@kvads/common-module` (imported 88x here).

The convention is `parseGRPCResponse`. content.service.ts is the outlier.

---

## Sub-tasks

| # | Service | Pattern now | Action |
|---|---------|-------------|--------|
| 1 | cms/content/content.service.ts | `Observable + firstValueFrom` × 5 | Convert to `parseGRPCResponse` |
| 2 | sms.service.ts in telegram (if any) | mixed | Verify + convert |
| 3 | Other api-gateway services | `parseGRPCResponse` | Verify only |

After conversion: content.service.ts becomes 30 LOC shorter (no manual `response instanceof Observable` checks).

---

## Success Criteria

- [ ] content.service.ts uses `parseGRPCResponse` consistently
- [ ] `grep "firstValueFrom\|Observable" apps/backend/api-gateway/src/cms/content/` returns 0 hits
- [ ] `pnpm --filter @kvads/api-gateway lint` 0 errors
- [ ] `pnpm --filter @kvads/api-gateway build` clean
- [ ] No behavior change (verified via e2e)

---

## Out of scope

- Refactoring telegram-service or other backend services (they have their own gRPC server patterns)
- Performance optimization (Observable might be marginally faster for some cases — verify with benchmark)

---

## Related

- `apps/backend/api-gateway/src/cms/content/content.service.ts` — outlier file
- `apps/backend/api-gateway/src/cms/plan/plan.service.ts` — reference pattern
- `apps/backend/api-gateway/src/cms/publication/publication.service.ts` — reference pattern
- `.omo/drafts/97-cms-api-gateway-readiness-audit.md` — §12 Architectural Patterns finding
- `modules/common-module/AGENTS.md` — `parseGRPCResponse` reference
