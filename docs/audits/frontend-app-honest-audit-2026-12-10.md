# frontend `app` Honest Audit — 2026-12-10

**Scope:** `apps/frontend/app/` (214 files: 194 `.astro`, 16 `.ts`, 89 pages,
9 route groups). Astro 3 SSR admin client for the KVADS CMS/telegram domains.
**Method:** checklist pass over
[`FRONTEND_READINESS.md`](../CHECKLISTS/FRONTEND_READINESS.md) (12 sections,
100 pt), grep + targeted reads of layouts, middleware, auth callback, CMS
pages/components, Dockerfile, package.json and workflows. `pnpm --filter app
build` was run locally (passes after removing stale generated `libs/gql` JS
artifacts). No code changes in this audit.

**Headline:** **30/100, 2 T1 blockers — NOT production-ready.** The app renders
user/Telegram-authored content with `set:html` and no sanitizer, and writes the
EdgeDB session token to server logs. On top of that it has no security headers,
no SEO metadata beyond `<title>`, no i18n, no tests, no lint script, no error
reporting, 222 `console.*` calls, and an auth gate that checks a cookie the
callback never sets.

---

## T1 — blocking

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| **T1-APP-1** | CRITICAL | **Stored XSS via publication content.** Telegram post text imported into CMS publications is rendered with `set:html` without DOMPurify or any sanitization. A channel owner (or anyone whose content is imported into an org) can inject `<img onerror=...>` / `<script>` that executes in the org's session. | `src/pages/cms/plans/[id]/publications/[publicationId]/index.astro:82`, `src/components/cms/publications/PublicationCard.astro:164`; no `dompurify`/sanitizer in `package.json` |
| **T1-APP-2** | HIGH | **Session token written to server logs.** `index.astro` logs the raw `edgedb-auth-token` cookie value; the signin page logs the PKCE verifier and challenge. Anyone with log access can replay the session / complete the flow. | `src/pages/index.astro:5`, `src/pages/auth/signin/index.astro:24-26` |

### Additional critical bug (not a checklist T1, but blocking UX)

`src/middleware.ts:27` gates every route on cookie `gel-auth-token`, while the
OAuth callback sets `edgedb-auth-token` (`src/pages/auth/callback/index.astro:37`).
After a successful login the middleware still redirects to the auth server.
`/auth/logout` and `/auth/signout` links have no route (`src/pages/auth/` has no
logout page).

---

