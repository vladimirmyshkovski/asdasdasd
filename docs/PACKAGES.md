# Packages

## Shared Modules (NestJS)

| Package | Path | Purpose |
|---------|------|---------|
| `@kvads/common-module` | `modules/common-module/` | Common utilities, microservices support |
| `@kvads/gel-module` | `modules/gel-module/` | Gel client (gel ORM) |
| `@kvads/logger-module` | `modules/logger-module/` | Winston + Elasticsearch/Logstash |
| `@kvads/minio-client-module` | `modules/minio-client-module/` | MinIO/S3 client |
| `@kvads/novu-module` | `modules/novu-module/` | Novu notification service |
| `@kvads/pexels-module` | `modules/pexels-module/` | Pexels API + Redis cache |
| `@kvads/posthog-module` | `modules/posthog-module/` | PostHog analytics |
| `@kvads/sentry-module` | `modules/sentry-module/` | Sentry error tracking |
| `@kvads/tgstat-module` | `modules/tgstat-module/` | Telegram statistics API |
| `@kvads/yandex-kassa-module` | `modules/yandex-kassa-module/` | Yandex Kassa payment |

## Shared Libraries

| Package | Path | Purpose |
|---------|------|---------|
| `@kvads/content-parser` | `libs/content-parser/` | Content parsing with Zod |
| `@kvads/gql` | `libs/gql/` | Apollo Client, graphql-codegen |
| `@kvads/proto` | `libs/proto/` | Protocol Buffer + gRPC definitions |
