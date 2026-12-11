import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createTelegramChannels,
  getExistingChannels,
  getTelegramChannelById,
  getTelegramChannelByUsername,
  getTelegramChannelsByAccount,
  getTelegramChannelsCountByAccount,
  getTelegramChannelsByAppId,
  updateTelegramChannelById,
  setChannelAutoImport,
  SetChannelAutoImportArgs,
  SetChannelAutoImportReturns,
  setChannelLastImportedTgId,
  SetChannelLastImportedTgIdArgs,
  SetChannelLastImportedTgIdReturns,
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

  constructor(private readonly $gel: GelService) {}

  async createTelegramChannels(
    input: CreateTelegramChannelsInputDto,
  ): Promise<CreateTelegramChannelsOutputDto[]> {
    return await createTelegramChannels(this.$gel.client, input);
  }

  async createTelegramChannel(
    input: CreateTelegramChannelInputDto,
  ): Promise<CreateTelegramChannelOutputDto> {
    return await createTelegramChannel(this.$gel.client, input);
  }

  async createTelegramChannelInfo(
    input: CreateTelegramChannelInfoInputDto,
  ): Promise<CreateTelegramChannelInfoOutputDto> {
    return await createTelegramChannelInfo(this.$gel.client, input);
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdInputDto,
  ): Promise<GetTelegramChannelByIdOutputDto | null> {
    return await getTelegramChannelById(this.$gel.client, input);
  }

  async getTelegramChannelByUsername(
    input: GetTelegramChannelByUsernameArgs,
  ): Promise<GetTelegramChannelByUsernameReturns | null> {
    return await getTelegramChannelByUsername(this.$gel.client, input);
  }

  async deleteTelegramChannelById(
    input: DeleteTelegramChannelByIdArgs,
  ): Promise<DeleteTelegramChannelByIdReturns | null> {
    return await deleteTelegramChannelById(this.$gel.client, input);
  }

  async getTelegramChannelsByAccount(
    input: GetTelegramChannelsByAccountInputDto,
  ): Promise<GetTelegramChannelsByAccountOutputDto[]> {
    const channels = await getTelegramChannelsByAccount(
      this.$gel.client,
      input,
    );
    return channels;
  }

  async getTelegramChannelsCountByAccount(
    input: GetTelegramChannelsCountByAccountInputDto,
  ): Promise<GetTelegramChannelsCountByAccountOutputDto> {
    const count =
      (await getTelegramChannelsCountByAccount(this.$gel.client, input)) || 0;
    return { count };
  }

  async getTelegramChannelsByAppId(
    input: GetTelegramChannelsByAppIdInputDto,
  ): Promise<GetTelegramChannelsByAppIdOutputDto[]> {
    const channels = await getTelegramChannelsByAppId(this.$gel.client, input);
    return channels;
  }

  async updateTelegramChannelById(
    input: UpdateTelegramChannelByIdInputDto,
  ): Promise<UpdateTelegramChannelByIdOutputDto | null> {
    return await updateTelegramChannelById(this.$gel.client, input);
  }

  /**
   * Turns the auto-import of a channel on/off.
   */
  async setChannelAutoImport(
    input: SetChannelAutoImportArgs,
  ): Promise<SetChannelAutoImportReturns | null> {
    return await setChannelAutoImport(this.$gel.client, input);
  }

  /**
   * Moves the watermark of a channel: the highest telegram message id that
   * was already imported.
   */
  async setChannelLastImportedTgId(
    input: SetChannelLastImportedTgIdArgs,
  ): Promise<SetChannelLastImportedTgIdReturns | null> {
    return await setChannelLastImportedTgId(this.$gel.client, input);
  }

  async getExistingChannels(
    input: GetExistingChannelsInputDto,
  ): Promise<GetExistingChannelsOutputDto[]> {
    return await getExistingChannels(this.$gel.client, input);
  }

  async getTelegramChannelInfoByChannelId(
    input: GetTelegramChannelInfoByChannelIdInputDto,
  ): Promise<GetTelegramChannelInfoByChannelIdOutputDto | null> {
    return await getTelegramChannelInfoByChannelId(this.$gel.client, input);
  }
}
