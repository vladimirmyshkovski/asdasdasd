import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CONTENT_SERVICE_NAME,
  ContentServiceController,
} from '@proto/cms/content/content.pb';
import { getLogger } from '@kvads/common-module';

import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  GetContentByIdResponseDto,
  GetContentsRequestDto,
  GetContentsResponseDto,
  RestoreContentByIdRequestDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@proto/cms/content/dto';

import { parseGRPCResponse } from '../../common/helpers';
import { wrapGrpcServiceWithMetadata } from '../../common/correlation-id';
import { getContentServiceError } from './content.helper';

@Injectable()
export class ContentService implements OnModuleInit {
  private contentGRPCService: ContentServiceController;
  private readonly logger = getLogger('ContentService');
  constructor(
    @Inject(CONTENT_SERVICE_NAME) private contentClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.contentGRPCService = wrapGrpcServiceWithMetadata(
      this.contentClient.getService<ContentServiceController>(
        CONTENT_SERVICE_NAME,
      ),
    );
  }

  async createContent(
    request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.contentGRPCService.createContent(request),
    );
    if (success) return { success };
    if (error) throw getContentServiceError(error);
    throw new Error('createContent: empty response');
  }

  async getContentById(
    request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    const value = await parseGRPCResponse(
      this.contentGRPCService.getContentById(request),
    );
    if (value.error) throw getContentServiceError(value.error);
    const success = value.success
      ? {
          ...value.success,
          id: request.id,
          prev: String(value.success.prev),
          next: String(value.success.next),
        }
      : undefined;
    return { success };
  }

  async getContents(
    request: GetContentsRequestDto,
  ): Promise<GetContentsResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.contentGRPCService.getContents(request),
    );
    return { success, error };
  }

  async updateContentById(
    request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.contentGRPCService.updateContentById(request as never),
    );
    if (success) return { success };
    if (error) throw getContentServiceError(error);
    throw new Error('updateContentById: empty response');
  }

  async deleteContentById(
    request: DeleteContentByIdRequestDto,
  ): Promise<DeleteContentByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.contentGRPCService.deleteContentById(request as never),
    );
    if (success) return { success };
    if (error) throw getContentServiceError(error);
    throw new Error('deleteContentById: empty response');
  }

  async restoreContentById(
    request: RestoreContentByIdRequestDto,
  ): Promise<RestoreContentByIdResponseDto> {
    const { success, error } = await parseGRPCResponse(
      this.contentGRPCService.restoreContentById(request as never),
    );
    if (success) return { success };
    if (error) throw getContentServiceError(error);
    throw new Error('restoreContentById: empty response');
  }
}
