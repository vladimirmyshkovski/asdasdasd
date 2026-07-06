import { Controller } from '@nestjs/common';
import {
  PlanServiceController,
  PlanServiceControllerMethods,
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlansRequest,
  GetPlansResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  RestorePlanByIdRequest,
  RestorePlanByIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
  GetPlansByChannelIdsRequest,
  GetPlansByChannelIdsResponse,
} from '@kvads/proto/target/cms/plan.pb';
import { PlanService } from './plan.service';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { getLogger } from './plan.logger';

@Logger()
@Controller()
@PlanServiceControllerMethods()
export class PlanController implements PlanServiceController {
  private readonly logger = getLogger('CmsPlanController');
  constructor(private readonly planService: PlanService) {}

  async getPlansByChannelId(
    request: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    return await this.planService.getPlansByChannelId(request);
  }

  // Stub — real EdgeQL implementation lands in sub-PR 3b.
  async getPlans(_request: GetPlansRequest): Promise<GetPlansResponse> {
    throw new Error('getPlans: not implemented (sub-PR 3b)');
  }

  async getPlansByChannelIds(
    request: GetPlansByChannelIdsRequest,
  ): Promise<GetPlansByChannelIdsResponse> {
    return await this.planService.getPlansByChannelIds(request);
  }

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    return await this.planService.createPlan(request);
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    return await this.planService.getPlanById(request);
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    return await this.planService.updatePlanById(request);
  }

  async deletePlanById(
    request: DeletePlanByIdRequest,
  ): Promise<DeletePlanByIdResponse> {
    return await this.planService.deletePlanById({
      id: request.id,
      isDeleted: true,
    });
  }
  async restorePlanById(
    request: RestorePlanByIdRequest,
  ): Promise<RestorePlanByIdResponse> {
    return await this.planService.restorePlanById({
      id: request.id,
      isDeleted: false,
    });
  }
}
