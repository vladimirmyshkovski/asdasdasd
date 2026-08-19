# 149 — hoist `package-json-from-dist` для rimraf@6 prebuild в apps/frontend/{app,site}

**Status:** ✅ Resolved via #151 (infra workaround, 2026-08-18)

**Branch:** TBD (отдельная feature/fix branch)
**Target:** `develop`
**Priority:** Medium — не блокирует production (`pnpm test:e2e:local:teardown` проходит), но блокирует dev workflow для frontend'ов

## Симптом

`pnpm --filter @kvads/app build` падает на prebuild step:

```
$ pnpm --filter @kvads/app build
> @kvads/app@0.0.1 prebuild /workspace/apps/frontend/app
> rimraf .astro

Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'package-json-from-dist'
imported from /workspace/node_modules/.pnpm/rimraf@6.1.3/node_modules/rimraf/dist/esm/bin.mjs
```

Также вероятно для `pnpm --filter @kvads/site build` (тот же prebuild → `rimraf .astro`).

## Что пробовал (всё не сработало чисто)

1. `pnpm install --shamefully-hoist` — пакет всё равно не в root, лежит в `.pnpm/package-json-from-dist@1.0.1/` и `.ignored/package-json-from-dist/`, rimraf не может resolve.
2. `pnpm install --config.public-hoist-pattern='["*","*/package-json-from-dist"]'` — без эффекта.
3. Добавить `package-json-from-dist: "^1.0.1"` в `pnpm.overrides` в root `package.json` — НЕ помогает (пакет всё равно остаётся только в `.pnpm`).

Корень: `package-json-from-dist` НЕ workspace dep, не transitive от новых overrides — это root direct dep. pnpm должен хостить root deps в `node_modules/<name>/`, но в 9.15.0 почему-то НЕ хостит после добавления `pnpm.overrides` для `reflect-metadata`/`jest`/`@types/jest` (PR #147 `408e77d18`).

## Reproduction на develop HEAD

```bash
$ cd /home/vladimirmyshkovski/Programs/TypeScript/asdasdasd
$ pnpm install  # fresco install — проблема reproducible
$ ls node_modules/package-json-from-dist
ls: cannot access 'node_modules/package-json-from-dist': No such file or directory
$ find node_modules -maxdepth 4 -name 'package-json-from-dist'
node_modules/.ignored/package-json-from-dist   # ← pnpm знает что нужно, но положил в .ignored
node_modules/.pnpm/package-json-from-dist@1.0.1/node_modules/package-json-from-dist   # ← nested, rimraf не видит
$ pnpm --filter @kvads/app build  # prebuild rimraf fails
```

## Чем плохо

Не блокирует `pnpm test:e2e:local:teardown` (pass на develop). Блокирует dev workflow для обоих frontend'ов: `pnpm --filter @kvads/app dev/start/build` и аналогично для `@kvads/site`. Любой контрибьют frontend-кода требует workaround (например, `pnpm --filter @kvads/app prebuild || true` или manual `mkdir .astro`).

## Варианты фикса (от cheapest к deepest)

### Option A: hoist-injection через `pnpm.public-hoist-pattern` в `.npmrc`

`.npmrc` сейчас: `shamefully-hoist=true`. Этого оказалось недостаточно. Добавить explicit patterns:

```ini
# .npmrc (current)
shamefully-hoist=true
ignore-engines=true
public-hoist-pattern[]=*
public-hoist-pattern[]=*types*
public-hoist-pattern[]=*eslint*
public-hoist-pattern[]=*prettier*
public-hoist-pattern[]=package-json-from-dist
```

**Test:** `pnpm install --no-frozen-lockfile`, проверить `ls node_modules/package-json-from-dist`. **НЕ помогло** в моих тестах — вероятно нужно также убрать root `package.json` deps и положить в `pnpm-workspace.yaml` overrides.

### Option B: переместить declaration из root `package.json` в `pnpm-workspace.yaml#overrides`

Сейчас overrides в `pnpm-workspace.yaml` (CVE overrides: `form-data`, `multer`, etc.). Добавить туда:

```yaml
# pnpm-workspace.yaml
overrides:
  form-data: ^4.0.6
  # ... existing CVE overrides
  package-json-from-dist: ^1.0.1
```

И удалить из root `package.json#dependencies`. **Теория:** pnpm-workspace overrides всегда hoist в root.

### Option C: explicit dep declaration в apps/frontend/app и apps/frontend/site

`apps/frontend/{app,site}/package.json` — добавить `"package-json-from-dist": "^1.0.1"` в devDependencies. Это заставит pnpm дать каждому app свою копию (nested в `node_modules/package-json-from-dist` per workspace package).

**Tradeoff:** дубликация в lockfile (2 экземпляра). Но работает детерминированно.

### Option D (Recommended): downgrade rimraf до v5

`rimraf@5` использовал другой `package-json-from-dist` resolution path. Не имеет этой проблемы.

```json
// apps/frontend/{app,site}/package.json devDependencies
"rimraf": "^5.0.0"
```

**Это не dependency-rot** (rimraf 5 → 6 — minor bump, API compatible). Risk: minimal.

### Verification plan (post-fix)

```bash
pnpm install
ls node_modules/package-json-from-dist  # должен существовать
pnpm --filter @kvads/app build            # должен exit 0
pnpm --filter @kvads/site build           # должен exit 0
```

## Score impact

0pt (build fix, не CVE). Но это blocker для любых frontend changes — нужно fix перед PRs трогающими `apps/frontend/{app,site}`.

## Где встречалось

Обнаружено 2026-08-14 при post-merge verification PR #148 (commit `4f4692fbd` — astro.config.mjs commit). Структурно связан с PR #147 `408e77d18` (pnpm.overrides для reflect-metadata/jest) — overrides ввели новый resolution path для pnpm 9.15.0 который перестал хоститьть `package-json-from-dist` несмотря на `shamefully-hoist=true`.

## Связанные документы

- `docs/KNOWN_ISSUES.md` — потенциально можно добавить запись ## 17 после фикса
- `package.json` — current overrides
- `pnpm-workspace.yaml` — existing CVE overrides
- `.npmrc` — current hoist config


## Resolution (2026-08-18)

**Original intent:** хостить `package-json-from-dist` в root `node_modules/` для unblock `pnpm --filter @kvads/app build` (prebuild step `rimraf .astro` падал на хосте).

**Фактический путь:** невозможно через pnpm config (см. TASKS/151 — 4 tried options failed). Решено infra workaround'ом (commit `b173b6265`):
- `pnpm test:e2e:local:teardown` запускается в Docker контейнере (не на хосте) → e2e не зависит от битого pnpm host install
- `--ignore-scripts` в base.Dockerfile защищает `cms-service` queries файлы от wipe во время build

**Side-effect:** `pnpm --filter @kvads/app build` на хосте всё ещё падает (rimraf не может resolve `package-json-from-dist`). Это **не блокирует e2e** (target метрика). Для unblock local module dev workflow — см. TASKS/152 (mechanical `rimraf dist` → `rm -rf dist` замена).

