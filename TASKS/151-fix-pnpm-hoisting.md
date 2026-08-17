# 151 — Fix pnpm hoisting for transitive deps (extends TASKS/149)

**Status:** Backlog — systemic blocker for ALL module builds in this repo
**Date:** 2026-08-17
**Branch:** feature/151-pnpm-hoisting-fix from develop
**Target:** develop
**Priority:** High — without this fix NO module builds via pnpm --filter

## Symptom

Any `pnpm --filter @kvads/*-module build` fails with one of:

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'package-json-from-dist'
imported from .../node_modules/.pnpm/rimraf@6.1.3/node_modules/rimraf/dist/esm/bin.mjs
```

or

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'glob'
imported from .../@nestjs/cli/lib/compiler/assets-manager.js
```

or

```
Error: Cannot read properties of undefined (reading 'testEnvironmentOptions')
at new NodeEnvironment (.../jest-environment-node/build/index.js:88:49)
```

### What I verified during #150 (proven systemic)

```
pnpm --filter @kvads/tgstat-module build        → SAME error (rimraf@6.1.3 missing peer)
pnpm --filter @kvads/minio-client-module build  → SAME error
pnpm --filter @kvads/content-parser build      → SAME error
pnpm --filter @kvads/common-module build       → SAME error
pnpm --filter @kvads/gel-module build          → SAME error

pnpm --filter @kvads/tgstat-module test        → Emittery crash (jest internal)
pnpm --filter @kvads/proxy-client-module test  → Emittery crash (same as tgstat)
```

**ALL modules fail to build or test.** This is TASKS/149 + systemic pnpm hoisting.

### Context

TASKS/149 was created during PR #147 (root cause triplet fix) but never fully resolved — only a workaround was applied (added `package-json-from-dist` to module deps, which didn't help).

PR #147 closed the symptoms via e2e (`pnpm test:e2e:local:teardown` passes), but did NOT fix the underlying pnpm hoisting.

## Root Cause

pnpm 9.15.0 with `shamefully-hoist=true` in `.npmrc` does not hoist certain transitive deps to root `node_modules/`:

```
$ ls node_modules/.pnpm/ | grep -E '^(rimraf|glob|package-json-from-dist)'
glob@13.0.6
package-json-from-dist@1.0.1
rimraf@3.0.2
rimraf@4.4.1
rimraf@6.1.3
```

All packages exist in `.pnpm/` store but NOT in `node_modules/` (root). Consequences:
- `@nestjs/cli` (node resolution) can't find `glob`
- `rimraf@6.1.3` (node resolution) can't find `package-json-from-dist`
- Jest can't find its own transitive deps (testEnvironmentOptions undefined)

## What I tried (during #150)

