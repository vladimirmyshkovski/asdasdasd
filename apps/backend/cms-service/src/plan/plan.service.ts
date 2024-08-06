import { Injectable } from '@nestjs/common';
import {
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlanByIdErrorResponse_ErrorCode,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
  UpdatePlanByIdErrorResponse_ErrorCode,
  DeletePlanByIdResponse,
  RestorePlanByIdResponse,
  DeletePlanByIdErrorResponse_ErrorCode,
  RestorePlanByIdErrorResponse_ErrorCode,
  GetPlansByChannelIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdsRequest,
  GetPlansByChannelIdsResponse,
} from '@kvads/proto/dist/target/cms/plan.pb';
import { PlanDatabaseProvider } from './providers';
import { DeletePlanByIdRequestDto, RestorePlanByIdRequestDto } from './dto';

@Injectable()
export class PlanService {
  constructor(private readonly planDatabaseProvider: PlanDatabaseProvider) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const success = await this.planDatabaseProvider.createPlan(request);
    return { success };
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    const success = await this.planDatabaseProvider.getPlanById({
      id: request.id,
    });

    if (success) {
      return {
        success: {
          ...success,
          deletedDate:
            success && success.deletedDate ? success.deletedDate : '',
        },
      };
    } else {
      return {
        error: {
          code: GetPlanByIdErrorResponse_ErrorCode.UNRECOGNIZED,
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
    console.log('plans', plans);
    return { success: { plans } };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    const success = await this.planDatabaseProvider.updatePlanById({
      ...request,
      startAt: new Date(),
      endAt: new Date(new Date().getTime() + 1000 * 60 * 60 * 24),
    });

    if (success) {
      return { success: success };
    } else {
      return {
        error: {
          code: UpdatePlanByIdErrorResponse_ErrorCode.UNRECOGNIZED,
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
          code: DeletePlanByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (err.message === DeletePlanByIdErrorResponse_ErrorCode.DOES_NOT_EXIST)
        return {
          error: {
            code: DeletePlanByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === DeletePlanByIdErrorResponse_ErrorCode.INVALID_ID)
        return {
          error: {
            code: DeletePlanByIdErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else
        return {
          error: {
            code: DeletePlanByIdErrorResponse_ErrorCode.UNRECOGNIZED,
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
          code: RestorePlanByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (err.message === RestorePlanByIdErrorResponse_ErrorCode.DOES_NOT_EXIST)
        return {
          error: {
            code: RestorePlanByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (
        err.message === RestorePlanByIdErrorResponse_ErrorCode.INVALID_ID
      )
        return {
          error: {
            code: RestorePlanByIdErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else if (
        err.message === RestorePlanByIdErrorResponse_ErrorCode.IS_NOT_DELETED
      )
        return {
          error: {
            code: RestorePlanByIdErrorResponse_ErrorCode.IS_NOT_DELETED,
            message: 'content is not deleted',
          },
        };
      else
        return {
          error: {
            code: RestorePlanByIdErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }
}
