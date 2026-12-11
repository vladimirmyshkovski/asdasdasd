/**
 * Canonical runtime error type for all cms-service domains
 * (publication, plan, content, order).
 *
 * Replaces per-domain `handleXxxError` helpers with a single Error
 * subclass that carries a typed `code`. Callers throw at the source
 * of the failure; controllers map to proto `oneof error` responses
 * via a thin boundary helper per domain.
 *
 * Code list is the union of all CMS proto enums:
 * - PublicationServiceErrorCode         (publication.proto)
 * - PlanServiceErrorCode               (plan.proto)
 * - ContentServiceErrorCode            (content.proto)
 * - PublicationActionOrderServiceErrorCode (order.proto)
 * - UNRECOGNIZED                       (catch-all fallback)
 *
 * The string-union shape keeps CmsServiceError independent of the
 * generated proto TypeScript types (which are rebuilt on every
 * `pnpm --filter @kvads/proto build`). It also lets callers switch
 * on `code` with full type safety.
 */
export type CmsErrorCode =
  | "PUBLICATION_DOES_NOT_EXIST"
  | "PUBLICATION_IS_ALREADY_PUBLISHED"
  | "PUBLICATION_NOT_HAS_CONTENT"
  | "PUBLICATION_NOT_POSTED"
  | "PLAN_DOES_NOT_EXIST"
  | "PLAN_IS_NOT_DELETED"
  | "CONTENT_DOES_NOT_EXIST"
  | "DOES_NOT_EXIST"
  | "CHANNEL_DOES_NOT_EXIST"
  | "POST_DOES_NOT_EXIST"
  | "PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST"
  | "INVALID_ID"
  | "INVALID_RAW"
  | "INVALID_STATUS"
  | "INVALID_START_DATE"
  | "INVALID_END_DATE"
  | "IS_NOT_DELETED"
  | "CONTENT_CONFLICT"
  | "UNRECOGNIZED";

export interface CmsServiceErrorInit {
  code: CmsErrorCode;
  message: string;
  details?: unknown;
}

/**
 * Runtime Error subclass carrying a typed CMS error code. Throw at the
 * source of the failure; convert to proto `oneof error` at the
 * controller boundary.
 *
 * Example:
 * ```typescript
 * if (!publication) {
 *   throw new CmsServiceError({
 *     code: "PUBLICATION_DOES_NOT_EXIST",
 *     message: `Publication ${id} not found`,
 *   });
 * }
 * ```
 */
export class CmsServiceError extends Error {
  public readonly code: CmsErrorCode;
  public readonly details?: unknown;

  constructor(init: CmsServiceErrorInit) {
    super(init.message);
    this.name = "CmsServiceError";
    this.code = init.code;
    this.details = init.details;
    // Restore prototype chain so `instanceof CmsServiceError` works
    // when the class is transpiled to ES5 / older targets.
    Object.setPrototypeOf(this, CmsServiceError.prototype);
  }
}
