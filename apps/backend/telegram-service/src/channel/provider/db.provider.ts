import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  createTelegramChannels,
  getExistingChannels,
  getTelegramChannelById,
  getTelegramChannelsByAccount,
  getTelegramChannelsByAppId,
  updateTelegramChannelById,
} from '../../../edgeql/queries';
import {
  CreateTelegramChannelsInputDto,
  CreateTelegramChannelsOutputDto,
  GetTelegramChannelByIdInputDto,
  GetTelegramChannelByIdOutputDto,
  GetTelegramChannelsByAccountInputDto,
  GetTelegramChannelsByAccountOutputDto,
  GetTelegramChannelsByAppIdInputDto,
  GetTelegramChannelsByAppIdOutputDto,
} from '../dto';
import { logger } from '../channel.logger';
import {
  UpdateTelegramChannelByIdInputDto,
  UpdateTelegramChannelByIdOutputDto,
} from '../dto/updateTelegramChannelById.dto';
import {
  GetExistingChannelsInputDto,
  GetExistingChannelsOutputDto,
} from '../dto/getExistingChannels.dto';

@Injectable()
export class TelegramChannelDatabaseProvider {
  private readonly logger: LoggerService = logger;

  constructor(private readonly $edgedb: EdgeDBService) {}

  async createTelegramChannel(
    input: CreateTelegramChannelsInputDto,
  ): Promise<CreateTelegramChannelsOutputDto[]> {
    return await createTelegramChannels(this.$edgedb.client, input);
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdInputDto,
  ): Promise<GetTelegramChannelByIdOutputDto | null> {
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

  async getTelegramChannelsByAppId(
    input: GetTelegramChannelsByAppIdInputDto,
  ): Promise<GetTelegramChannelsByAppIdOutputDto[]> {
    const channels = await getTelegramChannelsByAppId(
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

  async getExistingChannels(
    input: GetExistingChannelsInputDto,
  ): Promise<GetExistingChannelsOutputDto[]> {
    return await getExistingChannels(this.$edgedb.client, input);
  }
}
