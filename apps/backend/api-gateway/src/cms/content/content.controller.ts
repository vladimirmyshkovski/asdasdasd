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
import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdResponseDto,
  GetContentsRequestDto,
  GetContentsResponseDto,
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
  @Get(':id')
  @ApiOkResponse({
    description: 'Get content by id',
    type: GetContentByIdResponseDto,
  })
  async getContentById(
    @Param('id') id: string,
  ): Promise<GetContentByIdResponseDto> {
    return await this.contentService.getContentById({ id });
  }

  /**
   * List all content (paginated)
   */
  @Get()
  @ApiOkResponse({
    description: 'List content',
    type: GetContentsResponseDto,
  })
  async getContents(
    @Body() request: GetContentsRequestDto,
  ): Promise<GetContentsResponseDto> {
    return await this.contentService.getContents(request);
  }

  /**
   * Create content
   */
  @Post()
  @RequirePermission('CmsPostCreate')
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
  @RequirePermission('CmsPostCreate')
  @ApiOkResponse({
    description: 'Update content by id',
    type: UpdateContentByIdResponseDto,
  })
  async updateContentById(
    @Param('id') id: string,
    @Body() body: { raw: string },
  ): Promise<UpdateContentByIdResponseDto> {
    return await this.contentService.updateContentById({
      id,
      raw: body.raw,
    } as UpdateContentByIdRequestDto);
  }

  /**
   * Delete content by id
   */
  @Delete(':id')
  @RequirePermission('CmsPostDelete')
  @ApiOkResponse({
    description: 'Delete content by id',
    type: DeleteContentByIdResponseDto,
  })
  async deleteContentById(
    @Param('id') id: string,
  ): Promise<DeleteContentByIdResponseDto> {
    return await this.contentService.deleteContentById({
      id,
    } as DeleteContentByIdRequestDto);
  }
}
