import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard, PermissionGuard, RequirePermission } from '@auth';
import { CreatePlanRequestDto } from './dto/createPlan.dto';
import { CreatePlanResponseDto } from './dto/createPlan.dto';
import { DeletePlanByIdRequestDto } from './dto/deletePlanById.dto';
import { DeletePlanByIdResponseDto } from './dto/deletePlanById.dto';
import { GetPlanByIdRequestDto } from './dto/getPlanById.dto';
import { GetPlanByIdResponseDto } from './dto/getPlanById.dto';
import { GetPlansByChannelIdRequestDto } from './dto/getPlansByChannelId.dto';
import { GetPlansByChannelIdResponseDto } from './dto/getPlansByChannelId.dto';
import { GetPlansRequestDto } from './dto/getPlans.dto';
import { GetPlansResponseDto } from './dto/getPlans.dto';
import { UpdatePlanByIdRequestDto } from './dto/updatePlanById.dto';
import { UpdatePlanByIdResponseDto } from './dto/updatePlanById.dto';
import { PlanService } from './plan.service';

@Controller('plans')
@ApiTags('plans')
@ApiBearerAuth('api-key')
@UseGuards(ApiKeyGuard, PermissionGuard)
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  /**
   * Get plan by id
   */
  @Get(':id')
  @ApiOkResponse({
    description: 'Get plan by id',
    type: GetPlanByIdResponseDto,
  })
  async getPlanById(
    @Param() request: GetPlanByIdRequestDto,
  ): Promise<GetPlanByIdResponseDto> {
    return await this.planService.getPlanById(request);
  }

  /**
   * List all plans (paginated)
   */
  @Get()
  @ApiOkResponse({
    description: 'List plans',
    type: GetPlansResponseDto,
  })
  async getPlans(
    @Body() request: GetPlansRequestDto,
  ): Promise<GetPlansResponseDto> {
    return await this.planService.getPlans(request);
  }

  /**
   * Create plan
   */
  @Post('create')
  @RequirePermission('CmsPostCreate')
  @ApiCreatedResponse({
    description: 'Create plan',
    type: CreatePlanResponseDto,
  })
  async createPlan(
    @Body() request: CreatePlanRequestDto,
  ): Promise<CreatePlanResponseDto> {
    return await this.planService.createPlan(request);
  }

  /**
   * Update plan by id
   */
  @Patch(':id')
  @RequirePermission('CmsPostCreate')
  @ApiOkResponse({
    description: 'Update plan by id',
    type: UpdatePlanByIdResponseDto,
  })
  async updatePlanById(
    @Param('id') id: string,
    @Body() request: UpdatePlanByIdRequestDto,
  ): Promise<UpdatePlanByIdResponseDto> {
    return await this.planService.updatePlanById({ ...request, id });
  }

  /**
   * Delete plan by id (soft-delete)
   */
  @Delete(':id')
  @RequirePermission('CmsPostDelete')
  @ApiOkResponse({
    description: 'Delete plan by id',
    type: DeletePlanByIdResponseDto,
  })
  async deletePlanById(
    @Param() request: DeletePlanByIdRequestDto,
  ): Promise<DeletePlanByIdResponseDto> {
    return await this.planService.deletePlanById(request);
  }

  /**
   * Get plans by channel (UUID)
   */
  @Post(':channel')
  @ApiCreatedResponse({
    description: 'Get plans',
    type: GetPlansByChannelIdResponseDto,
  })
  async getPlansByChannelId(
    @Body() request: GetPlansByChannelIdRequestDto,
  ): Promise<GetPlansByChannelIdResponseDto> {
    return await this.planService.getPlansByChannelId(request);
  }
}
