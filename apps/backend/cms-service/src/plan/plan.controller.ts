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
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  RestorePlanByIdRequest,
  RestorePlanByIdResponse,
  GetPlansByChannelRequest,
  GetPlansByChannelResponse,
  GetPlansByChannelsRequest,
} from '@kvads/proto/dist/target/cms/plan.pb';
import { PlanService } from './plan.service';
import { GetPlansByChannelsResponse } from '@kvads/proto/dist/target/cms/plan.pb';

@Controller()
@PlanServiceControllerMethods()
export class PlanController implements PlanServiceController {
  constructor(private readonly planService: PlanService) {}

  async getPlansByChannel(
    request: GetPlansByChannelRequest,
  ): Promise<GetPlansByChannelResponse> {
    return await this.planService.getPlansByChannel(request);
  }

  async getPlansByChannels(
    request: GetPlansByChannelsRequest,
  ): Promise<GetPlansByChannelsResponse> {
    return await this.planService.getPlansByChannels(request);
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
