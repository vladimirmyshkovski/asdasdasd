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
import { toPlanErrorResponse } from './plan.helper';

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

  async getPlans(request: GetPlansRequest): Promise<GetPlansResponse> {
    return await this.planService.getPlans(request);
  }

  async getPlansByChannelIds(
    request: GetPlansByChannelIdsRequest,
  ): Promise<GetPlansByChannelIdsResponse> {
    return await this.planService.getPlansByChannelIds(request);
  }

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    try {
      return await this.planService.createPlan(request);
    } catch (err) {
      return toPlanErrorResponse(err);
    }
  }

  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    try {
      return await this.planService.getPlanById(request);
    } catch (err) {
      return toPlanErrorResponse(err);
    }
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    try {
      return await this.planService.updatePlanById(request);
    } catch (err) {
      return toPlanErrorResponse(err);
    }
  }

  async deletePlanById(
    request: DeletePlanByIdRequest,
  ): Promise<DeletePlanByIdResponse> {
    try {
      return await this.planService.deletePlanById({
        ...request,
        isDeleted: true,
      });
    } catch (err) {
      return toPlanErrorResponse(err);
    }
  }

  async restorePlanById(
    request: RestorePlanByIdRequest,
  ): Promise<RestorePlanByIdResponse> {
    try {
      return await this.planService.restorePlanById({
        ...request,
        isDeleted: false,
      });
    } catch (err) {
      return toPlanErrorResponse(err);
    }
  }
}
