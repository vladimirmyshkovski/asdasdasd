import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
  GetPublicationsByPlanIdRequestDto,
  GetPublicationsByPlanIdResponseDto,
  UpdatePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@proto/cms/publication/dto';
import {
  DeletePublicationByIdRequest,
  GetPublicationsByChannelIdRequest,
  PublishPublicationByIdRequest,
} from '@proto/cms/publication/publication.pb';
import { PublicationService } from './publication.service';

@Controller('cms/publications')
@ApiTags('cms/publications')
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
    try {
      const result = await this.publicationService.getPublicationById(request);
      return result;
    } catch (err) {
      // TEMP DEBUG #85: log to stderr to surface in CI logs
      process.stderr.write(
        `[DEBUG-#85] getPublicationById FAILED: ${err instanceof Error ? err.stack : String(err)}\n`,
      );
      const msg = err instanceof Error ? err.message : String(err);
      throw new BadRequestException(msg);
    }
  }

  /**
   * Create publication
   */
  @Post('create')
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
  @ApiOkResponse({
    description: 'Publish publication by id',
  })
  async publishPublicationById(@Param('id') id: string): Promise<unknown> {
    const request: PublishPublicationByIdRequest = { id };
    return await this.publicationService.publishPublicationById(request);
  }

  /**
   * Delete publication by id
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Delete publication by id',
  })
  async deletePublicationById(@Param('id') id: string): Promise<unknown> {
    const request: DeletePublicationByIdRequest = { id };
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
  })
  async getPublicationsByChannelId(
    @Param('channelId') channelId: string,
    @Body() request: GetPublicationsByChannelIdRequest,
  ): Promise<unknown> {
    const fullRequest = { ...request, channelId };
    return await this.publicationService.getPublicationsByChannelId(
      fullRequest,
    );
  }
}
