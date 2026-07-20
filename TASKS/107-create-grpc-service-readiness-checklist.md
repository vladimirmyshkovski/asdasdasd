# Task #107: Create gRPC service-readiness checklist (analog of SERVICE_READINESS for backend microservices)

**Status**: 🟡 Backlog — open work per [`docs/PRODUCTION_READINESS.md`](../../docs/PRODUCTION_READINESS.md) line 62
**Branch**: TBD (`feature/107-grpc-service-readiness-checklist` from `develop`)
**Reference**: [`docs/CHECKLISTS/SERVICE_READINESS.md`](../../docs/CHECKLISTS/SERVICE_READINESS.md) for api-gateway domains

**Predecessors**: Task #96 / #102 (validate checklist works for api-gateway) — done to use as pattern
**Sibling**: Task #108 (frontend checklist)

---

## TL;DR

Create `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` — a 15-section, 100-point rubric for backend gRPC microservices (analog of SERVICE_READINESS.md for api-gateway).

Backend services currently at **—/100** in `docs/PRODUCTION_READINESS.md` "Scoreboard — backend services":
- `auth-service` not audited
- `cms-service` not audited (closed F11/F8/F15 in #93, but no audit)
- `telegram-service` not audited (largest — 186 src files)
- `payment-service` WIP (being abandoned)
- `billing-service` WIP

After this checklist exists, each service gets its own audit task (analog of #103/#104/#105).

---

## Why this checklist is different

**api-gateway rubric focuses on:**
- HTTP/REST + GQL surface
- DTO validation (class-validator)
- Swagger @ApiProperty documentation
- REST guards (ApiKeyGuard, PermissionGuard)
- GQL guards (GqlAuthGuard, PermissionGuard)

**gRPC rubric needs to focus on:**
- proto contract (types in `*.proto`, idempotency, streaming patterns)
- DB schema (`dbschema/*.esdl`)
- Error handling (CmsServiceError pattern already from #93)
- Lifecycle (`@nestjs/event-emitter` patterns already from #93)
- Bull queue usage (retries, DLQ)
- Logging (structured, correlation ID propagation)
- E2E coverage via gRPC client
- Build / generate / lint chain
- Authentication inter-service (JWT propagation?)
- Configuration via env (Zod schema)

---

## Suggested sections (15, 100 pts total)

| # | Section | Weight | Reference |
|---|---------|--------|-----------|
| 1 | Type Safety | 8 | proto types, no `as any` |
| 2 | gRPC Contract | 8 | proto schema quality: idempotency, naming, oneof |
| 3 | DB Schema (Gel/EdgeDB) | 10 | soft-delete, indexes, access policies |
| 4 | EdgeQL Queries | 8 | parameterized, no string concat |
| 5 | Error Handling | 8 | CmsServiceError pattern + boundary mapping |
| 6 | Authorization | 10 | permission checks, no auth bypass |
| 7 | Rate Limiting / Idempotency | 5 | retry budgets, idempotency keys |
| 8 | Logging & Observability | 6 | structured logs, correlationId, Sentry, metrics |
| 9 | Bull Queue Patterns | 6 | retries, DLQ, scheduled jobs |
| 10 | Dependencies | 4 | pnpm-lock sync |
| 11 | Configuration | 5 | env vars + Zod schema |
| 12 | Architectural Patterns | 10 | service decomposition, single responsibility |
| 13 | Documentation | 4 | AGENTS.md, JSDoc, inline `// Reason:` |
| 14 | Migration / Backward Compatibility | 6 | schema migrations, proto versioning |
| 15 | CI & Quality Gates | 5 | lint, build, e2e, generate-once |
|   | **TOTAL** | **100** | |

---

## Deliverables

1. `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` — full checklist (analog of api-gateway one)
2. `docs/PRODUCTION_READINESS.md` — link to it from "Scoreboard — backend services" header
3. Apply to ONE service as a smoke test (probably `cms-service` since F11/F8/F15 just landed — fastest way to validate the rubric)

---

## Success Criteria

- [ ] `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` exists with 15 sections, 100 pts
- [ ] Smoke-test applied to cms-service, score recorded
- [ ] Audit template `.omo/drafts/107-grpc-checklist-smoke.md` written
- [ ] Cross-referenced from `docs/INDEX.md`

---

## Out of scope

- Auditing every backend service (separate tasks: e.g. #109, #110, #111)
- Performance / load testing rubric (separate checklist)

---

## Related

- `docs/CHECKLISTS/SERVICE_READINESS.md` — api-gateway template
- `docs/PRODUCTION_READINESS.md` — scoreboard needs gRPC section
- `TASKS/96-auth-api-gateway-production-readiness.md` — checklist-author reference
- `TASKS/102-cms-api-gateway-readiness.md` — sibling api-gateway audit
- `apps/backend/cms-service/AGENTS.md` — service context
