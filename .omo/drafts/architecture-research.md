# Architecture Research - Data Flow DB to User

## Findings (from 4 parallel agents)

### Layer 1: EdgeDB Schema (dbschema/)
- Location: `apps/backend/cms-service/dbschema/default.esdl`
- Entities: Publication, Plan, Content, Tag, Language, PublicationActionOrder, etc.
- Computed properties: `completed`, `totalExecutionsCount`, `archivedOrdersCount`, etc.
- Enums: PublicationStatus, PublicationActionOrderStatus, Platform

### Layer 2: EdgeQL Queries (dbqueries/)
- Location: `apps/backend/cms-service/dbqueries/**/*.edgeql`
- Generated to: `apps/backend/cms-service/edgeql/queries.ts`
- Command: `pnpm generate:edgeql`
- Pattern: one file per query, pagination via `$offset`, `$limit`

### Layer 3: Proto (libs/proto/)
- Location: `libs/proto/src/source/proto/cms/publication.proto`
- Generates: Service controllers + DTOs in `@kvads/proto/dist/target/cms/*/dto`
- Proto → NestJS decorator binding via `@PublicationServiceControllerMethods()`

### Layer 4: Service Layer (cms-service)
- Location: `apps/backend/cms-service/src/[domain]/`
- Pattern: `*.service.ts` + `provider/db.provider.ts`
- DBProvider wraps EdgeQL queries (two patterns: direct client vs injected EdgeDBService)
- Controller implements proto-generated interface

### Layer 5: API Gateway
- Location: `apps/backend/api-gateway/src/cms/*/`
- Resolver → Service (gRPC via ClientGrpc) → microservice
- GraphQL Models implement proto interfaces
- schema.gql auto-generated from code

### Layer 6: GraphQL Client (libs/gql)
- Location: `libs/gql/src/api/cms/*/`
- Manual GraphQL strings tagged with `gql()`
- Codegen: schema.gql + documents → `__generated__/gql.ts` + `__generated__/graphql.ts`
- Export pattern: barrel exports at each level

### Layer 7: Frontend (Astro)
- Location: `apps/frontend/app/src/pages/cms/**/*`
- HATEOAS - classic SSR, no stores
- Future: HTMX for partial updates
- Pattern: index.astro + create.astro + [id]/index/update/delete/publish.astro
- GraphQL via `@kvads/gql/src`

## DTO Flow Summary
1. GraphQL Input (local DTO in api-gateway/src/cms/*/dto/)
2. Resolver receives Args
3. Maps to Proto DTO (CreatePublicationRequestDto from @kvads/proto)
4. Service calls gRPC microservice
5. Microservice Service → DBProvider → EdgeQL query → EdgeDB

## Key Files by Layer
| Layer | Path |
|-------|------|
| DB Schema | apps/backend/cms-service/dbschema/default.esdl |
| EdgeQL Queries | apps/backend/cms-service/dbqueries/*/*.edgeql |
| Proto Definition | libs/proto/src/source/proto/cms/publication.proto |
| Proto Generated DTOs | @kvads/proto/dist/target/cms/*/dto |
| Service | apps/backend/cms-service/src/publication/publication.service.ts |
| DBProvider | apps/backend/cms-service/src/publication/provider/db.provider.ts |
| Controller | apps/backend/cms-service/src/publication/publication.controller.ts |
| API Gateway Resolver | apps/backend/api-gateway/src/cms/publication/publication.resolver.ts |
| API Gateway Service | apps/backend/api-gateway/src/cms/publication/publication.service.ts |
| GraphQL Models | apps/backend/api-gateway/src/cms/publication/models/*.model.ts |
| schema.gql | apps/backend/api-gateway/src/schema.gql |
| GraphQL Client | libs/gql/src/api/cms/publication/queries/*.ts |
| Generated gql types | libs/gql/src/__generated__/gql.ts, graphql.ts |
| Astro Pages | apps/frontend/app/src/pages/cms/publications/index.astro |
| Shared Components | apps/frontend/app/src/components/cms/publications/*.astro |