# frontend-site Honest Audit — 2026-12-10

**Scope:** `apps/frontend/site/` (`@kvads/site`, Astro 4.0.3 SSR marketing site, 32 src files, 5 pages, 2 locales en/ru) plus root CI workflows that touch it.
**Method:** read-only grep + targeted reads of every config, layout, page, component, util, content schema, i18n file, Dockerfile, tsconfig, eslint/prettier config, AGENTS.md, and root `.github/workflows/*.yml` references. `pnpm --filter @kvads/site build` was run from repo root (passed). No e2e, no dev server, no `pnpm install`, no `pnpm audit` (network), no code edits.
**Checklist:** [`docs/CHECKLISTS/FRONTEND_READINESS.md`](../CHECKLISTS/FRONTEND_READINESS.md) (12 sections, 100 pt, T1 list).
**Related:** [`cms-service-honest-audit-2026-12-09.md`](cms-service-honest-audit-2026-12-09.md) (style reference). `docs/PRODUCTION_READINESS.json` not modified.

**Headline:** **31/100, 1 Tier-1 blocker. NOT production-ready.**
Build passes and the app is a small public SSR marketing shell, but it ships with an unsanitized `innerHTML` XSS sink, no SEO/security-header baseline, hardcoded-English layout for ru routes, dead/placeholder UI, and no meaningful quality gates beyond a green build.

---

## T1 — blocking

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| **T1-SITE-1** | HIGH | **Unsanitized HTML sink in toast notifications.** `Toast.astro` writes event data directly to `innerHTML` with no sanitization/escaping (`span.innerHTML = message as string`). Any caller that dispatches `notification` with attacker-controlled `message` gets DOM XSS. No DOMPurify/sanitizer dependency exists in `apps/frontend/site/package.json`. Equivalent risk class to the checklist's `set:html` T1. | `src/components/base/Toast.astro:24`, `package.json` (no sanitizer dep) |

### T1 items checked / not triggered

- **Auth bypass:** N/A for current scope. App is public marketing-only; no protected routes, no session cookies, no tokens in storage. Dead auth links exist (`/auth/login`, `#logout-modal`) but there is no protected data behind them. `src/components/pages/Navbar.astro:16`, `src/components/base/Navbar.astro:35-41`.
- **PII in PUBLIC_*:** no secret leak found. `.env.example` exposes only `PUBLIC_POSTHOG_API_KEY` / `PUBLIC_POSTHOG_HOST` (expected public PostHog keys). `src/utils/posthog.ts:5-8` reads them via `process.env.PUBLIC_*` (wrong Astro client idiom, but not a secret exposure).
- **Critical CVE (HIGH+):** not verified (`pnpm audit` not run; no network installs constraint). Deps are old (`astro@^4.0.3`, `daisyui@^2.52.0`, `@astrojs/netlify@^3.1.1`) — audit required before launch.
- **Telegram WebApp validation:** N/A, not a Telegram WebApp.

---

