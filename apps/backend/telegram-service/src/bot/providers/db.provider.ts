import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import {
  createTelegramBot,
  deleteTelegramBot,
  getTelegramBotById,
  getTelegramBotsByAccount,
  getTelegramBotsCountByAccount,
  updateTelegramBot,
} from '@apps/backend/telegram-service/edgeql/queries';
import { GelService } from '@kvads/gel-module';
import {
  CreateTelegramBotInputDto,
  DeleteTelegramBotInputDto,
  DeleteTelegramBotOutputDto,
  GetTelegramBotByIdInputDto,
  GetTelegramBotByIdOutputDto,
  CreateTelegramBotOutputDto,
  GetTelegramBotsByAccountIntputDto,
  GetTelegramBotsByAccountOutputDto,
  UpdateTelegramBotInputDto,
  UpdateTelegramBotOutputDto,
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

  async updateTelegramBot(
    input: UpdateTelegramBotInputDto,
  ): Promise<UpdateTelegramBotOutputDto | null> {
    return await updateTelegramBot(this.$gel.client, input);
  }

  async deleteTelegramBot(
    input: DeleteTelegramBotInputDto,
  ): Promise<DeleteTelegramBotOutputDto | null> {
    return await deleteTelegramBot(this.$gel.client, input);
  }
}
