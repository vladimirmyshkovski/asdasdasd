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
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  GetContentByIdResponseDto,
  ListContentsRequestDto,
  ListContentsResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@proto/cms/content/dto';
import { ContentService } from './content.service';

@Controller('cms/content')
@ApiTags('cms/content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  /**
   * Get all contents (paginated)
   */
  @Get()
  @ApiOkResponse({
    description: 'Get all contents',
    type: ListContentsResponseDto,
  })
  async listContents(
    @Body() request: ListContentsRequestDto,
  ): Promise<ListContentsResponseDto> {
    return await this.contentService.listContents(request);
  }

  /**
   * Get content by id
   */
  @Get(':id')
  @ApiOkResponse({
    description: 'Get content by id',
    type: GetContentByIdResponseDto,
  })
  async getContentById(
    @Param() request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    return await this.contentService.getContentById(request);
  }

  /**
   * Create content
   */
  @Post()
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
