# Dependencies Audit

> Last updated: 2026-05-22
> Branch: `11_12_25_ivan`

## Current State Summary

| Category | Count | Status |
|----------|-------|--------|
| ✅ Safe to update | 0 | All completed |
| ⚠️ Risky | ~25 | Minor→Major, requires manual check |
| 🚨 Very risky | ~20 | Major jumps, migration needed |
| 🚫 Deprecated | 2 | Requires replacement |

---

## Completed Updates (2026-05-22)

### ✅ Safe Updates - COMPLETED
| Package | Previous | New | Status |
|---------|----------|-----|--------|
| `eslint-plugin-jsx-a11y (dev)` | 6.8.0 | 6.10.2 | ✅ Done |
| `abitype` | 1.0.6 | 1.2.4 | ✅ Done |
| `@graphql-tools/links` | 9.0.1 | 10.0.8 | ✅ Done |
| `helmet` | 7.1.0 | 8.1.0 | ✅ Done |
| `swagger-ui-express` | 4.6.3 | 5.0.1 | ✅ Done |
| `file-type-mime` | 0.3.10 | 0.4.7 | ✅ Done |
| `nanostores` | 0.7.4 | 1.3.0 | ✅ Done |
| `rimraf` | 3.0.2 | 6.1.3 | ✅ Done |
| `@astrojs/check` | 0.2.1 | 0.9.9 | ✅ Done |
| `@grpc/proto-loader` | 0.7.10 | 0.8.1 | ✅ Done |
| `@vite-pwa/astro (dev)` | 0.0.1 | 1.2.0 | ✅ Done |
| `prettier-plugin-astro (dev)` | 0.11.1 | 0.14.1 | ✅ Done |
| `eslint-plugin-unused-imports (dev)` | 2.0.0 | 4.4.1 | ✅ Done |
| `husky (dev)` | 8.0.3 | 9.1.7 | ✅ Done |
| `@graphql-codegen/typescript-generic-sdk (dev)` | 4.0.1 | 5.0.1 | ✅ Done |
| `@swc/cli (dev)` | 0.1.65 | 0.8.1 | ✅ Done |

Note: helmet@8.1.0 has minor patch 8.2.0 available (low priority).
helmet@8.2.0 and @graphql-tools/utils@11.1.0 updated in commit 44a742ae1 (2026-05-22).

---

## ✅ Safe to Update (Low Risk)

These packages can be updated without breaking changes:

| Package | Current | Latest | Dependents | Status |
|---------|---------|--------|------------|--------|
| `eslint-plugin-jsx-a11y (dev)` | 6.8.0 | 6.10.2 | @kvads/publications, @kvads/site | ✅ Done |
| `abitype` | 1.0.6 | 1.2.4 | @kvads/payment-service | ✅ Done |
| `@graphql-tools/links` | 9.0.1 | 10.0.8 | @kvads/gql | ✅ Done |
| `@graphql-tools/utils` | 10.2.2 | 11.1.0 | @kvads/api-gateway | ✅ Done |
| `helmet` | 7.1.0 | 8.2.0 | @kvads/api-gateway | ✅ Done (8.2.0) |
| `swagger-ui-express` | 4.6.3 | 5.0.1 | @kvads/api-gateway | ✅ Done |
| `file-type-mime` | 0.3.10 | 0.4.7 | @kvads/payment-service, @kvads/telegram-service | ✅ Done |
| `nanostores` | 0.7.4 | 1.3.0 | @kvads/app | ✅ Done |
| `rimraf` | 3.0.2 → 5.0.10 | 6.1.3 | Multiple services | ✅ Done |
| `@astrojs/check` | 0.2.1 → 0.3.1 | 0.9.9 | @kvads/app, @kvads/publications, @kvads/site | ✅ Done |
| `@grpc/proto-loader` | 0.7.10 → 0.7.13 | 0.8.1 | Multiple services | ✅ Done |
| `@swc/cli (dev)` | 0.1.65 | 0.8.1 | @kvads/api-gateway | ✅ Done |
| `@vite-pwa/astro (dev)` | 0.0.1 | 1.2.0 | @kvads/app | ✅ Done |
| `prettier-plugin-astro (dev)` | 0.11.1 | 0.14.1 | @kvads/app, @kvads/gql, @kvads/publications, @kvads/site | ✅ Done |
| `eslint-plugin-unused-imports (dev)` | 2.0.0 | 4.4.1 | @kvads/api-gateway | ✅ Done |
| `husky (dev)` | 8.0.3 | 9.1.7 | Multiple services | ✅ Done |
| `@graphql-codegen/typescript-generic-sdk (dev)` | 4.0.1 | 5.0.1 | @kvads/gql | ✅ Done |

---

## ⚠️ Risky (Requires Manual Check)

Update with caution — may require code changes:

