# Production-Readiness Checklist for Astro apps

> Чеклист self-audit для каждого Astro app в `apps/frontend/<app>/`
> (`app/`, `site/`, `publications/`). Source of truth для frontend audits.
>
> **Происхождение:** Производная от `docs/CHECKLISTS/SERVICE_READINESS.md`
> (backend, 15 sections, 100pt). Frontend имеет другой threat model —
> client-side rendering, CDN deployment, lighthouse-критичные.
>
> **Способ применения:** Для каждого Astro app пройти по чеклисту.
> Каждый пункт = `[DONE]` / `[TODO]` / `[N/A с обоснованием]`. Не
> закрывать app как "production-ready" пока все `[TODO]` не `[DONE]`
> или `[N/A]`.

---

## Tier System

Production-readiness items are grouped into 3 tiers (same model as backend).
**T1 = BLOCKING** (security breach, data leak, auth bypass, perf cliff
visible to users). **T2 = SCORED** (12 sections = 100pt, threshold ≥85).
**T3 = TRACKED** (post-launch improvements).

### T1: BLOCKING (not in 100pt score)

- **Auth bypass**: client-side route guards absent + API tokens stored in
  localStorage/sessionStorage without HttpOnly cookie alternative
- **PII in client bundle**: secrets in env vars that end in `PUBLIC_*`
  (Astro convention); API responses containing sensitive data persisted
  to localStorage
- **XSS via untrusted markdown**: `set:html` on user content without DOMPurify;
  CMS-rendered posts/announcements without sanitization
