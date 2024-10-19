import { PlanServiceErrorCode } from 'libs/proto/dist/target/cms/plan.pb';

export const handlePlanServiceError = (error: {
  message?: string;
  code: PlanServiceErrorCode;
}): { error: { message: string; code: PlanServiceErrorCode } } => {
  if (error.code === PlanServiceErrorCode.PLAN_DOES_NOT_EXIST)
    return {
      error: {
        code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
        message: 'Plan does not exist',
      },
    };
  else if (error.code === PlanServiceErrorCode.CHANNEL_DOES_NOT_EXIST) {
    return {
      error: {
        code: PlanServiceErrorCode.CHANNEL_DOES_NOT_EXIST,
        message: 'Channel does not exist',
      },
    };
  } else if (error.code === PlanServiceErrorCode.INVALID_ID)
    return {
      error: {
        code: PlanServiceErrorCode.INVALID_ID,
        message: 'Invalid id',
      },
    };
  else if (error.code === PlanServiceErrorCode.PLAN_IS_NOT_DELETED)
    return {
      error: {
        code: PlanServiceErrorCode.PLAN_IS_NOT_DELETED,
        message: 'Content is not deleted',
      },
    };
  else
    return {
      error: {
        code: PlanServiceErrorCode.UNRECOGNIZED,
        message: 'Unknown erroror',
      },
    };
};