| Package | Current | Latest | Risk | Notes |
|---------|---------|--------|------|-------|
| `@nestjs/apollo` | 12.1.0 | 13.4.2 | Medium | NestJS v11→v12 |
| `@nestjs/config` | 2.3.4 → 3.2.3 | 4.0.4 | Medium | NestJS v10→v11 |
| `@nestjs/bull` | 10.0.1 | 11.0.4 | Medium | NestJS v10→v11 |
| `@nestjs/cache-manager` | 2.1.1 | 3.1.2 | Medium | NestJS v10→v11 |
| `@nestjs/graphql` | 12.1.1 | 13.4.2 | Medium | NestJS v11→v12 |
| `@nestjs/jwt` | 10.2.0 | 11.0.2 | Medium | NestJS v10→v11 |
| `@nestjs/microservices` | 10.3.10 | 11.1.23 | Medium | NestJS v10→v11 |
| `@nestjs/mongoose` | 10.0.2 | 11.0.4 | Medium | NestJS v10→v11 |
| `@nestjs/passport` | 10.0.3 | 11.0.5 | Medium | NestJS v10→v11 |
| `@nestjs/platform-express` | 10.2.10 → 10.3.8 | 11.1.23 | Medium | NestJS v10→v11 |
| `@nestjs/schedule` | 3.0.4 | 6.1.3 | High | Cron API changed in v4 |
| `@nestjs/swagger` | 7.3.1 | 11.4.4 | High | Swagger v5→v11 major |
| `@nestjs/terminus` | 10.2.3 | 11.1.1 | Medium | NestJS v10→v11 |
| `@nestjs/throttler` | 5.1.2 | 6.5.0 | High | Major API change |
| `@nestjs/axios` | 1.0.1 → 3.0.2 | 4.0.1 | High | Major API changes |
| `@trpc/client` | 10.45.2 | 11.17.0 | Medium | tRPC v10→v11 |
| `@trpc/server` | 10.45.2 | 11.17.0 | Medium | tRPC v10→v11 |
| `@types/bcrypt (dev)` | 5.0.2 | 6.0.0 | Medium | bcrypt v6 types |
| `@types/express (dev)` | 4.17.21 | 5.0.6 | Medium | Express v5 types |
| `redis` | 4.6.11 | 5.12.1 | High | Breaking changes in v5 |
| `zod` | 3.23.8 | 4.4.3 | High | Zod v3→v4 breaking |
| `eslint-config-prettier (dev)` | 8.10.0 → 9.1.0 | 10.1.8 | Medium | ESLint v8→v10 |
| `cache-manager` | 5.3.1 → 5.7.6 | 7.2.8 | High | v5→v7 breaking |
| `cache-manager-redis-yet` | 4.1.2 | 5.1.5 | High | Major breaking |
| `bcrypt` | 5.1.1 | 6.0.0 | High | Breaking API change |
| `body-parser` | 1.20.2 | 2.2.2 | Medium | Express body-parser v2 |
| `supertest (dev)` | 6.3.3 → 6.3.4 | 7.2.0 | Medium | supertest v6→v7 |
| `edgedb` | 1.4.1 → 1.5.9 | 2.0.1 | High | edgedb v1→v2 |

---

## 🚨 Very Risky (Major Migration Needed)

These require significant work:

| Package | Current | Latest | Migration Effort |
|---------|---------|--------|------------------|
| `@types/node (dev)` | 16.18.x → 22.7.4 | 25.9.1 | HIGH - Node types 16→25 |
| `@types/jest (dev)` | 27.4.1 → 29.5.11 | 30.0.0 | HIGH - Jest types major |
| `@types/supertest (dev)` | 2.0.16 | 7.2.0 | HIGH - supertest types v2→v7 |
| `@typescript-eslint/eslint-plugin (dev)` | 5.62.0 → 6.13.2 | 8.59.4 | HIGH - ESLint 5→8 |
| `@typescript-eslint/parser (dev)` | 5.62.0 → 6.13.2 | 8.59.4 | HIGH - ESLint 5→8 |
| `eslint (dev)` | 8.55.0 → 8.57.0 | 10.4.0 | HIGH - ESLint 8→10 |
| `typescript (dev)` | 4.9.5 → 5.5.4 | 6.0.3 | HIGH - TS 4→5→6 major |
| `mongoose` | 7.6.7 | 9.6.2 | HIGH - Mongoose v7→v9 |
| `viem` | 2.21.2 | 2.50.4 | HIGH - Major breaking |
| `wagmi` | 2.12.8 | 3.6.15 | VERY HIGH - Wagmi v2→v3 |
| `@wagmi/core` | 2.13.4 | 3.4.12 | VERY HIGH - Wagmi v2→v3 |
| `@wagmi/cli (dev)` | 2.1.15 | 2.10.0 | VERY HIGH - Wagmi CLI |
| `@wagmi/connectors` | 5.1.8 | 8.0.14 | VERY HIGH - Wagmi v5→v8 |
| `@noble/curves` | 1.6.0 | 2.2.0 | HIGH - Crypto breaking |
| `daisyui` | 2.52.0 | 5.5.20 | HIGH - Tailwind v2→v5 |
| `tailwindcss` | 3.3.6 → 3.4.9 | 4.3.0 | VERY HIGH - Tailwind v3→v4 |
| `jest (dev)` | 27.5.1 → 29.7.0 | 30.4.2 | HIGH - Jest 27→30 |
| `flowbite` | 2.5.1 | 4.0.2 | HIGH - Flowbite v2→v4 |
| `ts-proto (dev)` | 1.165.0 → 1.176.1 | 2.11.8 | HIGH - Proto breaking |
| `ts-patch (dev)` | 3.1.2 | 4.0.1 | MEDIUM - TS patch breaking |
| `tsconfig-paths (dev)` | 3.14.2 → 3.15.0 | 4.2.0 | MEDIUM - Config paths |
| `@nestjs/cli (dev)` | 8.2.8 → 10.2.1 | 11.0.21 | HIGH - NestJS CLI major |
| `@nestjs/schematics (dev)` | 9.2.0 → 10.1.1 | 11.1.0 | HIGH - NestJS schematics |

