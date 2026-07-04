import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import {
  CreatePlanRequest,
  CreatePlanResponse,
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  GetAllPlansResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@proto/cms/plan.pb';
import { PlanService } from './plan.service';
import { GetAllPlansRequestDto } from './dto';

@Controller('plans')
@ApiTags('plans')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Get(':id')
  @ApiOkResponse({ description: 'Get plan by id' })
  async getPlanById(@Param('id') id: string): Promise<GetPlanByIdResponse> {
    const request: GetPlanByIdRequest = { id };
    return await this.planService.getPlanById(request);
  }

  @Post('create')
  @ApiCreatedResponse({ description: 'Create plan' })
  async createPlan(
    @Body() request: CreatePlanRequest,
  ): Promise<CreatePlanResponse> {
    return await this.planService.createPlan(request);
  }

  @Post(':channel')
  @ApiCreatedResponse({ description: 'Get plans' })
  async getPlansByChannelId(
    @Body() request: GetPlansByChannelIdRequest,
  ): Promise<GetPlansByChannelIdResponse> {
    return await this.planService.getPlansByChannelId(request);
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Update plan by id' })
  async updatePlanById(
    @Param('id') id: string,
    @Body() request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    return await this.planService.updatePlanById(request);
  }

  @Delete(':id')
  @ApiOkResponse({ description: 'Delete plan by id' })
  async deletePlanById(
    @Param('id') id: string,
  ): Promise<DeletePlanByIdResponse> {
    const request: DeletePlanByIdRequest = { id };
    return await this.planService.deletePlanById(request);
  }

  @Get()
  @ApiOkResponse({ description: 'Get all plans' })
  async getAllPlans(
    @Body() request: GetAllPlansRequestDto,
  ): Promise<GetAllPlansResponse> {
    return await this.planService.getAllPlans(request);
  }
}
