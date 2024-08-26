import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  TelegramChannelServiceController,
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { ClientGrpc } from '@nestjs/microservices';
import { parseGRPCResponse } from '../../common/helpers';
import { GetContentByIdSuccessResponseDto } from 'libs/proto/dist/target/cms/content/dto';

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
    post: SendMessageInChannelByAppIdRequest,
  ): Promise<SendMessageInChannelByAppIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.sendMessageInChannelByAppId(post),
    );
  }

  public async deletePost(
    post: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.deleteMessagesFromChannelByAppId(post),
    );
  }

  public async updatePost(
    post: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> {
    return await parseGRPCResponse(
      this.telegramChannelGRPCService.updatePostById(post),
    );
  }
}
