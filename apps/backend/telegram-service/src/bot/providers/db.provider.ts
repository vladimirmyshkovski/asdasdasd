import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import {
  createTelegramBot,
  getTelegramBotById,
  getTelegramBotsByAccount,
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
    // shortcut: the generated list query currently returns id + organizationId
    // only; fetch each name by id until `pnpm generate:edgeql` is re-run for
    // the updated dbqueries/bot/getTelegramBotsByAccount.edgeql.
    const rows = await getTelegramBotsByAccount(this.$gel.client, input);
    return Promise.all(
      rows.map(async (row) => {
        const bot = await getTelegramBotById(this.$gel.client, {
          id: row.id,
          organizationId: input.organizationId,
        });
        return {
          id: row.id,
          organizationId: row.organizationId,
          name: bot?.name ?? '',
        };
      }),
    );
  }
}
