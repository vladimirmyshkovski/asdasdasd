# AGENTS.md — cms/order

Publication action orders: ephemeral reaction records (emojis/views/joins) attached to a publication. Dual REST + GQL via `PublicationActionOrderController` (`/cms/orders/{joins,views,emojis}`) and `PublicationActionOrderResolver`. Three order types share the same shape: `createPublication{Type}Order` / `getPublication{Type}OrderById`, each with its own execution pair.

**Service:** `order.service.ts` — separate from publication.service; routes to `@proto/cms/order/order.pb`.

**Resolver:** `order.resolver.ts` — `createPublicationEmojisOrder` uses `this.logger.debug()` for input/echo, no console.* (refactored in #102 sub-PR 6).

**Error codes:** `PublicationActionOrderServiceErrorCode` from `@proto/cms/order/order.pb` — string DTOs in `order/dto/*.dto.ts` already carry @ApiProperty + class-validator decorators. Switch to `CmsServiceErrorCode` (Task #110 follow-up) is blocked on proto regen since these DTOs import from proto.

**Permissions:** `CmsPostCreate` on all create mutations. Reads are authed. New `CmsPostResend` (Task #110) gates F15 admin DLQ resend on the parent publication — not on the order itself.

**Field resolvers:** `executions(order)` returns `order.executions || []` (default empty); `getPublicationEmojisOrderExecutionsByActor` paginates by actor.

## REST endpoint reference

```
POST /cms/orders/joins   body: { publicationId, count, amountId, paymentAmountValue, paymentCurrencyId, startDate, endDate }
GET  /cms/orders/joins/:id
POST /cms/orders/views   (same shape)
GET  /cms/orders/views/:id
POST /cms/orders/emojis  (same shape)
GET  /cms/orders/emojis/:id
```

All endpoints require `X-API-KEY` (ApiKeyGuard) + `CmsPostCreate` (PermissionGuard). The POST body validates with class-validator decorators (`@IsUUID`, `@IsInt @Min(1)`, etc.) so ValidationPipe rejects bad shapes with 400.

## Gotchas

- `getPublicationEmojisOrderExecutionsByActor` accepts a custom `ActorInput` (platform + actorId) and returns `executions: []` flattened array
- All three order types share `CreatePublication{Type}OrderRequest` shape but with the proto's enum discriminator — service picks the right client method based on URL
- Order IDs are UUIDs; non-UUID returns 400 from ValidationPipe

## Related

- `apps/backend/cms-service/` — the gRPC backend that owns order creation (separate from publication.service)
- `TASKS/109-unify-grpc-service-patterns.md` — order.service still uses the legacy `firstValueFrom` pattern; future sub-PR to refactor onto `parseGRPCResponse` + `wrapGrpcServiceWithMetadata`
- `docs/auth/PERMISSIONS.md` — full permission reference
- `cms/AGENTS.md` (parent) — conventions that apply here