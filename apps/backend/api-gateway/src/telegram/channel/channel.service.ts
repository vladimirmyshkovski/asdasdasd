import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
} from './channel.pb';

@Injectable()
export class TelegramChannelService implements OnModuleInit {
  private telegramBotGRPCService: TelegramChannelServiceController;
  constructor(
    @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
    private telegramBotClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.telegramBotGRPCService =
      this.telegramBotClient.getService<TelegramChannelServiceController>(
        TELEGRAM_CHANNEL_SERVICE_NAME,
      );
  }
  async getTelegramChannelsByAccount(request: { account: string }) {
    return [];
  }

  async getTelegramChannelsByAppId(request: { id: string }) {
    return [];
  }
}
