# AGENTS.md — api-gateway/src/cms

## OVERVIEW

CMS domain: REST controllers on `:4000/cms/*` for plan/content/publication/order, plus GraphQL resolvers registered in Apollo for the same. All write operations require `ApiKeyGuard + PermissionGuard`. All inter-service traffic goes through `parseGRPCResponse()` and carries an `x-request-id` gRPC metadata header via `wrapGrpcServiceWithMetadata()`.

## STRUCTURE

```
cms/
├── plan/          # Plan CRUD (REST + GQL); @proto/cms/plan.pb
├── content/       # Content CRUD (REST + GQL); @proto/cms/content/content.pb
├── publication/   # Publication lifecycle (REST + GQL); @proto/cms/publication/publication.pb
├── order/         # Emojis / Views / Joins action orders (GQL only); @proto/cms/order/order.pb
├── cms.module.ts          # wires the 4 submodules
├── cms-error.codes.ts     # unified CmsServiceErrorCode TS string enum (swagger-friendly)
└── AGENTS.md             # this file
```

Apollo `include` exposes: `PlanResolver`, `ContentResolver`, `PublicationResolver`, `PublicationActionOrderResolver`. REST endpoints live in `*.controller.ts` per subdomain.

## WHERE TO LOOK

| Need | Look in |
|------|---------|
| DTOs / REST validation | `cms/<sub>/dto/*.dto.ts` |
| Error-code mapping | `cms/cms-error.codes.ts` + `cms/<sub>/<sub>.helper.ts` |
| gRPC client wrapper | `cms/<sub>/<sub>.service.ts` (onModuleInit) |
| GraphQL schema | auto-generated at runtime; resolvers in `cms/<sub>/<sub>.resolver.ts` |

## CONVENTIONS

- All REST controllers: `@UseGuards(ApiKeyGuard, PermissionGuard)` at class level.
- All GQL mutations: `@UseGuards(GqlAuthGuard, PermissionGuard)` + `@RequirePermission('CmsPostCreate' | 'CmsPostDelete')`.
- No try/catch around gRPC calls in services — `parseGRPCResponse` + per-domain helper (`getPublicationServiceError`, `getContentServiceError`) do error mapping.
- DTO error codes use `CmsServiceErrorCode` (string enum) for OpenAPI clarity; numeric proto enums stay internal to services.
- HTTP request correlation id is forwarded into every cms gRPC call via `wrapGrpcServiceWithMetadata`; no manual metadata threading.
- ESM/CommonJS: NestJS project — `*.controller.ts` not `.js`; imports via `@kvads/proto` paths.
- Mutation endpoints (plan, content, publication writes, order creation/execution) carry `@Throttle({ default: { limit: 20, ttl: 60_000 } })` on the REST controller and the matching GQL resolver; reads stay on the global 100/60 s guard.

## ANTI-PATTERNS

1. Don't add try/catch in services. `parseGRPCResponse` already unwraps Observable; helper functions map domain errors to GraphQLError.
2. Don't reference `PublicationServiceErrorCode` etc. directly in DTOs — go through `CmsServiceErrorCode` so the OpenAPI spec stays stable across proto regenerations.
3. Don't bypass `wrapGrpcServiceWithMetadata` when calling gRPC — direct `client.getService(...)` calls skip the correlation-id metadata.
4. Don't put business logic in resolvers — delegate to services, then map to GQL types.
5. Don't add new permission strings without updating `auth.esdl` and Task #110.

## NOTES

- `PublicationService.resendPublicationById` is admin-only and reads from a Bull DLQ (`publications:dlq`). See `apps/backend/cms-service/AGENTS.md` for queue topology.
- `content.service` is the only cms service that previously used the legacy `firstValueFrom` pattern; refactored in #102 sub-PR 7.
- Per-subdomain AGENTS.md: `plan/`, `content/`, `publication/`, `order/` each have a stub. `order/` has a full REST endpoint reference; the others are stubs pending expansion.
- See also [`TASKS/109-unify-grpc-service-patterns.md`](../../../../../../TASKS/109-unify-grpc-service-patterns.md) for the upcoming refactor that will migrate content.service + order.service off the legacy `firstValueFrom` pattern onto `parseGRPCResponse`.