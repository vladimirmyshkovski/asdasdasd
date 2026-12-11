import { PublicationServiceErrorCode } from '@kvads/proto/target/cms/publication/publication.pb';
import { Logger } from '@nestjs/common';
import { CmsServiceError, type CmsErrorCode } from '@kvads/common-module';

const logger = new Logger('CmsErrorResponse');

/**
 * Map a CMS error code to the corresponding `PublicationServiceErrorCode`
 * proto enum value. Codes that do not exist in `PublicationServiceErrorCode`
 * (e.g. `PLAN_IS_NOT_DELETED`, `INVALID_RAW`, content/order-specific codes)
 * are mapped to `UNRECOGNIZED` so the gRPC client always receives a
 * well-formed `oneof error` response.
 */
function mapCmsCodeToPublicationProto(
  code: CmsErrorCode,
): PublicationServiceErrorCode {
  switch (code) {
    case 'PUBLICATION_DOES_NOT_EXIST':
      return PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST;
    case 'PUBLICATION_IS_ALREADY_PUBLISHED':
      return PublicationServiceErrorCode.PUBLICATION_IS_ALREADY_PUBLISHED;
    case 'PUBLICATION_NOT_HAS_CONTENT':
      return PublicationServiceErrorCode.PUBLICATION_NOT_HAS_CONTENT;
    case 'PUBLICATION_NOT_POSTED':
      return PublicationServiceErrorCode.PUBLICATION_NOT_POSTED;
    case 'PLAN_DOES_NOT_EXIST':
      return PublicationServiceErrorCode.PLAN_DOES_NOT_EXIST;
    case 'CONTENT_DOES_NOT_EXIST':
      return PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST;
    case 'CHANNEL_DOES_NOT_EXIST':
      return PublicationServiceErrorCode.CHANNEL_DOES_NOT_EXIST;
    case 'POST_DOES_NOT_EXIST':
      return PublicationServiceErrorCode.POST_DOES_NOT_EXIST;
    case 'INVALID_ID':
      return PublicationServiceErrorCode.INVALID_ID;
    case 'INVALID_START_DATE':
      return PublicationServiceErrorCode.INVALID_START_DATE;
    case 'INVALID_STATUS':
      return PublicationServiceErrorCode.INVALID_STATUS;
    case 'INVALID_END_DATE':
      return PublicationServiceErrorCode.INVALID_END_DATE;
    case 'IS_NOT_DELETED':
      return PublicationServiceErrorCode.IS_NOT_DELETED;
    case 'PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST':
    case 'PLAN_IS_NOT_DELETED':
    case 'INVALID_RAW':
    case 'DOES_NOT_EXIST':
    case 'CONTENT_CONFLICT':
    case 'UNRECOGNIZED':
      return PublicationServiceErrorCode.UNRECOGNIZED;
  }
}

/**
 * Convert any thrown value from a publication service method into the
 * proto `oneof error` response shape. Replaces the old
 * `handlePublicationServiceError({ code, message })` helper.
 *
 * Usage in `publication.controller.ts`:
 * ```typescript
 * try {
 *   return await this.publicationService.getPublicationById(input);
 * } catch (err) {
 *   return toPublicationErrorResponse(err);
 * }
 * ```
 */
export function toPublicationErrorResponse(err: unknown): {
  error: { message: string; code: PublicationServiceErrorCode };
} {
  if (err instanceof CmsServiceError) {
    return {
      error: {
        code: mapCmsCodeToPublicationProto(err.code),
        message: err.message,
      },
    };
  }
  if (err instanceof Error) {
    logger.error(err.message, err.stack);
  } else {
    logger.error(`Unhandled non-Error exception: ${String(err)}`);
  }
  return {
    error: {
      code: PublicationServiceErrorCode.UNRECOGNIZED,
      message: 'Internal error',
    },
  };
}
