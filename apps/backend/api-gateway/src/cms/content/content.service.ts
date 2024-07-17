import { Inject, Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import {
  CONTENT_SERVICE_NAME,
  ContentServiceController,
  CreateContentRequest,
  CreateContentResponse,
} from '@kvads/proto/dist/target/cms/content.pb';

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
    throw new Error();
  }
}
