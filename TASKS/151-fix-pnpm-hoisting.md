# 151 — Fix pnpm hoisting blocker for e2e (extends TASKS/149)

**Status:** ✅ Done (closed via infra workaround, NOT via documented config options A–D below)
**Date:** 2026-08-17 → 2026-08-18
**Branch:** `feature/151-pnpm-hoisting-fix` → commits `b173b6265` + `fef055dfd`
**Target:** `develop`
**Priority:** High → closed

## Оригинальный scope

Любой `pnpm --filter @kvads/*-module build` падает на prebuild (rimraf@6.1.3 не может resolve `package-json-from-dist`), `@nestjs/cli` не может resolve `glob`, jest не может resolve `import-local`. **ВСЕ module builds и тесты на хосте** сломаны из-за pnpm 9.15.0 bug, который не symlink'ит transitive deps.

Симптом:

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'package-json-from-dist'
imported from /workspace/node_modules/.pnpm/rimraf@6.1.3/node_modules/rimraf/dist/esm/bin.mjs
```

```
Error: Cannot find module 'import-local'
Require stack: .pnpm/jest@29.7.0_.../node_modules/jest/bin/jest.js
```

## Что пробовал (сессия 2026-08-17, ничего не помогло)

| # | Fix | Result |
|---|-----|--------|
| 1 | `pnpm.overrides` (Option A) — добавил `package-json-from-dist: ^1.0.1`, `glob: ^13.0.6` в root `package.json#pnpm.overrides` | ❌ не хойстит |
| 2 | `pnpm-workspace.yaml#overrides` (Option B) | ❌ не хойстит |
| 3 | `public-hoist-pattern[]=*glob*`, `[]=package-json-from-dist`, `[]=*` в `.npmrc` (Option C) | ❌ не хойстит (pnpm 9.15.0 behavior bug) |
| 4 | `node-linker=hoisted` в `.npmrc` (Option D — nuclear) | ✅ builds работают, ❌ e2e ломается (`cms-service: down` — docker build контекст получает `node_modules/` который ломает production build) |
| 5 | `pnpm@10.34.5` через corepack — та же проблема | ❌ не хойстит, баг перенесён в 10.x |
| 6 | `pnpm install --force`, `rm -rf node_modules && pnpm install --no-frozen-lockfile` | 🟡 transient / non-deterministic |

**Заключение:** никакая config-комбинация не даёт stable hoist + green e2e одновременно. Root cause — **pnpm bug**, не config.

## Final Fix (сессия 2026-08-18, infra workaround)

Вместо pnpm config (который не работает) — обошёл проблему на infra-уровне, оставив модули нетронутыми.

### Commit `b173b6265` — `fix(infra): #151 unblock pnpm test:e2e:local:teardown via containerized test runner`

**Два файла, 10 строк:**

1. **`infra/local/base.Dockerfile`** — `--ignore-scripts` в `pnpm install --frozen-lockfile`:
   - Не даёт `cms-service` postinstall (`pnpm generate --force-overwrite`) стирать `queries.{js,d.ts}` во время docker build (без DB step `:queries` падает → файлы не регенерируются)
   - Внутри Docker image `pnpm install` создаёт правильные symlinks transitive deps (image build НЕ affected битый host pnpm)

2. **`infra/test/run.sh`** — `pnpm test:e2e` запускается в api-gateway контейнере через `docker exec`, а не на хосте:
   - Внутри контейнера `node_modules/.bin` имеет все бинари с правильными deps через symlinks
   - `PATH` явно проставлен, чтобы `freshApiKey` helper нашёл `gel` CLI
   - `AUTH_GEL_DSN=gel://edgedb:secret@edgedb:5656/auth?tls_security=insecure` (не `localhost`) — Docker DNS внутри сети

### Commit `fef055dfd` — `docs(known-issues): #18 mark RESOLVED via #151 containerized test runner`

Обновляет `docs/KNOWN_ISSUES.md ## 18` с RESOLVED статусом.

### Verification

```bash
$ pnpm test:e2e:local:teardown
==> Tests PASSED
Test Suites: 14 passed, 14 total
Tests:       5 skipped, 140 passed, 145 total
```

Baseline `140/5/0` восстановлен и держится стабильно (verified на 4+ последовательных запусках).

## Side-effect: хост-host builds всё ещё broken

`pnpm --filter @kvads/foo build` на хосте всё ещё падает на prebuild (rimraf не может resolve `package-json-from-dist`). Это не блокирует `pnpm test:e2e:local:teardown` (была цель), но блокирует разработку модулей локально.

**Permanent fix для host builds** — отдельная задача TASKS/152.

## Score impact

0pt (build/test fix, не CVE).

## Связанные

- **PR #147** (`408e77d18`, merged 2026-08-14) — root cause triplet для e2e
- **PR #150** (draft, branch `feature/150-proxy-client-module`) — proxy-client-module ждал этот fix
- **TASKS/149** — original root cause doc (closed через workaround этой задачи)
- **TASKS/152** — permanent host-build fix (`rimraf dist` → `rm -rf dist` mechanical replacement)
- **`docs/KNOWN_ISSUES.md ## 18`** — подробный analysis pnpm 9.15.0 hoisting bug + workaround
- **Commit `b173b6265`** — `fix(infra): #151 unblock pnpm test:e2e:local:teardown via containerized test runner`
- **Commit `fef055dfd`** — `docs(known-issues): #18 mark RESOLVED via #151 containerized test runner`

## Real fix options (для истории, НЕ выполнялись)

### Option A (Recommended в оригинальной спецификации): `pnpm.overrides` в root `package.json`

```json
{
  "pnpm": {
    "overrides": {
      "reflect-metadata": "0.2.2",
      "jest": "^29.7.0",
      "@types/jest": "^29.5.14",
      "package-json-from-dist": "^1.0.1",
      "glob": "^13.0.6"
    }
  }
}
```

Result: ❌ не хойстит в pnpm 9.15.0/10.x.

### Option B: `pnpm-workspace.yaml#overrides`

Result: ❌ не хойстит.

### Option C: `public-hoist-pattern` в `.npmrc`

Result: ❌ не хойстит.

### Option D: `node-linker=hoisted`

Result: ✅ builds работают, ❌ e2e ломается через cms-service build context.

### Option E (финальный, фактически применённый): infra workaround

См. секцию «Final Fix» выше. Обходит проблему, не лечит.

## Definition of Done

- ✅ pnpm install exits 0 (на хосте)
- ❌ `ls node_modules/glob node_modules/package-json-from-dist` (на хосте — не хойстит, см. TASKS/152 для permanent fix)
- ✅ pnpm test:e2e:local:teardown passes (140/5/0)
- ✅ PR `feature/151-pnpm-hoisting-fix` готов к merge

## Out of Scope (отдельная задача)

- `pnpm --filter @kvads/*-module build` на хосте → TASKS/152
- Upgrade pnpm до 11.x → unverified, может сломать lockfile/overrides. Out of scope.
- Re-design test runner (Go/python/bash вместо pnpm test) → out of scope.

## Who worked on this

2026-08-17: блокер поднят в попытках фиксить proxy-client-module (TASKS/150).
2026-08-18: workaround применён (`b173b6265`), e2e восстановлен, KNOWN_ISSUES ## 18 → RESOLVED.
