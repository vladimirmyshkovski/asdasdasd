import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  createTelegramChannels,
  getExistingChannels,
  getTelegramChannelById,
  getTelegramChannelByUsername,
  getTelegramChannelsByAccount,
  getTelegramChannelsCountByAccount,
  getTelegramChannelsByAppId,
  updateTelegramChannelById,
  deleteTelegramChannelById,
  DeleteTelegramChannelByIdReturns,
  DeleteTelegramChannelByIdArgs,
  GetTelegramChannelByUsernameReturns,
  GetTelegramChannelByUsernameArgs,
  createTelegramChannel,
  getTelegramChannelInfoByChannelId,
  createTelegramChannelInfo,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  CreateTelegramChannelsInputDto,
  CreateTelegramChannelsOutputDto,
  GetTelegramChannelByIdInputDto,
  GetTelegramChannelByIdOutputDto,
  GetTelegramChannelsByAccountInputDto,
  GetTelegramChannelsByAccountOutputDto,
  GetTelegramChannelsByAppIdInputDto,
  GetTelegramChannelsByAppIdOutputDto,
  GetExistingChannelsInputDto,
  GetExistingChannelsOutputDto,
  UpdateTelegramChannelByIdInputDto,
  UpdateTelegramChannelByIdOutputDto,
  GetTelegramChannelsCountByAccountInputDto,
  GetTelegramChannelsCountByAccountOutputDto,
  CreateTelegramChannelInputDto,
  CreateTelegramChannelOutputDto,
  GetTelegramChannelInfoByChannelIdInputDto,
  GetTelegramChannelInfoByChannelIdOutputDto,
  CreateTelegramChannelInfoInputDto,
  CreateTelegramChannelInfoOutputDto,
} from '../dto';
import { logger } from '../channel.logger';

@Injectable()
export class TelegramChannelDatabaseProvider {
  private readonly logger: LoggerService = logger;

  constructor(private readonly $edgedb: EdgeDBService) {}

  async createTelegramChannels(
    input: CreateTelegramChannelsInputDto,
  ): Promise<CreateTelegramChannelsOutputDto[]> {
    return await createTelegramChannels(this.$edgedb.client, input);
  }

  async createTelegramChannel(
    input: CreateTelegramChannelInputDto,
  ): Promise<CreateTelegramChannelOutputDto> {
    return await createTelegramChannel(this.$edgedb.client, input);
  }

  async createTelegramChannelInfo(
    input: CreateTelegramChannelInfoInputDto,
  ): Promise<CreateTelegramChannelInfoOutputDto> {
    return await createTelegramChannelInfo(this.$edgedb.client, input);
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdInputDto,
  ): Promise<GetTelegramChannelByIdOutputDto | null> {
    return await getTelegramChannelById(this.$edgedb.client, input);
  }

  async getTelegramChannelByUsername(
    input: GetTelegramChannelByUsernameArgs,
  ): Promise<GetTelegramChannelByUsernameReturns | null> {
    return await getTelegramChannelByUsername(this.$edgedb.client, input);
  }

  async deleteTelegramChannelById(
    input: DeleteTelegramChannelByIdArgs,
  ): Promise<DeleteTelegramChannelByIdReturns | null> {
    return await deleteTelegramChannelById(this.$edgedb.client, input);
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

  async getTelegramChannelsCountByAccount(
    input: GetTelegramChannelsCountByAccountInputDto,
  ): Promise<GetTelegramChannelsCountByAccountOutputDto> {
    const count =
      (await getTelegramChannelsCountByAccount(this.$edgedb.client, input)) ||
      0;
    return { count };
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

  async getTelegramChannelInfoByChannelId(
    input: GetTelegramChannelInfoByChannelIdInputDto,
  ): Promise<GetTelegramChannelInfoByChannelIdOutputDto | null> {
    return await getTelegramChannelInfoByChannelId(this.$edgedb.client, input);
  }
}
