# AGENTS.md — cms/content

Content CRUD: raw payload store (binary/text content blocks attached to plans). REST at `GET/POST/PATCH/DELETE /api/cms/content`, GQL via `ContentResolver`.

**Service:** `content.service.ts` — refactored in #102 sub-PR 7 onto `parseGRPCResponse` + `wrapGrpcServiceWithMetadata`. Errors mapped via `getContentServiceError()` helper.

**Helper:** `content/content.helper.ts` — `getContentServiceError({ code, message })` returns GraphQLError with the original message preserved.

**DTOs:** `content/dto/*.dto.ts` — error codes reference the unified `CmsServiceErrorCode` enum (string identifiers) instead of the proto-generated numeric `ContentServiceErrorCode`.

**Permissions:** `CmsPostCreate` for POST/PATCH, `CmsPostDelete` for DELETE. Reads are open to authed callers.

**Special:** `getContentById` re-shapes the response so `prev`/`next` cursors are returned as strings (proto emits them as int64).