## §1-12 scoring (frontend checklist, 100 pt)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Astro Build Configuration | 6 | 2 | `output: 'server'` + `@astrojs/node` adapter present (`astro.config.mjs:1-19`, `astro.config.mts:1-24`); build passes. Gaps: duplicate config files (`astro.config.mjs` + `astro.config.mts`); adapter expression is nonsense (`node(...) || netlify(...)` always picks node, both imported) (`astro.config.mjs:5-10`); `site` URL missing; invalid `content` key in Astro config (`astro.config.mjs:20`); unused `@astrojs/netlify`/`@astrojs/vercel` deps (`package.json:19,24`); Docker serves `:4321` while dev/config port is `:2999` (`Dockerfile:38-46`, `astro.config.mjs:22`). |
| 2 | SSR / Hydration Strategy | 8 | 3 | SSR build works (`pnpm --filter @kvads/site build` exit 0, server+client built). Gaps: no `export const prerender` anywhere (marketing pages `/`, `/ru/`, `/ru/about`, 404s all server-rendered on demand); no islands/client components; no streaming/configured cache strategy; PostHog is eagerly imported in Layout head script on every page, producing a 198.14 kB / 66.72 kB gzip client chunk (`src/layouts/Layout.astro:16-19`, build output `dist/client/_astro/module.D1Qqj0GM.js`). |
| 3 | Auth & Session | 10 | 5 | N/A for most items: public site, no server session, no cookies, no token storage, no protected routes. Gaps: dead auth affordances imply missing flows (`/auth/login` link, `#logout-modal`, commented profile/settings) (`src/components/pages/Navbar.astro:16`, `src/components/base/Navbar.astro:35-41`); no actual login route exists under `src/pages/`. |
| 4 | Input Validation & Sanitization | 8 | 3 | No user forms/URL-param parsing/JSON.parse on input. Gaps: DOM XSS sink via `innerHTML` in toast (`src/components/base/Toast.astro:24`); no sanitization policy; no CSP to constrain script execution (see §8). |
| 5 | SEO & Metadata | 6 | 1 | Per-page `<title>` exists. Gaps: titles are generic (`Index page`, `About page`, `error`/`404 page`) (`src/pages/index.astro:12`, `src/pages/ru/about.astro:8`, `src/pages/404.astro:5`, `src/pages/ru/404.astro:5`); no `<meta name="description">`, no OG/Twitter tags, no canonical, no robots.txt, no sitemap integration, no JSON-LD, no hreflang, no apple-touch-icon (`src/layouts/Layout.astro:13-24`, `public/` contains only `favicon.svg`); `html lang` hardcoded to `en` for all pages including ru (`src/layouts/Layout.astro:13`, `src/layouts/Default.astro:8`). |
| 6 | Accessibility (WCAG 2.1 AA) | 10 | 3 | Some semantic structure exists (h1 on hero/404, labels on drawer checkbox in commented areas absent). Gaps: footer uses `<a>` without `href` for 7 links (`src/components/base/Footer.astro:21-35`); navbar search input has no label (`src/components/base/Navbar.astro:19`); `tabindex="1"` used (`src/components/base/Navbar.astro:22,28`); avatar alt is literal `"avatar.alt"` and image is external placeimg (`src/components/base/Navbar.astro:24`); dead/placeholder external images (placeimg.com) (`Cards.astro:30`, `Navbar.astro:24`); hero CTA is a `<button>` with no action (`src/components/pages/index/Hero.astro:24`); no skip-to-content, no focus trap/modal semantics, no `aria-live` for toast, no `prefers-reduced-motion` handling, no keyboard/a11y test evidence. |
| 7 | Performance (Core Web Vitals) | 12 | 2 | Build passes; SSR renders above-fold HTML. Gaps: no image optimization/`width`/`height`/lazy loading; hero uses remote CSS background image (`https://daisyui.com/images/stock/photo-1507358522600-9f71e620c44e.jpg`) (`src/components/pages/index/Hero.astro:17`); cards/navbar use dead `placeimg.com` images; no font subsetting/display strategy; PostHog eagerly loaded on every page (66.72 kB gzip chunk) (`src/layouts/Layout.astro:16-19`); no Lighthouse CI, no bundle analyzer, no web-vitals reporting, no `prefers-reduced-data`; no route-level code splitting evidence beyond default build. |
| 8 | Security Headers | 6 | 0 | No security headers found. No CSP/HSTS/X-Frame-Options/X-Content-Type-Options/Referrer-Policy/Permissions-Policy/COOP/COEP in source, config, middleware, or deploy files. No `netlify.toml`/`vercel.json`/`_headers`/middleware present (`rg` over `apps/frontend/site`, config files). |
| 9 | State Management | 8 | 6 | Minimal public site; no client store, no PII/localStorage token state observed. Theme is static (`data-theme="corporate"`). Gaps: PostHog init uses `process.env.PUBLIC_POSTHOG_API_KEY ?? ""` and initializes even with empty key (`src/utils/posthog.ts:5-10`); no URL state patterns (not needed today). |
| 10 | Error Handling & Observability | 10 | 2 | Custom 404 pages exist (`src/pages/404.astro`, `src/pages/ru/404.astro`). Gaps: 404 pages are placeholders (`<h1>404!</h1>` / `error` title); no 500 page; no Sentry/error boundary; no web-vitals reporting; console/analytics sanitization not configured; PostHog init has no env guard beyond empty string; toast is the only notification mechanism and is unsafe (T1-SITE-1). |
| 11 | i18n & Localization | 6 | 2 | Astro i18n configured (`astro.config.mjs:15-18`, locales en/ru, default en); ru routes exist (`src/pages/ru/index.astro`, `ru/about.astro`, `ru/404.astro`). Gaps: `src/i18n/en.json` and `src/i18n/ru.json` are empty (`{}`); hardcoded English strings across components/pages; `<html lang="en">` hardcoded in both layouts so ru pages announce wrong language (`src/layouts/Layout.astro:13`, `src/layouts/Default.astro:8`); hero always imports `./en.md` regardless of locale (`src/components/pages/index/Hero.astro:2-11`); no hreflang/canonical locale alternates; no `Intl` date/currency formatting; leftover `astro-i18n` config/types (`astro.i18n.config.ts`, `src/types/astro-i18n.d.ts`, `src/env.d.ts` refs) with no `astro-i18n` dep. |
| 12 | CI & Quality Gates | 10 | 2 | `pnpm --filter @kvads/site build` passes locally (verified 2026-12-10). Root CI builds site Docker image on relevant changes (`.github/workflows/build.yml:70,88,96`, `.github/workflows/dev.yml:43-73`). Gaps: no site lint/test/lighthouse/visual-regression/e2e workflow; `lint` script is Prettier only (`package.json:9-10`), eslint/jsx-a11y deps/config exist but no runnable eslint script and a11y not enforced; no tests (`no test script`); no bundle size budget; tsconfig extends `astro/tsconfigs/base` with `strictNullChecks` but not strict mode (`tsconfig.json:2-24`); no `pnpm audit` gate. |

