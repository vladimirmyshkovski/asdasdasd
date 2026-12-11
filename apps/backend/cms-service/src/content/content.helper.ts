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
  INVALID_STATUS: ContentServiceErrorCode.INVALID_RAW,
  INVALID_START_DATE: ContentServiceErrorCode.INVALID_ID,
  INVALID_END_DATE: ContentServiceErrorCode.INVALID_ID,
  IS_NOT_DELETED: ContentServiceErrorCode.IS_NOT_DELETED,
  CONTENT_CONFLICT: ContentServiceErrorCode.CONFLICT,
  UNRECOGNIZED: ContentServiceErrorCode.UNRECOGNIZED,
};

export interface ContentRawFile {
  text?: string;
  url?: string;
  prevId?: string | null;
}

export interface ContentRaw {
  prevId?: string | null;
  files: ContentRawFile[];
}

/**
 * Parse the `Content.raw` payload exactly once at the service boundary.
 * The DB stores a JSON value (the client encodes JS values, not strings), so
 * callers pass the parsed object to the provider and `getContents` stringifies
 * it back for gRPC.
 */
export function parseContentRaw(raw: string): ContentRaw {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new CmsServiceError({
      code: 'INVALID_RAW',
      message: 'Content raw is not valid JSON',
    });
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Array.isArray((parsed as ContentRaw).files)
  ) {
    throw new CmsServiceError({
      code: 'INVALID_RAW',
      message: 'Content raw must contain a files array',
    });
  }
  return parsed as ContentRaw;
}

/** Increment a numeric version id and reject corrupt stored values. */
export function nextVersionId(current: string): string {
  const version = Number(current);
  if (!/^\d+$/.test(current) || !Number.isSafeInteger(version)) {
    throw new CmsServiceError({
      code: 'INVALID_ID',
      message: `Invalid content versionId: ${current}`,
    });
  }
  return String(version + 1);
}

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
