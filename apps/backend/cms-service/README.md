# @kvads/cms-service

gRPC microservice on `:4002` for the KVADS CMS domain: versioned content,
publication plans, Telegram publications, and paid actions (joins/views/emojis)
settled through `payment-service`.

## Domains

| Domain | Service | RPCs |
|---|---|---|
| Content | `ContentService` | `createContent`, `getContentById`, `getContents`, `updateContentById`, `deleteContentById`, `restoreContentById` |
| Plan | `PlanService` | `createPlan`, `getPlanById`, `getPlansByChannelId`, `getPlansByChannelIds`, `getPlans`, `updatePlanById`, `deletePlanById`, `restorePlanById` |
| Publication | `PublicationService` | `createPublication`, `getPublicationById`, `getPublicationsByChannelId`, `getPublicationsByPlanId`, `getPublicationsByPlanChannelId`, `updatePublicationById`, `deletePublicationById`, `restorePublicationById`, `publishPublicationById`, `unpublishPublicationById`, `resendPublicationById`, `fromTgMessagesToPublication`,
`updatePublicatedPostByPublicationId`, `getPublicationStatus` |
| Order | `PublicationActionOrderService` | `createPublication{Joins,Views,Emojis}Order`, `createPublication{...}OrderExecution`, getters by id/app |

Proto definitions: `libs/proto/src/source/proto/cms/`.

## Calling the service

Every RPC except `grpc.health.v1.Health/Check` requires tenant metadata:

```ts
import * as grpc from '@grpc/grpc-js';

const metadata = new grpc.Metadata();
metadata.set('x-organization-id', organizationId);

client.getContentById({ id: contentId }, metadata, (err, response) => {
  // response: { success } | { error }
});
```

Missing metadata → `PERMISSION_DENIED`. The payload's `organizationId` is
overwritten from the metadata, so a caller cannot widen its own scope.

## Error contract

- Domain errors are `CmsServiceError` values mapped to the per-domain proto
  `oneof { success | error }` envelope.
- Unexpected errors are logged (message + stack) and returned as gRPC
  `INTERNAL` with `Internal error`; DB/EdgeQL text never reaches the client.
- Order handlers throw gRPC statuses (the order proto has a single error code).

## Health and lifecycle

- `grpc.health.v1.Health/Check` returns `SERVING`; the proto is shipped in the
  production image (`proto/health.proto`).
- `bootstrap()` exits with code 1 if the port cannot be bound; shutdown hooks
  drain Bull/Redis on SIGTERM.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `CMS_SERVICE_HOST` / `CMS_SERVICE_PORT` | `0.0.0.0` / `4002` | gRPC listen address (`MESSAGE_SERVICE_*` is the legacy fallback) |
| `GEL_DSN` | — | Gel database (`/cms`) |
| `QUEUE_HOST` / `QUEUE_PORT` | `REDIS_HOST` / `REDIS_PORT` | Bull/Redis |
| `SENTRY_DSN` | — | Enables Sentry |

An invalid port fails the boot instead of listening on `NaN`.

## Scheduling

Publishing is driven by one Bull delayed job per publication:
`publish:{org}:{id}` / `unpublish:{org}:{id}`, delayed by
`max(0, target - now)`. Jobs survive restarts in Redis. Order-resender
intervals are restored on boot from active emoji executions.

## Development

```bash
pnpm --filter @kvads/proto build
pnpm --filter @kvads/cms-service build
pnpm --filter @kvads/cms-service test
pnpm --filter @kvads/cms-service lint
```

`nest build` emits a flat `dist/main.js`; runtime imports must not rely on
tsconfig path aliases (`@kvads/*` resolves through `node_modules`).

Local end-to-end: `pnpm test:e2e:local:teardown` from the repo root.

## Proto backward compatibility

- Additive changes only: new fields get new numbers; removed numbers/names are
  `reserved`.
- Enums are append-only; never renumber.
- `organizationId` stays an optional field 100 and is overwritten from metadata.
- Removing a field or RPC is a major proto release plus a consumer migration.

## Known limitations

- Payment operation is created with `from == to` (organizationId); the F21
  product semantics are unresolved (`TASKS/84` F21/#91).
- No TLS/mTLS on `:4002`; the perimeter is closed by network policy.
- Two publication paths still coexist in `publication.service.ts`; merging them
  is a separate refactor.
