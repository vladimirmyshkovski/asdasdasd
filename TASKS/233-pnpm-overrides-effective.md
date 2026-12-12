# Task #233: make `pnpm.overrides` effective and clear the remaining transitive advisories

**Status**: Planned
**Source**: `pnpm audit --prod --audit-level=high` (the advisory job from #229);
found while refreshing frontend deps in #231.

---

## Problem

The `overrides:` block in `pnpm-workspace.yaml` is **not applied**: pnpm 9 only
reads `pnpm.overrides` from the root `package.json`. Proof: the lockfile still
contains versions the block forbids (`js-yaml@3.15.3` and `@5.6.0` despite
`js-yaml: ^4.3.0`, `ws@8.18.0` despite `ws: ^8.21.0`).

So the CVEs those overrides were meant to close are still open:

| Package | Installed | Patched | Where |
|---------|-----------|---------|-------|
| `shell-quote` | 1.10.0 (**critical**) | 1.11.0 | gel-module > gel |
| `multer` | 2.1.1 | 2.5.0 | api-gateway |
| `axios` | 1.18.1 / 1.16.0 | 1.20.0 | api-gateway, payment-service |
| `lodash` | 4.17.21 / 4.17.23 | 4.18.0 | api-gateway |
| `ws` | 8.18.0 / 8.20.1 / 8.21.0 | 8.23.0 | payment-service, api-gateway |
| `js-yaml` | 4.1.0 / 4.1.1 | 4.3.2 | api-gateway, astro (app) |
| `body-parser` | 2.2.2 | 2.4.0 | api-gateway, app (via @kvads/gql) |
| `@fastify/busboy` | 3.2.0 | 3.2.1 | app (via @kvads/gql) |
| `@graphql-tools/utils` | 11.1.0 | 12.0.2 (major) | app (via @kvads/gql) |

The frontend build-tool set (`nanoid`, `postcss`, `browserslist`,
`cross-spawn`, `source-map-js`, `probe-image-size`) is still pinned by
`astro@3.6.5` and is handled by #232 (Astro major upgrade).

## Decision

- Move the overrides to `pnpm.overrides` in the root `package.json`, scoped
  where a blanket override is unsafe:
  - `js-yaml` must stay `3.x` for `gray-matter`/istanbul; override only
    `astro>js-yaml` and `@nestjs/swagger>js-yaml` (or per-parent).
  - `ws` 7.x consumers must keep 7.x; scope to the 8.x parents.
- Add only same-major overrides; majors (`@graphql-tools/utils` 12) need a
  dependency upgrade, not an override.
- Validate the whole monorepo (`pnpm build:sequential`, service tests), because
  overrides apply workspace-wide.
- Keep `pnpm-workspace.yaml` free of `overrides` (removed in #231) so pnpm 10
  cannot silently activate the unsafe blanket `js-yaml` rule.

## Non-goals

- Astro / Tailwind / daisyUI majors (#232).
- `payment-service` (WIP) unless the override is needed to install.

## Validation

- `pnpm audit --prod --audit-level=high` — the rows above are gone or
  documented with a reason.
- `pnpm build:sequential` — green.
- Service tests: auth, cms, gateway, billing (as in the quality gate).
- `pnpm readiness:check:ci` — no regressions.
