import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import {
  CreatePlanRequest,
  CreatePlanResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
} from '@proto/cms/plan.pb';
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
  async getPlanById(@Param('id') id: string): Promise<GetPlanByIdResponse> {
    const request: GetPlanByIdRequest = { id };
    return await this.planService.getPlanById(request);
  }

  /**
   * Create plan
   */
  @Post('create')
  @ApiCreatedResponse({
    description: 'Create plan',
  })
  async createPlan(
    @Body() request: CreatePlanRequest,
  ): Promise<CreatePlanResponse> {
    return await this.planService.createPlan(request);
  }

  /**
   * Get plans by channel (UUID)
   */
  @Post(':channel')
  @ApiCreatedResponse({
    description: 'Get plans',
  })
  async getPlansByChannelId(
    @Body() request: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    return await this.planService.getPlansByChannelId(request);
  }
}
