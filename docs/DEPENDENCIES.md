# Dependencies

## Core Technologies

| Technology | Version | Usage |
|------------|---------|-------|
| Node.js | 22.9.0 | Runtime |
| pnpm | 9.12.0 | Package manager |

## Backend Dependencies

### NestJS
- `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`
- `@nestjs/microservices` - Microservices support
- `@nestjs/graphql`, `@nestjs/apollo` - GraphQL integration

### Databases & Cache
- `edgeql-js` - EdgeDB client
- `ioredis` - Redis client
- `mongoose` - MongoDB ODM

### Message Queues
- `bull` - Redis-based queue
- `kafkajs` - Kafka client
- `mqtt` - MQTT client
- `nats` - NATS client

### Blockchain
- `wagmi` - Ethereum React hooks
- `viem` - Ethereum client
- `@noble/curves` - Elliptic curves

### API & Communication
- `@grpc/grpc-js`, `@grpc/proto-loader` - gRPC
- `@apollo/server`, `@apollo/client` - GraphQL
- `@trpc/server` - tRPC

### Storage
- `minio` - S3-compatible storage
- `@aws-sdk/client-s3` - AWS S3

---

## Frontend Dependencies

### Astro & Integrations
- `astro` - Framework
- `@astrojs/react`, `@astrojs/svelte` - Integrations
- `@astrojs/node` - Node adapter
- `@astrojs/tailwind` - Tailwind integration

### UI
- `tailwindcss`, `daisyui` - Styling
- `flowbite` - Components
- `react`, `svelte` - UI frameworks

### State & Data
- `@apollo/client` - GraphQL client
- `nanostores` - State management
- `zod` - Schema validation

### Forms
- `yup` - Schema validation for forms

---

## Shared Libraries

| Package | Purpose |
|---------|---------|
| `graphql` | GraphQL core |
| `graphql-codegen` | Code generation |
| `zod` | Schema validation |
| `winston` | Logging |
| `axios` | HTTP client |
