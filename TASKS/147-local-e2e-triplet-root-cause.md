# 147 — local e2e:teardown triplet root cause

**Status:** ✅ DONE
**Branch:** `feature/147-local-e2e-triplet-root-cause`
**Target:** `develop`

## Что

Three связанных root cause блокируют `pnpm test:e2e:local:teardown`:

1. **Дубликат `reflect-metadata`** (0.1.14 + 0.2.2) → Symbol(CONFIG_SERVICE) metadata invisible между копиями → `UnknownDependenciesException` на api-gateway boot.
2. **`jest@27.5.1` vs `jest@29.7.0`** version skew → root hoists 27, но api-gateway package.json хочет 29 → `error TS2305 Module 'jest' has no exported member 'Config'`.
3. **cms-service postinstall стирает `edgeql/queries.{js,d.ts}`** → `Cannot find module '../../../edgeql/queries'` на cms контейнер boot.

## Фиксы

- **`package.json`**: `pnpm.overrides` для `reflect-metadata@0.2.2`, `jest@^29.7.0`, `@types/jest@^29.5.14`
- **`apps/backend/cms-service/package.json`**: добавить `:queries` в `generate:edgeql` чтобы postinstall не стирал queries
- **`infra/local/services/{api-gateway,cms-service}/Dockerfile.dev`**: убрать COPY lines из `9e515127f` (несовместимы с `kvads-local-base`)
- **`apps/backend/api-gateway/src/payment/{invoice,plan,operation}/*.module.ts`**: cleanup — убрать бессмысленный `ConfigService` из `providers: [...]` (мусор от copy-paste с PR #54)
- **`docs/KNOWN_ISSUES.md`**: новые entries ## 14 (триплет), ## 15 (ConfigService мусор), ## 16 (Dockerfile COPY lines)

## Verification

```bash
$ pnpm test:e2e:local:teardown
==> Tests PASSED
Test Suites: 14 passed, 14 total
Tests:       5 skipped, 140 passed, 145 total
```

## Commits (4)

1. `fix(infra): #147 pnpm.overrides — force single reflect-metadata + jest versions`
2. `fix(cms-service): #147 include :queries in generate:edgeql`
3. `fix(infra): #147 revert Dockerfile.dev COPY lines (incompatible with kvads-local-base)`
4. `chore(api-gateway): #147 drop unused ConfigService from payment module providers`
5. `docs(known-issues): #147 document e2e:local:teardown triplet root cause`

## История

Обнаружено 2026-08-14 после PR #143 (billing-service §7+§13). User: «Цель моей жизни — прохождение pnpm test:e2e:local:teardown». Потрачено ~6 часов bisection для поиска root cause (минимальный AppModule, ручные Reflect.defineMetadata тесты, проверка @nestjs/config source). Документировано в `docs/KNOWN_ISSUES.md ## 14` для предотвращения рецидива.

## Unblocks

- Все будущие PR добавляющие новые e2e тесты
- `pnpm --filter @kvads/api-gateway build` после любых изменений (раньше могло упасть на тестовом конфиге)
- Continuous integration через `pnpm test:e2e:local:teardown`


## Related follow-ups (2026-08-18)

- **TASKS/149** (partial hoist в root deps) — closed via infra workaround in **TASKS/151**
- **TASKS/151** — sibling fix: infra-level e2e unblock (`--ignore-scripts` + `docker exec` в `infra/local/base.Dockerfile` + `infra/test/run.sh`, commit `b173b6265`). Adds 2nd layer: tests run inside api-gateway container, not on host

These two fixes together give stable `pnpm test:e2e:local:teardown → 140/5/0`. Permanent fix для host-side builds (`pnpm --filter` builds) — отдельная задача TASKS/152.