- **Critical CVE** in deps (`pnpm audit` HIGH+ in client code path):
  Astro, @astrojs/*, react, svelte, codegen runtime, gRPC-web, @apollo/client
- **Telegram WebApp validation broken**: `WebApp.initData` not validated
  server-side; client-side `initDataUnsafe` trusted for auth

### T2: SCORED (100pt total)

12 sections, each weighted per impact on user experience / security / SEO.

---

### §1. Astro Build Configuration (6pt)

- [ ] `astro.config.mjs` exists, has `output: 'server'` or `'hybrid'` for
  dynamic apps (`app/`, `publications/`); `'static'` for purely static (`site/`).
- [ ] `integrations` declared for adapters used (`@astrojs/node` for SSR,
  `@astrojs/react`/`@astrojs/svelte` for islands).
- [ ] `site` URL set per env (preview vs production).
- [ ] `vite.optimizeDeps.exclude` for modules with side effects
  (e.g. proto codegen output).
- [ ] `experimental` flags documented + commented why enabled/disabled.
- [ ] `output: 'server'` apps use a real adapter (`@astrojs/node` standalone),
  not raw `node dist/server/entry.mjs` via npm script alone.

### §2. SSR / Hydration Strategy (8pt)

- [ ] Pages that depend on auth state have `export const prerender = false`.
- [ ] Public pages (landing, marketing) set `prerender = true` for CDN cache.
- [ ] Islands (`<Component client:load />`) used only for interactive UI;
  static rendering by default.
- [ ] `client:visible` preferred over `client:load` for below-the-fold content.
- [ ] Hydration mismatches handled (`transition:persist` for shared layout).
- [ ] No accidental `<script>` inline in .astro files; use `is:inline` only
  for analytics/SEO-critical snippets.
- [ ] Streaming SSR enabled (`output: 'server'` + adapter supports it).
- [ ] Bundle-splitting: heavy deps (codegen, gRPC-web) loaded on-demand,
  not in initial bundle.

### §3. Auth & Session (10pt)

- [ ] Server-side session validation (cookie-based, HttpOnly + Secure +
  SameSite=Lax/Strict).
- [ ] No JWT/refresh tokens in `localStorage`/`sessionStorage` — accessible
  to any XSS payload.
- [ ] Telegram WebApp: `WebApp.initData` sent to backend, validated with
  `bot_token` HMAC-SHA256. Client never trusts `initDataUnsafe`.
- [ ] API key auth: stored in cookie, not in URL query.
- [ ] Auth-required routes: redirect to /login when no session, not silent
  failure.
- [ ] Logout: clears server session, not just client cookie.
- [ ] CSRF: POST/PUT/DELETE require CSRF token OR `SameSite=Strict` cookie.
- [ ] Token refresh: handled server-side, transparent to UI.
- [ ] Multi-tab session: shared via cookies, not per-tab localStorage.
- [ ] Session timeout: idle + absolute timeout configured + enforced
  server-side, not just client redirect.

### §4. Input Validation & Sanitization (8pt)

- [ ] All user-input forms validated client-side AND server-side (backend
  validates via DTO/class-validator — front-end mirrors for UX only).
- [ ] Markdown rendering: sanitized via DOMPurify or similar for any
  user-authored content (CMS posts, comments, announcements).
- [ ] `set:html` only on trusted content (system-generated, server-built).
  User content rendered as text or via `<Markdown>` component with
  sanitization.
- [ ] URL params validated before interpolation (`Astro.params.id` is
  typed as `string | undefined`, not `any`).
- [ ] Form inputs have `maxlength`, `pattern` attributes for UX.
- [ ] File uploads: MIME type validated + size limit + filename sanitized.
- [ ] Search inputs: length limit + special chars escaped (no SQL/NoSQL
  injection vectors).
- [ ] `JSON.parse` on user input wrapped in try/catch with fallback.

### §5. SEO & Metadata (6pt)

- [ ] `<title>` per page, unique + descriptive (≤60 chars).
- [ ] `<meta name="description">` per page, unique + descriptive (≤160 chars).
- [ ] OpenGraph tags (`og:title`, `og:description`, `og:image`,
  `og:type`) on shareable pages.
- [ ] Twitter card tags for shared content.
- [ ] `robots.txt` + `sitemap.xml` generated (Astro sitemap integration
  OR manual).
- [ ] Canonical URL set on all pages (`<link rel="canonical" href={canonical}>`).
- [ ] Favicon set + apple-touch-icon.
- [ ] Structured data (`JSON-LD`) on content pages (Article, Organization,
  BreadcrumbList).
- [ ] Hreflang for i18n (ru/en if applicable).
- [ ] No `noindex` accidentally applied to production pages.

### §6. Accessibility (WCAG 2.1 AA) (10pt)

- [ ] Color contrast ≥4.5:1 for text, ≥3:1 for large text + UI components.
- [ ] All interactive elements keyboard-accessible (Tab order, Enter/Space
  to activate, visible focus indicators).
- [ ] `<button>` for actions, `<a href>` for navigation. No `<div onClick>`.
- [ ] Form inputs have associated `<label>` (or `aria-label`).
- [ ] Images have `alt` text (empty `alt=""` for decorative).
- [ ] ARIA roles only when no native element available. Avoid
  `role="button"` on `<div>`.
- [ ] Skip-to-content link at top of page.
- [ ] Heading hierarchy: one `<h1>` per page, no skipped levels.
- [ ] Modal/dialog: `role="dialog"`, `aria-modal="true"`, focus trap,
  Esc to close.
- [ ] Live regions (`aria-live`) for async content updates (toast,
  notifications).
- [ ] Color is not the only signal (icons + text for status indicators).
- [ ] Tested with NVDA / VoiceOver / keyboard-only navigation.
- [ ] Reduced-motion respected (`prefers-reduced-motion` media query).

### §7. Performance (Core Web Vitals) (12pt)

- [ ] **LCP < 2.5s** (Largest Contentful Paint). Preload hero image, lazy
  below-fold. Server-side rendered above-fold content.
- [ ] **INP < 200ms** (Interaction to Next Paint). No long tasks >50ms on
  user interaction. Debounce expensive handlers.
- [ ] **CLS < 0.1** (Cumulative Layout Shift). Reserve image dimensions
  (`width`+`height`), font fallbacks (`font-display: swap`), no async
  injection above fold.
- [ ] Initial JS bundle ≤200KB gzipped per route (Astro islands help here).
- [ ] Critical CSS inlined (Astro does this automatically per island).
- [ ] Images served as WebP/AVIF, with `<picture>` fallback for legacy
  browsers. `<img loading="lazy">` for below-fold.
- [ ] Fonts subset (latin + latin-ext only, not full alphabet).
- [ ] Third-party scripts (`<script src="...">`) loaded `async`/`defer`,
  never blocking render.
- [ ] Lighthouse CI configured (target ≥90 Performance, ≥95 Accessibility,
  ≥95 Best Practices, ≥95 SEO).
- [ ] Bundle analyzer (`rollup-plugin-visualizer`) run in CI; report
  committed.
- [ ] No memory leaks: `useEffect` cleanups return; event listeners
  removed; subscriptions cancelled.
- [ ] `prefers-reduced-data` respected (no autoplay video, no eager
  prefetch of large assets).

### §8. Security Headers (6pt)

- [ ] `Content-Security-Policy` set (script-src, style-src, img-src, frame-src,
  connect-src). Tight policy (`'self'` + nonces for inline scripts).
- [ ] `Strict-Transport-Security` (HSTS) on HTTPS deployments, 1-year max-age
  + includeSubDomains + preload.
- [ ] `X-Frame-Options: DENY` (or `frame-ancestors 'none'` via CSP).
- [ ] `X-Content-Type-Options: nosniff`.
- [ ] `Referrer-Policy: strict-origin-when-cross-origin`.
- [ ] `Permissions-Policy` set (disable camera/mic/geolocation if unused).
- [ ] `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`.
- [ ] No inline `<script>` without nonce (CSP-safe inline scripts only).
- [ ] Subresource Integrity (SRI) for any third-party CDN scripts.

### §9. State Management (8pt)

- [ ] Server state: Apollo Client (graphql-codegen outputs hooks).
  Cache normalized by `__typename + id`.
- [ ] Client-only state: lightweight store (Zustand / nanostores /
  Astro's built-in). No Redux unless 10+ global slices.
- [ ] Form state: react-hook-form / svelte-forms / native `<form>` +
  server actions. No controlled-input-per-keystroke for non-essential
  state.
- [ ] URL state (filters, pagination) reflected in query string for
  shareable/bookmarkable links.
- [ ] Theme/locale persisted via cookie (server-readable) or
  `prefers-color-scheme` media query.
- [ ] Optimistic updates: rollback on server error, explicit conflict
  resolution UI.
- [ ] No state in `localStorage` containing PII or auth tokens.
- [ ] Derived state via selectors, not duplicated in store.

### §10. Error Handling & Observability (10pt)

- [ ] Global error boundary (`<ErrorBoundary>` in React, equivalent in
  Svelte/Astro) shows user-friendly fallback, never raw error stack.
- [ ] Sentry (or equivalent) initialized with source maps uploaded. DSN
  in `PUBLIC_*` env var. Session replay for client-side errors.
- [ ] Custom error messages: actionable ("Failed to load plan. Retry"
  vs "Error 500").
- [ ] `console.error` does not leak PII or stack traces in production
  (sanitize via PostHog/Sentry beforeSend hook).
- [ ] Web Vitals reported to analytics (`web-vitals` lib →
  PostHog/Sentry/GA).
- [ ] 404 page custom (not Astro default).
- [ ] 500 page custom (not raw error).
- [ ] Loading states: skeletons (not spinners) for content; spinners
  only for explicit user-triggered actions.
- [ ] Empty states: helpful CTA ("No publications yet. Create your first").
- [ ] Network errors retried with exponential backoff (Apollo retry
  policies, not ad-hoc).

### §11. i18n & Localization (6pt)

- [ ] Astro i18n configured (`i18n` field in `astro.config.mjs`).
- [ ] Default locale + fallback chain set.
- [ ] Translation files (`src/locales/{en,ru}.json`) — no inline strings
  in components.
- [ ] `<html lang>` set per route (auto-generated by Astro i18n).
- [ ] Currency / date formatting uses `Intl` API, not hand-rolled.
- [ ] RTL languages supported if applicable (logical CSS properties).

### §12. CI & Quality Gates (10pt)

- [ ] `pnpm lint` (ESLint) clean. Custom rules for accessibility
  (`jsx-a11y`),` for Astro components.
- [ ] `pnpm build` exit 0. Build artifacts size reported in CI.
- [ ] `pnpm test` (component tests via @testing-library/react/svelte)
  passing. Coverage report.
- [ ] Lighthouse CI in `.github/workflows/lighthouse.yml` or similar.
  PR comment with scores.
- [ ] Visual regression tests (Chromatic / Playwright screenshot diff) for
  critical pages.
- [ ] E2E tests (Playwright) for critical user flows: login → create plan
  → publish → verify. **Currently deferred to #52/#55 — Astro apps not
  in e2e stack yet.**
- [ ] Bundle size budget (e.g. `size-limit`): main bundle ≤200KB gzipped.
  CI fails on regression.
- [ ] TypeScript strict mode (`strict: true` in tsconfig.json).
- [ ] `pnpm audit` for client deps. Dependabot configures updates.
- [ ] Preview deployment per PR (Vercel/Netlify/Cloudflare Pages preview
  URL in PR comment).

---

### T3: TRACKED (not scored, post-launch improvements)

- Dark mode toggle UI (currently uses `prefers-color-scheme` only)
- PWA manifest + service worker (offline support)
- Internationalized routing beyond en/ru
- A/B test framework integration
- Real user monitoring (RUM) — Datadog RUM or New Relic Browser
- Source map upload to Sentry from CI (currently manual)
- Storybook for component library (no design system yet)

---

## Threshold: **≥85 T2 score + 0 T1 blockers** = production-ready.

Astro apps differ from backend services: server-side rendering + CDN
caching changes the threat surface. **§6 (Accessibility) and §7 (Core Web
Vitals) are weighted higher** (vs backend's §3 Auth) because they're
directly user-visible and SEO-impactful.

## Reference

- `apps/frontend/app/` — main SPA (Telegram WebApp client, React)
- `apps/frontend/site/` — public marketing site (Astro static)
- `apps/frontend/publications/` — public viewer (Astro SSR, Svelte islands)
- Backend api-gateway produces CORS-restricted JSON endpoints
- Apollo Client for GQL (codegen in `libs/gql/`)
- Telegram Mini App SDK via `@twa-dev/sdk` (auth initData)

## History

- **2026-08-26** — Initial version (TASKS/108). Covers 12 sections + T1/T3.
  Mirrors SERVICE_READINESS.md structure.
- **Future**: When `app/`, `site/`, `publications/` first audits are done,
  create `docs/audits/app-honest-audit-<date>.md` etc. and track in
  PRODUCTION_READINESS.json (mirror backend schema).