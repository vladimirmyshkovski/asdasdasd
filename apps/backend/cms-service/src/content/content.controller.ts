import { Controller } from '@nestjs/common';
import {
  ContentServiceController,
  ContentServiceControllerMethods,
} from '@kvads/proto/target/cms/content/content.pb';
import { ContentService } from './content.service';
import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  GetContentsRequestDto,
  GetContentsResponseDto,
  RestoreContentByIdRequestDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@kvads/proto/target/cms/content/dto';
import { GetContentByIdResponseDto } from './dto/getContentById.dto';
import {
  ClassLoggerDecorator as Logger,
  getLogger,
} from '@kvads/common-module';

@Logger()
@Controller()
@ContentServiceControllerMethods()
export class ContentController implements ContentServiceController {
  // eslint-disable-next-line prettier/prettier
  private readonly logger = getLogger('ContentController');
  constructor(private readonly contentService: ContentService) {}

  async createContent(
    request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    return await this.contentService.createContent(request);
  }

  async getContentById(
    request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    return await this.contentService.getContentById(request);
  }

  async getContents(
    request: GetContentsRequestDto,
  ): Promise<GetContentsResponseDto> {
    return await this.contentService.getContents(request);
  }

  async updateContentById(
    request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    return await this.contentService.updateContentById(request);
  }

  async deleteContentById(
    request: DeleteContentByIdRequestDto,
  ): Promise<DeleteContentByIdResponseDto> {
    return await this.contentService.deleteContentById({
      id: request.id,
      isDeleted: true,
    });
  }
  async restoreContentById(
    request: RestoreContentByIdRequestDto,
  ): Promise<RestoreContentByIdResponseDto> {
    return await this.contentService.restoreContentById({
      id: request.id,
      isDeleted: false,
    });
  }
}
