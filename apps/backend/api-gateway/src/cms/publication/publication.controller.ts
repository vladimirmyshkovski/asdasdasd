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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard, PermissionGuard, RequirePermission } from '@auth';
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
  @Get(':id')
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
  @RequirePermission('CmsPostCreate')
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
  @RequirePermission('CmsPostCreate')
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
  @RequirePermission('CmsPostCreate')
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
  @RequirePermission('CmsPostDelete')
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
  @Get('byPlan/:planId')
  @ApiOkResponse({
    description: 'Get publications by plan id',
    type: GetPublicationsByPlanIdResponseDto,
  })
  async getPublicationsByPlanId(
    @Param('planId') planId: string,
    @Body() request: GetPublicationsByPlanIdRequestDto,
  ): Promise<GetPublicationsByPlanIdResponseDto> {
    const fullRequest = { ...request, planId };
    return await this.publicationService.getPublicationsByPlanId(fullRequest);
  }

  /**
   * Get publications by channel id
   */
  @Get('byChannel/:channelId')
  @ApiOkResponse({
    description: 'Get publications by channel id',
    type: GetPublicationsByChannelIdResponseDto,
  })
  async getPublicationsByChannelId(
    @Param('channelId') channelId: string,
    @Body() request: GetPublicationsByChannelIdRequestDto,
  ): Promise<GetPublicationsByChannelIdResponseDto> {
    const fullRequest = { ...request, channelId };
    return await this.publicationService.getPublicationsByChannelId(
      fullRequest,
    );
  }
}
