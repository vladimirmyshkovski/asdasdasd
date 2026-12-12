# Task #233: make `pnpm.overrides` effective and clear the remaining transitive advisories

**Status**: Done
**Branch**: `feature/233-pnpm-overrides-effective`
**Source**: `pnpm audit --prod --audit-level=high` (the advisory job from #229);
found while refreshing frontend deps in #231.

---

## Problem

The `overrides:` block in `pnpm-workspace.yaml` was **not applied**: pnpm 9 only
reads `pnpm.overrides` from the root `package.json`. Proof: the lockfile still
contained versions the block forbade (`js-yaml@3.15.3` and `@5.6.0` despite
`js-yaml: ^4.3.0`, `ws@8.18.0` despite `ws: ^8.21.0`).

So the CVEs those overrides were meant to close were still open:

| Package | Installed | Patched | Where |
|---------|-----------|---------|-------|
| `shell-quote` | 1.10.0 (**critical**) | 1.11.0 | gel-module > gel, graphql-codegen |
| `multer` | 2.1.1 | 2.5.0 | api-gateway (Nest platform-express) |
| `axios` | 1.18.1 / 1.16.0 | 1.20.0 | api-gateway, payment-service |
| `lodash` | 4.17.21 / 4.17.23 | 4.18.0 | api-gateway, graphql-codegen |
| `ws` | 8.18.0 / 8.20.1 / 8.21.0 | 8.23.0 | api-gateway, payment-service |
| `js-yaml` | 4.1.0 / 4.1.1 / 4.3.0 | 4.3.2 | @nestjs/swagger, astro (app) |
| `body-parser` | 2.2.2 | 2.4.0 | api-gateway, app (via @kvads/gql) |
| `@fastify/busboy` | 3.2.0 | 3.2.1 | app (via @kvads/gql) |
| `nanoid` | 3.3.12 | 3.3.18 | app/site (Astro 3 toolchain) |
| `postcss` | 8.5.15 | 8.5.18 | app/site |
| `browserslist` | 4.28.2 | 4.28.7 | app/site |
| `cross-spawn` | 7.0.6 | 7.1.1 | app/site |
| `source-map-js` | 1.2.1 | 1.2.2 | app/site |
| `probe-image-size` | 7.3.0 | 7.4.0 | app/site |

## Decision

- Move the rules to `pnpm.overrides` in the root `package.json`.
- Same-major global overrides for `shell-quote`, `multer`, `axios`, `lodash`,
  `body-parser`, `@fastify/busboy`, `ws` and the frontend build tools.
  - `ws` is range-scoped (`ws@^8.0.0` → `^8.23.0`): the advisory starts at 8.0.0,
    and the two 7.x consumers (`subscriptions-transport-ws`,
    `@walletconnect/jsonrpc-ws-connection`) are real dependencies that must
    keep the 7.x API.
- Same-major overrides for the remaining transitive advisories found in the
  same audit: `handlebars` 4.7.10, `proxy-addr` 2.0.8, `@grpc/grpc-js` 1.14.5,
  `hono` 4.13.26, `ip-address` 10.7.7, `socket.io-parser` 4.2.7,
  `undici` 6.29.2.
- Range-scoped `brace-expansion` (`@^1.0.0` → `^1.1.20`, `@^5.0.0` →
  `^5.0.11`): `minimatch` 3 and 10 need different majors, both patchable.
- Range-scoped `zod` (`@^4.0.0` → `^4.6.6`): the 4.x copies come from
  `porto`/`@wagmi/cli`; Astro's 3.x copy stays untouched.
- Scope `js-yaml` per parent (`@nestjs/swagger>js-yaml`, `astro>js-yaml`):
  `gray-matter`/istanbul need the 3.x API, and a blanket `js-yaml ^4` would
  break them.
- Bump the `@nestjs/*` set to 11.2.12 as direct dependencies (not an
  override): `@nestjs/microservices` < 11.2.4 is vulnerable, and 11.2 needs
  the `safe-instance-decorator` helper added in `@nestjs/core` 11.2. Service
  manifests keep their `^11.1.23` ranges; the lock resolves 11.2.12.
- `pnpm-workspace.yaml` stays free of `overrides` (removed in #231) so pnpm 10
  cannot silently activate the unsafe blanket rules.

## Non-goals

- `@graphql-tools/utils` 12 — major upgrade of the GraphQL Tools packages in
  `libs/gql`, separate task.
- `tar` 7 — major, only reachable through `apps/frontend/publications`
  (`@astrojs/vercel`), out of scope.
- `decode-uri-component` 0.2 → 0.5 — `query-string@7` calls the CommonJS API;
  0.5 is ESM, so it needs the `query-string` major first.
- Astro / Tailwind / daisyUI majors and the framework-pinned `astro`, `vite`,
  `devalue`, `@astrojs/node`, `sharp`, `zod` — task #232.
- `payment-service` runtime fixes (WIP); it only rides along in the lockfile.

## Validation

- `pnpm build:sequential` — exit 0.
- Billing `test` 4/4 + `test:e2e` 28/28.
- Telegram 92/92, CMS 82/82 (capped jest workers).
- Site `check` 0 errors, `test`, `build`, `check:bundle`.
- App `test`, `build`, `check:bundle` (12 chunks, budget ok).
- `pnpm audit --prod --audit-level=high` — the rows above are gone; what
  remains is `@graphql-tools/utils` (major) and the Astro-pinned set (#232).
- `pnpm readiness:check:ci` — no regressions.
