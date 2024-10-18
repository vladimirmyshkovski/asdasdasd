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
} from '@kvads/proto/dist/target/telegram/auth.pb';
import { VerifyCodeByAppIdInputDto, VerifyCodeByAppIdOutputDto } from './dtos';
import { SendCodeByAppIdInputDto, SendCodeByAppIdOutputDto } from './dtos';
import { logger } from './auth.logger';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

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
    const response = await this.telegramAuthGRPCService.sendCodeByAppId(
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
    console.log('request in verifyCodeByAppId', request);
    const response = await this.telegramAuthGRPCService.sendCodeByAppId(
      request,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      console.log('success in verifyCodeByAppId', success);
      console.log('error in verifyCodeByAppId', error);
      if (success) {
        return { ...success, verified: success.sent };
      }
      throw new Error();
    } else {
      console.log('request in verifyCodeByAppId after else', request);
      if ('error' in response) {
      }
      if ('success' in response) {
        return { ...response.success, verified: false };
      }
      // if (success) {
      //   return { ...success };
      // }
      throw new Error();
    }
  }
}
