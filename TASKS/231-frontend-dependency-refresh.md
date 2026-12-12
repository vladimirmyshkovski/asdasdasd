# Task #231: frontend dependency refresh (within current majors)

**Status**: In Progress
**Branch**: `feature/231-frontend-dependency-refresh`
**Source**: user request ("поработаем над frontend, возможно зависимости нужно обновить");
`docs/DEPENDENCIES.md` frontend section.

---

## Problem

`pnpm audit --prod --audit-level=high` reports high/critical advisories on both
frontend apps. Most of them are transitives pinned by the old Astro majors
(app `astro@3.6.5`, site `astro@4.0.3`), but a subset is patchable without a
framework migration:

- `dompurify@3.4.8` via `posthog-js` (patched `3.5.0`);
- `@fastify/busboy` via the linked `@kvads/gql` (patched `3.2.1`);
- `nanoid`, `postcss`, `browserslist`, `js-yaml`, `cross-spawn`,
  `source-map-js`, `probe-image-size` — same-major patches.

Direct deps are also stale within their declared ranges (`posthog-js`,
`nanostores`, `prettier`, `@astrojs/ts-plugin`, site `astro@4.0.3 → 4.16.18`).

## Decision

- `pnpm update` for `@kvads/app` and `@kvads/site` (stays inside `package.json`
  ranges — no major bumps).
- Add same-major `pnpm.overrides` for the patchable transitives above and bump
  the existing `js-yaml` override to `^4.3.2`.
- Do **not** override `vite`, `devalue` or `astro` across majors: those are
  pinned by the framework and would break it. They stay documented in
  `docs/DEPENDENCIES.md` and are handled by task #232 (Astro major upgrade).

## Non-goals

- Astro major upgrade (app 3 → 7, site 4 → 7) — task #232.
- Tailwind 4 / daisyUI 5 migration.
- `publications` and backend packages.

## Validation

- app: `lint`, `test`, `build`, `check:bundle`
- site: `lint`, `check`, `test`, `build`, `check:bundle`
- `pnpm audit --prod --audit-level=high` — frontend advisory count drops;
  remaining ones all require the Astro major upgrade
- `pnpm readiness:check:ci` — no regressions
