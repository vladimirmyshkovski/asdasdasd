# Dependencies

> Last updated: 2026-05-23
> Branch: `11_12_25_ivan`

---

## Changes (2026-05-23)

### Batch 1: Cleanup
- **Removed:** `mongoose`, `@nestjs/mongoose`, `@trpc/client`, `@trpc/server`, `apollo-server-core` (not used)

### Batch 2: NestJS Core Updates
- **Updated:** `@nestjs/platform-express` → v11, `@nestjs/microservices` → v11, `@nestjs/config` → v4.0.4

### Batch 3: NestJS GraphQL
- **Updated:** `@nestjs/graphql` → v13.4.2, `@nestjs/apollo` → v13.4.2

### Batch 4: NestJS Auth & Utils
- **Updated:** `@nestjs/jwt`, `@nestjs/passport`, `@nestjs/terminus`, `@nestjs/cache-manager`, `@nestjs/bull` → v11

### Batch 5: Apollo
- **Updated:** `@apollo/client` → v4.2.0, `@apollo/server` → v5.5.1

### Batch 6: Testing
- **Updated:** `supertest` → v7.2.2, `@types/supertest` → v7.2.0

---

## Core Technologies

| Technology | Version | Usage |
|------------|---------|-------|
| Node.js | 22.9.0 | Runtime |
| pnpm | 9.12.0 | Package manager |

---

## Backend Dependencies

### NestJS
- `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express` - Core framework
- `@nestjs/microservices` - Microservices support
- `@nestjs/graphql`, `@nestjs/apollo` - GraphQL integration
- `@nestjs/bull` - Redis-based job queue
- `@nestjs/schedule` - Task scheduling
- `@nestjs/swagger` - API documentation
- `@nestjs/terminus` - Health checks
- `@nestjs/throttler` - Rate limiting

### Databases & Cache
- `edgeql-js` / `edgedb` - EdgeDB client (v1.4.1 → 2.0.1 available)
- `ioredis` - Redis client
- `mongoose` - MongoDB ODM (v7.6.7 → v9.6.2 available)
- `cache-manager`, `cache-manager-redis-yet` - Caching

### Message Queues
- `bull` - Redis-based queue
- `kafkajs` - Kafka client
- `mqtt` - MQTT client
- `nats` - NATS client (**Deprecated** - use alternative)

### Blockchain (Payment Service)
- `wagmi` - Ethereum React hooks (v2.12.8 → v3.6.15 available)
- `viem` - Ethereum client (v2.21.2 → v2.50.4 available)
- `@noble/curves` - Elliptic curves cryptography

### API & Communication
- `@apollo/server`, `@apollo/client` - GraphQL (v4 → v5 available)
- `@trpc/server` - tRPC (v10 → v11 available)
- `@grpc/grpc-js`, `@grpc/proto-loader` - gRPC
- `helmet` - Security headers (v8.1.0 → v8.2.0)
- `body-parser` - Request body parsing

### Storage
- `minio` - S3-compatible storage
- `@aws-sdk/client-s3` - AWS S3

### Authentication
- `passport`, `@nestjs/passport` - Authentication
- `bcrypt` - Password hashing (v5 → v6 available)
- `jsonwebtoken`, `@nestjs/jwt` - JWT tokens

---

## Frontend Dependencies

### Astro & Integrations
- `astro` - Framework (v3.6.5 → v6.3.7 available)
- `@astrojs/react` - React integration
- `@astrojs/svelte` - Svelte integration
- `@astrojs/tailwind` - Tailwind integration
- `@astrojs/node` - Node adapter
- `@astrojs/netlify` - Netlify adapter
- `@astrojs/vercel` - Vercel adapter

### UI
- `tailwindcss` - Styling (v3.3.6 → v4.3.0 available)
- `daisyui` - Tailwind components (v2.52.0 → v5.5.20 available)
- `flowbite` - Components (v2.5.1 → v4.0.2 available)
- `react`, `react-dom` - UI framework (v18.3.1 → v19.2.6 available)

### State & Data
- `@apollo/client` - GraphQL client
- `nanostores` - State management (v0.7.4 → v1.3.0 ✅ Updated)
- `zod` - Schema validation (v3.23.8 → v4.4.3 available)

### Forms
- `yup` - Schema validation for forms (v0.32.11 → v1.7.1 available)

### Build & Dev
- `typescript` - Language (v4.9.5 → v6.0.3 available)
- `@astrojs/check` - Astro type checking
- `vite-plugin-pwa` - PWA support

---

## Shared Libraries

| Package | Version | Purpose |
|---------|---------|---------|
| `graphql` | 16.8.1 | GraphQL core |
| `graphql-codegen` | 5.0.2 | Code generation |
| `zod` | 3.23.8 | Schema validation |
| `winston` | 3.19.0 | Logging |
| `axios` | 1.16.1 | HTTP client |

---

## Update Status

### ✅ Up to Date (18 packages updated)

