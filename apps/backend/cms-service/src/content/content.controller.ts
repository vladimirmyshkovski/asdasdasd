import { Controller } from '@nestjs/common';
import {
  ContentServiceController,
  ContentServiceControllerMethods,
  CreateContentRequest,
  CreateContentResponse,
  GetContentByIdRequest,
  GetContentByIdResponse,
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
}
