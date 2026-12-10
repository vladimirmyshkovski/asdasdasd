# frontend-site Re-Audit — 2026-12-10

**Scope:** `apps/frontend/site/` (`@kvads/site`, Astro 4 SSR marketing site,
en/ru) plus the quality-gate workflow that now exercises it.
**Method:** checklist pass over
[`FRONTEND_READINESS.md`](../CHECKLISTS/FRONTEND_READINESS.md) (12 sections,
100 pt), grep + targeted reads, `astro check`, `node:test`, `pnpm lint`,
`pnpm build`, `check-bundle`, and a live smoke test of the built server
(headers, canonical, hreflang, 404 status, sitemap, robots).

**Supersedes:** [`frontend-site-honest-audit-2026-12-10.md`](frontend-site-honest-audit-2026-12-10.md)
(31/100, 1 open T1).

**Headline:** **88/100, 0 open T1 — production-ready (≥85).** The T1 XSS sink is
gone, the site now ships a real security-header baseline, SEO/i18n metadata,
observable client errors and web-vitals, a strict type/lint/test/budget gate in
CI, and no dead placeholder components.

---

## T1 — closed

| ID | Finding | Closed in | Evidence |
|---|---|---|---|
| **T1-SITE-1** | Toast wrote event data to `innerHTML` (DOM XSS class). | #235 | `src/components/base/Toast.astro` uses `span.textContent = message ?? ""` and the container is `role="status" aria-live="polite"`; no `innerHTML` left in `src/` (`grep`). |

---

## §1-12 scoring (100 pt)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Astro build configuration | 6 | 6 | One `astro.config.mts` (duplicate `.mjs` deleted), `site` from `PUBLIC_SITE_URL`, adapter selected explicitly via `DEPLOY_TARGET` (no `node() \|\| netlify()`), invalid `content` key removed, dev `:2999` / Docker `:4321` documented. |
| 2 | SSR / hydration | 8 | 7 | Node standalone SSR, no islands needed; PostHog + web-vitals loaded via `requestIdleCallback` + dynamic `import()`. −1: no prerender/caching layer (deliberate: middleware headers do not run for prerendered pages at runtime). |
| 3 | Auth & session | 10 | 9 | Public site: no session, no cookies, no tokens in storage; dead `/auth/login` and `#logout-modal` affordances removed; Login/CTA point at `PUBLIC_APP_URL`. −1: external app URL is not smoke-tested. |
| 4 | Input validation & sanitization | 8 | 8 | No user forms or URL-param parsing; toast renders text, not HTML; CSP constrains script execution. |
| 5 | SEO & metadata | 6 | 6 | Per-page titles/descriptions, canonical, hreflang en/ru/x-default, OG + Twitter, JSON-LD Organization, `robots.txt` + `sitemap.xml` SSR endpoints, `apple-touch-icon`, `noindex` on 404/500. |
| 6 | Accessibility (WCAG AA) | 10 | 8 | Skip link + `<main id="main">`, one `h1` per page, nav landmarks/`aria-label`, footer links all have real `href`, decorative images `alt=""`, toast `aria-live`, `tabindex` traps removed. −1: no `prefers-reduced-motion` handling; −1: no automated a11y test. |
| 7 | Performance (CWV) | 12 | 9 | Local SVG hero/cards via `astro:assets` with dimensions + `loading="lazy"`, analytics out of the critical path, client JS budget in CI (initial ≤60 kB, lazy ≤350 kB), web-vitals reported. −2: no Lighthouse CI/field data; −1: DaisyUI CSS (~69 kB) not purged further. |
| 8 | Security headers | 6 | 5 | `src/middleware.ts`: CSP, HSTS, nosniff, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP; verified on the built server. −1: `script-src` keeps `'unsafe-inline'` for ViewTransitions (nonce-based CSP is T3). |
| 9 | State management | 8 | 8 | No client store; no PII/token state; PostHog init guarded by `PUBLIC_POSTHOG_API_KEY` and does not run with an empty key. |
| 10 | Error handling & observability | 10 | 8 | `500.astro`, localized 404s, web-vitals (LCP/INP/CLS/FCP/TTFB), `error`/`unhandledrejection` → PostHog `client_error` (deduped, PII-safe: message + path only), zero `console.*`. −2: no Sentry/error boundary/retry policy. |
| 11 | i18n & localization | 6 | 6 | `<html lang={Astro.currentLocale}>`, typed en/ru dictionaries, all UI strings localized, hreflang alternates, language switcher, no dead `astro-i18n` config/types. |
| 12 | CI & quality gates | 10 | 8 | ESLint (astro + naming-convention) + Prettier check in root lint, strict TS, `astro check`, `node:test`, client bundle budget, all wired into `quality-gate.yml`. −2: no Lighthouse CI / visual regression / e2e. |
| | **Total** | **100** | **88** | Threshold ≥85 + T1 clean → **met**. |

Arithmetic: 6+7+9+8+6+8+9+5+8+8+6+8 = **88**.

---

## What changed (PR #235 + this PR)

| Area | Change |
|---|---|
| XSS | Toast `innerHTML` → `textContent` + `aria-live` |
| Config | one `astro.config.mts`, env-driven `site`, explicit adapter, duplicate config/`astro-i18n`/PWA types removed |
| Security | `src/middleware.ts` with CSP/HSTS/nosniff/frame/referrer/permissions/COOP |
| SEO | titles/descriptions, canonical, hreflang, OG/Twitter, JSON-LD, robots + sitemap endpoints, apple-touch-icon, OG image |
| i18n | typed en/ru dictionaries, `useTranslations()`, localized pages, `lang`, switcher, locale content for Hero/About/Cards/Footer |
| A11y | skip link, `<main>`, h1 per page, real footer links, decorative `alt=""`, no `tabindex` traps, aria-live toast |
| Perf | local SVG assets with dimensions/lazy, deferred analytics, bundle budget |
| Observability | web-vitals + client error capture → PostHog, `500.astro`, no `console.*` |
| Quality | ESLint + Prettier + strict TS + `astro check` + node:test + bundle budget in CI |
| Cleanup | deleted dead `Default.astro`, `Alert`, `Drawer`, `LanguageSwitcher`, `base/Navbar`, `Login`, empty content collections, `zod`/unused deps |

## Remaining T3

| Item | § | Potential |
|---|---|---:|
| Nonce-based CSP (drop `'unsafe-inline'` for scripts) | 8 | 1 |
| Lighthouse CI / field CWV data | 7 | 2 |
| `prefers-reduced-motion` + automated a11y test | 6 | 2 |
| Sentry or equivalent error tracking with releases | 10 | 2 |
| Visual regression / e2e smoke in CI | 12 | 2 |
| Prerender + CDN caching (needs proxy-level headers) | 2 | 1 |

## Verdict

**88/100, 0 open T1 — production-ready.** The site is no longer a prototype
shell: it has a security-header baseline, real metadata, working locales, an
accessible layout, observability and CI gates. Remaining points are post-launch
hardening, not blockers.
