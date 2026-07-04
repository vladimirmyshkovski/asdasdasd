import { Inject, Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import {
  CONTENT_SERVICE_NAME,
  ContentServiceController,
  ListContentsRequest,
  ListContentsResponse,
} from '@proto/cms/content/content.pb';
import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  GetContentByIdResponseDto,
  ListContentsRequestDto,
  ListContentsResponseDto,
  RestoreContentByIdRequestDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@proto/cms/content/dto';

// @Logger()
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
    request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    const response = await this.contentGRPCService.createContent(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    throw new Error();
  }

  async getContentById(
    request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    const response = await this.contentGRPCService.getContentById(request);
    if (response instanceof Observable) {
      const value = await firstValueFrom(response);
      const success = value.success
        ? {
            ...value.success,
            id: request.id,
            prev: String(value.success.prev),
            next: String(value.success.next),
          }
        : undefined;
      return { success, error: value.error };
    }
    throw new Error();
  }

  async updateContentById(
    request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    const response = await this.contentGRPCService.updateContentById(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    throw new Error();
  }

  async deleteContentById(
    request: DeleteContentByIdRequestDto,
  ): Promise<DeleteContentByIdResponseDto> {
    const response = await this.contentGRPCService.deleteContentById(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    throw new Error();
  }

  async restoreContentById(
    request: RestoreContentByIdRequestDto,
  ): Promise<RestoreContentByIdResponseDto> {
    const response = await this.contentGRPCService.restoreContentById(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    throw new Error();
  }

  async listContents(
    request: ListContentsRequestDto,
  ): Promise<ListContentsResponseDto> {
    const response = await this.contentGRPCService.listContents(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    throw new Error();
  }
}
