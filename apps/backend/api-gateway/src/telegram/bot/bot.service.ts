import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  TELEGRAM_BOT_SERVICE_NAME,
  TelegramBotServiceController,
} from './bot.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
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
}
