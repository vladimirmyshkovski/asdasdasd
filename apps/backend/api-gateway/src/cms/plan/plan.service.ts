import { PLAN_SERVICE_NAME, PlanServiceController } from '@proto/cms/plan.pb';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';
import { wrapGrpcServiceWithMetadata } from '../../common/correlation-id';

import {
  CreatePlanErrorResponseDto,
  CreatePlanRequestDto,
  CreatePlanResponseDto,
  DeletePlanByIdErrorResponseDto,
  DeletePlanByIdRequestDto,
  DeletePlanByIdResponseDto,
  GetPlanByIdErrorResponseDto,
  GetPlanByIdRequestDto,
  GetPlanByIdResponseDto,
  GetPlansByChannelIdErrorResponseDto,
  GetPlansByChannelIdRequestDto,
  GetPlansByChannelIdResponseDto,
  GetPlansErrorResponseDto,
  GetPlansRequestDto,
  GetPlansResponseDto,
  UpdatePlanByIdErrorResponseDto,
  UpdatePlanByIdRequestDto,
  UpdatePlanByIdResponseDto,
} from './dto';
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
    this.planGrpcService = wrapGrpcServiceWithMetadata(
      this.planServiceGrpcClient.getService<PlanServiceController>(
        PLAN_SERVICE_NAME,
      ),
    );
  }

  async getPlanById(
    request: GetPlanByIdRequestDto,
  ): Promise<GetPlanByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlanById(request),
    );
    return { success, error: error as unknown as GetPlanByIdErrorResponseDto };
  }

  async createPlan(
    request: CreatePlanRequestDto,
  ): Promise<CreatePlanResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.createPlan(request),
    );
    return { success, error: error as unknown as CreatePlanErrorResponseDto };
  }

  async getPlansByChannelId(
    request: GetPlansByChannelIdRequestDto,
  ): Promise<GetPlansByChannelIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlansByChannelId(request),
    );
    return {
      success,
      error: error as unknown as GetPlansByChannelIdErrorResponseDto,
    };
  }

  async getPlans(request: GetPlansRequestDto): Promise<GetPlansResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlans(request),
    );
    return { success, error: error as unknown as GetPlansErrorResponseDto };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequestDto,
  ): Promise<UpdatePlanByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.updatePlanById(request),
    );
    return {
      success,
      error: error as unknown as UpdatePlanByIdErrorResponseDto,
    };
  }

  async deletePlanById(
    request: DeletePlanByIdRequestDto,
  ): Promise<DeletePlanByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.deletePlanById(request),
    );
    return {
      success,
      error: error as unknown as DeletePlanByIdErrorResponseDto,
    };
  }
}
