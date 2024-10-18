import {
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  PLAN_SERVICE_NAME,
  PlanServiceController,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@kvads/proto/dist/target/cms/plan.pb';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';

import {
  CreatePlanRequestDto,
  CreatePlanResponseDto,
  GetPlanByIdRequestDto,
  GetPlanByIdResponseDto,
  GetPlansByChannelIdRequestDto,
  GetPlansByChannelIdResponseDto,
} from './dto';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { logger } from './plan.logger';

@Logger()
@Injectable()
export class PlanService implements OnModuleInit {
  private readonly logger = logger;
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
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.createPlan(request),
    );
    return { success, error };
  }

  async getPlansByChannelId(
    request: GetPlansByChannelIdRequestDto,
  ): Promise<GetPlansByChannelIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.getPlansByChannelId(request),
    );
    return { success, error };
  }

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.updatePlanById(request),
    );
    return { success, error };
  }

  async deletePlanById(
    request: DeletePlanByIdRequest,
  ): Promise<DeletePlanByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.planGrpcService.deletePlanById(request),
    );
    return { success, error };
  }
}
