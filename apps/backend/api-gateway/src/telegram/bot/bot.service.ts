import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  TelegramBotServiceController,
  TELEGRAM_BOT_SERVICE_NAME,
} from './bot.pb';

@Injectable()
export class TelegramBotService implements OnModuleInit {
  private telegramBotGRPCService: TelegramBotServiceController;
  constructor(
    @Inject(TELEGRAM_BOT_SERVICE_NAME) private telegramBotClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.telegramBotGRPCService =
      this.telegramBotClient.getService<TelegramBotServiceController>(
        TELEGRAM_BOT_SERVICE_NAME,
      );
  }

  createTelegramBot() {}

  getTelegramBotById() {}

  getTelegramBotsByAccount() {}

  handleWebhookByBotId() {}
}