**Total: 31/100.** (2+3+5+3+1+3+2+0+6+2+2+2)

---

## What is genuinely good

- **Build is green.** `pnpm --filter @kvads/site build` completes (Astro 4, SSR server + client build, 17 client modules) — the app is not in a broken-build state.
- **Small, readable surface.** 32 src files, 5 pages, simple layout/component structure; easy to reason about and cheap to refactor.
- **SSR adapter/Docker path exists.** Node standalone adapter is wired and Dockerfile builds/runs a production image (`Dockerfile`, `astro.config.mjs`).
- **Basic i18n routing scaffolding exists.** Astro i18n locales/default configured and `ru/` routes are present, giving a starting point for real localization.
- **No auth/token storage footguns.** As a public site it avoids the common frontend T1s around localStorage tokens and client-side auth decisions.

## T2 — scored backlog

| # | Item | § | Tier |
|---|---|---:|---|
| T2-1 | Replace toast `innerHTML` sink with safe text rendering (`textContent`) and add a small sanitizer policy for any future rich content. | 4,10 | T1-fix |
| T2-2 | Add security headers (CSP with nonces/strict script-src, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors) via platform headers/middleware. | 8 | T2 |
| T2-3 | Fix SEO baseline: unique titles/descriptions, canonical, OG/Twitter, robots.txt, sitemap integration, JSON-LD, hreflang alternates, apple-touch-icon. | 5 | T2 |
| T2-4 | Fix i18n correctness: set `<html lang={Astro.currentLocale}>`, localize hero/content by locale, populate/use translation files, remove dead `astro-i18n` leftovers or wire them intentionally. | 11 | T2 |
| T2-5 | Make marketing pages static/prerendered where possible; keep SSR only where needed; defer/lazy-load PostHog and avoid init with empty key (`import.meta.env.PUBLIC_*`). | 2,7,9 | T2 |
| T2-6 | Accessibility pass: real hrefs/buttons, labels, tabindex cleanup, skip link, focus styles/trap where needed, aria-live toast, alt text, reduced-motion support. | 6 | T2 |
| T2-7 | Replace dead external placeholders (placeimg, daisyUI stock URL) with owned optimized assets (`astro:assets`, dimensions, lazy, formats). | 7 | T2 |
| T2-8 | Add 500/error boundary page and observability (Sentry + web-vitals) with PII-safe config. | 10 | T2 |
| T2-9 | Consolidate config (`astro.config.*` single source), set `site`, remove invalid/unused config keys/deps, align dev/docker ports/docs. | 1 | T2 |
| T2-10 | Add quality gates: eslint+jsx-a11y script, strict TS, tests (component/e2e smoke), Lighthouse/size budgets in CI, dependency audit. | 12 | T2 |

## Verdict

**31/100, 1 open T1 (T1-SITE-1) — not production-ready.** The site builds, but it is still a prototype marketing shell: unsafe toast HTML injection, no security headers, no SEO/social metadata, broken locale semantics (`lang=en` on ru pages), placeholder/dead UI, and no CI quality gates beyond image/build. Fix T1-SITE-1 and the security/SEO/i18n baseline before treating this as production-ready.

**Suggested fix order:** T1-SITE-1 (toast XSS) → T2-2 (security headers/CSP) → T2-3/T2-4 (SEO + i18n correctness) → T2-5/T2-7 (rendering/perf/assets) → T2-8/T2-10 (observability + CI gates).