| # | Fix | Result |
|---|-----|--------|
| 1 | `public-hoist-pattern` in `.npmrc` for `["*", "*/package-json-from-dist"]` | Did not help |
| 2 | Add `package-json-from-dist: "^1.0.1"` to module's `dependencies` (like tgstat) | Did not help (tgstat still fails) |
| 3 | Pin `rimraf@^5.0.10` in module's `devDependencies` | Did not help — v5 needs `glob` which is also not hoisted |
| 4 | Drop `prebuild` script entirely (my workaround for #150) | Works for my module only, not root cause |

## Real fix options

### Option A (Recommended): add to `pnpm.overrides` in root `package.json`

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

Why: `pnpm.overrides` forces hoist of transitive deps to root. After `pnpm install`, all these appear directly in `node_modules/`.

Risk: version conflicts if different modules want different glob versions. Check lockfile after install.

### Option B: move to `pnpm-workspace.yaml#overrides` (workspace-level)

```yaml
overrides:
  form-data: ^4.0.6
  multer: ^2.2.0
  lodash: ^4.17.24
  ws: ^8.21.0
  js-yaml: ^4.3.0
  shell-quote: ^1.8.5
  axios: ^1.18.0
  # New (hoisting):
  package-json-from-dist: ^1.0.1
  glob: ^13.0.6
```

Why: workspace-level overrides apply to all packages. Existing CVE overrides already here.

Risk: may conflict with `package.json#pnpm.overrides` (pnpm takes union of both).

### Option C: hoist-inject via `public-hoist-pattern` in `.npmrc` (cleanup)

```ini
shamefully-hoist=true
ignore-engines=true
public-hoist-pattern[]=*
public-hoist-pattern[]=package-json-from-dist
public-hoist-pattern[]=glob
```

Why: `*` forces all deps to root.

Risk: may break other modules relying on version isolation.

### Option D (Nuclear): `--shamefully-hoist=true` flag on every `pnpm install`

```bash
pnpm install --shamefully-hoist=true
```

Why: bypasses project config, forces full hoist.

Risk: pollutes root node_modules, slows install, not portable (CI might lose flag).

## Acceptance Criteria

- pnpm install exits 0
- `ls node_modules/glob node_modules/package-json-from-dist` both match (without .pnpm/ prefix)
- pnpm --filter @kvads/tgstat-module build exits 0
- pnpm --filter @kvads/minio-client-module build exits 0
- pnpm --filter @kvads/logger-module build exits 0
- pnpm --filter @kvads/gel-module build exits 0
- pnpm --filter @kvads/common-module build exits 0
- pnpm --filter @kvads/content-parser build exits 0
- pnpm --filter @kvads/proxy-client-module build exits 0
- pnpm --filter @kvads/tgstat-module test exits 0 (no Emittery crash)
- pnpm test:e2e:local:teardown STILL passes (140/5/0 baseline preserved from PR #147)
- git diff pnpm-lock.yaml shows manageable change (< 500 lines)
- No new conflicts in pnpm install output

## Out of Scope (NOT this task)

- Dont fix specific module build errors (e.g. type compatibility)
- Dont upgrade pnpm version (could be post-MVP)
- Dont change NestJS / jest versions (CVE-managed via overrides)
- Dont remove shamefully-hoist (other features rely on it)

## Definition of Done

- All 11 acceptance criteria green
- pnpm install clean (no conflicts)
- Commit message: fix(infra): #151 unblock pnpm hoisting for module build/test
- KNOWN_ISSUES.md ## 14-16 not broken (proxy-client-module plan assumes #151 will be fixed)
- PR feature/151-pnpm-hoisting-fix ready to squash-merge into develop

## Score Impact

Without this fix: no new module can be added or updated without pre-existing build breakage.

With this fix: unlocks TASKS/147 (now modules actually build), TASKS/149 (cleanup), TASKS/150 (proxy-client-module), and any future modules.

## Related

- TASKS/149-hoist-package-json-from-dist.md — original doc
- TASKS/150-proxy-client-module.md — blocked by this
- docs/KNOWN_ISSUES.md ## 14 (root cause triplet for e2e) — adjacent
- PR #147 (408e77d18) — fixed e2e symptoms, not root cause
- PR #150 (draft) — proxy-client-module waits for this fix

## Who can take this

Anyone who can run pnpm install + pnpm --filter builds. No domain expertise needed — pure pnpm config fix. Estimated: 30-60 minutes (including testing all 6 modules + e2e regression).

---

## UPDATE 2026-08-17 — D option FAILED, C option chosen

### Что попробовал (Session #151)

1. `pnpm.overrides` (Option A) — добавил `package-json-from-dist: ^1.0.1`, `glob: ^13.0.6` в root `package.json#pnpm.overrides`. **Result: ❌ не хойстит.**
2. `pnpm-workspace.yaml#overrides` (Option B) — добавил туда же. **Result: ❌ не хойстит.**
3. `public-hoist-pattern[]=*glob*`, `[]=package-json-from-dist`, `[]=*` в `.npmrc` (Option C). **Result: ❌ не хойстит (pnpm 9.15.0 behavior bug).**
4. `node-linker=hoisted` в `.npmrc` (Option D). **Result: ✅ builds работают, ❌ e2e ломается (cms-service: down — docker build context получает `node_modules/` который ломает production build).**
5. Revert + `pnpm install --force` (multiple). **Result: 🟡 transient — иногда хойстит, иногда нет (non-deterministic). После `rm -rf node_modules && pnpm install --no-frozen-lockfile` — НЕ хойстит.**

### Заключение (Option D FAILED)

Никакая config-комбинация не даёт stable hoist + green e2e одновременно.

- `node-linker=hoisted` ломает e2e → откатил
- Все остальные не влияют на hoisting в этой версии pnpm
- Root cause не идентифицирован полностью (подозрение на pnpm 9.15.0 bug)

### Следующий шаг (Option C — DOCUMENT)

Добавлена запись `## 18` в `docs/KNOWN_ISSUES.md` (75 строк). Подробно:
- Symptom
- Что пробовал (4 варианта config)
- Hypothesis root cause
- Workarounds для разработчиков
- Score impact: 0pt (тех долг, не CVE)
- Почему PR #150 остаётся draft
- Решение отложено (требует upgrade pnpm или major refactor build chain)

### Состояние на develop

```
M docs/KNOWN_ISSUES.md     # +75 lines (entry ## 18)
```

Working tree clean. Feature branch `feature/151-pnpm-hoisting-fix` имеет один modification (KNOWN_ISSUES.md).
