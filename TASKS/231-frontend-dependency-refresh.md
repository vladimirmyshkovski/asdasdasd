# Task #231: frontend dependency refresh (within current majors)

**Status**: In Progress
**Branch**: `feature/231-frontend-dependency-refresh`
**Source**: user request ("поработаем над frontend, возможно зависимости нужно обновить");
`docs/DEPENDENCIES.md` frontend section.

---

## Problem

`pnpm audit --prod --audit-level=high` reports high/critical advisories on both
frontend apps. Most are transitives pinned by the old Astro majors (app
`astro@3.6.5`, site `astro@4.0.3`), but the direct deps were also stale within
their declared ranges (`posthog-js`, `nanostores`, `prettier`,
`@astrojs/ts-plugin`, `@astrojs/check`, site `astro` range).

A second problem surfaced: the `overrides:` block in `pnpm-workspace.yaml` is
**ignored by pnpm 9** (it reads `pnpm.overrides` from the root `package.json`
only), so the CVE overrides the repo believed in were never applied. That is
tracked separately in task #233 — a blanket `js-yaml: ^4` override would break
`gray-matter`/istanbul, so it needs scoping and monorepo validation, not a
drive-by change here.

## Decision

- Refresh direct deps within their current majors for `@kvads/app` and
  `@kvads/site` (no framework majors).
- Switch the app to `posthog-js/dist/module.slim`: the full build grew to
  137 kB gzip and blew the 100 kB lazy budget; the app uses only
  `init`/`capture`, no session recording or surveys. Slim is 57 kB.
- Pin the four root devDeps that were `"latest"` (`@commitlint/cli`,
  `@commitlint/config-conventional`, `@semantic-release/github`,
  `semantic-release`) to their locked versions, so a frontend change no longer
  re-resolves release tooling in the lockfile.
- Remove the dead `overrides:` block from `pnpm-workspace.yaml` (see #233).
- No `pnpm.overrides` in this PR: applying them re-resolves the whole workspace
  and drags unrelated backend/release tooling along.

## Non-goals

- Astro major upgrade (app 3 → 7, site 4 → 7) — task #232.
- Making the backend/transitive overrides effective — task #233.
- Tailwind 4 / daisyUI 5 migration.
- `publications` and backend packages.

## Validation

- app: `lint`, `test` (3), `build`, `check:bundle` (12 chunks, budget ok)
- site: `lint`, `check` (0 errors), `test` (5), `build`, `check:bundle`
- `pnpm install --frozen-lockfile` — lockfile consistent
- `pnpm audit` — `dompurify` 3.4.8 → 3.5.1 via `posthog-js`; remaining
  framework-pinned advisories in #232, transitive/backend ones in #233
- `pnpm readiness:check:ci` — no regressions
