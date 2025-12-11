import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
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
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createTelegramPost(
    args: CreateTelegramPostArgs,
  ): Promise<CreateTelegramPostReturns> {
    return createTelegramPost(this.$edgedb.client, args);
  }

  async createTelegramMessage(
    args: CreateTelegramMessageArgs,
  ): Promise<CreateTelegramMessageReturns> {
    return createTelegramMessage(this.$edgedb.client, args);
  }

  async getTelegramPostById(
    args: GetTelegramPostByIdArgs,
  ): Promise<GetTelegramPostByIdReturns> {
    return getTelegramPostById(this.$edgedb.client, args);
  }

  async getTelegramPostsCountByChannelId(
    args: GetTelegramPostCountByChannelInputDto,
  ): Promise<GetTelegramPostCountByChannelIdOutputDto> {
    const res = await getTelegramPostCountByChannelId(
      this.$edgedb.client,
      args,
    );
    return { count: res ? res : 0 };
  }

  async getTelegramMessageById(
    args: GetTelegramMessageByIdArgs,
  ): Promise<GetTelegramMessageByIdReturns> {
    return getTelegramMessageById(this.$edgedb.client, args);
  }

  async getTelegramMessageByMessageContentId(
    args: GetTelegramMessageByMessageContentIdArgs,
  ): Promise<GetTelegramMessageByMessageContentIdReturns> {
    return getTelegramMessageByMessageContentId(this.$edgedb.client, args);
  }

  async getTelegramMessagesByPostId(
    args: GetTelegramMessagesByPostIdArgs,
  ): Promise<GetTelegramMessagesByPostIdReturns> {
    return getTelegramMessagesByPostId(this.$edgedb.client, args);
  }

  async getTelegramMessageByTgId(
    args: GetTelegramMessageByTgIdArgs,
  ): Promise<GetTelegramMessageByTgIdReturns> {
    return getTelegramMessageByTgId(this.$edgedb.client, args);
  }

  async updateTelegramPostById(
    args: UpdateTelegramPostByIdArgs,
  ): Promise<UpdateTelegramPostByIdReturns> {
    return updateTelegramPostById(this.$edgedb.client, args);
  }

  async updateTelegramMessageById(
    args: UpdateTelegramMessageByIdArgs,
  ): Promise<UpdateTelegramMessageByIdReturns> {
    return updateTelegramMessageById(this.$edgedb.client, args);
  }

  async updateTelegramMessageContentIdById(
    args: UpdateTelegramMessageContentIdByIdArgs,
  ): Promise<UpdateTelegramMessageContentIdByIdReturns> {
    return updateTelegramMessageContentIdById(this.$edgedb.client, args);
  }

  async updateTelegramMessageContentIdByTgId(
    args: UpdateTelegramMessageContentIdByTgIdArgs,
  ): Promise<UpdateTelegramMessageContentIdByTgIdReturns> {
    return updateTelegramMessageContentIdByTgId(this.$edgedb.client, args);
  }

  async deleteTelegramPostById(
    input: DeleteTelegramPostByIdArgs,
  ): Promise<DeleteTelegramPostByIdReturns> {
    return await deleteTelegramPostById(this.$edgedb.client, input);
  }

  async deleteTelegramMessageById(
    input: DeleteTelegramMessageByIdArgs,
  ): Promise<DeleteTelegramMessageByIdReturns> {
    return await deleteTelegramMessageById(this.$edgedb.client, input);
  }

  async deleteTelegramMessagesByIds(
    input: DeleteTelegramMessagesByIdsArgs,
  ): Promise<DeleteTelegramMessagesByIdsReturns> {
    return await deleteTelegramMessagesByIds(this.$edgedb.client, input);
  }

  async deleteTelegramMessageByTelegramPostId(
    input: DeleteTelegramMessageByTelegramPostIdArgs,
  ): Promise<DeleteTelegramMessageByTelegramPostIdReturns> {
    return await deleteTelegramMessageByTelegramPostId(
      this.$edgedb.client,
      input,
    );
  }
}
