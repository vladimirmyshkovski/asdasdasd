# TASKS/134 — auth audit-closure batch

> Single-PR audit-closure для `apps/backend/api-gateway/src/auth/`. Зеркало TASKS/131 (cms 82→88) для auth. Цель: поднять auth с honest **82 → ~92** и получить production-ready статус.
>
> **Source of truth:** `docs/audits/auth-honest-audit-2026-07-28.md`
> **Не входит в TASKS/134:** §10 CVE audit (→ отдельная TASKS/135, требует auth-service backend изменений вне scope api-gateway)
> **Re-audit:** один раз в конце, не после каждого sub-item.

## Sub-items (порядок реализации)

### 1. §12 — customrole.service.ts: firstValueFrom → parseGRPCResponse [+4pt]

**Файл:** `apps/backend/api-gateway/src/auth/customrole/customrole.service.ts`

**Проблема:** Единственный оставшийся service в `auth/` с `firstValueFrom` (TASKS/109 применили к cms/order но НЕ к auth). Pattern inconsistent с cms/order/account services.

**Шаги:**
1. Заменить `firstValueFrom(...).catch(this.handleError)` на `parseGRPCResponse(this.client.send(...))` (см. `account.service.ts` reference)
2. Импортировать `parseGRPCResponse` из `@kvads/common-module`
3. Удалить `firstValueFrom` import если больше не нужен

**Acceptance:**
- `customrole.service.ts` не содержит `firstValueFrom`
- grep `firstValueFrom apps/backend/api-gateway/src/auth/` → пустой результат
- Build clean
- E2e зелёный

---

### 2. §12 — Strip try/catch wrapping из всех auth services [+0pt, поддержка §2]

**Файлы (4):**
- `apps/backend/api-gateway/src/auth/organization/organization.service.ts` (9 методов)
- `apps/backend/api-gateway/src/auth/member/member.service.ts`
- `apps/backend/api-gateway/src/auth/team/team.service.ts`
- `apps/backend/api-gateway/src/auth/apikey/apikey.service.ts`

**Проблема:** `try { ... } catch (error) { throw error; }` wrapping без трансформации — anti-pattern по чеклисту (`docs/CHECKLISTS/SERVICE_READINESS.md` §12).

**Шаги:**
1. Снять try/catch с каждого метода
2. Удалить dead `const _logger` строки (есть во всех 4 файлах)
3. Confirm методы просто возвращают `parseGRPCResponse(this.client.X(...))` без wrapping

**Acceptance:**
- `git diff` показывает ~30 строк удалено в каждом файле
- Никаких try/catch с `throw error` в services
- Никаких `const _logger`
- Build clean

---

### 3. §12 — Strip try/catch из controllers [+0pt, поддержка §2]

