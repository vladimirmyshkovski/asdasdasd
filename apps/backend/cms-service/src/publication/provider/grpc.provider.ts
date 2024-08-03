import { ClientGrpc } from '@nestjs/microservices';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from '@kvads/proto/dist/target/telegram/app.pb';
import {
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  TELEGRAM_POST_SERVICE_NAME,
  TelegramPostServiceController,
} from '@kvads/proto/dist/target/telegram/post.pb';
import { parseGRPCResponse } from '../../common/helpers';

@Injectable()
export class TelegramAppGrpcServiseProvider implements OnModuleInit {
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

@Injectable()
export class TelegramPostGrpcServiseProvider implements OnModuleInit {
  private telegramPostGRPCService: TelegramPostServiceController;
  constructor(
    @Inject(TELEGRAM_POST_SERVICE_NAME) private telegramPostClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.telegramPostGRPCService =
      this.telegramPostClient.getService<TelegramPostServiceController>(
        TELEGRAM_POST_SERVICE_NAME,
      );
  }

  public async createPost(
    request: CreateTelegramPostRequest,
  ): Promise<CreateTelegramPostResponse> {
    return parseGRPCResponse(
      await this.telegramPostGRPCService.createTelegramPost(request),
    );
  }
}
