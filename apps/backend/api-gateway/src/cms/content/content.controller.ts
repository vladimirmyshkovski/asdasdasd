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

  @Get()
  @ApiOkResponse({ description: 'Get all contents' })
  async listContents(
    @Body() request: ListContentsRequestDto,
  ): Promise<ListContentsResponseDto> {
    return await this.contentService.listContents(request);
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Get content by id' })
  async getContentById(
    @Param() request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    return await this.contentService.getContentById(request);
  }

  @Post()
  @ApiCreatedResponse({ description: 'Create content' })
  async createContent(
    @Body() request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    return await this.contentService.createContent(request);
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Update content by id' })
  async updateContentById(
    @Param('id') id: string,
    @Body() body: { raw: string },
  ): Promise<UpdateContentByIdResponseDto> {
    return await this.contentService.updateContentById({
      id,
      raw: body.raw,
    } as UpdateContentByIdRequestDto);
  }

  @Delete(':id')
  @ApiOkResponse({ description: 'Delete content by id' })
  async deleteContentById(
    @Param('id') id: string,
  ): Promise<DeleteContentByIdResponseDto> {
    return await this.contentService.deleteContentById({
      id,
    } as DeleteContentByIdRequestDto);
  }
}
