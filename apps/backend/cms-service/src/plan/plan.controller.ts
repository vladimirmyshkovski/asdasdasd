import { Controller } from '@nestjs/common';
import {
  PlanServiceController,
  PlanServiceControllerMethods,
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlanByIdErrorResponse_ErrorCode,
} from './plan.pb';
import { PlanService } from './plan.service';
import { Timestamp } from '../../edgeql/modules/base';

@Controller()
@PlanServiceControllerMethods()
export class PlanController implements PlanServiceController {
  constructor(private readonly planService: PlanService) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const success = await this.planService.createPlan({
      ...request,
      startAt: new Date(),
      endAt: new Date(new Date().getTime() + 1000 * 60 * 60 * 24),
    });
    return { success };
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    const success = await this.planService.getPlanById({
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
}
