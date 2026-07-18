import {
  CreatePlanRequest,
  CreatePlanResponse,
  DeletePlanByIdResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
  GetPlansByChannelIdsRequest,
  GetPlansByChannelIdsResponse,
  GetPlansRequest,
  GetPlansResponse,
  RestorePlanByIdResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@kvads/proto/target/cms/plan.pb';
import { CmsServiceError } from '@kvads/common-module';
import { Injectable } from '@nestjs/common';

import { DeletePlanByIdRequestDto, RestorePlanByIdRequestDto } from './dto';
import { getLogger } from './plan.logger';
import { PlanDatabaseProvider } from './providers';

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

    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} not found`,
      });
    }
    return {
      success: {
        id,
        ...success,
      },
    };
  }

  async getPlansByChannelId(
    input: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    const plans = await this.planDatabaseProvider.getPlansByChannelId(input);
    return { success: { plans: plans || [] } };
  }

  async getPlans(input: GetPlansRequest): Promise<GetPlansResponse> {
    const plans = await this.planDatabaseProvider.getPlans(input);
    return { success: { plans: plans || [] } };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    const success = await this.planDatabaseProvider.updatePlanById(request);

    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${request.id} not found`,
      });
    }
    return { success };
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
    const { id } = request;
    const plan = await this.planDatabaseProvider.isPlanDeletedById({
      id,
    });
    if (!plan || plan.isDeleted) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} does not exist or already deleted`,
      });
    }

    const success =
      await this.planDatabaseProvider.switchIsDeletedPlanById(request);
    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} not found`,
      });
    }
    return { success };
  }

  async restorePlanById(
    request: RestorePlanByIdRequestDto,
  ): Promise<RestorePlanByIdResponse> {
    const { id } = request;
    const result = await this.planDatabaseProvider.isPlanDeletedById({
      id,
    });
    if (result && !result.isDeleted) {
      throw new CmsServiceError({
        code: 'PLAN_IS_NOT_DELETED',
        message: `Plan ${id} is not deleted`,
      });
    }

    const success =
      await this.planDatabaseProvider.switchIsDeletedPlanById(request);
    if (!success) {
      throw new CmsServiceError({
        code: 'PLAN_DOES_NOT_EXIST',
        message: `Plan ${id} not found`,
      });
    }
    return { success };
  }
}
