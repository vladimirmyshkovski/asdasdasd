import { Inject, Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import {
  ContentServiceController,
  CONTENT_SERVICE_NAME,
  CreateContentRequest,
  CreateContentResponse,
} from './content.pb';

@Injectable()
export class ContentService {
  private publicationGRPCService: ContentServiceController;
  constructor(
    @Inject(CONTENT_SERVICE_NAME) private contentClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.publicationGRPCService =
      this.contentClient.getService<ContentServiceController>(
        CONTENT_SERVICE_NAME,
      );
  }

  async createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> {
    const response = await this.publicationGRPCService.createContent(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    return response;
  }
}
