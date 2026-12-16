import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import {
  CreateTelegramAppRequestDto,
  CreateTelegramAppResponseDto,
  UpdateTelegramAppByIdRequestDto,
  UpdateTelegramAppByIdResponseDto,
  UpdateTelegramAppRequestDto,
  UpdateTelegramAppResponseDto,
  UpdateTelegramAppValuesDto,
  GetTelegramAppByIdRequestDto,
  GetTelegramAppByIdResponseDto,
  DeleteTelegramAppByIdRequestDto,
  DeleteTelegramAppByIdResponseDto,
  GetTelegramAppsByAccountRequestDto,
  GetTelegramAppsByAccountResponseDto,
  GetTelegramAppsCountByAccountRequestDto,
  GetTelegramAppsCountByAccountResponseDto,
  SendCodeByIdResponseDto,
  VerifyCodeByIdResponseDto,
  SendCodeByIdRequestDto,
  VerifyCodeByIdRequestDto,
  GetTelegramAppByIdSuccessResponseDto,
} from './dto';
import {
  TelegramAppDatabaseProvider,
  TelegramAppClientProvider,
} from './provider';
import { logger } from './app.logger';
import {} from '@apps/backend/telegram-service/edgeql/queries';
import { TelegramClientProvider } from '../common/provider/client.provider';
import {
  GetAllTelegramAppIdsRequest,
  GetAllTelegramAppIdsResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/target/telegram/app.pb';
import {
  SetTelegramAppConnectionStateRequestDto,
  SetTelegramAppConnectionStateResponseDto,
} from './dto';
import { ConstraintViolationError } from 'gel';
import { AuditLogService } from '../audit-log';
import { authJobId } from '../common/utils/job-id';

@Injectable()
export class TelegramAppService {
  private readonly logger: LoggerService = logger;
  constructor(
    @InjectQueue('telegram:auth') private authQueue: Queue,
    public readonly client: TelegramClientProvider,
    public readonly appClient: TelegramAppClientProvider,
    private readonly database: TelegramAppDatabaseProvider,
    private readonly auditLog: AuditLogService,
  ) {}

  async createTelegramApp(
    request: CreateTelegramAppRequestDto,
  ): Promise<CreateTelegramAppResponseDto> {
    //return await this.database.createTelegramApp(input);
    try {
      const success = await this.database.createTelegramApp({
        ...request,
        sessionString: '',
        phoneCodeHash: '',
      });
      if (success) {
        await this.auditLog.recordAction({
          actorId: request.organizationId,
          actorPlatform: 'api-gateway',
          action: 'TelegramAppCreate',
          resourceType: 'TelegramApp',
          resourceId: success.id,
          telegramAppId: success.id,
          metadata: {
            organizationId: request.organizationId,
            phone: request.phone,
          },
        });
        return { success };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch (error) {
      if (error instanceof ConstraintViolationError) {
        if (error.stack?.includes(`apiId violates exclusivity constraint`)) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
              message: error.message,
            },
          };
        } else if (
          error.stack?.includes(`apiHash violates exclusivity constraint`)
        ) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
              message: error.message,
            },
          };
        } else if (
          error.stack?.includes(`phoneNumber violates exclusivity constraint`)
        ) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
              message: error.message,
            },
          };
        } else {
          return {
            error: {
              code: TelegramAppServiceErrorCode.UNRECOGNIZED,
              message: error.message,
            },
          };
        }
      }
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: error.message,
        },
      };
    }
  }

  async getTelegramAppById(
    request: GetTelegramAppByIdRequestDto,
  ): Promise<GetTelegramAppByIdResponseDto> {
    const { id } = request;
    try {
      const success = await this.database.getTelegramAppById(request);
      if (success) {
        return { success: { id, ...success } };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch (error) {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: error.message,
        },
      };
    }
  }

  async getTelegramAppSuccessById(
    request: GetTelegramAppByIdRequestDto,
  ): Promise<GetTelegramAppByIdSuccessResponseDto> {
    const app = await this.getTelegramAppById(request);
    if (!app.success) {
      if (app.error) throw new Error(app.error.message);
      else throw new Error('UNRECOGNIZED');
    }
    return app.success;
  }

  async updateTelegramApp(
    request: UpdateTelegramAppRequestDto,
  ): Promise<UpdateTelegramAppResponseDto> {
    try {
      const current = await this.database.getTelegramAppById({
        id: request.id,
        organizationId: request.organizationId,
      });
      if (!current) {
        return {
          error: {
            code: TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
            message: 'Telegram app not found',
          },
        };
      }

      const phone = request.phone?.trim() || current.phone;
      const apiId = request.apiId?.trim() || current.apiId;
      const apiHash = request.apiHash?.trim() || current.apiHash;
      const password = request.password?.trim() || current.password;
      // The stored session belongs to the old phone/apiId/apiHash; changing
      // any of them invalidates it, so the app has to verify again.
      const credentialsChanged =
        phone !== current.phone ||
        apiId !== current.apiId ||
        apiHash !== current.apiHash;
      const sessionString = credentialsChanged ? '' : current.sessionString;
      const active = credentialsChanged ? false : current.active;

      const values: UpdateTelegramAppValuesDto = {
        id: request.id,
        organizationId: request.organizationId,
        phone,
        apiId,
        apiHash,
        password,
        sessionString,
        active,
      };
      const updated = await this.database.updateTelegramApp(values);
      if (!updated) {
        return {
          error: {
            code: TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
            message: 'Telegram app not found',
          },
        };
      }
      if (credentialsChanged) {
        await this.client.invalidateByAppId(request.id);
      }
      return {
        success: {
          id: updated.id,
          phone,
          apiId,
          apiHash,
          active,
        },
      };
    } catch (error) {
      if (error instanceof ConstraintViolationError) {
        const message = error.stack ?? '';
        if (message.includes(`apiId violates exclusivity constraint`)) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS,
              message: error.message,
            },
          };
        }
        if (message.includes(`apiHash violates exclusivity constraint`)) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS,
              message: error.message,
            },
          };
        }
        return {
          error: {
            code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
            message: error.message,
          },
        };
      }
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: error instanceof Error ? error.message : String(error),
        },
      };
    }
  }

  async updateTelegramAppById(
    request: UpdateTelegramAppByIdRequestDto,
  ): Promise<UpdateTelegramAppByIdResponseDto> {
    try {
      const success = await this.database.updateTelegramAppById(request);
      if (success) {
        return { success };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch (error) {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: error.message,
        },
      };
    }
  }

  async deleteTelegramAppById(
    request: DeleteTelegramAppByIdRequestDto,
  ): Promise<DeleteTelegramAppByIdResponseDto> {
    try {
      const success = await this.database.deleteTelegramAppById(request);
      if (success) {
        await this.auditLog.recordAction({
          actorPlatform: 'api-gateway',
          action: 'TelegramAppDelete',
          resourceType: 'TelegramApp',
          resourceId: request.id,
          telegramAppId: request.id,
        });
        return { success };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch (error) {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: error.message,
        },
      };
    }
    // const { id } = input;
    // const output = await this.database.deleteTelegramAppById(input);
    // if (output) {
    //   return { ...output };
    // }
    // return { id };
  }

  async getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountRequestDto,
  ): Promise<GetTelegramAppsByAccountResponseDto> {
    try {
      const apps = await this.database.getTelegramAppsByAccount(request);
      if (apps) {
        return { success: { apps } };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async getTelegramAppsCountByAccount(
    request: GetTelegramAppsCountByAccountRequestDto,
  ): Promise<GetTelegramAppsCountByAccountResponseDto> {
    try {
      const { count } =
        await this.database.getTelegramAppsCountByAccount(request);
      // count=0 is a valid answer (new organization), not an error.
      return { success: { count: count ?? 0 } };
    } catch {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async sendCodeByAppId(
    input: SendCodeByIdRequestDto,
  ): Promise<SendCodeByIdResponseDto> {
    try {
      const { id, organizationId } = input;
      const app = await this.database.getTelegramAppById({
        id,
        organizationId,
      });
      if (!app) {
        return {
          error: {
            message: '',
            code: TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
          },
        };
      }

      await this.authQueue.add(
        'sendCode',
        {
          id: input.id,
          ...app,
        },
        {
          timeout: 30000,
          jobId: authJobId('sendCode', input.id),
          removeOnComplete: true,
        },
      );

      return { success: { sent: true } };
    } catch (error) {
      return {
        error: {
          message: error.message,
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async verifyCodeByAppId(
    input: VerifyCodeByIdRequestDto,
  ): Promise<VerifyCodeByIdResponseDto> {
    try {
      const { id, code, organizationId } = input;
      const app = await this.database.getTelegramAppById({
        id,
        organizationId,
      });
      if (!app) {
        return {
          error: {
            message: '',
            code: TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
          },
        };
      }
      await this.authQueue.add(
        'verifyCode',
        {
          id,
          code,
        },
        {
          timeout: 30000,
          jobId: authJobId('verifyCode', id, code),
          removeOnComplete: true,
        },
      );
      return { success: { verified: true } };
    } catch (error) {
      return {
        error: {
          message: error.message,
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async getAllTelegramAppIds(
    request: GetAllTelegramAppIdsRequest,
  ): Promise<GetAllTelegramAppIdsResponse> {
    try {
      const appIds = await this.database.getAllTelegramAppIds(request);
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

  /**
   * Manual control over the MTProto connection of an application.
   *
   * - `connected` — connect the client if it is not connected yet;
   * - `disconnected` — close the connection gracefully, the session and the
   *   handlers survive;
   * - `reconnected` — drop the client completely and create a new one, the
   *   new instance starts a fresh update loop.
   */
  async setTelegramAppConnectionState(
    request: SetTelegramAppConnectionStateRequestDto,
  ): Promise<SetTelegramAppConnectionStateResponseDto> {
    try {
      const { id, organizationId, state } = request;
      const app = await this.database.getTelegramAppById({
        id,
        organizationId,
      });
      if (!app) {
        return {
          error: {
            message: '',
            code: TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
          },
        };
      }

      const apiId = parseInt(app.apiId);
      const clientInput = {
        stringSession: app.sessionString,
        apiId,
        apiHash: app.apiHash,
        options: { connectionRetries: 5 },
        appId: id,
      };
      switch (state) {
        case 'connected':
          this.client.getClient(clientInput);
          await this.client.connect(apiId);
          break;
        case 'disconnected':
          await this.client.disconnect(apiId);
          break;
        case 'reconnected':
          await this.client.destroyClient(apiId);
          this.client.getClient(clientInput);
          await this.client.connect(apiId);
          break;
        default:
          return {
            error: {
              message: `Unknown connection state: ${state}`,
              code: TelegramAppServiceErrorCode.UNRECOGNIZED,
            },
          };
      }

      return {
        success: {
          id,
          state,
          connected: this.client.isConnected(apiId),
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
