import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  createTelegramChannel,
  getTelegramChannelById,
  getTelegramChannelsByAccount,
  updateTelegramChannelById,
} from '../../../edgeql/queries';
import {
  CreateTelegramChannelInputDto,
  CreateTelegramChannelOutputDto,
  GetTelegramChannelByIdInputDto,
  GetTelegramChannelByIdOutputDto,
  GetTelegramChannelsByAccountInputDto,
  GetTelegramChannelsByAccountOutputDto,
} from '../dto';
import { logger } from '../channel.logger';
import {
  UpdateTelegramChannelByIdInputDto,
  UpdateTelegramChannelByIdOutputDto,
} from '../dto/updateTelegramChannelById.dto';

@Injectable()
export class TelegramChannelDatabaseProvider {
  private readonly logger: LoggerService = logger;

  constructor(private readonly $edgedb: EdgeDBService) {}

  async createTelegramChannel(
    input: CreateTelegramChannelInputDto,
  ): Promise<CreateTelegramChannelOutputDto> {
    return await createTelegramChannel(this.$edgedb.client, input);
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdInputDto,
  ): Promise<GetTelegramChannelByIdOutputDto | null> {
    console.log('channelDbProvider');
    return await getTelegramChannelById(this.$edgedb.client, input);
  }

  async getTelegramChannelsByAccount(
    input: GetTelegramChannelsByAccountInputDto,
  ): Promise<GetTelegramChannelsByAccountOutputDto[]> {
    const channels = await getTelegramChannelsByAccount(
      this.$edgedb.client,
      input,
    );
    return channels;
  }

  async updateTelegramChannelById(
    input: UpdateTelegramChannelByIdInputDto,
  ): Promise<UpdateTelegramChannelByIdOutputDto | null> {
    return await updateTelegramChannelById(this.$edgedb.client, input);
  }
}
