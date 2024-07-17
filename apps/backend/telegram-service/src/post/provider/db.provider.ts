import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  createTelegramPost,
  CreateTelegramPostArgs,
  CreateTelegramPostReturns,
  deleteTelegramPostById,
  DeleteTelegramPostByIdArgs,
  DeleteTelegramPostByIdReturns,
  getTelegramPostById,
  GetTelegramPostByIdArgs,
  GetTelegramPostByIdReturns,
  updateTelegramPostById,
  UpdateTelegramPostByIdArgs,
  UpdateTelegramPostByIdReturns,
} from '../../../edgeql/queries';

@Injectable()
export class TelegramPostDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createTelegramPost(
    args: CreateTelegramPostArgs,
  ): Promise<CreateTelegramPostReturns> {
    return createTelegramPost(this.$edgedb.client, args);
  }

  async getTelegramPostById(
    args: GetTelegramPostByIdArgs,
  ): Promise<GetTelegramPostByIdReturns> {
    return getTelegramPostById(this.$edgedb.client, args);
  }

  async updateTelegramPostById(
    args: UpdateTelegramPostByIdArgs,
  ): Promise<UpdateTelegramPostByIdReturns> {
    return updateTelegramPostById(this.$edgedb.client, args);
  }

  async deleteTelegramPostById(
    input: DeleteTelegramPostByIdArgs,
  ): Promise<DeleteTelegramPostByIdReturns> {
    return await deleteTelegramPostById(this.$edgedb.client, input);
  }
}
