# AGENTS.md — cms/publication

Publication lifecycle: schedule a content snapshot for delivery to a channel at startDate/endDate. REST at `/api/cms/publications/*`, GQL via `PublicationResolver`. DLQ resend at `POST /publications/:id/resend`, status at `GET /publications/:id/status`.

**Service:** `publication.service.ts` — 9 methods, all on `parseGRPCResponse` + `wrapGrpcServiceWithMetadata`.

**Helper:** `publication/publication.helper.ts` — `getPublicationServiceError({ code, message })` maps every `PublicationServiceErrorCode` value to a human-readable GraphQLError.

**DLQ:** `resendPublicationById` pulls a job from `publications:dlq` back to `cms:publication` with reset attempt count. No-op if the publication isn't in the DLQ. Triggered by cms-service (see `apps/backend/cms-service/src/publication/provider/grcp.channel.provider.ts`).

**DTOs:** `dto/*.dto.ts` — pagination DTOs use `class-validator` decorators. Error codes still numeric in publication DTOs (proto-driven); switch deferred to Task #110.

**Permissions:** `CmsPostCreate` for create/update/publish, `CmsPostDelete` for delete. Reads: authed callers only.

**Field resolvers:** `plan`, `content`, `channel`, `orders` — delegate to planService / contentService / telegramChannelService / publicationService.orders.