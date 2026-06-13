import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  TelegramChannelServiceController,
  SendMessageInChannelByChannelIdRequest,
  SendMessageInChannelByChannelIdResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  GetContentFromTgMessagesByIdRequest,
  GetContentFromTgMessagesByIdResponse,
  GetTelegramChannelByIdRequest,
  GetTelegramChannelByIdResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { ClientGrpc } from '@nestjs/microservices';
import { parseGRPCResponse } from '../../common/helpers';

@Injectable()
export class TelegramChannelGrpcServiseProvider implements OnModuleInit {
  private telegramChannelGRPCService: TelegramChannelServiceController;
  constructor(
    @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
    private telegramChannelClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.telegramChannelGRPCService =
      this.telegramChannelClient.getService<TelegramChannelServiceController>(
        TELEGRAM_CHANNEL_SERVICE_NAME,
      );
  }

  public async publishPost(
    post: SendMessageInChannelByChannelIdRequest,
  ): Promise<SendMessageInChannelByChannelIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.sendMessageInChannelByChannelId(post),
    );
  }

  public async deletePost(
    post: DeletePostByIdRequest,
  ): Promise<DeletePostByIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.deletePostById(post),
    );
  }

  public async updatePost(
    post: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.updatePostById(post),
    );
  }

  public async getContentFromTgMessagesById(
    request: GetContentFromTgMessagesByIdRequest,
  ): Promise<GetContentFromTgMessagesByIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.getContentFromTgMessagesById(request),
    );
  }

  public async getTelegramChannelById(
    request: GetTelegramChannelByIdRequest,
  ): Promise<GetTelegramChannelByIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelById(request),
    );
  }
}
