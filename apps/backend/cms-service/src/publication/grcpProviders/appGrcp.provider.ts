import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { ClientGrpc } from '@nestjs/microservices';
import { parseGRPCResponse } from '../../common/helpers';

@Injectable()
export class TelegramAppGrcpServiseProvider implements OnModuleInit {
  private telegramAppGRPCService: TelegramAppServiceController;
  constructor(
    @Inject(TELEGRAM_APP_SERVICE_NAME) private telegramAppClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.telegramAppGRPCService =
      this.telegramAppClient.getService<TelegramAppServiceController>(
        TELEGRAM_APP_SERVICE_NAME,
      );
  }

  public async publicPost(
    post: SendMessageInChannelByAppIdRequest,
  ): Promise<SendMessageInChannelByAppIdResponse> {
    return await parseGRPCResponse(
      this.telegramAppGRPCService.sendMessageInChannelByAppId(post),
    );
  }

  public async deletePost(
    post: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdResponse> {
    return await parseGRPCResponse(
      this.telegramAppGRPCService.deleteMessagesFromChannelByAppId(post),
    );
  }
}
