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
  GetAllTelegramAppIdsArgs,
} from '@apps/backend/telegram-service/edgeql/queries';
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
import { GelService } from '@kvads/gel-module';

@Injectable()
export class TelegramAppDatabaseProvider {
  private readonly logger: LoggerService = logger;

  constructor(
    private readonly $gel: GelService, // @InjectModel(TelegramApp.name) private telegramAppModel: Model<TelegramApp>,
  ) {}

  async getTelegramAppById(
    input: GetTelegramAppByIdInputDto,
  ): Promise<GetTelegramAppByIdOutputDto | null> {
    return await getTelegramAppById(this.$gel.client, input);
  }

  async deleteTelegramAppById(
    input: DeleteTelegramAppByIdArgs,
  ): Promise<DeleteTelegramAppByIdReturns | null> {
    return await deleteTelegramAppById(this.$gel.client, input);
  }

  async createTelegramApp(
    input: CreateTelegramAppInputDto,
  ): Promise<CreateTelegramAppOutputDto> {
    return await createTelegramApp(this.$gel.client, input);
  }

  async getTelegramAppsByAccount(
    input: GetTelegramAppsByAccountIntputDto,
  ): Promise<GetTelegramAppsByAccountOutputDto[]> {
    return await getTelegramAppsByAccount(this.$gel.client, input);
  }

  async getTelegramAppsCountByAccount(
    input: GetTelegramAppsCountByAccountIntputDto,
  ): Promise<GetTelegramAppsCountByAccountOutputDto> {
    const count =
      (await getTelegramAppsCountByAccount(this.$gel.client, input)) || 0;
    return { count };
  }

  async updateTelegramAppById(
    input: UpdateTelegramAppByIdInputDto,
  ): Promise<UpdateTelegramAppByIdOutputDto | null> {
    const {
      id,
      organizationId,
      sessionString,
      password,
      phoneCodeHash,
      active,
    } = input;
    if (sessionString) {
      return await this.updateTelegramAppSessionById({
        id,
        organizationId,
        sessionString,
      });
    } else if (password) {
      return await this.updateTelegramAppPasswordById({
        id,
        organizationId,
        password,
      });
    } else if (phoneCodeHash) {
      return await this.updateTelegramAppPhoneCodeHashById({
        id,
        organizationId,
        phoneCodeHash: input.phoneCodeHash
          ? input.phoneCodeHash.toString()
          : '',
      });
    } else if (typeof active === 'boolean') {
      return await this.updateTelegramAppActiveById({
        id,
        organizationId,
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
    return await updateTelegramAppPhoneCodeHashById(this.$gel.client, input);
  }

  private async updateTelegramAppSessionById(
    input: UpdateTelegramAppSessionByIdInputDto,
  ): Promise<UpdateTelegramAppSessionByIdOutputDto | null> {
    // const { id, sessionString } = input;
    // await this.telegramAppModel.updateOne({ _id: id }, { sessionString });
    // return { id };
    return await updateTelegramAppSessionById(this.$gel.client, input);
  }

  private async updateTelegramAppPasswordById(
    input: UpdateTelegramAppPasswordByIdInputDto,
  ): Promise<UpdateTelegramAppPasswordByIdOutputDto | null> {
    // const { id, password } = input;
    // await this.telegramAppModel.updateOne({ _id: id }, { password });
    return await updateTelegramAppPasswordById(this.$gel.client, input);
    // return { id };
  }

  private async updateTelegramAppActiveById(
    input: UpdateTelegramAppActiveByIdInputDto,
  ): Promise<UpdateTelegramAppActiveByIdOutputDto | null> {
    // const { id, password } = input;
    // await this.telegramAppModel.updateOne({ _id: id }, { password });
    return await updateTelegramAppActiveById(this.$gel.client, input);
    // return { id };
  }

  async createMultipleChannels(
    input: CreateTelegramAppInputDto[],
  ): Promise<CreateTelegramAppOutputDto[]> {
    return await createMultipleChannels(this.$gel.client, { data: input });
  }

  async getAllTelegramAppIds(
    input: GetAllTelegramAppIdsArgs,
  ): Promise<GetAllTelegramAppIdsReturns> {
    return await getAllTelegramAppIds(this.$gel.client, input);
  }
}
