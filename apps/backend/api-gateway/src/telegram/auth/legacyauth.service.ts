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
} from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { VerifyCodeByAppIdInputDto, VerifyCodeByAppIdOutputDto } from './dtos';
import { SendCodeByAppIdInputDto, SendCodeByAppIdOutputDto } from './dtos';
import { logger } from './auth.logger';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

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
    const response = await this.telegramLegacyAuthGRPCService.sendCodeByAppId(
      request,
    );
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
      if (success) {
        return { ...success, isCodeViaApp: false, phoneCodeHash: '' };
      }
      throw new Error();
    } else {
      // const { success, error } = response;
      // if (success) {
      //   return { ...success };
      // }
      throw new Error();
    }
  }

  async verifyCodeByAppId(
    request: VerifyCodeByAppIdInputDto,
  ): Promise<VerifyCodeByAppIdOutputDto> {
    const response = await this.telegramLegacyAuthGRPCService.sendCodeByAppId(
      request,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success, verified: success.sent };
      }
      throw new Error();
    } else {
      if ('error' in response) {
      }
      if ('success' in response) {
        return { ...response.success, verified: false };
      }
      throw new Error();
    }
  }
}
