import { Controller, Get, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import {
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
} from '@kvads/proto/dist/target/cms/plan.pb';
import { PlanService } from './plan.service';

@Controller('plans')
@ApiTags('plans')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  /**
   * Get plan by id
   */
  @Get(':id')
  @ApiOkResponse({
    description: 'Get plan by id',
  })
  async getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> {
    return await this.planService.getPlanById(request);
  }

  /**
   * Get plans by channel (UUID)
   */
  @Post(':channel')
  @ApiCreatedResponse({
    description: 'Get plans',
  })
  async getPlansByChannelId(
    request: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    return await this.planService.getPlansByChannelId(request);
  }

  /**
   * Create plan
   */
  @Post('create')
  @ApiCreatedResponse({
    description: 'Create plan',
  })
  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    return await this.planService.createPlan(request);
  }
}
