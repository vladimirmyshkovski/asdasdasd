import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  ClassLoggerDecorator as Logger,
  parseGRPCResponse,
} from '@kvads/common-module';
import {
  CreateTelegramBotRequest,
  CreateTelegramBotResponse,
  DeleteTelegramBotRequest,
  DeleteTelegramBotResponse,
  GetTelegramBotByIdRequest,
  GetTelegramBotByIdResponse,
  GetTelegramBotsByAccountRequest,
  GetTelegramBotsByAccountResponse,
  GetTelegramBotsCountByAccountRequest,
  GetTelegramBotsCountByAccountResponse,
  TELEGRAM_BOT_SERVICE_NAME,
  TelegramBotServiceController,
  UpdateTelegramBotRequest,
  UpdateTelegramBotResponse,
} from '@proto/telegram/bot.pb';
import { getTelegramServiceError } from '../telegram-error.helper';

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

  async createTelegramBot(
    request: CreateTelegramBotRequest,
  ): Promise<CreateTelegramBotResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramBotGRPCService.createTelegramBot(request),
    );
    if (success) return { success };
    throw getTelegramServiceError(error, 'bot');
  }

  async getTelegramBotsByAccount(
    request: GetTelegramBotsByAccountRequest,
  ): Promise<GetTelegramBotsByAccountResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramBotGRPCService.getTelegramBotsByAccount(request),
    );
    if (success) return { success };
    throw getTelegramServiceError(error, 'bot');
  }

  async getTelegramBotsCountByAccount(
    request: GetTelegramBotsCountByAccountRequest,
  ): Promise<GetTelegramBotsCountByAccountResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramBotGRPCService.getTelegramBotsCountByAccount(request),
    );
    if (success) return { success };
    throw getTelegramServiceError(error, 'bot');
  }

  async getTelegramBotById(
    request: GetTelegramBotByIdRequest,
  ): Promise<GetTelegramBotByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramBotGRPCService.getTelegramBotById(request),
    );
    if (success) return { success };
    throw getTelegramServiceError(error, 'bot');
  }

  async updateTelegramBot(
    request: UpdateTelegramBotRequest,
  ): Promise<UpdateTelegramBotResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramBotGRPCService.updateTelegramBot(request),
    );
    if (success) return { success };
    throw getTelegramServiceError(error, 'bot');
  }

  async deleteTelegramBot(
    request: DeleteTelegramBotRequest,
  ): Promise<DeleteTelegramBotResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramBotGRPCService.deleteTelegramBot(request),
    );
    if (success) return { success };
    throw getTelegramServiceError(error, 'bot');
  }
}
