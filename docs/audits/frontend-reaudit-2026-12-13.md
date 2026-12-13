# Frontend Re-Audit — 2026-12-13

**Scope:** `apps/frontend/site/` (`@kvads/site`, public marketing site, en/ru)
and `apps/frontend/app/` (`@kvads/app`, authenticated admin) plus the quality
gate that now exercises both.
**Method:** checklist pass over
[`FRONTEND_READINESS.md`](../CHECKLISTS/FRONTEND_READINESS.md) (12 sections,
100 pt), reading the merged diffs of #234–#241 and re-running the gates:
`astro check`, `node:test`, `pnpm lint`, `pnpm build`, `check:bundle`,
Playwright smoke (site), Lighthouse CI (site), `readiness-check`.

**Previous audits:** [`frontend-site-reaudit-2026-12-10.md`](frontend-site-reaudit-2026-12-10.md),
[`frontend-app-reaudit-2026-12-10.md`](frontend-app-reaudit-2026-12-10.md).

**Headline:** **site 94/100**, **app 92/100**, both 0 open T1 —
production-ready (≥85). Since 2026-12-10 the site gained Lighthouse CI, a real
Tailwind entrypoint (it shipped no CSS at all), a browser smoke suite, an
a11y gate at 1.0 and env-gated Sentry; the app gained a gated `astro check`,
a11y lint and the same Sentry integration.

---

