# Applications

## Backend Services

### api-gateway
**Path:** `apps/backend/api-gateway/`
Main GraphQL/gRPC gateway with Apollo Server, JWT authentication, tRPC, Swagger.

### auth-service
**Path:** `apps/backend/auth-service/`
Authentication service with EdgeDB ext::auth, Redis cache for tokens.

### cms-service
**Path:** `apps/backend/cms-service/`
CMS service with Bull queues for async processing, scheduling capabilities, EdgeDB.

### telegram-service
**Path:** `apps/backend/telegram-service/`
Telegram bot service with MongoDB, MQTT, Kafka, NATS integrations.

### payment-service
**Path:** `apps/backend/payment-service/`
Payment service with Web3 blockchain integration using wagmi/viem.

### nodejs-auth-service
**Path:** `apps/backend/nodejs-auth-service/`
Legacy authentication service (plain NodeJS, not NestJS).

### database
**Path:** `apps/backend/database/`
EdgeDB schema and migrations.

---

## Frontend Apps

### app (@kvads/app)
**Path:** `apps/frontend/app/`
Main Astro SSR app with React + Svelte components. Admin/CMS interface.

**Pages:** auth/*, calendar, cms/*, media, payments/*, telegram/*

### publications (@kvads/publications)
**Path:** `apps/frontend/publications/`
Standalone publication management Astro SSR app.

### site (@kvads/site)
**Path:** `apps/frontend/site/`
Marketing website with i18n (en, ru). Static output with SSR support.
