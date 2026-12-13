# Task #239: site e2e smoke in the Quality Gate

**Status**: Done
**Branch**: `feature/239-site-e2e`
**Source**: site readiness re-audit §12 T3 — "Visual regression / e2e smoke
in CI". The site has `astro check`, `node:test` unit tests, a bundle budget
and Lighthouse, but nothing verifies the rendered pages in a browser.

## Problem

The four public pages are only checked statically. A broken route, a
regressed language switch, a missing heading, a wrong status code or a
stripped security header would pass every current gate.

## Plan

1. Add `@playwright/test` (same `^1.60.0` as `tests/e2e`) to the site
   devDependencies.
2. `apps/frontend/site/playwright.config.ts`: one chromium project, base URL
   `http://127.0.0.1:4321`, `webServer` runs the built standalone entry
   (`node dist/server/entry.mjs`), no external stack needed.
3. `apps/frontend/site/e2e/site.smoke.spec.ts`:
   - `/`, `/about`, `/ru/`, `/ru/about` return 200 and render one `h1`;
   - `html[lang]` is `en` on `/` and `ru` on `/ru/`;
   - the language switcher links to the counterpart page;
   - an unknown path returns the 404 page with status 404;
   - `/` carries CSP, `X-Frame-Options`, `X-Content-Type-Options`;
   - `/sitemap.xml` is 200 and contains the public URLs.
4. `"test:e2e": "playwright test"` in the site `package.json`.
5. Quality Gate runs it after the site build and Lighthouse (the dist is
   already there).
6. Update `docs/frontend/SITE.md` and `docs/DEPENDENCIES.md`.

## Done criteria

- `pnpm --filter @kvads/site test:e2e` passes locally and in CI.
- The suite uses the built server, not `astro dev`.
- No visual baselines, no external services, no credentials.
- Existing site checks/build/bundle/Lighthouse stay green.

## Result (PR #289, squash `e50977bdd`)

- `@playwright/test` + `playwright.config.ts` run the built standalone server
  on `127.0.0.1:4322`, reusing the host Chrome with the same
  `--no-sandbox --disable-dev-shm-usage` flags as LHCI.
- 8 tests: four pages 200 + one `h1` + `html[lang]`, language switcher
  (trailing slash tolerated), 404 status, CSP/X-Frame-Options/
  X-Content-Type-Options, sitemap with both locales.
- `Site e2e smoke` step in the Quality Gate after Lighthouse; Playwright
  artifacts gitignored.


## Non-goals

- Visual regression screenshots (separate task; needs stable baselines).
- The authenticated app (`tests/e2e` GQL suite owns that surface).
- `publications` (Astro 3, out of scope).
