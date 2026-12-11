import { PlanServiceErrorCode } from '@kvads/proto/target/cms/plan.pb';
import { Logger } from '@nestjs/common';
import { CmsServiceError, type CmsErrorCode } from '@kvads/common-module';

const logger = new Logger('CmsErrorResponse');

const CMS_TO_PLAN_PROTO: Record<CmsErrorCode, PlanServiceErrorCode> = {
  PUBLICATION_DOES_NOT_EXIST: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  PUBLICATION_IS_ALREADY_PUBLISHED: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  PUBLICATION_NOT_HAS_CONTENT: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  PUBLICATION_NOT_POSTED: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  PLAN_DOES_NOT_EXIST: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  PLAN_IS_NOT_DELETED: PlanServiceErrorCode.PLAN_IS_NOT_DELETED,
  CONTENT_DOES_NOT_EXIST: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  DOES_NOT_EXIST: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  CHANNEL_DOES_NOT_EXIST: PlanServiceErrorCode.CHANNEL_DOES_NOT_EXIST,
  POST_DOES_NOT_EXIST: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST:
    PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
  INVALID_ID: PlanServiceErrorCode.INVALID_ID,
  INVALID_RAW: PlanServiceErrorCode.INVALID_ID,
  INVALID_STATUS: PlanServiceErrorCode.INVALID_ID,
  INVALID_START_DATE: PlanServiceErrorCode.INVALID_ID,
  INVALID_END_DATE: PlanServiceErrorCode.INVALID_ID,
  IS_NOT_DELETED: PlanServiceErrorCode.PLAN_IS_NOT_DELETED,
  CONTENT_CONFLICT: PlanServiceErrorCode.UNRECOGNIZED,
  UNRECOGNIZED: PlanServiceErrorCode.UNRECOGNIZED,
};

export function toPlanErrorResponse(err: unknown): {
  error: { message: string; code: PlanServiceErrorCode };
} {
  if (err instanceof CmsServiceError) {
    return {
      error: {
        code: CMS_TO_PLAN_PROTO[err.code],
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
      code: PlanServiceErrorCode.UNRECOGNIZED,
      message: 'Internal error',
    },
  };
}
