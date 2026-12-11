import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard, PermissionGuard, RequirePermission } from '@auth';
import { Throttle } from '@nestjs/throttler';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
  DeletePublicationByIdRequestDto,
  DeletePublicationByIdResponseDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
  GetPublicationStatusRequestDto,
  GetPublicationStatusResponseDto,
  GetPublicationsByChannelIdRequestDto,
  GetPublicationsByChannelIdResponseDto,
  GetPublicationsByPlanIdRequestDto,
  GetPublicationsByPlanIdResponseDto,
  PublishPublicationByIdRequestDto,
  PublishPublicationByIdResponseDto,
  ResendPublicationByIdRequestDto,
  ResendPublicationByIdResponseDto,
  UpdatePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@proto/cms/publication/dto';
import { PublicationService } from './publication.service';

@Controller('cms/publications')
@ApiTags('cms/publications')
@ApiBearerAuth('api-key')
@UseGuards(ApiKeyGuard, PermissionGuard)
export class PublicationController {
  constructor(private readonly publicationService: PublicationService) {}

  /**
   * Get publication by id
   */
  @RequirePermission('CmsPostRead')
  @Get(':id')
  @ApiOperation({
    summary: 'Get publication by id',
    description: 'Returns a single publication by its UUID identifier.',
  })
  @ApiResponse({
    description: 'Get publication by id',
    type: GetPublicationByIdResponseDto,
  })
  async getPublicationById(
    @Param() request: GetPublicationByIdRequestDto,
  ): Promise<GetPublicationByIdResponseDto> {
    return await this.publicationService.getPublicationById(request);
  }

  @Post(':id/resend')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostResend')
  @ApiOperation({
    summary: 'Resend publication from DLQ',
    description:
      'Resend a publication that is in the dead-letter queue (DLQ). ' +
      'Moves the job from publications:dlq back to cms:publication with ' +
      'reset attempt count. No-op if the publication is not in the DLQ. ' +
      'Requires CmsPostResend permission.',
  })
  @ApiOkResponse({
    description:
      'Resend a publication that is in the dead-letter queue (DLQ). ' +
      'Moves the job from publications:dlq back to cms:publication with ' +
      'reset attempt count. No-op if the publication is not in the DLQ.',
    type: ResendPublicationByIdResponseDto,
  })
  async resendPublicationById(
    @Param() request: ResendPublicationByIdRequestDto,
  ): Promise<ResendPublicationByIdResponseDto> {
    return await this.publicationService.resendPublicationById(request);
  }

  @Get(':id/status')
  @RequirePermission('CmsPostRead')
  @ApiOperation({
    summary: 'Get publication lifecycle status',
    description:
      'Get the lifecycle status of a publication: last attempt time, ' +
      'last error, attempt count, and whether it is in the dead-letter queue.',
  })
  @ApiOkResponse({
    description:
      'Get the lifecycle status of a publication: last attempt time, ' +
      'last error, attempt count, and whether it is in the dead-letter queue.',
    type: GetPublicationStatusResponseDto,
  })
  async getPublicationStatus(
    @Param() request: GetPublicationStatusRequestDto,
  ): Promise<GetPublicationStatusResponseDto> {
    return await this.publicationService.getPublicationStatus(request);
  }

  /**
   * Create publication
   */
  @Post('create')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @ApiOperation({
    summary: 'Create publication',
    description: 'Create a new publication. Requires CmsPostCreate permission.',
  })
  @ApiCreatedResponse({
    description: 'Create publication',
    type: CreatePublicationResponseDto,
  })
  async createPublication(
    @Body() request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    return await this.publicationService.createPublication(request);
  }

  /**
   * Update publication by id
   */
  @Patch(':id')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostUpdate')
  @ApiOperation({
    summary: 'Update publication by id',
    description:
      'Patch an existing publication. Requires CmsPostUpdate permission.',
  })
  @ApiOkResponse({
    description: 'Update publication',
    type: UpdatePublicationByIdResponseDto,
  })
  async updatePublicationById(
    @Body() request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    return await this.publicationService.updatePublicationById(request);
  }

  /**
   * Publish publication by id
   */
  @Post(':id/publish')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostPublish')
  @ApiOperation({
    summary: 'Publish publication by id',
    description:
      'Trigger publishing of a publication. Requires CmsPostPublish permission.',
  })
  @ApiOkResponse({
    description: 'Publish publication by id',
    type: PublishPublicationByIdResponseDto,
  })
  async publishPublicationById(
    @Param() request: PublishPublicationByIdRequestDto,
  ): Promise<PublishPublicationByIdResponseDto> {
    return await this.publicationService.publishPublicationById(request);
  }

  /**
   * Delete publication by id
   */
  @Delete(':id')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostDelete')
  @ApiOperation({
    summary: 'Delete publication by id',
    description:
      'Soft-delete a publication. Requires CmsPostDelete permission.',
  })
  @ApiOkResponse({
    description: 'Delete publication by id',
    type: DeletePublicationByIdResponseDto,
  })
  async deletePublicationById(
    @Param() request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponseDto> {
    return await this.publicationService.deletePublicationById(request);
  }

  /**
   * Get publications by plan id
   */
  @RequirePermission('CmsPostRead')
  @Get('byPlan/:planId')
  @ApiOperation({
    summary: 'Get publications by plan id',
    description:
      'List publications scoped to a plan id. Filter via query params.',
  })
  @ApiOkResponse({
    description: 'Get publications by plan id',
    type: GetPublicationsByPlanIdResponseDto,
  })
  async getPublicationsByPlanId(
    @Param('planId') planId: string,
    @Query() request: GetPublicationsByPlanIdRequestDto,
  ): Promise<GetPublicationsByPlanIdResponseDto> {
    const fullRequest = { ...request, planId };
    return await this.publicationService.getPublicationsByPlanId(fullRequest);
  }

  /**
   * Get publications by channel id
   */
  @RequirePermission('CmsPostRead')
  @Get('byChannel/:channelId')
  @ApiOperation({
    summary: 'Get publications by channel id',
    description:
      'List publications scoped to a channel id. Filter via query params.',
  })
  @ApiOkResponse({
    description: 'Get publications by channel id',
    type: GetPublicationsByChannelIdResponseDto,
  })
  async getPublicationsByChannelId(
    @Param('channelId') channelId: string,
    @Query() request: GetPublicationsByChannelIdRequestDto,
  ): Promise<GetPublicationsByChannelIdResponseDto> {
    const fullRequest = { ...request, channelId };
    return await this.publicationService.getPublicationsByChannelId(
      fullRequest,
    );
  }
}
