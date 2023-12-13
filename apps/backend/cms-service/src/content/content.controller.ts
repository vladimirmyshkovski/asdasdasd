import { Controller } from '@nestjs/common';
import {
  ContentServiceController,
  ContentServiceControllerMethods,
  CreateContentRequest,
  CreateContentResponse,
  GetContentRequest,
  GetContentResponse,
  UpdateContentRequest,
  UpdateContentResponse,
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

  async getContent(request: GetContentRequest): Promise<GetContentResponse> {
    return await this.contentService.getContent(request);
  }

  async updateContent(
    request: UpdateContentRequest,
  ): Promise<UpdateContentResponse> {
    return await this.contentService.updateContent(request);
  }
}
