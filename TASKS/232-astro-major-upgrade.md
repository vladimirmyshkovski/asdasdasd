# Task #232: Astro major upgrade (app 3 → 7, site 4 → 7)

**Status**: In Progress (site done, app pending)
**Source**: `docs/DEPENDENCIES.md` frontend section; the advisories that
task #231 cannot patch (`astro`, `vite`, `devalue`, `@astrojs/node`).

---

## Problem

After #231 the remaining high/critical frontend advisories are all pinned by
the framework itself:

| Advisory | Patched in | Current |
|----------|-----------|---------|
| `astro` (multiple) | 4.16.18 / 5.15.8 / 6.x / 7.2.8 | app 3.6.5, site 4.0.3 |
| `vite` | 5.4.9 / 6.4.4 | app 4.x (via Astro 3) |
| `devalue` | 5.9.3 | app 4.3.3 (via Astro 3) |
| `@astrojs/node` | 11.1.3 | app 6.1.0, site 7.0.4 |

They cannot be fixed with `pnpm.overrides` — Astro 3/4 APIs do not run on
Vite 5/6 or `@astrojs/node` 11.

## Progress

### Site (done, PR #282, squash `ca27e3c63`)
- `astro` 4.16.19 → 7.5.1, `@astrojs/node` 7.0.4 → 11.2.0,
  `@astrojs/netlify` 3.1.1 → 8.2.15.
- `@astrojs/tailwind` removed (supports Astro ≤ 5); Tailwind 3.4 + daisyUI 2.52
  stay via `postcss.config.cjs` + `autoprefixer`.
- `ViewTransitions` → `ClientRouter`; Netlify adapter imported from the root
  export (`functionPerRoute` removed in v8); adapter moved to `devDependencies`.
- Node 22.9.0 → 22.23.4 (Astro 7 requires `>=22.23.4`) in the workflows, site
  Dockerfile and site `engines`.
- Site audit: 13 → 0 high/critical.

### App (next)
1. Astro 3 → 7, 180 files. `Astro.glob` / content collections are dead code
   (`src/content/` is unused starter leftovers) — delete instead of migrating.
2. `@astrojs/tailwind` → PostCSS (same as site); `ViewTransitions` →
   `ClientRouter` in `Layout.astro` / `Dashboard.astro`.
3. Node 22.23.4 in the app Dockerfile and `engines` (workflows already bumped).
4. Tailwind 3 → 4 and daisyUI 2 → 5 remain separate majors.

## Non-goals

- Tailwind/daisyUI majors unless the Astro upgrade forces them.
- The nonce-CSP, Lighthouse, Sentry and a11y T3 items.

## Validation

- site: `lint`, `check`, `test`, `build`, `check:bundle`, smoke on :2999
- app: `lint`, `test`, `build`, `check:bundle`, smoke on :3000 (auth flow)
- `pnpm audit --prod --audit-level=high` — frontend advisories cleared
- `pnpm readiness:check:ci` — no regressions
