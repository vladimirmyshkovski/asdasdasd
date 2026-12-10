import { ClientGrpc } from '@nestjs/microservices';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from '@kvads/proto/target/telegram/app.pb';
import {
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  GetTelegramPostIdsByTgIdsRequest,
  GetTelegramPostIdsByTgIdsResponse,
  TELEGRAM_POST_SERVICE_NAME,
  TelegramPostServiceController,
} from '@kvads/proto/target/telegram/post.pb';
import { parseGRPCResponse } from '@kvads/common-module';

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

  /**
   * Posts of a channel that contain the given telegram message ids. Used by
   * the auto-import to detect that the messages were imported before.
   */
  public async getTelegramPostIdsByTgIds(
    request: GetTelegramPostIdsByTgIdsRequest,
  ): Promise<GetTelegramPostIdsByTgIdsResponse> {
    return parseGRPCResponse(
      await this.telegramPostGRPCService.getTelegramPostIdsByTgIds(request),
    );
  }
}
