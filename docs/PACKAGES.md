# Packages

## Shared Modules (NestJS)

| Package | Path | Purpose |
|---------|------|---------|
| `@kvads/common-module` | `modules/common-module/` | Common utilities, microservices support |
| `@kvads/edgedb-module` | `modules/edgedb-module/` | EdgeDB client (gel ORM) |
| `@kvads/logger-module` | `modules/logger-module/` | Winston + Elasticsearch/Logstash |
| `@kvads/minio-client-module` | `modules/minio-client-module/` | MinIO/S3 client |
| `@kvads/pexels-module` | `modules/pexels-module/` | Pexels API + Redis cache |
| `@kvads/tgstat-module` | `modules/tgstat-module/` | Telegram statistics API |
| `@kvads/yandex-kassa-module` | `modules/yandex-kassa-module/` | Yandex Kassa payment |

## Shared Libraries

| Package | Path | Purpose |
|---------|------|---------|
| `@kvads/content-parser` | `libs/content-parser/` | Content parsing with Zod |
| `@kvads/gql` | `libs/gql/` | Apollo Client, graphql-codegen |
| `@kvads/proto` | `libs/proto/` | Protocol Buffer + gRPC definitions |
