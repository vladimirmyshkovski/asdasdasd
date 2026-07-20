# AGENTS.md — cms/order

Publication action orders: ephemeral reaction records (emojis/views/joins) attached to a publication. Dual REST + GQL via `PublicationActionOrderController` (`/cms/orders/{joins,views,emojis}`) and `PublicationActionOrderResolver`. Three order types share the same shape: `createPublication{Type}Order` / `getPublication{Type}OrderById`, each with its own execution pair.

**Service:** `order.service.ts` — separate from publication.service; routes to `@proto/cms/order/order.pb`.

**Resolver:** `order.resolver.ts` — `createPublicationEmojisOrder` uses `this.logger.debug()` for input/echo, no console.* (refactored in #102 sub-PR 6).

**Error codes:** `PublicationActionOrderServiceErrorCode` from `@proto/cms/order/order.pb` — switch to `CmsServiceErrorCode` deferred to Task #110.

**Permissions:** `CmsPostCreate` on all create mutations. Reads are authed.

**Field resolvers:** `executions(order)` returns `order.executions || []` (default empty); `getPublicationEmojisOrderExecutionsByActor` paginates by actor.