---

## 🚫 Deprecated / Must Replace

| Package | Current | Status | Action Required |
|---------|---------|--------|-----------------|
| `apollo-server-core` | 3.13.0 | **Deprecated** | Migrate to @apollo/server v4+ |
| `nats` | 2.29.3 | **Deprecated** | Migrate to nats v3 or alternative |

---

## Astro Ecosystem

| Package | Current | Latest | Risk |
|---------|---------|--------|------|
| `astro` | 3.6.5 → 4.0.3 | 6.3.7 | HIGH - Astro v3→v4→v6 |
| `@astrojs/netlify` | 3.1.1 | 7.0.10 | HIGH |
| `@astrojs/node` | 6.1.0 → 7.0.0 | 10.1.1 | HIGH |
| `@astrojs/react` | 3.6.1 | 5.0.5 | HIGH |
| `@astrojs/svelte` | 4.0.4 | 8.1.1 | HIGH |
| `@astrojs/tailwind` | 5.0.3 → 5.1.0 | 6.0.2 | HIGH |
| `@astrojs/vercel` | 5.2.0 → 6.0.1 | 10.0.7 | HIGH |

**Note**: Astro packages are tightly coupled — updating one often requires updating others.

---

## Apollo/GraphQL Ecosystem

| Package | Current | Latest | Risk |
|---------|---------|--------|------|
| `@apollo/client` | 3.10.4 → 3.11.4 | 4.2.0 | HIGH - Apollo v3→v4 |
| `@apollo/server` | 4.10.4 | 5.5.1 | HIGH - Apollo v4→v5 |
| `graphql` | 16.8.1 | 16.14.0 | LOW |
| `@graphql-codegen/cli (dev)` | 5.0.2 | 7.0.0 | HIGH |
| `@graphql-codegen/client-preset (dev)` | 4.2.6 | 6.0.0 | HIGH |
| `@graphql-codegen/typescript-operations (dev)` | 3.0.4 | 6.0.2 | HIGH |
| `@graphql-codegen/typescript-resolvers (dev)` | 3.2.1 | 6.0.1 | HIGH |
| `@graphql-codegen/typed-document-node (dev)` | 5.0.7 | 7.0.0 | HIGH |
| `@graphql-codegen/typescript-graphql-request (dev)` | 6.2.0 | 7.0.1 | MEDIUM |

---

## Update Strategy

### Phase 1: Safe Updates (Do Now) - ✅ DONE

> **Note:** helmet@8.1.0 has minor patch 8.2.0 available (low priority).

```bash
pnpm update --recursive \
  eslint-plugin-jsx-a11y@6.10.2 \
  abitype@1.2.4 \
  @graphql-tools/links@10.0.8 \
  helmet@8.1.0 \
  swagger-ui-express@5.0.1 \
  nanostores@1.3.0 \
  rimraf@6.1.3 \
  @astrojs/check@0.9.9 \
  @grpc/proto-loader@0.8.1 \
  @vite-pwa/astro@1.2.0 \
  prettier-plugin-astro@0.14.1 \
  husky@9.1.7
```

### Phase 2: Risky Updates (Plan & Test)
Update NestJS packages incrementally with full testing.

### Phase 3: Major Migrations (Dedicated Sprint)
- Tailwind v3→v4
- Wagmi v2→v3
- Apollo v3→v4
- ESLint 8→10
- TypeScript 4→5→6

---

## Node.js Version Warning

```
WARN: Unsupported engine: wanted: {"node":"22.9.0"} (current: {"node":"v22.22.0"})
```

Current Node.js: **v22.22.0**
Required Node.js: **22.9.0** (or higher patch in v22)

---

## Notes

- `tslib` showing 2.6.2 in node_modules is **NOT A BUG** — pnpm deduplicates to oldest compatible version (67 packages need tslib, most require ^2.6.0)
- `prettier` showing 2.8.8 in node_modules is **NOT A BUG** — eslint-plugin-prettier@4.2.1 requires ^2.0, so 2.8.8 is hoisted
- Multiple versions of packages in `.pnpm` store is normal pnpm behavior for different version requirements