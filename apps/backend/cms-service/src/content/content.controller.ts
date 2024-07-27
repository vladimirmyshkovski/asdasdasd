import { Controller } from '@nestjs/common';
import {
  ContentServiceController,
  ContentServiceControllerMethods,
  CreateContentRequest,
  CreateContentResponse,
  DeleteContentByIdRequest,
  DeleteContentByIdResponse,
  GetContentByIdRequest,
  GetContentByIdResponse,
  RestoreContentByIdRequest,
  RestoreContentByIdResponse,
  UpdateContentByIdRequest,
  UpdateContentByIdResponse,
} from './content.pb';
import { ContentService } from './content.service';

@Controller()
@ContentServiceControllerMethods()
export class ContentController implements ContentServiceController {
  constructor(private readonly contentService: ContentService) {}

  async createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> {
    console.log('request', request);
    return await this.contentService.createContent(request);
  }

  async getContentById(
    request: GetContentByIdRequest,
  ): Promise<GetContentByIdResponse> {
    return await this.contentService.getContentById(request);
  }

  async updateContentById(
    request: UpdateContentByIdRequest,
  ): Promise<UpdateContentByIdResponse> {
    return await this.contentService.updateContentById(request);
  }

  async deleteContentById(
    request: DeleteContentByIdRequest,
  ): Promise<DeleteContentByIdResponse> {
    return await this.contentService.deleteContentById({
      id: request.id,
      isDeleted: true,
    });
  }
  async restoreContentById(
    request: RestoreContentByIdRequest,
  ): Promise<RestoreContentByIdResponse> {
    return await this.contentService.restoreContentById({
      id: request.id,
      isDeleted: false,
    });
  }
}
