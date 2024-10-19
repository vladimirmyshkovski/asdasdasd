import { Injectable } from '@nestjs/common';
import {
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
  DeletePlanByIdResponse,
  RestorePlanByIdResponse,
  GetPlansByChannelIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdsRequest,
  GetPlansByChannelIdsResponse,
  PlanServiceErrorCode,
} from '@kvads/proto/dist/target/cms/plan.pb';
import { PlanDatabaseProvider } from './providers';
import { DeletePlanByIdRequestDto, RestorePlanByIdRequestDto } from './dto';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { getLogger } from './plan.logger';

@Logger()
@Injectable()
export class PlanService {
  private readonly logger = getLogger('CmsPlanService');
  constructor(private readonly planDatabaseProvider: PlanDatabaseProvider) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const success = await this.planDatabaseProvider.createPlan(request);
    return { success };
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    const { id } = request;
    const success = await this.planDatabaseProvider.getPlanById({
      id: request.id,
    });

    if (success) {
      return {
        success: {
          id,
          ...success,
        },
      };
    } else {
      return {
        error: {
          code: PlanServiceErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  async getPlansByChannelId(
    input: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    // TODO: We need to check if channel exists, but, we can filter for `channel` even it's not exists in the database
    const plans = await this.planDatabaseProvider.getPlansByChannelId(input);
    return { success: { plans: plans || [] } };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    console.log('request in updatePlanById', request);
    const success = await this.planDatabaseProvider.updatePlanById(request);

    if (success) {
      return { success: success };
    } else {
      return {
        error: {
          code: PlanServiceErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  async getPlansByChannelIds(
    input: GetPlansByChannelIdsRequest,
  ): Promise<GetPlansByChannelIdsResponse> {
    const plans = await this.planDatabaseProvider.getPlansByChannelIds(input);
    return { success: { plans } };
  }

  async deletePlanById(
    request: DeletePlanByIdRequestDto,
  ): Promise<DeletePlanByIdResponse> {
    try {
      const result = await this.planDatabaseProvider.isPlanDeletedById({
        id: request.id,
      });
      console.log(result);
      if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

      const success = await this.planDatabaseProvider.switchIsDeletedPlanById(
        request,
      );
      if (success) return { success };
      return {
        error: {
          code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (err.message === PlanServiceErrorCode.PLAN_DOES_NOT_EXIST)
        return {
          error: {
            code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === PlanServiceErrorCode.INVALID_ID)
        return {
          error: {
            code: PlanServiceErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else
        return {
          error: {
            code: PlanServiceErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }

  async restorePlanById(
    request: RestorePlanByIdRequestDto,
  ): Promise<RestorePlanByIdResponse> {
    try {
      const result = await this.planDatabaseProvider.isPlanDeletedById({
        id: request.id,
      });
      if (result && !result.isDeleted) throw new Error('IS_NOT_DELETED');

      const success = await this.planDatabaseProvider.switchIsDeletedPlanById(
        request,
      );
      if (success) return { success };
      return {
        error: {
          code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (err.message === PlanServiceErrorCode.PLAN_DOES_NOT_EXIST)
        return {
          error: {
            code: PlanServiceErrorCode.PLAN_DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === PlanServiceErrorCode.INVALID_ID)
        return {
          error: {
            code: PlanServiceErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else if (err.message === PlanServiceErrorCode.PLAN_IS_NOT_DELETED)
        return {
          error: {
            code: PlanServiceErrorCode.PLAN_IS_NOT_DELETED,
            message: 'content is not deleted',
          },
        };
      else
        return {
          error: {
            code: PlanServiceErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }
}
