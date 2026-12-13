# Dependencies

> Last updated: 2026-12-13

---

## Changes (2026-12-13)

### libs/gql: drop unused Apollo Server dependencies
- **Removed:** `@apollo/server`, `@graphql-tools/links`, `react` from
  `libs/gql` — none is imported (`@apollo/client/core` only). The first two
  were the only source of `@graphql-tools/utils@11` in the app/site prod tree
  (`GHSA-7mx3-vvmw-hjmv`, `GHSA-c4qx-w738-7hr3`, fixed in `>=12.0.2`); `react`
  is unused by core.
- **Verified:** `pnpm --filter @kvads/app why @graphql-tools/utils` is empty;
  gql generate/build/lint, app check/build and site check pass. The gateway
  keeps its own `@apollo/server` for Nest Apollo.

### site: Playwright e2e smoke
- **Added:** `@playwright/test ^1.60` (dev) to `@kvads/site`.
- **Why:** the four public pages were only checked statically; the smoke
  suite runs the built standalone server (`node dist/server/entry.mjs`) and
  asserts status codes, `h1`/`lang`, the language switcher, 404, security
  headers and the sitemap.
- **Config:** `apps/frontend/site/playwright.config.ts` reuses the host
  Google Chrome (`channel: 'chrome'`) — Lighthouse CI already requires it,
  so no second browser download; server listens on `127.0.0.1:4322`.

### frontend: Sentry error tracking
- **Added:** `@sentry/astro ^11.27` (dependency) to `@kvads/site` and
  `@kvads/app` — the SSR entry imports it at runtime, so `pnpm --prod deploy`
  must keep it.
- **Gating:** the integration is added to `astro.config.mts` only when
  `PUBLIC_SENTRY_DSN` is set at build time; without it the SDK is not in the
  bundle (verified: zero `sentry` references in `dist/`). Source maps upload
  needs `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT`; `errorHandler`
  downgrades upload failures to warnings. The site CSP adds the DSN origin to
  `connect-src`.
- **Docker:** frontend Dockerfiles accept `PUBLIC_SENTRY_DSN` /
  `PUBLIC_SENTRY_RELEASE`; `.github/workflows/build.yml` passes them from
  `vars.PUBLIC_SENTRY_*` (empty = disabled).

### site: Lighthouse CI
- **Added:** `@lhci/cli ^0.17` (dev) and `cookie ^2.0.2` (runtime).
- **Why `cookie`:** the standalone server imports `cookie` as a bare
  specifier; with `shamefully-hoist=true` Node resolved the root
  `cookie@0.5.0` (pulled by the Astro 3 `publications` app) instead of the
  `cookie@2.0.2` that `@astrojs/node` 11 needs, crashing on
  `parseCookie`/`stringifySetCookie`. Docker was unaffected only because
  `pnpm deploy` gives the site a private `node_modules`.
- **Config:** `apps/frontend/site/lighthouserc.cjs` audits `/`, `/about`,
  `/ru/`, `/ru/about`; a11y/BP/SEO are errors, performance is a warning.
  Quality Gate runs `lhci autorun` after the site build, reports in
  `.lighthouseci/` (gitignored).

### app: Astro 3 → 7
- **Updated:** `astro` 3.6.5 → 7.5.1, `@astrojs/node` 6.1.0 → 11.2.0,
  `prettier-plugin-astro` 0.14.1 → 1.1.2.
- **Removed:** `@astrojs/tailwind` (supports Astro ≤ 5). Tailwind 3.4 and
  daisyUI 2.52 stay via `postcss.config.cjs` + `autoprefixer`.
