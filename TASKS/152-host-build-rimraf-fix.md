# 152 — Replace `rimraf dist` → `rm -rf dist` in all module prebuild scripts (host-side pnpm fix)

**Status:** 🔴 Backlog — surfaced 2026-08-18 как permanent fix для host-side `pnpm --filter @kvads/*-module build`
**Date:** 2026-08-18
**Branch:** TBD (`feature/152-rimraf-rm-dist` from `develop`)
**Target:** `develop`
**Priority:** 🟡 Medium — не блокирует e2e (закрыто в #151), блокирует локальную разработку модулей вне Docker

## Контекст и происхождение

TASKS/151 закрыл симптом для e2e тестов через infra workaround (`--ignore-scripts` в base.Dockerfile + `pnpm test:e2e` в Docker контейнере через `docker exec`). Однако **host-side `pnpm --filter @kvads/*-module build` остаётся сломанным** из-за того же pnpm 9.15.0 hoisting bug.

Симптом на хосте:

```
$ pnpm --filter @kvads/proxy-client-module build
> @kvads/proxy-client-module@0.0.1 prebuild
> rimraf dist

Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'package-json-from-dist'
imported from /workspace/node_modules/.pnpm/rimraf@6.1.3/node_modules/rimraf/dist/esm/bin.mjs
```

Или для jest:

```
Error: Cannot read properties of undefined (reading 'testEnvironmentOptions')
at new NodeEnvironment (.../jest-environment-node/build/index.js:88:49)
```

Это блокирует локальную dev iteration на любом `@kvads/*-module` без пересборки `kvads-local-base` Docker image.

## Что нужно сделать

**Mechanical replacement:**
- Найти все `prebuild: rimraf dist` / `prebuild: rimraf <path>` в `package.json` файлах
- Заменить `rimraf` на `rm -rf`

**Scope (файлы):**

```
modules/common-module/package.json
modules/gel-module/package.json
modules/logger-module/package.json
modules/minio-client-module/package.json
modules/novu-module/package.json
modules/pexels-module/package.json
modules/posthog-module/package.json
modules/proxy-client-module/package.json
modules/sentry-module/package.json
modules/tgstat-module/package.json
modules/yandex-kassa-module/package.json
modules/edgedb-module/package.json   (если есть)
apps/backend/auth-service/package.json
apps/backend/cms-service/package.json
apps/backend/api-gateway/package.json
apps/backend/telegram-service/package.json
apps/backend/payment-service/package.json (WIP)
apps/backend/billing-service/package.json (WIP)
apps/frontend/app/package.json
apps/frontend/site/package.json
apps/frontend/publications/package.json
libs/proto/package.json
libs/gql/package.json
libs/content-parser/package.json
```

> Точное количество после `grep -l '"prebuild"' */package.json`. Грубая оценка: 16-22 файлов.

## Конкретный план работы

### Step 1: Baseline scan

```bash
grep -rn '"prebuild"' --include='package.json' apps/ modules/ libs/ | grep -E 'rimraf'
```

Записать точный список файлов + соответствующих строк. Это становится Definition of Done.

### Step 2: Replace (build на текущем snapshot)

Для каждого файла заменить:

```diff
"prebuild": "rimraf dist"
+ →
"prebuild": "rm -rf dist"
```

```diff
"prebuild": "rimraf dist && something-else"
+ →
"prebuild": "rm -rf dist && something-else"
```

```diff
"prebuild": "rimraf .astro"
+ →
"prebuild": "rm -rf .astro"
```

**Edge case: composed команды** — `rimraf foo && rimraf bar` → `rm -rf foo && rm -rf bar` или просто `rm -rf foo bar` (один вызов).

### Step 3: Drop `rimraf` из devDependencies где оно больше не нужно

```bash
# Find all packages that have rimraf as direct dep but ONLY use it in prebuild
grep -l '"rimraf"' modules/*/package.json apps/*/package.json libs/*/package.json 2>/dev/null
```

Для каждого: если `rimraf` упоминается ТОЛЬКО в prebuild (а не в runtime), удалить из devDependencies. (Это сократит lockfile — bonus от этого PR).

### Step 4: Verify

```bash
$ pnpm install  # OK (no lockfile changes if rimraf остаётся в pnpm overrides)
$ ls node_modules/.pnpm/rimraf*  # МОЖЕТ всё ещё быть — это root dep, не transitive
$ pnpm --filter @kvads/proxy-client-module build  # должен exit 0
$ pnpm --filter @kvads/common-module build        # должен exit 0
$ pnpm --filter @kvads/gel-module build           # должен exit 0
# ... каждый модуль
$ pnpm test:e2e:local:teardown  # должен ПРОДОЛЖАТЬ проходить (140/5/0)
```

### Step 5: Commit + PR

```
fix(modules): #152 replace `rimraf dist` → `rm -rf dist` for host-side pnpm builds

Removes dependency on broken pnpm 9.15.0+ transitive-dep hoisting. rimraf@6
requires package-json-from-dist which pnpm doesn't symlink (known issue,
see TASKS/151). Replacing with rm -rf is mechanical: same semantics for
dist-cleaning, no transitive deps required.

Affects: 16 modules + 6 services + 3 libs + 3 frontend apps
Verification: pnpm --filter @kvads/*-module build exits 0 on host;
pnpm test:e2e:local:teardown → 140/5/0 baseline preserved.
```

## Out of Scope

- Upgrade pnpm до 11.x (unverified, может сломать lockfile). Out of scope.
- Re-design test runner (Go/python/bash вместо pnpm test). Out of scope.
- Fix других broken prebuild (например, `ts-proto-descriptors` если такие есть в transitive deps). Out of scope (см. TASKS/151 → TASKS/154 в будущем).

## Estimation

30-60 минут:
- 15 минут: scan + plan
- 20 минут: mechanical replace (find/sed или python script для composix)
- 10 минут: full verify (build всех модулей + e2e)

## Связанные

- **TASKS/151** — sibling, infra-level e2e fix (closed)
- **TASKS/149** — original root cause doc (closed via 151)
- **`docs/KNOWN_ISSUES.md ## 18`** — pnpm 9.15.0 hoisting analysis
- **`commit b173b6265`** — infra workaround для e2e

## Definition of Done

- ✅ Все `rimraf` в prebuild скриптах заменены на `rm -rf` (тот же scope что Step 1 baseline)
- ✅ `pnpm --filter @kvads/<each> build` exit 0 на хосте (для всех 16+ модулей)
- ✅ `pnpm test:e2e:local:teardown` продолжает проходить (140/5/0 — НЕ регрессировать)
- ✅ Commit + PR на develop
- ✅ Done status в INDEX.md, файл помечен Done
