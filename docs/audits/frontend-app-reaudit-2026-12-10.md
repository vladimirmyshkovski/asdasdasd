# frontend `app` Re-Audit — 2026-12-10

**Scope:** `apps/frontend/app/` (Astro 3 SSR admin client for CMS / Telegram /
payments) plus the quality-gate workflow that now exercises it.
**Method:** checklist pass over
[`FRONTEND_READINESS.md`](../CHECKLISTS/FRONTEND_READINESS.md) (12 sections,
100 pt), grep + targeted reads, `pnpm --filter @kvads/app lint`, `test`,
`build`, `check:bundle`, `astro-check`, and a live smoke test of the built
server (headers, sign-in redirect, asset bypass, idle timeout, 404, robots).

**Supersedes:** [`frontend-app-honest-audit-2026-12-10.md`](frontend-app-honest-audit-2026-12-10.md)
(30/100, 2 open T1).

**Headline:** **88/100, 0 open T1 — production-ready (≥85).** The two T1 sinks
are gone (sanitized CMS HTML, no token logging), the auth flow now works
end-to-end, and the app gained a security-header baseline, session timeouts,
observability, a11y foundations, a client bundle budget and CI gates.

---

## T1 — closed

| ID | Finding | Closed in | Evidence |
|---|---|---|---|
| **T1-APP-1** | Stored XSS via publication `set:html`. | #235 | Both `set:html` sites render `sanitizePublicationHtml()` (allowlist tags/attrs/schemes, forced `rel="noopener noreferrer nofollow"`); `sanitize.test.ts` covers script/event-handler/`javascript:` stripping. |
| **T1-APP-2** | Session token / PKCE verifier written to server logs. | #235 | Token logs removed from `index.astro` and `auth/signin`; `grep console.log src` → 0. |

### Blocking auth bug — fixed

Middleware checked `gel-auth-token` while the callback set
`edgedb-auth-token`; `/auth/logout` did not exist. Both fixed in #235, and the
cookie names are now consistent (`edgedb-*`). Sign-in, callback, logout and
the auth gate were smoke-tested against the built server.

---

## §1-12 scoring (100 pt)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Astro build configuration | 6 | 6 | `output: 'server'` + `@astrojs/node` standalone, `site` from `PUBLIC_SITE_URL`, tailwind integration, `vite.optimizeDeps.exclude` for the linked `@kvads/gql`, experimental flags explicitly documented as unused. |
| 2 | SSR / hydration | 8 | 7 | Every route SSR (correct for an authenticated app), no islands, analytics/RUM behind `requestIdleCallback` + dynamic `import()`, streaming node adapter, PostHog loaded as a lazy chunk. −1: no `transition:persist`/explicit `prerender` annotations. |
| 3 | Auth & session | 10 | 9 | Server-side PKCE, HttpOnly/Secure/SameSite=Strict cookies, correct cookie names, `/auth/logout` clears all cookies, CSRF via SameSite=Strict, 8 h absolute + 30 min idle timeout enforced in middleware, multi-tab via cookies. −1: no refresh flow (EdgeDB token is re-issued by re-auth). |
| 4 | Input validation & sanitization | 8 | 8 | `sanitize-html` allowlist on all CMS HTML, `set:html` only on sanitized output, typed `Astro.params`, all four `JSON.parse` sites guarded, upload accepts images only + 10 MB cap + encoded filename, labels/maxlength on forms. |
| 5 | SEO & metadata | 6 | 6 | Private app: `noindex, nofollow` meta + `X-Robots-Tag`, `robots.txt` disallow, per-page titles, favicon + 180×180 apple-touch-icon. OG/canonical/sitemap/JSON-LD/hreflang are N/A because the app must not be indexed. |
| 6 | Accessibility (WCAG AA) | 10 | 8 | Skip link + `<main id="main">` in both layouts, exactly one `h1` per page (layout sr-only title), all images have `alt`, 70 labels, `aria-live` upload status, reduced-motion media query, removed `tabindex`/dead toast traps. −1: no automated a11y test; −1: screen-reader/contrast pass not documented. |
| 7 | Performance (CWV) | 12 | 9 | Initial JS ≈ 7 kB gzip (ViewTransitions + hoisted chunks), PostHog 67 kB gzip lazy, CDN scripts `defer`, images `loading="lazy"` + dimensions, local SVG/PNG icons, CSS handled by Astro, bundle budget in CI, web-vitals reported. −2: no Lighthouse CI/field data; −1: no bundle analyzer. |
| 8 | Security headers | 6 | 5 | CSP, HSTS, nosniff, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, Referrer-Policy, Permissions-Policy, COOP, `X-Robots-Tag` — verified on the built server. −1: `script-src` keeps `'unsafe-inline'` for ViewTransitions/Quill bootstrap (nonce-CSP is T3); no SRI. |
| 9 | State management | 8 | 8 | Server state through `@kvads/gql` (Apollo) on the server, nanostores for client-only auth/org/banner, native `<form>` posts, pagination in the query string, no PII/tokens in `localStorage`, theme only. Optimistic updates not used (server-rendered forms). |
| 10 | Error handling & observability | 10 | 8 | Custom `500` + localized `404`, web-vitals (LCP/INP/CLS/FCP/TTFB), `error`/`unhandledrejection` → PostHog `client_error` (deduped, message + path only), zero `console.log`, `console.error` only on server-side catch paths. −2: no Sentry/source-map upload. |
| 11 | i18n & localization | 6 | 6 | **N/A with justification:** single-locale internal admin tool; `<html lang="en">` is set, no user-facing locale switch or localized routing is required. Adding i18n would be product scope, not a readiness gap. |
| 12 | CI & quality gates | 10 | 8 | ESLint (astro + `no-console`) in the root lint job, `node:test` sanitizer suite, production build + gzip bundle budget in `quality-gate.yml`, strict TS config, PR Docker image. −2: no Lighthouse CI / visual regression / e2e. `astro-check` is **not** gated: ~75 pre-existing type errors (T3). |
| | **Total** | **100** | **88** | Threshold ≥85 + T1 clean → **met**. |

