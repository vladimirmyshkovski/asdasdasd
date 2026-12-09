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
import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdResponseDto,
  GetContentsRequestDto,
  GetContentsResponseDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@proto/cms/content/dto';
import { ContentService } from './content.service';

@Controller('cms/content')
@ApiTags('cms/content')
@ApiBearerAuth('api-key')
@UseGuards(ApiKeyGuard, PermissionGuard)
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  /**
   * Get content by id
   */
  @RequirePermission('CmsPostRead')
  @Get(':id')
  @ApiOperation({
    summary: 'Get content by id',
    description: 'Returns a single content item by its UUID identifier.',
  })
  @ApiOkResponse({
    description: 'Get content by id',
    type: GetContentByIdResponseDto,
  })
  async getContentById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<GetContentByIdResponseDto> {
    return await this.contentService.getContentById({ id });
  }

  /**
   * List all content (paginated)
   */
  @RequirePermission('CmsPostRead')
  @Get()
  @ApiOperation({
    summary: 'List content',
    description:
      'Returns a paginated list of content. Filter via query params.',
  })
  @ApiOkResponse({
    description: 'List content',
    type: GetContentsResponseDto,
  })
  async getContents(
    @Query(new NumericQueryPipe()) request: GetContentsRequestDto,
  ): Promise<GetContentsResponseDto> {
    return await this.contentService.getContents(request);
  }

  /**
   * Create content
   */
  @Post()
  @RequirePermission('CmsPostCreate')
  @ApiOperation({
    summary: 'Create content',
    description:
      'Create a new content item. Requires CmsPostCreate permission.',
  })
  @ApiCreatedResponse({
    description: 'Create content',
    type: CreateContentResponseDto,
  })
  async createContent(
    @Body() request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    return await this.contentService.createContent(request);
  }

  /**
   * Update content by id
   */
  @Patch(':id')
  @RequirePermission('CmsPostUpdate')
  @ApiOperation({
    summary: 'Update content by id',
    description:
      'Patch an existing content item with a new raw payload. Requires CmsPostUpdate permission.',
  })
  @ApiOkResponse({
    description: 'Update content by id',
    type: UpdateContentByIdResponseDto,
  })
  async updateContentById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    return await this.contentService.updateContentById({ ...request, id });
  }

  /**
   * Delete content by id
   */
  @Delete(':id')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostDelete')
  @ApiOperation({
    summary: 'Delete content by id',
    description:
      'Soft-delete a content item. Requires CmsPostDelete permission.',
  })
  @ApiOkResponse({
    description: 'Delete content by id',
    type: DeleteContentByIdResponseDto,
  })
  async deleteContentById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body()
    request: DeleteContentByIdRequestDto = {} as DeleteContentByIdRequestDto,
  ): Promise<DeleteContentByIdResponseDto> {
    return await this.contentService.deleteContentById({ ...request, id });
  }

  /**
   * Restore soft-deleted content by id
   */
  @Patch(':id/restore')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostRestore')
  @ApiOperation({
    summary: 'Restore content by id',
    description:
      'Restore a soft-deleted content item. Requires CmsPostRestore permission.',
  })
  @ApiOkResponse({
    description: 'Restore content by id',
    type: RestoreContentByIdResponseDto,
  })
  async restoreContentById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<RestoreContentByIdResponseDto> {
    return await this.contentService.restoreContentById({
      id,
      isDeleted: false,
    });
  }
}
