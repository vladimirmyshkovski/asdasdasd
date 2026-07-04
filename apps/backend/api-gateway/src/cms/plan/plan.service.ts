import {
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  GetAllPlansRequest,
  GetAllPlansRequestDto,
  GetAllPlansResponse,
  GetAllPlansResponseDto,
  GetPlanByIdRequestDto,
  GetPlanByIdResponseDto,
  GetPlansByChannelIdRequestDto,
  GetPlansByChannelIdResponseDto,
  PLAN_SERVICE_NAME,
  PlanServiceController,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
  CreatePlanRequestDto,
  CreatePlanResponseDto,
} from '@proto/cms/plan.pb';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';

import { getLogger } from '@kvads/common-module';

// @Logger()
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
    request: GetPlanByIdRequestDto,
  ): Promise<GetPlanByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlanById(request),
    );
    return { success, error };
  }

  async createPlan(
    request: CreatePlanRequestDto,
  ): Promise<CreatePlanResponseDto> {
    return await this.planServiceGrpcClient
      .getService<PlanServiceController>(PLAN_SERVICE_NAME)
      .createPlan(request);
  }

  async getPlansByChannelId(
    request: GetPlansByChannelIdRequestDto,
  ): Promise<GetPlansByChannelIdResponseDto> {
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
    request: GetAllPlansRequestDto,
  ): Promise<GetAllPlansResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getAllPlans(request),
    );
    return { success, error };
  }
}