Arithmetic: 6+7+9+8+6+8+9+5+8+8+6+8 = **88**.

---

## What changed (#235 + this PR)

| Area | Change |
|---|---|
| XSS | `sanitize-html` allowlist (`utils/sanitize.ts`) for every publication `set:html`; 3 unit tests |
| Auth | cookie-name mismatch fixed, `/auth/logout`, 8 h absolute + 30 min idle timeout, `/robots.txt` + `/_astro/*` public |
| Headers | `middleware.ts` CSP/HSTS/nosniff/frame/referrer/permissions/COOP + `X-Robots-Tag` |
| Build | `site` URL, `optimizeDeps.exclude`, explicit `experimental` note, removed unused Apollo/PWA deps |
| A11y | skip link, `<main>`, one `h1` per page, real labels, image dimensions/lazy, reduced motion, `aria-live` upload status, removed dead toast/`tabindex` traps |
| Observability | `500.astro`, web-vitals + client-error capture, zero `console.log` |
| Perf | `defer` CDN scripts, lazy images, lazy PostHog chunk, gzip bundle budget |
| SEO | `noindex` meta + header, `robots.txt`, apple-touch-icon, real page titles |
| Cleanup | deleted 25 dead components/layouts/stubs (Flowbite demo tables, unused navbar/language switchers, PWA scaffolding, empty pages), removed duplicate htmx, fixed `rename-org` missing layout import, `Star` icon path, unbalanced plan page |
| Quality | ESLint config + `no-console`, sanitizer tests, bundle budget, CI steps, docs/AGENTS rewritten |

## Remaining T3

| Item | § | Potential |
|---|---|---:|
| Fix ~75 `astro-check` type errors and gate type-check in CI | 12 | 1-2 |
| Nonce-based CSP (drop `'unsafe-inline'`) after bundling Quill/HTMX | 8 | 1 |
| Lighthouse CI on an authenticated session + field CWV | 7 | 2 |
| Sentry (or equivalent) with source maps | 10 | 2 |
| Automated a11y test + screen-reader/contrast pass | 6 | 2 |
| Visual regression / e2e smoke in CI | 12 | 2 |
| `pnpm audit` in a memory-bounded job | 12 | 1 |
| i18n (ru/en) if the admin app gets non-English operators | 11 | — |

## Verdict

**88/100, 0 open T1 — production-ready.** The app is no longer a prototype
shell: the auth flow works, CMS HTML is sanitized, sessions expire, responses
carry a real header baseline, errors and vitals are observable, and lint,
tests and the bundle budget run in CI. The remaining points are post-launch
hardening (type debt, nonce CSP, Lighthouse, Sentry, e2e).
