# Task #192: site T2 hardening (31 → 88/100)

**Status**: Done — merged in PR #236 (2026-12-10)
**Branch**: `feature/192-site-t2`
**Source**: [`docs/audits/frontend-site-honest-audit-2026-12-10.md`](../docs/audits/frontend-site-honest-audit-2026-12-10.md)

---

## Problem

The site audit scored 31/100: no security headers, no SEO metadata, `lang="en"`
on Russian pages, dead placeholder components, remote/dead images, eager
analytics, no 500/observability, no lint/test/budget gates, and a duplicated
Astro config where the Netlify adapter was unreachable.

## Scope

1. **Config** — one `astro.config.mts`, `site` from `PUBLIC_SITE_URL`, explicit
   adapter via `DEPLOY_TARGET`, remove duplicate `.mjs` / `astro-i18n` / PWA
   leftovers, strict TS.
2. **Security** — `src/middleware.ts` with CSP, HSTS, nosniff,
   `X-Frame-Options`, Referrer-Policy, Permissions-Policy, COOP.
3. **SEO** — titles/descriptions, canonical, hreflang, OG/Twitter, JSON-LD,
   `robots.txt` + `sitemap.xml` endpoints, OG image, apple-touch-icon, noindex
   on error pages.
4. **i18n** — typed en/ru dictionaries, `useTranslations()`, localized
   pages/components, `lang`, language switcher.
5. **A11y** — skip link, `<main>`, one `h1` per page, real footer links,
   decorative `alt=""`, aria-live toast, remove `tabindex` traps.
6. **Perf** — local SVG assets via `astro:assets`, lazy images, deferred
   analytics, client bundle budget.
7. **Observability** — `500.astro`, web-vitals + client error capture to
   PostHog, no `console.*`.
8. **Quality gates** — ESLint + Prettier script, `astro check`, `node:test`,
   bundle budget wired into `quality-gate.yml`.
9. **Cleanup** — delete dead `Default`, `Alert`, `Drawer`, `LanguageSwitcher`,
   `base/Navbar`, `Login`, empty content collections, unused deps.

## Acceptance

- [x] `pnpm --filter @kvads/site check` — 0 errors
- [x] `pnpm --filter @kvads/site test` — 3/3
- [x] `pnpm --filter @kvads/site lint` — ESLint + Prettier clean
- [x] `pnpm --filter @kvads/site build` — green
- [x] `pnpm --filter @kvads/site check:bundle` — within budget
- [x] live smoke: headers, canonical, hreflang, 404 status, sitemap, robots
- [x] `node scripts/readiness-check.js` — no regression

## Result

**88/100, 0 open T1 — production-ready.** Remaining T3: nonce CSP, Lighthouse
CI, reduced motion + automated a11y test, Sentry, visual/e2e gates, prerender
with proxy-level headers.
