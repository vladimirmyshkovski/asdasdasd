import { Controller } from '@nestjs/common';
import {
  PlanServiceController,
  PlanServiceControllerMethods,
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from './plan.pb';
import { PlanService } from './plan.service';

@Controller()
@PlanServiceControllerMethods()
export class PlanController implements PlanServiceController {
  constructor(private readonly planService: PlanService) {}

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    return this.planService.createPlan(request);
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    return this.planService.getPlanById(request);
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    return this.planService.updatePlanById(request);
  }
}
