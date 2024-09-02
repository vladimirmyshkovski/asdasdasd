import { Controller } from '@nestjs/common';
import {
  ContentServiceController,
  ContentServiceControllerMethods,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { ContentService } from './content.service';
import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  //GetContentByIdResponseDto,
  RestoreContentByIdRequestDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@kvads/proto/dist/target/cms/content/dto';
import { GetContentByIdResponseDto } from './dto/getContentById.dto';

@Controller()
@ContentServiceControllerMethods()
export class ContentController implements ContentServiceController {
  // eslint-disable-next-line prettier/prettier
  constructor(private readonly contentService: ContentService) { }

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
