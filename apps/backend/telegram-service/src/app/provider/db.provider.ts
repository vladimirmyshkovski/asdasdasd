import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import {
  updateTelegramAppPhoneCodeHashById,
  updateTelegramAppPasswordById,
  updateTelegramAppSessionById,
  updateTelegramAppActiveById,
  createTelegramApp,
  createMultipleChannels,
  getTelegramAppById,
  getTelegramAppsByAccount,
  getTelegramAppsCountByAccount,
  deleteTelegramAppById,
  DeleteTelegramAppByIdReturns,
  DeleteTelegramAppByIdArgs,
  getAllTelegramAppIds,
  GetAllTelegramAppIdsReturns,
} from '../../../edgeql/queries';
import {
  CreateTelegramAppInputDto,
  CreateTelegramAppOutputDto,
  UpdateTelegramAppSessionByIdInputDto,
  UpdateTelegramAppSessionByIdOutputDto,
  UpdateTelegramAppPasswordByIdInputDto,
  UpdateTelegramAppPasswordByIdOutputDto,
  UpdateTelegramAppByIdInputDto,
  UpdateTelegramAppByIdOutputDto,
  UpdateTelegramAppPhoneCodeHashByIdInputDto,
  UpdateTelegramAppPhoneCodeHashByIdOutputDto,
  GetTelegramAppByIdInputDto,
  GetTelegramAppByIdOutputDto,
  GetTelegramAppsByAccountIntputDto,
  GetTelegramAppsByAccountOutputDto,
  UpdateTelegramAppActiveByIdInputDto,
  UpdateTelegramAppActiveByIdOutputDto,
  GetTelegramAppsCountByAccountIntputDto,
  GetTelegramAppsCountByAccountOutputDto,
} from '../dto';
import { logger } from '../app.logger';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

@Injectable()
export class TelegramAppDatabaseProvider {
  private readonly logger: LoggerService = logger;

  constructor(
    private readonly $edgedb: EdgeDBService, // @InjectModel(TelegramApp.name) private telegramAppModel: Model<TelegramApp>,
  ) {}

  async getTelegramAppById(
    input: GetTelegramAppByIdInputDto,
  ): Promise<GetTelegramAppByIdOutputDto | null> {
    return await getTelegramAppById(this.$edgedb.client, input);
  }

  async deleteTelegramAppById(
    input: DeleteTelegramAppByIdArgs,
  ): Promise<DeleteTelegramAppByIdReturns | null> {
    return await deleteTelegramAppById(this.$edgedb.client, input);
  }

  async createTelegramApp(
    input: CreateTelegramAppInputDto,
  ): Promise<CreateTelegramAppOutputDto> {
    return await createTelegramApp(this.$edgedb.client, input);
  }

  async getTelegramAppsByAccount(
    input: GetTelegramAppsByAccountIntputDto,
  ): Promise<GetTelegramAppsByAccountOutputDto[]> {
    return await getTelegramAppsByAccount(this.$edgedb.client, input);
  }

  async getTelegramAppsCountByAccount(
    input: GetTelegramAppsCountByAccountIntputDto,
  ): Promise<GetTelegramAppsCountByAccountOutputDto> {
    const count =
      (await getTelegramAppsCountByAccount(this.$edgedb.client, input)) || 0;
    return { count };
  }

  async updateTelegramAppById(
    input: UpdateTelegramAppByIdInputDto,
  ): Promise<UpdateTelegramAppByIdOutputDto | null> {
    const { id, sessionString, password, phoneCodeHash, active } = input;
    if (sessionString) {
      return await this.updateTelegramAppSessionById({
        id,
        sessionString,
      });
    } else if (password) {
      return await this.updateTelegramAppPasswordById({
        id,
        password,
      });
    } else if (phoneCodeHash) {
      return await this.updateTelegramAppPhoneCodeHashById({
        ...input,
        phoneCodeHash: input.phoneCodeHash
          ? input.phoneCodeHash.toString()
          : '',
      });
    } else if (typeof active === 'boolean') {
      return await this.updateTelegramAppActiveById({
        id,
        active: Boolean(input.active),
      });
    } else {
      return null;
    }
  }

  private async updateTelegramAppPhoneCodeHashById(
    input: UpdateTelegramAppPhoneCodeHashByIdInputDto,
  ): Promise<UpdateTelegramAppPhoneCodeHashByIdOutputDto | null> {
    // const { id, sessionString } = input;
    // await this.telegramAppModel.updateOne({ _id: id }, { sessionString });
    // return { id };
    return await updateTelegramAppPhoneCodeHashById(this.$edgedb.client, input);
  }

  private async updateTelegramAppSessionById(
    input: UpdateTelegramAppSessionByIdInputDto,
  ): Promise<UpdateTelegramAppSessionByIdOutputDto | null> {
    // const { id, sessionString } = input;
    // await this.telegramAppModel.updateOne({ _id: id }, { sessionString });
    // return { id };
    return await updateTelegramAppSessionById(this.$edgedb.client, input);
  }

  private async updateTelegramAppPasswordById(
    input: UpdateTelegramAppPasswordByIdInputDto,
  ): Promise<UpdateTelegramAppPasswordByIdOutputDto | null> {
    // const { id, password } = input;
    // await this.telegramAppModel.updateOne({ _id: id }, { password });
    return await updateTelegramAppPasswordById(this.$edgedb.client, input);
    // return { id };
  }

  private async updateTelegramAppActiveById(
    input: UpdateTelegramAppActiveByIdInputDto,
  ): Promise<UpdateTelegramAppActiveByIdOutputDto | null> {
    // const { id, password } = input;
    // await this.telegramAppModel.updateOne({ _id: id }, { password });
    return await updateTelegramAppActiveById(this.$edgedb.client, input);
    // return { id };
  }

  async createMultipleChannels(
    input: CreateTelegramAppInputDto[],
  ): Promise<CreateTelegramAppOutputDto[]> {
    return await createMultipleChannels(this.$edgedb.client, { data: input });
  }

  async getAllTelegramAppIds(): Promise<GetAllTelegramAppIdsReturns> {
    return await getAllTelegramAppIds(this.$edgedb.client);
  }
}
