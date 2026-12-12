import {
  Logger as CommonLogger,
  ConsoleLogger,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import {
  TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
  TelegramLegacyAuthServiceController,
} from '@proto/telegram/legacyauth.pb';
import { VerifyCodeByAppIdInputDto, VerifyCodeByAppIdOutputDto } from './dtos';
import { SendCodeByAppIdInputDto, SendCodeByAppIdOutputDto } from './dtos';
import { logger } from './auth.logger';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { getTelegramServiceError } from '../telegram-error.helper';

@Logger()
@Injectable()
export class TelegramLegacyAuthService implements OnModuleInit {
  private telegramLegacyAuthGRPCService: TelegramLegacyAuthServiceController;
  private logger: CommonLogger | ConsoleLogger = logger;

  constructor(
    @Inject(TELEGRAM_LEGACY_AUTH_SERVICE_NAME)
    private telegramLegacyAuthClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.telegramLegacyAuthGRPCService =
      this.telegramLegacyAuthClient.getService<TelegramLegacyAuthServiceController>(
        TELEGRAM_LEGACY_AUTH_SERVICE_NAME,
      );
  }

  async sendCodeByAppId(
    request: SendCodeByAppIdInputDto,
  ): Promise<SendCodeByAppIdOutputDto> {
    const response =
      await this.telegramLegacyAuthGRPCService.sendCodeByAppId(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success, isCodeViaApp: false, phoneCodeHash: '' };
      }
      throw getTelegramServiceError(error, 'auth');
    } else {
      throw getTelegramServiceError(response?.error, 'auth');
    }
  }

  async verifyCodeByAppId(
    request: VerifyCodeByAppIdInputDto,
  ): Promise<VerifyCodeByAppIdOutputDto> {
    const response =
      await this.telegramLegacyAuthGRPCService.verifyCodeByAppId(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success, verified: success.verified };
      }
      throw getTelegramServiceError(error, 'auth');
    } else {
      if ('error' in response && response.error) {
        throw getTelegramServiceError(response.error, 'auth');
      }
      if ('success' in response) {
        return { ...response.success, verified: false };
      }
      throw getTelegramServiceError(undefined, 'auth');
    }
  }
}
