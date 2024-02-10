import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './channel.logger';
import {
  CreateTelegramChannelInputDto,
  CreateTelegramChannelOutputDto,
} from './dto/createTelegramChannel.dto';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import {
  GetTelegramChannelByIdInputDto,
  GetTelegramChannelByIdOutputDto,
  GetTelegramChannelsByAccountInputDto,
  GetTelegramChannelsByAccountOutputDto,
} from './dto';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = logger;
  constructor(private readonly database: TelegramChannelDatabaseProvider) {}

  async createTelegramChannel(
    input: CreateTelegramChannelInputDto,
  ): Promise<CreateTelegramChannelOutputDto> {
    return await this.database.createTelegramChannel(input);
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdInputDto,
  ): Promise<GetTelegramChannelByIdOutputDto | null> {
    return await this.database.getTelegramChannelById(input);
  }

  async getTelegramChannelsByAccount(
    input: GetTelegramChannelsByAccountInputDto,
  ): Promise<GetTelegramChannelsByAccountOutputDto[]> {
    return await this.database.getTelegramChannelsByAccount(input);
  }
}
