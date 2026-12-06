import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import {
  CreateTelegramBotInputDto,
  GetTelegramBotByIdInputDto,
  GetTelegramBotByIdOutputDto,
  CreateTelegramBotOutputDto,
  GetTelegramBotsByAccountIntputDto,
  GetTelegramBotsByAccountOutputDto,
} from './dto';
import { logger } from './bot.logger';
import { TelegramBotDatabaseProvider } from './providers/db.provider';

@Injectable()
export class TelegramBotService {
  private readonly logger: LoggerService = logger;

  constructor(private readonly database: TelegramBotDatabaseProvider) {}

  async createTelegramBot(
    input: CreateTelegramBotInputDto,
  ): Promise<CreateTelegramBotOutputDto> {
    return await this.database.createTelegramBot(input);
  }

  async getTelegramBotById(
    input: GetTelegramBotByIdInputDto,
  ): Promise<GetTelegramBotByIdOutputDto | null> {
    return await this.database.getTelegramBotById(input);
  }

  async getTelegramBotsByAccount(
    input: GetTelegramBotsByAccountIntputDto,
  ): Promise<GetTelegramBotsByAccountOutputDto[]> {
    return await this.database.getTelegramBotsByAccount(input);
  }

  async getTelegramBotsCountByAccount(
    input: GetTelegramBotsByAccountIntputDto,
  ): Promise<number> {
    return await this.database.getTelegramBotsCountByAccount(input);
  }
}
