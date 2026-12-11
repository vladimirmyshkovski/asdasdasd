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
  TELEGRAM_AUTH_SERVICE_NAME,
  TelegramAuthServiceController,
} from '@proto/telegram/auth.pb';
import { VerifyCodeByAppIdInputDto, VerifyCodeByAppIdOutputDto } from './dtos';
import { SendCodeByAppIdInputDto, SendCodeByAppIdOutputDto } from './dtos';
import { logger } from './auth.logger';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { getTelegramServiceError } from '../telegram-error.helper';

@Logger()
@Injectable()
export class TelegramAuthService implements OnModuleInit {
  private telegramAuthGRPCService: TelegramAuthServiceController;
  private logger: CommonLogger | ConsoleLogger = logger;

  constructor(
    @Inject(TELEGRAM_AUTH_SERVICE_NAME) private telegramAuthClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.telegramAuthGRPCService =
      this.telegramAuthClient.getService<TelegramAuthServiceController>(
        TELEGRAM_AUTH_SERVICE_NAME,
      );
  }

  async sendCodeByAppId(
    request: SendCodeByAppIdInputDto,
  ): Promise<SendCodeByAppIdOutputDto> {
    const response =
      await this.telegramAuthGRPCService.sendCodeByAppId(request);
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
      await this.telegramAuthGRPCService.verifyCodeByAppId(request);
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
