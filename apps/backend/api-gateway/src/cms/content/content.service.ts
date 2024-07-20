import { Inject, Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import {
  CONTENT_SERVICE_NAME,
  ContentServiceController,
  CreateContentRequest,
  CreateContentResponse,
  GetContentByIdRequest,
  GetContentByIdResponse,
} from '@kvads/proto/dist/target/cms/content.pb';

@Injectable()
export class ContentService {
  private contentGRPCService: ContentServiceController;
  constructor(
    @Inject(CONTENT_SERVICE_NAME) private contentClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.contentGRPCService =
      this.contentClient.getService<ContentServiceController>(
        CONTENT_SERVICE_NAME,
      );
  }

  async createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> {
    const response = await this.contentGRPCService.createContent(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    throw new Error();
  }

  async getContentById(
    request: GetContentByIdRequest,
  ): Promise<GetContentByIdResponse> {
    const response = await this.contentGRPCService.getContentById(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    throw new Error();
  }
}
