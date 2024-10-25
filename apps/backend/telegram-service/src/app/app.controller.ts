import { Controller } from '@nestjs/common';
import {
  CreateTelegramAppRequestDto,
  CreateTelegramAppResponseDto,
  GetTelegramAppByIdRequestDto,
  GetTelegramAppByIdResponseDto,
  GetTelegramAppsByAccountRequestDto,
  GetTelegramAppsByAccountResponseDto,
  GetTelegramAppsCountByAccountRequestDto,
  GetTelegramAppsCountByAccountResponseDto,
  SendCodeByIdRequestDto,
  SendCodeByIdResponseDto,
  UpdateTelegramAppByIdRequestDto,
  UpdateTelegramAppByIdResponseDto,
  VerifyCodeByIdRequestDto,
  VerifyCodeByIdResponseDto,
} from './dto';
import {
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdResponse,
  GetAllTelegramAppIdsResponse,
  TelegramAppServiceController,
  TelegramAppServiceControllerMethods,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { TelegramAppService } from './app.service';
import { ConstraintViolationError } from 'edgedb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Controller()
@TelegramAppServiceControllerMethods()
export class TelegramAppController implements TelegramAppServiceController {
  constructor(private readonly telegramAppService: TelegramAppService) {}

  async createTelegramApp(
    request: CreateTelegramAppRequestDto,
  ): Promise<CreateTelegramAppResponseDto> {
    try {
      const success = await this.telegramAppService.createTelegramApp({
        ...request,
        sessionString: '',
        phoneCodeHash: '',
      });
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
          message: '',
        },
      };
    }
  }

  async updateTelegramAppById(
    request: UpdateTelegramAppByIdRequestDto,
  ): Promise<UpdateTelegramAppByIdResponseDto> {
    try {
      const success = await this.telegramAppService.updateTelegramAppById(
        request,
      );
      if (success) {
        return { success };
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

  async deleteTelegramAppById(
    request: DeleteTelegramAppByIdRequest,
  ): Promise<DeleteTelegramAppByIdResponse> {
    try {
      const success = await this.telegramAppService.deleteTelegramAppById(
        request,
      );
      if (success) {
        return { success };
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

  async getTelegramAppById(
    request: GetTelegramAppByIdRequestDto,
  ): Promise<GetTelegramAppByIdResponseDto> {
    const { id } = request;
    try {
      const success = await this.telegramAppService.getTelegramAppById(request);
      if (success) {
        return { success: { id, ...success } };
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

  async getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountRequestDto,
  ): Promise<GetTelegramAppsByAccountResponseDto> {
    try {
      const apps = await this.telegramAppService.getTelegramAppsByAccount(
        request,
      );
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
        await this.telegramAppService.getTelegramAppsCountByAccount(request);
      if (count) {
        return { success: { count } };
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

  async sendCodeById(
    request: SendCodeByIdRequestDto,
  ): Promise<SendCodeByIdResponseDto> {
    try {
      const { sent } = await this.telegramAppService.sendCodeByAppId(request);
      return { success: { sent } };
    } catch {
      return {
        error: {
          message: '',
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async verifyCodeById(
    request: VerifyCodeByIdRequestDto,
  ): Promise<VerifyCodeByIdResponseDto> {
    try {
      const { verified } = await this.telegramAppService.verifyCodeByAppId(
        request,
      );
      return { success: { verified } };
    } catch {
      return {
        error: {
          message: '',
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async getAllTelegramAppIds(): Promise<GetAllTelegramAppIdsResponse> {
    return await this.telegramAppService.getAllTelegramAppIds();
  }
}
