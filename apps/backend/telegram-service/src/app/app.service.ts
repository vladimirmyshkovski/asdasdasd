import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import {
  CreateTelegramAppInputDto,
  CreateTelegramAppOutputDto,
  GetTelegramAppByIdInputDto,
  GetTelegramAppByIdOutputDto,
  GetTelegramAppsByAccountIntputDto,
  GetTelegramAppsByAccountOutputDto,
  SendCodeByIdInputDto,
  SendCodeByIdOutputDto,
  UpdateTelegramAppByIdInputDto,
  UpdateTelegramAppByIdOutputDto,
  VerifyCodeByIdInputDto,
  VerifyCodeByIdOutputDto,
  GetTelegramAppsCountByAccountIntputDto,
  GetTelegramAppsCountByAccountOutputDto,
} from './dto';
import {
  TelegramAppDatabaseProvider,
  TelegramAppClientProvider,
} from './provider';
import { logger } from './app.logger';
import {
  DeleteTelegramAppByIdArgs,
  DeleteTelegramAppByIdReturns,
} from '../../edgeql/queries';
import { TelegramClientProvider } from '../common/provider/client.provider';
import {
  GetAllTelegramAppIdsResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';

@Injectable()
export class TelegramAppService {
  private readonly logger: LoggerService = logger;
  constructor(
    @InjectQueue('telegram:auth') private authQueue: Queue,
    public readonly client: TelegramClientProvider,
    public readonly appClient: TelegramAppClientProvider,
    private readonly database: TelegramAppDatabaseProvider,
  ) {}

  async createTelegramApp(
    input: CreateTelegramAppInputDto,
  ): Promise<CreateTelegramAppOutputDto> {
    return await this.database.createTelegramApp(input);
  }

  async getTelegramAppById(
    input: GetTelegramAppByIdInputDto,
  ): Promise<GetTelegramAppByIdOutputDto | null> {
    return await this.database.getTelegramAppById(input);
  }

  async updateTelegramAppById(
    input: UpdateTelegramAppByIdInputDto,
  ): Promise<UpdateTelegramAppByIdOutputDto> {
    const { id } = input;
    const output = await this.database.updateTelegramAppById(input);
    if (output) {
      return { ...output };
    }
    return { id };
  }

  async deleteTelegramAppById(
    input: DeleteTelegramAppByIdArgs,
  ): Promise<DeleteTelegramAppByIdReturns> {
    const { id } = input;
    const output = await this.database.deleteTelegramAppById(input);
    if (output) {
      return { ...output };
    }
    return { id };
  }

  async getTelegramAppsByAccount(
    input: GetTelegramAppsByAccountIntputDto,
  ): Promise<GetTelegramAppsByAccountOutputDto[]> {
    return await this.database.getTelegramAppsByAccount(input);
  }

  async getTelegramAppsCountByAccount(
    input: GetTelegramAppsCountByAccountIntputDto,
  ): Promise<GetTelegramAppsCountByAccountOutputDto> {
    return await this.database.getTelegramAppsCountByAccount(input);
  }

  async sendCodeByAppId(
    input: SendCodeByIdInputDto,
  ): Promise<SendCodeByIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.database.getTelegramAppById({ id });
      if (!app) {
        return { sent: false };
      }

      await this.authQueue.add(
        'sendCode',
        {
          id: input.id,
          ...app,
        },
        { timeout: 30000 },
      );

      return { sent: true };
    } catch (error) {
      return { sent: false };
    }
  }

  async verifyCodeByAppId(
    input: VerifyCodeByIdInputDto,
  ): Promise<VerifyCodeByIdOutputDto> {
    try {
      const { id, code } = input;
      const app = await this.database.getTelegramAppById({ id });
      if (!app) {
        return { verified: false };
      }
      await this.authQueue.add(
        'verifyCode',
        {
          id,
          code,
        },
        { timeout: 30000 },
      );
      return { verified: true };
    } catch (error) {
      return { verified: false };
    }
  }

  async getAllTelegramAppIds(): Promise<GetAllTelegramAppIdsResponse> {
    try {
      const appIds = await this.database.getAllTelegramAppIds();
      return {
        success: {
          appIds: appIds.map((appId: { id: string }) => appId.id),
        },
      };
    } catch (e) {
      return {
        error: {
          message: e.message,
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }
}
