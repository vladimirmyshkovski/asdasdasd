import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createTelegramMessage,
  CreateTelegramMessageArgs,
  CreateTelegramMessageReturns,
  createTelegramPost,
  CreateTelegramPostArgs,
  CreateTelegramPostReturns,
  deleteTelegramMessageById,
  DeleteTelegramMessageByIdArgs,
  DeleteTelegramMessageByIdReturns,
  deleteTelegramMessageByTelegramPostId,
  DeleteTelegramMessageByTelegramPostIdArgs,
  DeleteTelegramMessageByTelegramPostIdReturns,
  deleteTelegramPostById,
  DeleteTelegramPostByIdArgs,
  DeleteTelegramPostByIdReturns,
  getTelegramMessageById,
  GetTelegramMessageByIdArgs,
  GetTelegramMessageByIdReturns,
  getTelegramMessageByMessageContentId,
  GetTelegramMessageByMessageContentIdArgs,
  GetTelegramMessageByMessageContentIdReturns,
  getTelegramMessagesByPostId,
  GetTelegramMessagesByPostIdArgs,
  GetTelegramMessagesByPostIdReturns,
  getTelegramMessageByTgId,
  GetTelegramMessageByTgIdArgs,
  GetTelegramMessageByTgIdReturns,
  getTelegramPostById,
  GetTelegramPostByIdArgs,
  GetTelegramPostByIdReturns,
  getTelegramPostIdsByTgIds,
  GetTelegramPostIdsByTgIdsArgs,
  GetTelegramPostIdsByTgIdsReturns,
  getTelegramPostCountByChannelId,
  updateTelegramMessageById,
  UpdateTelegramMessageByIdArgs,
  UpdateTelegramMessageByIdReturns,
  updateTelegramMessageContentIdById,
  UpdateTelegramMessageContentIdByIdArgs,
  UpdateTelegramMessageContentIdByIdReturns,
  updateTelegramMessageContentIdByTgId,
  UpdateTelegramMessageContentIdByTgIdArgs,
  UpdateTelegramMessageContentIdByTgIdReturns,
  updateTelegramPostById,
  UpdateTelegramPostByIdArgs,
  UpdateTelegramPostByIdReturns,
  deleteTelegramMessagesByIds,
  DeleteTelegramMessagesByIdsArgs,
  DeleteTelegramMessagesByIdsReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramPostCountByChannelIdOutputDto,
  GetTelegramPostCountByChannelInputDto,
} from '../dto/getTelegramPostsCountByChannelId.dto';

@Injectable()
export class TelegramPostDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createTelegramPost(
    args: CreateTelegramPostArgs,
  ): Promise<CreateTelegramPostReturns> {
    return createTelegramPost(this.$gel.client, args);
  }

  async createTelegramMessage(
    args: CreateTelegramMessageArgs,
  ): Promise<CreateTelegramMessageReturns> {
    return createTelegramMessage(this.$gel.client, args);
  }

  async getTelegramPostById(
    args: GetTelegramPostByIdArgs,
  ): Promise<GetTelegramPostByIdReturns> {
    return getTelegramPostById(this.$gel.client, args);
  }

  /**
   * Posts of a channel that contain at least one of the given telegram
   * message ids. Used by the auto-import to detect that the messages were
   * imported before.
   */
  async getTelegramPostIdsByTgIds(
    args: GetTelegramPostIdsByTgIdsArgs,
  ): Promise<GetTelegramPostIdsByTgIdsReturns> {
    return getTelegramPostIdsByTgIds(this.$gel.client, args);
  }

  async getTelegramPostsCountByChannelId(
    args: GetTelegramPostCountByChannelInputDto,
  ): Promise<GetTelegramPostCountByChannelIdOutputDto> {
    const res = await getTelegramPostCountByChannelId(this.$gel.client, args);
    return { count: res ? res : 0 };
  }

  async getTelegramMessageById(
    args: GetTelegramMessageByIdArgs,
  ): Promise<GetTelegramMessageByIdReturns> {
    return getTelegramMessageById(this.$gel.client, args);
  }

  async getTelegramMessageByMessageContentId(
    args: GetTelegramMessageByMessageContentIdArgs,
  ): Promise<GetTelegramMessageByMessageContentIdReturns> {
    return getTelegramMessageByMessageContentId(this.$gel.client, args);
  }

  async getTelegramMessagesByPostId(
    args: GetTelegramMessagesByPostIdArgs,
  ): Promise<GetTelegramMessagesByPostIdReturns> {
    return getTelegramMessagesByPostId(this.$gel.client, args);
  }

  async getTelegramMessageByTgId(
    args: GetTelegramMessageByTgIdArgs,
  ): Promise<GetTelegramMessageByTgIdReturns> {
    return getTelegramMessageByTgId(this.$gel.client, args);
  }

  async updateTelegramPostById(
    args: UpdateTelegramPostByIdArgs,
  ): Promise<UpdateTelegramPostByIdReturns> {
    return updateTelegramPostById(this.$gel.client, args);
  }

  async updateTelegramMessageById(
    args: UpdateTelegramMessageByIdArgs,
  ): Promise<UpdateTelegramMessageByIdReturns> {
    return updateTelegramMessageById(this.$gel.client, args);
  }

  async updateTelegramMessageContentIdById(
    args: UpdateTelegramMessageContentIdByIdArgs,
  ): Promise<UpdateTelegramMessageContentIdByIdReturns> {
    return updateTelegramMessageContentIdById(this.$gel.client, args);
  }

  async updateTelegramMessageContentIdByTgId(
    args: UpdateTelegramMessageContentIdByTgIdArgs,
  ): Promise<UpdateTelegramMessageContentIdByTgIdReturns> {
    return updateTelegramMessageContentIdByTgId(this.$gel.client, args);
  }

  async deleteTelegramPostById(
    input: DeleteTelegramPostByIdArgs,
  ): Promise<DeleteTelegramPostByIdReturns> {
    return await deleteTelegramPostById(this.$gel.client, input);
  }

  async deleteTelegramMessageById(
    input: DeleteTelegramMessageByIdArgs,
  ): Promise<DeleteTelegramMessageByIdReturns> {
    return await deleteTelegramMessageById(this.$gel.client, input);
  }

  async deleteTelegramMessagesByIds(
    input: DeleteTelegramMessagesByIdsArgs,
  ): Promise<DeleteTelegramMessagesByIdsReturns> {
    return await deleteTelegramMessagesByIds(this.$gel.client, input);
  }

  async deleteTelegramMessageByTelegramPostId(
    input: DeleteTelegramMessageByTelegramPostIdArgs,
  ): Promise<DeleteTelegramMessageByTelegramPostIdReturns> {
    return await deleteTelegramMessageByTelegramPostId(this.$gel.client, input);
  }
}
