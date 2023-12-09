import { Controller } from '@nestjs/common';
import {
  PlanServiceController,
  PlanServiceControllerMethods,
  CreatePlanRequest,
  CreatePlanResponse,
} from './plan.pb';
import { PlanService } from './plan.service';

@Controller()
@PlanServiceControllerMethods()
export class PlanController implements PlanServiceController {
  constructor(private readonly planService: PlanService) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const success = await this.planService.createPlan({
      ...request,
      startAt: new Date(),
      endAt: new Date(),
    });
    return { success };
  }
}
