# tests/e2e AGENTS.md

## OVERVIEW

Playwright browser E2E tests for the Kvads monorepo. Package: `@kvads/e2e-tests`. Runs against the Astro frontend at `localhost:3000`. 3 browser projects (chromium, firefox, webkit) configured in `playwright.config.ts`. 1 spec file (`tests/example.spec.ts`) with 7 auth flow tests, plus 1 basic title check in `auth/index.ts`.

This is a **separate suite** from the per-service supertest E2E tests (e.g., api-gateway `test:e2e` runs Jest). Root `pnpm test:e2e` targets this Playwright suite; `pnpm test:e2e:local` targets the api-gateway supertest suite via `infra/test/run.sh`.

## STRUCTURE

```
tests/e2e/
  tests/
    example.spec.ts      # 7 test cases: signin/signup page titles, signin flow, app/channel/CMS navigation
  auth/
    index.ts             # 1 test: welcome page title check (auth context placeholder)
  tests-examples/
    demo-todo-app.spec.ts # Playwright demo, not part of the suite
  playwright.config.ts   # 3 browser projects, HTML reporter, retry config, no baseURL
  .github/workflows/
    playwright.yml       # CI workflow for main/master pushes + PRs
  .gitignore             # node_modules/, test-results/, playwright-report/
  package.json           # @playwright/test ^1.60.0
```

## ENTRY POINTS

- `pnpm --filter @kvads/e2e-tests test:e2e` -- run Playwright suite directly
- `pnpm test:e2e` -- root alias for the above
- `pnpm test:e2e:local` -- docker compose up + api-gateway supertest (NOT this suite)
- `npx playwright test` -- raw, from `tests/e2e/`

CI runs `npx playwright test` from this directory. No webServer config in Playwright: the test stack must be up before calling it.

## WHERE TO LOOK

| Goal | File |
|------|------|
| Add/edit browser tests | `tests/example.spec.ts` |
| Auth context / page objects | `auth/index.ts` |
| Browser matrix + reporter | `playwright.config.ts` |
| CI pipeline | `.github/workflows/playwright.yml` |
| Test stack (docker) | `infra/test/docker-compose.yml` |
| Local e2e runner | `infra/test/run.sh` |

## CONVENTIONS

- Playwright native API only (no Jest, no other test runner).
- `test.describe` for grouping; `test(...)` for individual cases.
- Use `page.goto()` with full URL (no baseURL configured).
- Read env vars at module level via `process.env.TEST_USER_EMAIL` and `process.env.TEST_USER_PASSWORD`.
- `fullyParallel: true` by default. Tests must not share state.
- `trace: on-first-retry` for debugging failures.
- `.gitignore` keeps test-results, playwright-report, blob-report.

## ANTI-PATTERNS

- Hardcoding credentials. Always use `TEST_USER_EMAIL` / `TEST_USER_PASSWORD`.
- Shared test state between files. Each spec is independent.
- No `baseURL` set. All `goto()` calls use literal `http://localhost:3000/...`.
- Do NOT add `dotenv`. Env vars must come from the caller (CI, docker-compose).
- Bug in `example.spec.ts` line 3: `TEST_USER_PASSWORD` reads `process.env.TEST_USER_EMAIL` (copy-paste typo). Fix this if working on the file.

## COMMANDS

```bash
pnpm --filter @kvads/e2e-tests test:e2e           # run all 3 browsers
npx playwright test                                 # same, from tests/e2e
npx playwright test --project chromium              # single browser
npx playwright test --headed                        # visible browser
npx playwright test --debug                         # debug mode
pnpm test:e2e:local                                 # infra/test/run.sh (NOT this suite)
```

## NOTES

- Requires `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` set in the environment.
- The test stack (edgedb, redis, auth-service, api-gateway) must be running. No `webServer` in config.
- HTML report lands in `playwright-report/` after each run.
- 7 tests x 3 browsers = 21 test runs total. CI uses 1 worker to avoid overload.
