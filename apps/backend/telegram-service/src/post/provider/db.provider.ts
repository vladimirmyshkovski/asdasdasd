import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  createTelegramPost,
  CreateTelegramPostArgs,
  CreateTelegramPostReturns,
  getTelegramPostById,
  GetTelegramPostByIdArgs,
  GetTelegramPostByIdReturns,
  isTelegramPostDeletedById,
  IsTelegramPostDeletedByIdArgs,
  IsTelegramPostDeletedByIdReturns,
  switchIsDeletedTelegramPostById,
  SwitchIsDeletedTelegramPostByIdArgs,
  SwitchIsDeletedTelegramPostByIdReturns,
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

  async switchIsDeletedTelegramPostById(
    input: SwitchIsDeletedTelegramPostByIdArgs,
  ): Promise<SwitchIsDeletedTelegramPostByIdReturns> {
    return await switchIsDeletedTelegramPostById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async isTelegramPostDeletedById(
    input: IsTelegramPostDeletedByIdArgs,
  ): Promise<IsTelegramPostDeletedByIdReturns> {
    return await isTelegramPostDeletedById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }
}