## §1-12 scoring — site (94/100)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Astro build configuration | 6 | 6 | One `astro.config.mts`, `site` from `PUBLIC_SITE_URL`, adapter selected by `DEPLOY_TARGET`; `src/styles/global.css` is now imported by `Layout.astro` (it was missing — pages shipped no CSS). |
| 2 | SSR / hydration | 8 | 7 | Node standalone SSR; no islands. −1: no prerender/CDN cache layer (deliberate: middleware headers do not run on prerendered pages). |
| 3 | Auth & session | 10 | 9 | Public site: no session, cookies or storage tokens; Login points at `PUBLIC_APP_URL`. −1: the external app URL is not smoke-tested. |
| 4 | Input validation & sanitization | 8 | 8 | No user forms; toast renders text; CSP restricts script sources. |
| 5 | SEO & metadata | 6 | 6 | Canonical, hreflang en/ru/x-default, OG/Twitter, JSON-LD, `robots.txt`, SSR sitemap, `noindex` on 404/500. |
| 6 | Accessibility (WCAG AA) | 10 | 10 | Skip link, one `h1`, landmarks, `prefers-reduced-motion`, `layout.a11y.test.ts`, and **Lighthouse a11y = 1.0** enforced on `/`, `/about`, `/ru/`, `/ru/about` (#241). |
| 7 | Performance (CWV) | 12 | 10 | LHCI runs the built server in CI (`HOST=127.0.0.1 PORT=4321`, host Chrome) — 100 perf on `/`, `/ru/`, `/ru/about` and 82 on `/about` in a loaded run; ~59 kB CSS budgeted, bundle budget gated. −1: no field CWV; −1: DaisyUI CSS not purged. |
| 8 | Security headers | 6 | 5 | CSP/HSTS/nosniff/frame/referrer/permissions/COOP; e2e asserts the headers on the built server. −1: `script-src` keeps `'unsafe-inline'` (nonce CSP blocked by `ClientRouter`). |
| 9 | State management | 8 | 8 | No client store, no PII state; PostHog init guarded by `PUBLIC_POSTHOG_API_KEY`. |
| 10 | Error handling & observability | 10 | 10 | `500.astro`, localized 404s, web-vitals, deduped `client_error` → PostHog, **Sentry** with release and hidden source maps when `PUBLIC_SENTRY_DSN` is set (#240); no DSN means the SDK is not bundled. |
| 11 | i18n & localization | 6 | 6 | `<html lang>`, typed en/ru dictionaries, hreflang alternates, switcher. |
| 12 | CI & quality gates | 10 | 9 | Lint, `astro check`, `node:test`, bundle budget, **Lighthouse CI**, **Playwright smoke (8 tests: pages, switcher, 404, headers, sitemap)** (#239). −1: no visual regression. |
| | **Total** | **100** | **94** | Threshold ≥85 + T1 clean → **met**. |

Arithmetic: 6+7+9+8+6+10+10+5+8+10+6+9 = **94**.

## §1-12 scoring — app (92/100)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Astro build configuration | 6 | 6 | `output: 'server'`, `@astrojs/node`, Tailwind, `vite.optimizeDeps.exclude` for the linked `@kvads/gql`. |
| 2 | SSR / hydration | 8 | 7 | Every route SSR (correct for an authenticated app), analytics behind `requestIdleCallback`. −1: no explicit `prerender` annotations. |
| 3 | Auth & session | 10 | 9 | Server-side PKCE, HttpOnly/Secure/SameSite=Strict cookies, logout clears all, 8 h + 30 min idle timeout. −1: no refresh flow. |
| 4 | Input validation & sanitization | 8 | 8 | `sanitize-html` allowlist, typed params, guarded `JSON.parse`, upload limits. |
| 5 | SEO & metadata | 6 | 6 | Private app: `noindex`, `X-Robots-Tag`, `robots.txt` disallow. |
| 6 | Accessibility (WCAG AA) | 10 | 9 | Skip link, one `h1`, alt/labels, `aria-live` uploads, reduced motion, a11y ESLint rules (#235), `layout.a11y.test.ts`. −1: no documented screen-reader/contrast pass. |
| 7 | Performance (CWV) | 12 | 9 | ~7 kB gzip initial JS, lazy PostHog, deferred CDN, lazy images, bundle budget in CI, web-vitals reported. −2: no Lighthouse on an authenticated session/field data; −1: no bundle analyzer. |
| 8 | Security headers | 6 | 5 | CSP/HSTS/nosniff/frame/referrer/permissions/COOP. −1: `'unsafe-inline'` in `script-src`. |
| 9 | State management | 8 | 8 | Server state via `@kvads/gql`, nanostores for client-only bits, no tokens in `localStorage`. |
| 10 | Error handling & observability | 10 | 10 | `500`/localized `404`, web-vitals, `client_error` capture, **Sentry** with release + hidden source maps behind `PUBLIC_SENTRY_DSN` (#240). |
| 11 | i18n & localization | 6 | 6 | Single-locale internal tool; `lang="en"`; i18n is product scope, not a gap. |
| 12 | CI & quality gates | 10 | 9 | Lint (+a11y), `node:test`, build, bundle budget, **`astro check` gated** (#234), PR image. −1: no Lighthouse/e2e/visual regression. |
| | **Total** | **100** | **92** | Threshold ≥85 + T1 clean → **met**. |

Arithmetic: 6+7+9+8+6+9+9+5+8+10+6+9 = **92**.

---

## What moved since 2026-12-10

| Area | Change | PR |
|---|---|---|
| Site styling | `src/styles/global.css` + import in `Layout.astro`; `check:bundle` fails if the compiled DaisyUI sheet disappears; contrast fixes exposed by the styles (`btn-neutral`, `btn-outline`, `footer-title`). | #241 |
| Site a11y | Lighthouse a11y threshold 0.95 → **1.0**, four pages at 100; LHCI pinned to `HOST=127.0.0.1 PORT=4321` (the old config only passed by environment luck). | #241 |
| Site e2e | Playwright smoke of the built standalone server: 4 pages (status, `h1`, `lang`), language switcher, 404, CSP/`X-Frame-Options`/`X-Content-Type-Options`, sitemap. Runs in the Quality Gate. | #239 |
| Site LHCI | `lhci autorun` in the Quality Gate with reports as artifacts. | #236 |
| Sentry (both) | Env-gated `@sentry/astro`: release from `PUBLIC_SENTRY_RELEASE`, hidden source maps uploaded only with `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT`, CSP `connect-src` extended, Docker/build-arg plumbing; no DSN = no SDK in the bundle. | #240 |
| App types | `astro check` clean from ~75 errors and gated in CI. | #234 |
| App a11y | a11y ESLint rules enabled and violations fixed. | #235 |
| Gateway | `schema.gql` regenerated + drift gate (keeps `@kvads/gql` codegen honest for the app). | #237 |

## Remaining T3 (no merged change yet)

| Domain | Item | § | Points |
|---|---|---|---:|
| site | Nonce-based CSP without `unsafe-inline` (blocked: Astro CSP does not support `ClientRouter`) | 8 | 1 |
| site | Field Core Web Vitals | 7 | 1 |
| site | Visual regression | 12 | 1 |
| site | Prerender + proxy-level headers for CDN caching | 2 | 1 |
| app | Nonce-based CSP without `unsafe-inline` | 8 | 1 |
| app | Lighthouse on an authenticated session + field CWV | 7 | 2 |
| app | Screen-reader/contrast pass | 6 | 1 |
| app | Visual regression / e2e smoke in CI | 12 | 2 |

## Verification

```bash
pnpm --filter @kvads/site check
pnpm --filter @kvads/site build && pnpm --filter @kvads/site check:bundle
cd apps/frontend/site && pnpm exec playwright test && pnpm exec lhci autorun
pnpm --filter @kvads/app check && pnpm --filter @kvads/app build
pnpm --filter @kvads/app check:bundle
pnpm readiness:check:ci
```
