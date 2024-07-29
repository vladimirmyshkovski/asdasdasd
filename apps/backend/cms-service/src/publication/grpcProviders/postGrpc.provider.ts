import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { parseGRPCResponse } from '../../common/helpers';
import {
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  TELEGRAM_POST_SERVICE_NAME,
  TelegramPostServiceController,
} from '@kvads/proto/dist/target/telegram/post.pb';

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