## §1-12 scoring (100 pt)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Astro build configuration | 6 | 3 | `output: 'server'` + `@astrojs/node` standalone + tailwind ✓. No `site` URL, no `vite.optimizeDeps.exclude`, no documented experimental flags. Local build only passes after deleting stale `libs/gql/src/__generated__/*.js`. |
| 2 | SSR / hydration | 8 | 4 | SSR + streaming-capable node adapter ✓; PostHog loaded via dynamic `import()` ✓. No `prerender` anywhere (89 pages all SSR); inline scripts in 12+ components; CDN `<script>` tags without `defer` (`quill`, `htmx`). |
| 3 | Auth & session | 10 | 5 | Server-side PKCE + HttpOnly/Secure/SameSite=strict cookie ✓; no tokens in localStorage ✓; server-side cookie check ✓. −5: middleware/callback cookie-name mismatch, logout routes missing, no idle/absolute timeout, no refresh flow, CSRF relies on SameSite only. |
| 4 | Input validation & sanitization | 8 | 3 | Backend DTO validation exists ✓; some `maxlength`/`pattern` ✓; `Astro.params` typed. −5: unsanitized `set:html` (T1-APP-1), 4 unguarded `JSON.parse` on CMS content, no client-side form validation library. |
| 5 | SEO & metadata | 6 | 2 | Per-page `<title>` + favicon ✓; description exists but is a copy of the title. No OG/Twitter, canonical, sitemap, robots, JSON-LD, hreflang, and no `noindex` for a private authenticated app. `apple-touch-icon` points at a missing `pwa-192x192.png`. |
| 6 | Accessibility (WCAG AA) | 10 | 3 | Some `<label>`s and `alt` (15/24 images) ✓. −7: only 9/89 pages have an `<h1>`; no skip link; 5 `onclick` handlers on non-button elements; aria usage sparse (5 occurrences); no `prefers-reduced-motion`; dialogs/`aria-live` unverified. |
| 7 | Performance (CWV) | 12 | 4 | SSR above-the-fold ✓, Astro CSS handling ✓, PostHog lazy ✓, small total `dist` (1.5 MB incl. server). −8: images not lazy/WebP/`<picture>`; Quill+HTMX from CDN block render; no Lighthouse CI, bundle analyzer or budget; no `prefers-reduced-data`; no measured LCP/INP/CLS. |
| 8 | Security headers | 6 | 0 | No CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy or COOP/COEP anywhere (`astro.config.mjs`, `src/`, `Dockerfile`). Inline `<style>`/`<script>` would need nonces. |
| 9 | State management | 8 | 3 | nanostores ✓, theme in `localStorage` (non-sensitive) ✓, some URL state. −5: `@apollo/client` + `@kvads/gql` client dep unused in `src/`; no form-state library; no optimistic updates/rollback; no selector discipline documented. |
| 10 | Error handling & observability | 10 | 1 | Custom 404 ✓ (and a 401 stub). −9: no 500 page, no Sentry/web-vitals, no error boundary, 222 `console.*` calls including the session token (T1-APP-2), no retry/backoff, no loading/empty-state convention. |
| 11 | i18n & localization | 6 | 0 | No Astro `i18n`, no locale files, no `lang` switching (hardcoded `lang="en"`), i18n imports commented out (`Hero.astro`, `env.d.ts`). |
| 12 | CI & quality gates | 10 | 2 | Docker image built in `build.yml`/`dev.yml` ✓, `strictNullChecks` ✓. −8: no lint script/config, no component tests, no Lighthouse CI, no visual regression, no e2e, no bundle budget, no `pnpm audit` gate, no preview deployment. |
| | **Total** | **100** | **30** | Threshold ≥85 + T1 clean → **not met**. |

Arithmetic: 3+4+5+3+2+3+4+0+3+1+0+2 = **30**.

---

## What is genuinely good

- Real server-side PKCE flow with HttpOnly/Secure/SameSite=strict session
  cookie; no auth material in `localStorage`.
- All 89 routes are server-rendered; mutations go through the server, so the
  API token is never shipped to the browser.
- Layered Astro components with shared layouts; Tailwind/daisyUI keeps the CSS
  footprint small.
- PostHog is loaded lazily, and the Docker image is part of the CI build matrix.
- Custom 404 and 401 pages exist.

## T2 backlog (ordered by score impact)

| # | Item | § | Potential |
|---|---|---|---|
| T2-A1 | Sanitize publication content (DOMPurify on the server) or render as text | 4 | +4 |
| T2-A2 | Fix the auth gate cookie name, add `/auth/logout`, session timeout | 3 | +4 |
| T2-A3 | Security headers middleware (CSP with nonces, HSTS, nosniff, frame, referrer, permissions) | 8 | +6 |
| T2-A4 | Error reporting: Sentry, 500 page, web-vitals, remove 222 `console.*` | 10 | +7 |
| T2-A5 | i18n: Astro i18n + locale files, `<html lang>` per route | 11 | +6 |
| T2-A6 | Accessibility pass: skip link, one `h1` per page, labels/alt, reduced motion | 6 | +6 |
| T2-A7 | Performance: lazy images, defer CDN scripts, Lighthouse CI + budget | 7 | +6 |
| T2-A8 | CI: ESLint config, component tests, Lighthouse, size-limit, audit gate | 12 | +6 |
| T2-A9 | SEO: `noindex` for the private app, canonical, OG, sitemap/robots | 5 | +4 |
| T2-A10 | Build: `site` URL, `optimizeDeps`, remove dead Apollo deps | 1, 9 | +3 |

## Verdict

**30/100, 2 open T1 — not production-ready.** The gap is not cosmetic: the app
needs a security pass (XSS, token logging, headers), an auth-flow fix, and the
whole quality infrastructure (lint, tests, Lighthouse, error reporting) that
the backend services already have. Reaching ≥85 is a multi-wave effort, not a
single PR.
