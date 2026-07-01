---
type: workaround
topic: kvads-local-base-build
discovered_at: 2026-07-01
discovered_by: atlas-orchestrator
confidence: high
verified_by_user: true
applies_to: [backend]
---

**Related:** [KNOWN_ISSUES.md Sec16](../../KNOWN_ISSUES.md) · [VALIDATION.md §5 CRITICAL](../VALIDATION.md)

`pnpm test:e2e:local:teardown` запускает `infra/test/docker-compose.yml`, который собирает `auth` и `cms` контейнеры из `infra/local/services/*/Dockerfile.dev`. Те `Dockerfile.dev` начинаются с `FROM kvads-local-base:latest` и сразу выполняют `RUN pnpm --filter @kvads/proto build`. Если в `kvads-local-base:latest` нет pnpm — стэк падает с `pnpm: not found`.

## Правильная команда (ЕДИНСТВЕННО верная)

```bash
# Из КОРНЯ monorepo, НЕ из infra/local
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .

# Затем — прогон
pnpm test:e2e:local:teardown
```

Build занимает ~50–60s в первый раз (cold cache), ~5–15s при последующих пересборках с pnpm-store кэшем.

## НЕПРАВИЛЬНЫЕ команды (частые ошибки)

| Команда | Что не так | Результат |
|---|---|---|
| `docker build -t kvads-local-base -f apps/backend/cms-service/Dockerfile .` | Собирает **runner stage** (только prod deps, нет pnpm/corepack) | `pnpm: not found` |
| `cd infra/local && docker compose build` | Не пересобирает base, только service-уровень | base остаётся старым |
| `docker pull kvads-local-base:latest` | Пуллит старый ghcr.io образ (может не соответствовать твоему source) | тесты старого кода |

## Когда пересобирать base

Обязательно ПЕРЕД `pnpm test:e2e:local:teardown`, **но только если**:
- После прошлого прогона добавил/удалил workspace-пакет (modules/, libs/, apps/)
- Изменил `package.json` или `pnpm-lock.yaml`
- Прошло больше 30 дней с последней пересборки (изменения в base.Dockerfile)
- Был merge из develop, который затрагивал workspace layout

Если ничего такого не было — пересобирать не нужно, можно сразу `pnpm test:e2e:local:teardown`.

## Диагностика "что-то не так с base"

```bash
# 1. Когда последний раз пересобирался base?
docker images kvads-local-base --format "{{.CreatedAt}}"

# 2. Что внутри base'а?
docker run --rm kvads-local-base:latest which pnpm
# Ожидается: /workspace/node_modules/.bin/pnpm или /usr/local/bin/pnpm
# Если "not found" → base собран из неправильного Dockerfile, пересобрать

# 3. Почему упало?
docker compose -f infra/test/docker-compose.yml logs --tail=20 <service-name>
# Искать: pnpm: not found, TypeScript TS2307 (cannot find module), ENOENT для .pb.js
```

## Реальные результаты (Task #86, 2026-07-01)

```
# ДО фикса (pnpm: not found) — блокирующий, я ошибочно записал в notepad как
# "pre-existing infra issue", что было враньём
git stash && pnpm test:e2e:local:teardown
> ❌ pnpm: not found
> Tests: infra error

# ПОСЛЕ фикса (правильный Dockerfile)
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .   # 59s
pnpm test:e2e:local:teardown
> Test Suites: 1 skipped, 8 passed, 8 of 9 total
> Tests:       4 skipped, 25 passed, 29 total
> Time:        21.903 s
> ==> Tests PASSED
```

Baseline тестов **НЕ изменился** после W2 refactor — это и было подтверждением, что рефакторинг ничего не сломал.

## Anti-pattern: никогда не пиши в notepad "pre-existing infra issue"

Ошибка, которую я (Atlas) совершил при Task #86: после `pnpm: not found` я записал в `.omo/notepads/86-cms-w2-service-split/learnings.md` что это "pre-existing infra issue, not my fault". Это было ложью — реальная причина была в неправильной команде сборки base-образа. Документировать инфру-проблемы как "pre-existing" без перепроверки команды **запрещено** — нужно сначала попробовать альтернативные команды, потом записать workaround, потом записать KNOWN_ISSUES.