| Package | Version | Updated |
|---------|---------|---------|
| `eslint-plugin-jsx-a11y` | 6.10.2 | ✅ |
| `abitype` | 1.2.4 | ✅ |
| `@graphql-tools/links` | 10.0.8 | ✅ |
| `@graphql-tools/utils` | 11.1.0 | ✅ |
| `helmet` | 8.2.0 | ✅ |
| `swagger-ui-express` | 5.0.1 | ✅ |
| `file-type-mime` | 0.4.7 | ✅ |
| `nanostores` | 1.3.0 | ✅ |
| `rimraf` | 6.1.3 | ✅ |
| `@astrojs/check` | 0.9.9 | ✅ |
| `@grpc/proto-loader` | 0.8.1 | ✅ |
| `@vite-pwa/astro` | 1.2.0 | ✅ |
| `prettier-plugin-astro` | 0.14.1 | ✅ |
| `eslint-plugin-unused-imports` | 4.4.1 | ✅ |
| `husky` | 9.1.7 | ✅ |
| `@graphql-codegen/typescript-generic-sdk` | 5.0.1 | ✅ |
| `@swc/cli` | 0.8.1 | ✅ |

**Commits:** `db5dc8104`, `44a742ae1`

### ⚠️ Needs Update (Requires Manual Check)

| Package | Current | Latest | Risk |
|---------|---------|--------|------|
| `@nestjs/apollo` | 12.1.0 | 13.4.2 | Medium |
| `@nestjs/config` | 2.3.4 → 3.2.3 | 4.0.4 | Medium |
| `@nestjs/bull` | 10.0.1 | 11.0.4 | Medium |
| `@nestjs/cache-manager` | 2.1.1 | 3.1.2 | Medium |
| `@nestjs/graphql` | 12.1.1 | 13.4.2 | Medium |
| `@nestjs/jwt` | 10.2.0 | 11.0.2 | Medium |
| `@nestjs/microservices` | 10.3.10 | 11.1.23 | Medium |
| `@nestjs/mongoose` | 10.0.2 | 11.0.4 | Medium |
| `@nestjs/passport` | 10.0.3 | 11.0.5 | Medium |
| `@nestjs/platform-express` | 10.2.10 → 10.3.8 | 11.1.23 | Medium |
| `@nestjs/schedule` | 3.0.4 | 6.1.3 | High |
| `@nestjs/swagger` | 7.3.1 | 11.4.4 | High |
| `@nestjs/terminus` | 10.2.3 | 11.1.1 | Medium |
| `@nestjs/throttler` | 5.1.2 | 6.5.0 | High |
| `@nestjs/axios` | 1.0.1 → 3.0.2 | 4.0.1 | High |
| `@trpc/client` | 10.45.2 | 11.17.0 | Medium |
| `@trpc/server` | 10.45.2 | 11.17.0 | Medium |
| `redis` | 4.6.11 | 5.12.1 | High |
| `zod` | 3.23.8 | 4.4.3 | High |
| `cache-manager` | 5.3.1 → 5.7.6 | 7.2.8 | High |
| `cache-manager-redis-yet` | 4.1.2 | 5.1.5 | High |
| `bcrypt` | 5.1.1 | 6.0.0 | High |
| `supertest` | 6.3.3 | 7.2.0 | Medium |
| `edgedb` | 1.4.1 → 1.5.9 | 2.0.1 | High |

### 🚨 Major Migration Needed

| Package | Current | Latest | Effort |
|---------|---------|--------|--------|
| `@types/node` | 16.18.x → 22.7.4 | 25.9.1 | HIGH |
| `@types/jest` | 27.4.1 → 29.5.11 | 30.0.0 | HIGH |
| `@types/express` | 4.17.21 | 5.0.6 | HIGH |
| `@typescript-eslint/*` | 5.62.0 → 6.13.2 | 8.59.4 | HIGH |
| `eslint` | 8.55.0 → 8.57.0 | 10.4.0 | HIGH |
| `typescript` | 4.9.5 → 5.5.4 | 6.0.3 | HIGH |
| `mongoose` | 7.6.7 | 9.6.2 | HIGH |
| `wagmi` | 2.12.8 | 3.6.15 | VERY HIGH |
| `@wagmi/*` | 2.x → 5.x | 8.x | VERY HIGH |
| `viem` | 2.21.2 | 2.50.4 | HIGH |
| `daisyui` | 2.52.0 | 5.5.20 | HIGH |
| `tailwindcss` | 3.3.6 → 3.4.9 | 4.3.0 | VERY HIGH |
| `astro` | 3.6.5 → 4.0.3 | 6.3.7 | HIGH |
| `@astrojs/*` | 3.x → 7.x | various | HIGH |
| `jest` | 27.5.1 → 29.7.0 | 30.4.2 | HIGH |
| `ts-proto` | 1.165.0 → 1.176.1 | 2.11.8 | HIGH |

### 🚫 Deprecated / Must Replace

| Package | Status | Action |
|---------|--------|--------|
| `apollo-server-core` | **Deprecated** | Migrate to @apollo/server v4+ |
| `nats` | **Deprecated** | Migrate to nats v3 or alternative |

---

## Update Strategy

### Phase 1: Safe Updates ✅ COMPLETED
All safe packages have been updated. See "Up to Date" table above.

### Phase 2: Risky Updates (Plan & Test)
Update NestJS packages incrementally with full testing.

### Phase 3: Major Migrations (Dedicated Sprint)
These require significant work:
- Tailwind v3→v4
- Wagmi v2→v3
- Apollo v3→v4/v5
- ESLint 8→10
- TypeScript 4→5→6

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