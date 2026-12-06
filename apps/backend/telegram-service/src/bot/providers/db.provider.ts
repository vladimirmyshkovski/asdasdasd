import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import {
  createTelegramBot,
  getTelegramBotById,
  getTelegramBotsByAccount,
  getTelegramBotsCountByAccount,
} from '@apps/backend/telegram-service/edgeql/queries';
import { GelService } from '@kvads/gel-module';
import {
  CreateTelegramBotInputDto,
  GetTelegramBotByIdInputDto,
  GetTelegramBotByIdOutputDto,
  CreateTelegramBotOutputDto,
  GetTelegramBotsByAccountIntputDto,
  GetTelegramBotsByAccountOutputDto,
} from '../dto';
import { logger } from '../bot.logger';

@Injectable()
export class TelegramBotDatabaseProvider {
  private readonly logger: LoggerService = logger;

  constructor(private readonly $gel: GelService) {}

  async createTelegramBot(
    input: CreateTelegramBotInputDto,
  ): Promise<CreateTelegramBotOutputDto> {
    return await createTelegramBot(this.$gel.client, input);
  }

  async getTelegramBotById(
    input: GetTelegramBotByIdInputDto,
  ): Promise<GetTelegramBotByIdOutputDto | null> {
    return await getTelegramBotById(this.$gel.client, input);
  }

  async getTelegramBotsByAccount(
    input: GetTelegramBotsByAccountIntputDto,
  ): Promise<GetTelegramBotsByAccountOutputDto[]> {
    return getTelegramBotsByAccount(this.$gel.client, input);
  }

  async getTelegramBotsCountByAccount(
    input: GetTelegramBotsByAccountIntputDto,
  ): Promise<number> {
    return getTelegramBotsCountByAccount(this.$gel.client, input);
  }
}
