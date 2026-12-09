import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard, PermissionGuard, RequirePermission } from '@auth';
import { Throttle } from '@nestjs/throttler';
import { NumericQueryPipe } from '../../common/pipes/numeric-query.pipe';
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
import { RestorePlanByIdRequestDto } from './dto/restorePlanById.dto';
import { RestorePlanByIdResponseDto } from './dto/restorePlanById.dto';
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
  @RequirePermission('CmsPostRead')
  @Get(':id')
  @ApiOperation({
    summary: 'Get plan by id',
    description: 'Returns a single plan by its UUID identifier.',
  })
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
  @RequirePermission('CmsPostRead')
  @Get()
  @ApiOperation({
    summary: 'List plans',
    description: 'Returns a paginated list of plans. Filter via query params.',
  })
  @ApiOkResponse({
    description: 'List plans',
    type: GetPlansResponseDto,
  })
  async getPlans(
    @Query(new NumericQueryPipe()) request: GetPlansRequestDto,
  ): Promise<GetPlansResponseDto> {
    return await this.planService.getPlans(request);
  }

  /**
   * Create plan
   */
  @Post('create')
  @RequirePermission('CmsPostCreate')
  @ApiOperation({
    summary: 'Create plan',
    description: 'Create a new plan. Requires CmsPostCreate permission.',
  })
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
  @RequirePermission('CmsPostUpdate')
  @ApiOperation({
    summary: 'Update plan by id',
    description: 'Patch an existing plan. Requires CmsPostUpdate permission.',
  })
  @ApiOkResponse({
    description: 'Update plan by id',
    type: UpdatePlanByIdResponseDto,
  })
  async updatePlanById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() request: UpdatePlanByIdRequestDto,
  ): Promise<UpdatePlanByIdResponseDto> {
    return await this.planService.updatePlanById({ ...request, id });
  }

  /**
   * Delete plan by id (soft-delete)
   */
  @Delete(':id')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostDelete')
  @ApiOperation({
    summary: 'Delete plan by id',
    description: 'Soft-delete a plan. Requires CmsPostDelete permission.',
  })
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
   * Restore soft-deleted plan by id
   */
  @Patch(':id/restore')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostRestore')
  @ApiOperation({
    summary: 'Restore plan by id',
    description:
      'Restore a soft-deleted plan. Requires CmsPostRestore permission.',
  })
  @ApiOkResponse({
    description: 'Restore plan by id',
    type: RestorePlanByIdResponseDto,
  })
  async restorePlanById(
    @Param() request: RestorePlanByIdRequestDto,
  ): Promise<RestorePlanByIdResponseDto> {
    return await this.planService.restorePlanById(request);
  }

  /**
   * Get plans by channel (UUID)
   */
  @RequirePermission('CmsPostRead')
  @Post(':channelId')
  @ApiOperation({
    summary: 'Get plans by channel',
    description:
      'List plans scoped to a channel id. Body holds filter DTO; channel UUID comes from URL path.',
  })
  @ApiCreatedResponse({
    description: 'Get plans',
    type: GetPlansByChannelIdResponseDto,
  })
  async getPlansByChannelId(
    @Param('channelId', new ParseUUIDPipe()) channelId: string,
    @Body()
    request: GetPlansByChannelIdRequestDto = {} as GetPlansByChannelIdRequestDto,
  ): Promise<GetPlansByChannelIdResponseDto> {
    return await this.planService.getPlansByChannelId({
      ...request,
      channelId,
    });
  }
}
