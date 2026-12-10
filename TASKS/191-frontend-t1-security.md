# Task #191: frontend T1 security (app + site)

**Status**: Done — merged in PR #235
**Branch**: `feature/191-app-security-t1`
**Source**: [`docs/audits/frontend-app-honest-audit-2026-12-10.md`](../docs/audits/frontend-app-honest-audit-2026-12-10.md),
[`docs/audits/frontend-site-honest-audit-2026-12-10.md`](../docs/audits/frontend-site-honest-audit-2026-12-10.md)

---

## Problem

The first frontend audits scored `app` at 30/100 (2 T1) and `site` at 31/100
(1 T1). All three blockers were exploitable in production:

- **T1-APP-1** — publication bodies (imported from Telegram) rendered with
  `set:html` and no sanitizer → stored XSS in the org session.
- **T1-APP-2** — `index.astro` logged the raw `edgedb-auth-token`; the signin
  page logged the PKCE verifier.
- **T1-SITE-1** — the toast component wrote event data to `innerHTML`.

The app auth gate also read cookie `gel-auth-token` while the OAuth callback
set `edgedb-auth-token`, so every login looped back to the auth server; the
`/auth/logout` and `/auth/signout` links pointed at routes that did not exist.

## Scope

1. **app XSS** — add `sanitize-html`, `src/utils/sanitize.ts` with a tight
   tag/attribute allowlist, wrap both `set:html` sinks.
2. **app token leak** — drop the token/verifier `console.log` calls.
3. **app auth flow** — align middleware cookie names with the callback
   (`edgedb-auth-token` / `edgedb-pkce-verifier`), add `/auth/logout`, point
   the profile link at it.
4. **site XSS** — toast renders with `textContent` (the component has no
   callers; plain text is the correct contract).
5. **docs** — commit both audits, record the frontend state on the readiness
   scoreboard.

## Acceptance

- [x] `pnpm --filter @kvads/app build` — green
- [x] `pnpm --filter @kvads/site build` — green
- [x] sanitizer self-check: `<script>`, `<img onerror>`, `javascript:` hrefs
      stripped; `<p>/<b>/<a https>` kept with `rel="noopener noreferrer nofollow"`
- [x] no `set:html` / `innerHTML` sink left unsanitized (`grep`)
- [x] `node scripts/readiness-check.js` — no regression

## Result

All 3 frontend T1 closed. Both apps remain below the 85 threshold; the T2
backlog (security headers, auth hardening, i18n, a11y, SEO, CI gates) is the
next wave. `publications` stays untouched per scope.
