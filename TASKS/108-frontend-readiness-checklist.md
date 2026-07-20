# Task #108: Create frontend-readiness checklist (Astro apps audit rubric)

**Status**: 🟡 Backlog — open work per [`docs/PRODUCTION_READINESS.md`](../../docs/PRODUCTION_READINESS.md) line 63
**Branch**: TBD (`feature/108-frontend-readiness-checklist` from `develop`)
**Reference**: [`docs/CHECKLISTS/SERVICE_READINESS.md`](../../docs/CHECKLISTS/SERVICE_READINESS.md) for api-gateway

**Predecessors**: Task #96 / #102 (validate api-gateway rubric)
**Sibling**: Task #107 (gRPC checklist)

---

## TL;DR

Create `docs/CHECKLISTS/SERVICE_READINESS.frontend.md` — a 15-section, 100-point rubric for **Astro frontend apps** (different concerns from api-gateway REST/GQL).

Frontend apps currently at **—/100**:
| App                       | Status          |
| ------------------------- | --------------- |
| `apps/frontend/app`       | not audited (PWA, 226 src files) |
| `apps/frontend/site`      | not audited (SSR, i18n en/ru) |
| `apps/frontend/publications` | not audited |

---

## Why this checklist is different

**api-gateway rubric focuses on:**
- HTTP infrastructure, REST/GQL endpoints, DTOs, Swagger docs

**Frontend rubric needs:**
- Astro SSR / hydration correctness
- i18n (en/ru)
- Bundle size / Core Web Vitals (LCP, CLS, INP)
- Web Vitals tracking (PostHog? Vercel? Sentry?)
- Service worker / PWA cache invalidation
- Image optimization (`@astrojs/image`)
- SEO meta tags, sitemap, robots.txt
- Accessibility (WCAG 2.1 AA)
- Apollo client cache policies
- Type safety (`graphql-codegen`)
- Auth flow (JWT in localStorage vs httpOnly cookie) — current state?
- Form validation (client + server)
- Error boundaries (`<ErrorBoundary>`)
- Loading states (skeleton UI)
- Dark mode / theme tokens

---

## Suggested sections (15, 100 pts total)

| # | Section | Weight |
|---|---------|--------|
| 1 | Type Safety | 5 |
| 2 | Astro SSR / Hydration | 8 |
| 3 | Routing & Page Generation | 6 |
| 4 | Authentication / Session | 8 |
| 5 | GraphQL Client Patterns | 8 |
| 6 | i18n | 6 |
| 7 | Performance & Core Web Vitals | 10 |
| 8 | SEO & Metadata | 6 |
| 9 | Accessibility (WCAG 2.1 AA) | 8 |
| 10 | Error Handling / Boundaries | 7 |
| 11 | PWA / Service Worker (app only) | 5 |
| 12 | Forms & Validation | 6 |
| 13 | State Management | 5 |
| 14 | Documentation | 4 |
| 15 | CI & Quality Gates (lighthouse, type-check, build) | 18 |
|   | **TOTAL** | **100** |

---

## Open Questions

1. **Auth storage** — JWT in localStorage (XSS-prone) or httpOnly cookie (CSRF-prone)? Decide once, propagate across all 3 apps.
2. **i18n library** — `astro-i18n`, `@astrojs/i18n`, custom? Already in use or needs decision?
3. **PWA scope** — only `app/` per `apps/frontend/app/AGENTS.md`. `site/` and `publications/` are content-focused (no auth).
4. **Bundle size targets** — what's current vs target? (e.g. <200kb initial JS)
5. **Lighthouse score targets** — green zone? Current baseline?

---

## Deliverables

1. `docs/CHECKLISTS/SERVICE_READINESS.frontend.md` — full checklist
2. `docs/PRODUCTION_READINESS.md` — link to it from "Scoreboard — frontend apps" header
3. Smoke-test apply to `apps/frontend/site/` (smallest), score recorded

---

## Success Criteria

- [ ] `docs/CHECKLISTS/SERVICE_READINESS.frontend.md` exists with 15 sections, 100 pts
- [ ] Smoke-test applied to one app, score recorded
- [ ] Cross-referenced from `docs/INDEX.md`
- [ ] `docs/PRODUCTION_READINESS.md` updated with new checklist link

---

## Out of scope

- Auditing each of the 3 apps (separate tasks: e.g. #109-site, #110-app, #111-publications)
- Performance optimization (separate tasks)

---

## Related

- `docs/CHECKLISTS/SERVICE_READINESS.md` — api-gateway template
- `docs/PRODUCTION_READINESS.md` — scoreboard (frontend section needs the rubric)
- `apps/frontend/app/AGENTS.md` — main app context (PWA, 226 src files)
- `apps/frontend/site/AGENTS.md` — public site context
- `apps/frontend/publications/AGENTS.md` — publications viewer context
- `TASKS/107-create-grpc-service-readiness-checklist.md` — sibling
