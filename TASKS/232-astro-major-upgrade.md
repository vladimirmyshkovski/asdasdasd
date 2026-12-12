# Task #232: Astro major upgrade (app 3 → 7, site 4 → 7)

**Status**: Done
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

### App (done, PR #283, squash `494755b62`)
- `astro` 3.6.5 → 7.5.1, `@astrojs/node` 6.1.0 → 11.2.0,
  `prettier-plugin-astro` 0.14.1 → 1.1.2.
- `@astrojs/tailwind` removed; same PostCSS path as the site (Tailwind 3.4 +
  daisyUI 2.52 unchanged). `ViewTransitions` → `ClientRouter`.
- `tsconfig` `moduleResolution` `node` → `bundler` (Astro 7 package exports);
  the PostHog type now comes from the slim module.
- Dead `src/content/` starter leftovers and stale generated types deleted;
  `@content` alias removed. Node 22.23.4 in the app Dockerfile and `engines`.
- App audit: 16 → 2 high/critical (the two left are `@graphql-tools/utils`
  11 → 12, a separate major). Frontend (app + site) is at 2.

### Remaining (separate tasks)
- Tailwind 3 → 4 and daisyUI 2 → 5.
- `@graphql-tools/utils` 11 → 12 in `libs/gql`.
- The 76 pre-existing `astro check` errors in the app (not in CI).

## Non-goals

- Tailwind/daisyUI majors unless the Astro upgrade forces them.
- The nonce-CSP, Lighthouse, Sentry and a11y T3 items.

## Validation

- site: `lint`, `check`, `test`, `build`, `check:bundle`, smoke on :2999
- app: `lint`, `test`, `build`, `check:bundle`, smoke on :3000 (auth flow)
- `pnpm audit --prod --audit-level=high` — frontend advisories cleared
- `pnpm readiness:check:ci` — no regressions
