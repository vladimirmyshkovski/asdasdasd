import { ContentServiceErrorCode } from '@kvads/proto/target/cms/content/content.pb';
import { Logger } from '@nestjs/common';
import { CmsServiceError, type CmsErrorCode } from '@kvads/common-module';

const logger = new Logger('CmsErrorResponse');

const CMS_TO_CONTENT_PROTO: Record<CmsErrorCode, ContentServiceErrorCode> = {
  PUBLICATION_DOES_NOT_EXIST: ContentServiceErrorCode.DOES_NOT_EXIST,
  PUBLICATION_IS_ALREADY_PUBLISHED: ContentServiceErrorCode.DOES_NOT_EXIST,
  PUBLICATION_NOT_HAS_CONTENT: ContentServiceErrorCode.DOES_NOT_EXIST,
  PUBLICATION_NOT_POSTED: ContentServiceErrorCode.DOES_NOT_EXIST,
  PLAN_DOES_NOT_EXIST: ContentServiceErrorCode.DOES_NOT_EXIST,
  PLAN_IS_NOT_DELETED: ContentServiceErrorCode.IS_NOT_DELETED,
  CONTENT_DOES_NOT_EXIST: ContentServiceErrorCode.DOES_NOT_EXIST,
  DOES_NOT_EXIST: ContentServiceErrorCode.DOES_NOT_EXIST,
  CHANNEL_DOES_NOT_EXIST: ContentServiceErrorCode.DOES_NOT_EXIST,
  POST_DOES_NOT_EXIST: ContentServiceErrorCode.DOES_NOT_EXIST,
  PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST:
    ContentServiceErrorCode.DOES_NOT_EXIST,
  INVALID_ID: ContentServiceErrorCode.INVALID_ID,
  INVALID_RAW: ContentServiceErrorCode.INVALID_RAW,
  INVALID_START_DATE: ContentServiceErrorCode.INVALID_ID,
  INVALID_END_DATE: ContentServiceErrorCode.INVALID_ID,
  IS_NOT_DELETED: ContentServiceErrorCode.IS_NOT_DELETED,
  UNRECOGNIZED: ContentServiceErrorCode.UNRECOGNIZED,
};

export function toContentErrorResponse(err: unknown): {
  error: { message: string; code: ContentServiceErrorCode };
} {
  if (err instanceof CmsServiceError) {
    return {
      error: {
        code: CMS_TO_CONTENT_PROTO[err.code],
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
      code: ContentServiceErrorCode.UNRECOGNIZED,
      message: 'Internal error',
    },
  };
}