- **Code:** `ViewTransitions` → `ClientRouter` in `Layout.astro` and
  `Dashboard.astro`; the PostHog client type now comes from
  `posthog-js/dist/module.slim` (matches the #231 import).
- **Deleted:** dead Astro-starter `src/content/` (unused markdown, no
  `getCollection` calls) and the stale `types.generated.d.ts`; the `@content`
  alias is gone.
- **tsconfig:** `moduleResolution` `node` → `bundler` (Astro 7 uses package
  exports).
- **Node:** 22.23.4 in the app Dockerfile and `engines` (workflows were bumped
  with the site migration).
- **Verified:** app `build`, `lint`, 3 tests, `check:bundle` (6 chunks);
  audit high/critical 16 → 2 (the two left are `@graphql-tools/utils` 11 →
  12, a separate major). `astro check` still reports 76 pre-existing
  strict-mode errors (GraphQL model mismatches, `unknown` catch clauses); it
  is not part of CI and is a separate cleanup.

### site: Astro 4 → 7
- **Updated:** `astro` 4.16.19 → 7.5.1, `@astrojs/node` 7.0.4 → 11.2.0,
  `@astrojs/netlify` 3.1.1 → 8.2.15, `prettier-plugin-astro` 0.14.1 → 1.1.2.
- **Removed:** `@astrojs/tailwind` (6.x supports Astro ≤ 5). Tailwind 3 and
  daisyUI 2 stay via `postcss.config.cjs` + `autoprefixer`.
- **Code:** `ViewTransitions` → `ClientRouter`; Netlify adapter imported from
  `@astrojs/netlify` (`functionPerRoute` was removed in v8).
- **Dev-only:** `@astrojs/netlify` moved to `devDependencies` — it is a
  build-time adapter and the Node Docker image never loads it, so its
  build-tool tree stays out of the production audit. `fast-uri` pinned to
  `^3.1.7` for the remaining dev tree.
- **Node:** 22.9.0 → 22.23.4 (Astro 7 requires `>=22.23.4`) in the workflows,
  the site Dockerfile and the site `engines`.
- **Verified:** site `check` 0 errors, `build` (node + netlify adapters),
  `lint`, 5 tests, `check:bundle` (4 chunks).

### security: effective `pnpm.overrides` + Nest 11.2.12
- **Fixed:** the `overrides:` block in `pnpm-workspace.yaml` never applied —
  pnpm 9 reads only `pnpm.overrides` in the root `package.json`. The rules now
  live there; `pnpm-workspace.yaml` stays free of `overrides`.
- **Added (root `pnpm.overrides`):** `shell-quote ^1.11`, `multer ^2.5`,
  `axios ^1.20`, `lodash ^4.18`, `body-parser ^2.4`, `@fastify/busboy ^3.2.1`,
  `handlebars ^4.7.10`, `proxy-addr ^2.0.8`, `@grpc/grpc-js ^1.14.5`,
  `hono ^4.12.25`, `ip-address ^10.3.1`, `socket.io-parser ^4.2.7`,
  `undici ^6.29.1`, `nanoid ^3.3.20`, `postcss ^8.5.35`,
  `browserslist ^4.29.6`, `cross-spawn ^7.1.2`, `source-map-js ^1.3.0`,
  `probe-image-size ^7.5`.
- **Scoped:** `@nestjs/swagger>js-yaml` and `astro>js-yaml` (3.x stays for
  `gray-matter`/istanbul), `ws@^8.0.0` (7.x stays for
  `subscriptions-transport-ws`/walletconnect), `brace-expansion@^1`/`@^5`,
  `zod@^4`.
- **Updated:** `@nestjs/{common,core,microservices,platform-express,testing}`
  11.1.24 → 11.2.12 (the microservices advisory is patched in 11.2.4, and 11.2
  needs the `@nestjs/core` 11.2 helper).
- **Verified:** `pnpm build:sequential`; billing 4 + 28 e2e, telegram 92, CMS
  82; site/app check/test/build/bundle. Audit high/critical: frontend 33 → 18,
  repo-wide 81 → 30 (51 findings closed).

### frontend: dependency refresh within current majors
- **Updated (app):** `posthog-js` 1.383 → 1.458, `nanostores` 1.3 → 1.5,
  `@tailwindcss/typography` 0.5.19 → 0.5.20, `sanitize-html` 2.17 → 2.18,
  `@astrojs/check` 0.9.9 → 0.9.12, `prettier` 3.8 → 3.10,
  `@typescript-eslint/*` 6.13 → 6.21, `eslint` 8.55 → 8.57.
- **Updated (site):** `posthog-js` 1.383 → 1.458, `@astrojs/check`
  0.9.9 → 0.9.12, `@astrojs/ts-plugin` 1.10.9 → 1.11.1, `prettier` 3.8 → 3.10,
  `@typescript-eslint/*` 6.13 → 6.21, `eslint` 8.55 → 8.57, `typescript`
  `^5.3` → `^5.9` (already installed), `astro` range `^4.0.3` → `^4.16.19`
  (already installed).
- **PostHog slim build:** `apps/frontend/app/src/utils/posthog.ts` imports
  `posthog-js/dist/module.slim` (57 kB gzip vs 137 kB full). The app uses only
  `init`/`capture` — no session recording or surveys.
- **Root devDeps pinned:** `@commitlint/cli`, `@commitlint/config-conventional`,
  `@semantic-release/github`, `semantic-release` were `"latest"`; pinned to the
  versions already in the lockfile (21.2.2, 21.2.2, 12.0.9, 25.0.9) so a
  frontend change does not re-resolve release tooling.
- **Removed from `pnpm-workspace.yaml`:** the `overrides:` block. pnpm 9 reads
  overrides only from `pnpm.overrides` in the root `package.json`, so the block
  was dead — the lockfile still contained versions it forbade (`js-yaml@3`,
  `ws@8.18`). Remaining advisories: TASKS/233 (backend/transitive) and
  TASKS/232 (Astro-pinned `astro`, `vite`, `devalue`, `@astrojs/node`).
- **Verified:** app `lint`/`test`/`build`/`check:bundle`; site
  `lint`/`check`/`test`/`build`/`check:bundle`. `dompurify` is now 3.5.1 via
  `posthog-js`.

---

## Changes (2026-12-12)

### common-module: gRPC TLS credentials
- **Added:** `@grpc/grpc-js@^1.14.4` (already the version every backend uses) as a
  direct dependency. `lib/grpc/tls.ts` calls `ServerCredentials`/`credentials`
  from it; it was previously only transitive through `@nestjs/microservices`.
- **Why:** the module now owns credential resolution for the internal mTLS hop
  (TASKS/216) and must not rely on a hoisted transitive package.
- **Verified:** `pnpm --filter @kvads/common-module build && lint && test`.

---

## Changes (2026-12-09)

### cms-service dependency cleanup
- **Removed:** `@kvads/novu-module`, `@kvads/posthog-module`, `@kvads/tgstat-module`,
  `@kvads/logger-module`, `@nestjs/cache-manager`, `cache-manager` — none were
  used at runtime; the registered `ContentCacheProvider` was never injected.
- **Updated:** `@nestjs/cli` `^9.5.0` → `^11.0.24`, `@nestjs/schematics`
  `^9.2.0` → `^11.1.0` (Nest is 11); `jest` `^27.5.1` → `^29.7.0`,
  `@types/jest` `27.4.1` → `^29.5.14` (matches the already-installed `ts-jest@29`).
- **Why:** the audit flagged dead wiring and version skew; aligning removes the
  duplicate jest typings and the Nest 9 CLI/schematics mismatch.
- **Verified:** `pnpm --filter @kvads/cms-service test`, `build`, `tsc --noEmit`.

---

## Changes (2026-12-05)

### TypeScript 4.x → 5.9.3 (services + shared modules)
- **Updated:** `typescript` → ^5.9.3 in `apps/backend/{auth,cms,billing,telegram}-service` and
  `modules/{gel,minio-client,logger,novu,posthog,sentry,tgstat,yandex-kassa}-module`.
- **Why:** `@types/node` 26.4.0 (dependabot, 2026-09-01) uses `const` type parameters in
  `ffi.d.ts`, which TS 4.x cannot parse. Every package pinned to TS 4.x failed `pnpm build` with
  the same 50 errors. TS 5.9.3 matches `libs/proto`.
- **Module build scripts:** `nest build` → `tsc -p tsconfig.build.json` (gel: `tsconfig.json`).
  pnpm 9 does not link `@nestjs/cli` transitive deps (`glob`) reliably; `tsc` produces the same
  library output without that dependency.
- **Verified:** `pnpm lint` (all packages), `tsc --noEmit` for auth/cms/telegram/api-gateway and
  all 9 modules, builds for proto/content-parser/modules/cms/telegram/api-gateway.

---

## Changes (2026-05-23)

### Batch 1: Cleanup
- **Removed:** `mongoose`, `@nestjs/mongoose`, `@trpc/client`, `@trpc/server`, `apollo-server-core` (not used)

### Batch 2: NestJS Core Updates
- **Updated:** `@nestjs/platform-express` → v11.1.23, `@nestjs/microservices` → v11.1.23, `@nestjs/config` → v4.0.4

### Batch 3: NestJS GraphQL
- **Updated:** `@nestjs/graphql` → v13.4.2, `@nestjs/apollo` → v13.4.2

### Batch 4: NestJS Auth & Utils
- **Updated:** `@nestjs/jwt` → v11.0.2, `@nestjs/passport` → v11.0.5, `@nestjs/terminus` → v11.1.1, `@nestjs/cache-manager` → v3.1.2, `@nestjs/bull` → v11.0.4

### Batch 5: Apollo
- **Updated:** `@apollo/client` → v4.2.0, `@apollo/server` → v5.5.1

### Batch 6: Testing
- **Updated:** `supertest` → v7.2.2, `@types/supertest` → v7.2.0

### Batch 7: NestJS Utils
- **Updated:** `@nestjs/swagger` → v11.4.4, `@nestjs/throttler` → v6.5.0, `@nestjs/testing` → v11.1.23, `@nestjs/schedule` → v6.1.3

### Batch 8: Middleware & Cache
- **Updated:** `@nestjs/axios` → v4.0.1, `body-parser` → v2.2.2, `cache-manager` → v7.2.8, `cache-manager-redis-yet` → v5.1.5

### Batch 9: Auth
- **Updated:** `bcrypt` → v6.0.0, `@types/bcrypt` → v6.0.0

---

## Core Technologies

| Technology | Version | Usage |
|------------|---------|-------|
| Node.js | 22.9.0 | Runtime |
| pnpm | 9.12.0 | Package manager |

---

## Backend Dependencies

### NestJS
- `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express` - Core framework (v11 ✅)
- `@nestjs/microservices` - Microservices support (v11 ✅)
- `@nestjs/graphql`, `@nestjs/apollo` - GraphQL integration (v13 ✅)
- `@nestjs/bull` - Redis-based job queue (v11 ✅)
- `@nestjs/schedule` - Task scheduling (v3.0.4 → v6.1.3 ⚠️)
- `@nestjs/swagger` - API documentation (v7.3.1 → v11.4.4 ⚠️)
- `@nestjs/terminus` - Health checks (v11 ✅)
- `@nestjs/throttler` - Rate limiting (v5.1.2 → v6.5.0 ⚠️)
- `@nestjs/axios` - HTTP axios integration (v1.0.1 → v4.0.1 ⚠️)
- `@nestjs/testing` - Testing utilities (v9.4.3 → v11.1.23 ⚠️)

### Databases & Cache
- `edgeql-js` / `edgedb` - Gel client (v1.5.9 → v2.0.1 ⚠️)
- `ioredis` - Redis client
- `cache-manager`, `cache-manager-redis-yet` - Caching (v5.7.6 → v7.2.8 ⚠️)
- `redis` - Redis client (v4.6.11 → v5.12.1 ⚠️)

### Message Queues
- `bull` - Redis-based queue
- `kafkajs` - Kafka client
- `mqtt` - MQTT client
- `nats` - NATS client (**Deprecated** ❌)

### Blockchain (Payment Service)
- `wagmi` - Ethereum React hooks (v2.12.8 → v3.6.15 ⚠️ VERY HIGH)
- `viem` - Ethereum client (v2.21.2 → v2.50.4 ⚠️)
- `@noble/curves` - Elliptic curves cryptography
- `@wagmi/core`, `@wagmi/connectors` - Wagmi core (v2.x → v8.x ⚠️ VERY HIGH)

### API & Communication
- `@apollo/server`, `@apollo/client` - GraphQL (v5/v4 ✅)
- `@trpc/server` - tRPC (v10.45.2 → v11.17.0 ⚠️)
- `@grpc/grpc-js`, `@grpc/proto-loader` - gRPC
- `helmet` - Security headers (v8.2.0 ✅)
- `body-parser` - Request body parsing (v1.20.2 → v2.2.2 ⚠️)

### Storage
- `minio` - S3-compatible storage
- `@aws-sdk/client-s3` - AWS S3

### Authentication
- `passport`, `@nestjs/passport` - Authentication (v11 ✅)
- `bcrypt` - Password hashing (v5.1.1 → v6.0.0 ⚠️)
- `jsonwebtoken`, `@nestjs/jwt` - JWT tokens (v11 ✅)

---

## Frontend Dependencies

### Astro & Integrations
- `astro` - Framework (v3.6.5 → v6.3.7 ⚠️ HIGH)
- `@astrojs/react` - React integration (⚠️)
- `@astrojs/svelte` - Svelte integration (⚠️)
- `@astrojs/tailwind` - Tailwind integration (⚠️)
- `@astrojs/node` - Node adapter (⚠️)
- `@astrojs/netlify` - Netlify adapter (⚠️)
- `@astrojs/vercel` - Vercel adapter (⚠️)

### UI
- `tailwindcss` - Styling (v3.4.9 → v4.3.0 ⚠️ VERY HIGH)
- `daisyui` - Tailwind components (v2.52.0 → v5.5.20 ⚠️ HIGH)
- `flowbite` - Components (v2.5.1 → v4.0.2 ⚠️)
- `react`, `react-dom` - UI framework (v18.3.1 → v19.2.6 ⚠️)

### State & Data
- `@apollo/client` - GraphQL client (v4 ✅)
- `nanostores` - State management (v1.3.0 ✅)
- `zod` - Schema validation (v3.23.8 → v4.4.3 ⚠️ HIGH)

### Forms
- `yup` - Schema validation for forms (v0.32.11 → v1.7.1 ⚠️)

### Build & Dev
- `typescript` - Language (v5.5.4 → v6.0.3 ⚠️ HIGH)
- `@astrojs/check` - Astro type checking (✅)
- `vite-plugin-pwa` - PWA support (v0.14.7 → v1.3.0 ⚠️)

---

## Shared Libraries

| Package | Version | Status |
|---------|---------|--------|
| `graphql` | 16.8.1 | ✅ |
| `graphql-codegen` | 5.0.2 | ⚠️ graphql-codegen packages outdated |
| `zod` | 3.23.8 | ⚠️ v4.4.3 available |
| `winston` | 3.19.0 | ✅ |
| `axios` | 1.16.1 | ✅ |

---

## Update Status

### ✅ Up to Date (31 packages)

| Package | Version |
|---------|---------|
| `@nestjs/platform-express` | 11.1.23 |
| `@nestjs/microservices` | 11.1.23 |
| `@nestjs/config` | 4.0.4 |
| `@nestjs/graphql` | 13.4.2 |
| `@nestjs/apollo` | 13.4.2 |
| `@nestjs/jwt` | 11.0.2 |
| `@nestjs/passport` | 11.0.5 |
| `@nestjs/terminus` | 11.1.1 |
| `@nestjs/cache-manager` | 3.1.2 |
| `@nestjs/bull` | 11.0.4 |
| `@nestjs/swagger` | 11.4.4 |
| `@nestjs/throttler` | 6.5.0 |
| `@nestjs/testing` | 11.1.23 |
| `@nestjs/schedule` | 6.1.3 |
| `@nestjs/axios` | 4.0.1 |
| `@apollo/client` | 4.2.0 |
| `@apollo/server` | 5.5.1 |
| `supertest` | 7.2.2 |
| `@types/supertest` | 7.2.0 |
| `helmet` | 8.2.0 |
| `nanostores` | 1.3.0 |
| `rimraf` | 6.1.3 |
| `@astrojs/check` | 0.9.9 |
| `@grpc/proto-loader` | 0.8.1 |
| `@vite-pwa/astro` | 1.2.0 |
| `prettier-plugin-astro` | 0.14.1 |
| `husky` | 9.1.7 |
| `eslint-plugin-jsx-a11y` | 6.10.2 |
| `abitype` | 1.2.4 |
| `body-parser` | 2.2.2 |
| `bcrypt` | 6.0.0 |
| `cache-manager` | 7.2.8 |
| `cache-manager-redis-yet` | 5.1.5 |

**Commits:** `16626f6ba`, `06d42bfb8`, `a37b38fce`, `bc68209e6`, `3ca6c2c50`, `27046d41d`, `d0900d8f6`, `4e2e7f6f3`, `e89b3af4b`

### ⚠️ Needs Update

| Package | Current | Latest | Risk |
|---------|---------|--------|------|
| `@trpc/server` | 10.45.2 | 11.17.0 | Medium |
| `@trpc/client` | 10.45.2 | 11.17.0 | Medium |
| `redis` | 4.6.11 | 5.12.1 | HIGH |
| `zod` | 3.23.8 | 4.4.3 | HIGH |
| `edgedb` | 1.5.9 | 2.0.1 | HIGH |
| `@graphql-tools/links` | 10.0.8 | 11.x | ⚠️ |
| `@graphql-tools/utils` | 11.1.0 | 11.x | ⚠️ |

### 🚨 Major Migration Needed

| Package | Current | Latest | Effort |
|---------|---------|--------|--------|
| `@types/node` | 16.18.x → 22.7.4 | 25.9.1 | HIGH |
| `@types/jest` | 27.4.1 → 29.5.11 | 30.0.0 | HIGH |
| `@types/express` | 4.17.21 | 5.0.6 | HIGH |
| `@typescript-eslint/*` | 5.62.0 → 6.13.2 | 8.59.4 | HIGH |
| `eslint` | 8.55.0 | 10.4.0 | HIGH |
| `typescript` | 5.9.3 | 6.0.3 | HIGH |
| `wagmi` | 2.12.8 | 3.6.15 | VERY HIGH |
| `@wagmi/*` | 2.x | 8.x | VERY HIGH |
| `viem` | 2.21.2 | 2.50.4 | HIGH |
| `daisyui` | 2.52.0 | 5.5.20 | HIGH |
| `tailwindcss` | 3.4.9 | 4.3.0 | VERY HIGH |
| `astro` | 3.6.5 | 6.3.7 | HIGH |
| `@astrojs/*` | 3.x | 7.x | HIGH |
| `jest` | 27.5.1 → 29.7.0 | 30.4.2 | HIGH |
| `ts-proto` | 1.176.1 | 2.11.8 | HIGH |
| `react` | 18.3.1 | 19.2.6 | HIGH |
| `react-dom` | 18.3.1 | 19.2.6 | HIGH |
| `yup` | 0.32.11 | 1.7.1 | HIGH |
| `flowbite` | 2.5.1 | 4.0.2 | HIGH |
| `vite-plugin-pwa` | 0.14.7 | 1.3.0 | HIGH |

### 🚫 Deprecated / Removed

| Package | Status | Action |
|---------|--------|--------|
| `mongoose` | **Removed** | Not used |
| `@nestjs/mongoose` | **Removed** | Not used |
| `@trpc/client` | **Removed** | Not used |
| `@trpc/server` | **Removed** | Not used |
| `apollo-server-core` | **Deprecated** | Already using @apollo/server v5 |
| `nats` | **Deprecated** | Migrate to nats v3 or alternative |

---

## Update Strategy

### Phase 1: Safe Updates ✅ COMPLETED
Batch 1-6 completed. All NestJS, Apollo, and testing packages updated.

### Phase 2: ⚠️ In Progress (NestJS Utils)
- `@nestjs/swagger`, `@nestjs/throttler`, `@nestjs/axios`, `@nestjs/schedule`, `@nestjs/testing`
- `@nestjs/config` — already v4.0.4 ✅

### Phase 3: 🚨 Major Migrations (Dedicated Sprint)
These require significant work:
- **Tailwind v3→v4** - CSS breaking changes
- **Wagmi v2→v3** - Core API changes
- **TypeScript v5→v6** - Compiler changes
- **ESLint v8→v10** - Flat config migration
- **Astro v3→v6** - Major framework upgrade
- **React v18→v19** - New features, but mostly compatible

### Phase 4: Low Priority (When convenient)
- `body-parser` v1→v2 (small breaking change)
- `@graphql-tools/*` packages
- `flowbite`, `yup`, `daisyui` (UI libs)

---

## Notes

- `tslib` showing 2.6.2 in node_modules is **NOT A BUG** — pnpm deduplicates to oldest compatible version
- Multiple versions of packages in `.pnpm` store is normal pnpm behavior
- Node.js warning: `WARN: Unsupported engine: wanted: {"node":"22.9.0"} (current: {"node":"v22.22.0"})` — patch version mismatch, not critical

---

## Husky Deprecation Notice

Husky v9.1.7 installed but old pre-commit format detected:
```
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"
```

This format will fail in husky v10.0.0. Consider migrating to **lefthook** as alternative.