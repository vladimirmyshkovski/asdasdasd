import { GraphQLError } from 'graphql';
import { PlanServiceErrorCode } from '@proto/cms/plan.pb';

export const getPlanServiceError = (error: {
  message?: string;
  code: PlanServiceErrorCode | number;
}): GraphQLError => {
  if (error.code === PlanServiceErrorCode.PLAN_DOES_NOT_EXIST) {
    return new GraphQLError(error.message || 'Plan does not exist');
  }
  if (error.code === PlanServiceErrorCode.CHANNEL_DOES_NOT_EXIST) {
    return new GraphQLError(error.message || 'Channel does not exist');
  }
  if (error.code === PlanServiceErrorCode.INVALID_ID) {
    return new GraphQLError(error.message || 'Invalid id');
  }
  if (error.code === PlanServiceErrorCode.PLAN_IS_NOT_DELETED) {
    return new GraphQLError(error.message || 'Plan is not deleted');
  }
  return new GraphQLError(
    error.message || 'Critical Error. Cannot parse plan gRPC error.',
  );
};
