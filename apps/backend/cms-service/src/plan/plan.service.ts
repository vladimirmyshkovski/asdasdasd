import { Controller } from '@nestjs/common';
import {
  PlanServiceControllerMethods,
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlanByIdErrorResponse_ErrorCode,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
  UpdatePlanByIdErrorResponse_ErrorCode,
} from './plan.pb';
import { PlanDatabaseProvider } from './providers/db.provider';

@Controller()
@PlanServiceControllerMethods()
export class PlanService {
  constructor(private readonly planDatabaseProvider: PlanDatabaseProvider) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const success = await this.planDatabaseProvider.createPlan({
      ...request,
      startAt: new Date(),
      endAt: new Date(new Date().getTime() + 1000 * 60 * 60 * 24),
    });
    return { success };
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    const success = await this.planDatabaseProvider.getPlanById({
      id: request.id,
    });

    if (success) {
      return { success: success };
    } else {
      return {
        error: {
          code: GetPlanByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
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
}