**Файлы:** ~9 controllers (organization, account, apikey, customrole, invitation, member, team, guards, decorators — все auth/* кроме index.ts)

**Проблема:** Organization controller имеет 9 дублированных try/catch блоков (lines 78-97). Другие controllers — аналогично.

**Шаги:**
1. Снять try/catch с controller handlers (pattern: handler бросает → exception filter ловит)
2. Verify `@kvads/common-module`'s global exception filter обрабатывает gRPC errors корректно

**Acceptance:**
- `git diff` показывает ~50-70 строк удалено суммарно
- Controllers просто возвращают `this.X.Y(...)` без try/catch
- Build clean

---

### 4. §7 — kvads_auth_* domain metrics [+2pt]

**Файлы:** 
- `apps/backend/api-gateway/src/auth/*/metrics.ts` (new) или extend existing metrics module
- Service файлы: добавить instrumentation (counter + histogram для каждого CRUD)

**Проблема:** Audit нашёл что есть только глобальные `kvads_*` метрики, нет per-domain breakdown для auth.

**Шаги:**
1. Создать `auth.metrics.ts` с counters:
   - `kvads_auth_customrole_operations_total{service, method, status}`
   - `kvads_auth_apikey_operations_total{service, method, status}`
   - `kvads_auth_invitation_operations_total{...}`
   - `kvads_auth_member_operations_total{...}`
   - `kvads_auth_organization_operations_total{...}`
   - `kvads_auth_team_operations_total{...}`
2. Plus histogram `kvads_auth_request_duration_seconds{...}` 
3. Wire через существующий metrics module (найти pattern в `modules/posthog-module` или `modules/logger-module`)
4. Add instrumentation в каждый service (increment counter на start, observe duration на end)

**Acceptance:**
- Новый файл `auth.metrics.ts` существует
- 6 domain counters + 1 histogram зарегистрированы
- Каждый service инкрементирует counters
- Metrics endpoint `GET /metrics` показывает auth_* метрики

---

### 5. §3 — Permission gate audit [+2pt]

**Файлы:**
- Audit: grep `@RequirePermission` во всех auth/* controllers
- Fix: добавить недостающие `@RequirePermission` decorators на admin endpoints

**Проблема:** Только 4 `@RequirePermission` декоратора на 119 файлов auth/* — похоже что многие admin endpoints не защищены.

**Шаги:**
1. `grep -rn "@RequirePermission" apps/backend/api-gateway/src/auth/` — найти существующие
2. `grep -rn "@Get\|@Post\|@Patch\|@Delete" apps/backend/api-gateway/src/auth/*/` — найти все HTTP routes
3. Сравнить: какие routes не имеют `@RequirePermission`?
4. Категоризировать: admin-only vs public (e.g., `/login`, `/register`, `/forgot-password`)
5. Добавить `@RequirePermission('admin.X')` на admin endpoints
6. Update auth-service permission registry если нужно новые permissions

**Acceptance:**
- Audit table в PR description: route → permission → public/admin
- 100% admin endpoints имеют `@RequirePermission`
- Public endpoints (login/register/etc.) — explicit allowlist с обоснованием
- E2e auth flows (login, register) — pass без permission
- E2e admin flow (e.g., create customrole) — pass WITH permission
- E2e permission denial — return 403

---

### 6. Final — Re-audit [final score]

**Файл:** `docs/audits/auth-honest-audit-2026-07-28.md` → append "Re-audit after TASKS/134" section
**Update:** `docs/PRODUCTION_READINESS.md` → auth Scoreboard row: 82 → final score
**Update:** `docs/KNOWN_ISSUES.md` → новые issues (если нашлись)

**Шаги:**
1. Re-apply 15-§ rubric честно (без +1pt за PR инфляции)
2. Document каждой секции с file:line citations
3. Compare 82 → final score
4. Update PRODUCTION_READINESS.md с новым score + ✅ production-ready если ≥85

**Acceptance:**
- Final score ≥85 + ✅ production-ready
- PRODUCTION_READINESS.md обновлён
- PR description имеет до/после diff

---

## PR plan (single)

| Поле | Значение |
|---|---|
| Branch | `feature/134-auth-audit-closure-batch` |
| Target | `develop` |
| Title | `feat(auth): #134 audit-closure batch — customrole firstValueFrom migration + try/catch removal + kvads_auth_* metrics + permission gate audit — 82 → ~92 honest` |
| Labels | `audit-closure`, `auth`, `technical-debt` |
| Milestone | — |
| Reviewers | — |
| Closes | #134 |
| Breaking change | No |

## Validation

```bash
# После каждого sub-item
pnpm lint
pnpm --filter @kvads/api-gateway build

# После §3 (permission gates)
pnpm --filter @kvads/e2e-tests test:e2e

# Перед push
pnpm pr:check
pnpm test:e2e:local:teardown  # full e2e baseline confirmation
```

## Files expected to change

| Файл | Sub-item | Effect |
|---|---|---|
| `customrole.service.ts` | 1 | firstValueFrom → parseGRPCResponse |
| `organization.service.ts` | 2 | -30 lines (try/catch + _logger) |
| `member.service.ts` | 2 | -15 lines |
| `team/team.service.ts` | 2 | -15 lines |
| `apikey/apikey.service.ts` | 2 | -15 lines |
| `organization/organization.controller.ts` | 3 | -50 lines (9 try/catch) |
| `account/account.controller.ts` | 3 | -15 lines |
| `apikey/apikey.rest.controller.ts` | 3 | -10 lines |
| ... 6 more controllers | 3 | -5 lines each |
| `auth.metrics.ts` | 4 | new file, +120 lines |
| 6 service files | 4 | +5 lines each (instrumentation) |
| 2-5 controllers/services | 5 | +`@RequirePermission` decorators |
| `docs/audits/auth-honest-audit-2026-07-28.md` | 6 | +re-audit section |
| `docs/PRODUCTION_READINESS.md` | 6 | scoreboard row update |

**Total estimate:** ~+150 / -200 lines (net -50)

## Risks

1. **§3 permission audit может найти что permission decorator не работает для admin endpoints** → может потребоваться refactor permission system (out of scope, отдельная TASKS)
2. **§7 metrics module integration** — нужно понять как именно `kvads_*` метрики регистрируются, может потребоваться research в `modules/posthog-module/`
3. **§2 controller try/catch removal может сломать exception handling** — нужно verify что `@kvads/common-module`'s global filter обрабатывает все gRPC errors корректно
4. **Final score может оказаться ниже ожидаемого** — если новые баги найдены в под-процессе

## Out of scope (для отдельных TASKS)

- TASKS/135 — §10 CVE audit (3 CRITICAL + 38 HIGH в monorepo, требует auth-service backend)
- TASKS/136 — permission system refactor (если §3 покажет что текущая система не работает)
- TASKS/137 — audit-closure для telegram/billing/payment domains