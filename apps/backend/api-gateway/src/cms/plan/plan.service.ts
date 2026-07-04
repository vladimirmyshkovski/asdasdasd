import {
  CreatePlanRequest,
  CreatePlanResponse,
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  GetAllPlansRequest,
  GetAllPlansResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
  PLAN_SERVICE_NAME,
  PlanServiceController,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@proto/cms/plan.pb';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';

import { getLogger } from '@kvads/common-module';

@Injectable()
export class PlanService implements OnModuleInit {
  private readonly logger = getLogger('PlanService');
  private planGrpcService: PlanServiceController;
  constructor(
    @Inject(PLAN_SERVICE_NAME) private planServiceGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.planGrpcService =
      this.planServiceGrpcClient.getService<PlanServiceController>(
        PLAN_SERVICE_NAME,
      );
  }

  async getPlanById(
    request: GetPlanByIdRequest,
  ): Promise<GetPlanByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlanById(request),
    );
    return { success, error };
  }

  async createPlan(
    request: CreatePlanRequest,
  ): Promise<CreatePlanResponse> {
    return await this.planServiceGrpcClient
      .getService<PlanServiceController>(PLAN_SERVICE_NAME)
      .createPlan(request);
  }

  async getPlansByChannelId(
    request: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    return await this.planServiceGrpcClient
      .getService<PlanServiceController>(PLAN_SERVICE_NAME)
      .getPlansByChannelId(request);
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    return await this.planServiceGrpcClient
      .getService<PlanServiceController>(PLAN_SERVICE_NAME)
      .updatePlanById(request);
  }

  async deletePlanById(
    request: DeletePlanByIdRequest,
  ): Promise<DeletePlanByIdResponse> {
    return await this.planServiceGrpcClient
      .getService<PlanServiceController>(PLAN_SERVICE_NAME)
      .deletePlanById(request);
  }

  async getAllPlans(
    request: GetAllPlansRequest,
  ): Promise<GetAllPlansResponse> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getAllPlans(request),
    );
    return { success, error };
  }
}
