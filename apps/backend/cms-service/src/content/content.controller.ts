import { Controller } from '@nestjs/common';
import {
  ContentServiceController,
  ContentServiceControllerMethods,
  CreateContentErrorResponse_ErrorCode,
  CreateContentRequest,
  CreateContentResponse,
} from './content.pb';
import { ContentService } from './content.service';

@Controller()
@ContentServiceControllerMethods()
export class ContentController implements ContentServiceController {
  constructor(private readonly contentService: ContentService) {}

  async createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> {
    try {
      const success = await this.contentService.createContent(request);
      if (success) {
        return { success };
      }
      return {
        error: {
          code: CreateContentErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: CreateContentErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }
}
