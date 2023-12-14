import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import {
  updateTelegramAppPhoneCodeHashById,
  updateTelegramAppPasswordById,
  updateTelegramAppSessionById,
  createMultipleChannels,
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
} from '../dtos';
import { logger } from '../app.logger';
import { EdgeDBService } from '../../edgedb/edgedb.service';

@Injectable()
export class TelegramAppDatabaseProvider {
  private readonly logger: LoggerService = logger;

  constructor(
    private readonly $edgedb: EdgeDBService, // @InjectModel(TelegramApp.name) private telegramAppModel: Model<TelegramApp>,
  ) {}

  async updateTelegramAppById(
    input: UpdateTelegramAppByIdInputDto,
  ): Promise<UpdateTelegramAppByIdOutputDto | null> {
    const { id, sessionString, password, phoneCodeHash } = input;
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
      return await this.updateTelegramAppPhoneCodeHashById(input);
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

  async createMultipleChannels(
    input: CreateTelegramAppInputDto[],
  ): Promise<CreateTelegramAppOutputDto[]> {
    return await createMultipleChannels(this.$edgedb.client, { data: input });
  }
}
