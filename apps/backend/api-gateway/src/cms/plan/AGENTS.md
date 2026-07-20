# AGENTS.md — cms/plan

Plan CRUD: top-level container for content publications, scoped to a channel. REST at `GET/POST/PATCH/DELETE /api/plans`, GQL via `PlanResolver` (mutations: createPlan/updatePlanById/deletePlanById; queries: getPlanById/getPlansByChannelId; field resolvers: publications, channel, startDate, endDate).

**Service:** `plan.service.ts` — `parseGRPCResponse` + `wrapGrpcServiceWithMetadata` (carries correlation id into `@proto/cms/plan.pb` calls).

**DTOs:** `plan/dto/*.dto.ts` — `@ApiProperty` on every field; `GetPlansRequestDto` uses `class-validator` (`@IsNumber @IsOptional`) so ValidationPipe rejects bad query params.

**Permissions:** `CmsPostCreate` (POST/PATCH), `CmsPostDelete` (DELETE). Reads require only ApiKey/JWT auth, no `@RequirePermission`.

**Out of scope:** planServiceErrorCode unification — defers to Task #110 (cross-service ESDL migration).