import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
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
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@proto/cms/plan.pb';
import { PlanService } from './plan.service';
import {
  CreatePlanRequestDto,
  CreatePlanResponseDto,
  DeletePlanByIdRequestDto,
  DeletePlanByIdResponseDto,
  GetAllPlansRequestDto,
  GetAllPlansResponseDto,
  GetPlanByIdRequestDto,
  GetPlanByIdResponseDto,
  GetPlansByChannelIdRequestDto,
  GetPlansByChannelIdResponseDto,
  UpdatePlanByIdRequestDto,
  UpdatePlanByIdResponseDto,
} from './dto';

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

  /**
   * Update plan by id
   */
  @Patch(':id')
  @ApiOkResponse({
    description: 'Update plan by id',
  })
  async updatePlanById(
    @Param('id') id: string,
    @Body() request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    return await this.planService.updatePlanById(request);
  }

  /**
   * Delete plan by id
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Delete plan by id',
  })
  async deletePlanById(
    @Param('id') id: string,
  ): Promise<DeletePlanByIdResponse> {
    const request: DeletePlanByIdRequest = { id };
    return await this.planService.deletePlanById(request);
  }

  /**
   * Get all plans (paginated)
   */
  @Get()
  @ApiOkResponse({
    description: 'Get all plans',
    type: GetAllPlansResponseDto,
  })
  async getAllPlans(
    @Body() request: GetAllPlansRequestDto,
  ): Promise<GetAllPlansResponse> {
    return await this.planService.getAllPlans(request);
  }
}
