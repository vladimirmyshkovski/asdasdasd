import { Controller } from '@nestjs/common';
import {
  SendCodeByAppIdRequest,
  SendCodeByAppIdResponse,
  TelegramAuthServiceController,
  TelegramAuthServiceControllerMethods,
  VerifyCodeByAppIdRequest,
  VerifyCodeByAppIdResponse,
} from '@kvads/proto/target/telegram/auth.pb';
import { TelegramAuthService } from './auth.service';
import { TelegramProxy } from '../common/decorators/telegram-proxy.decorator';
import {} from './dto';

@Controller()
@TelegramAuthServiceControllerMethods()
export class TelegramAuthController implements TelegramAuthServiceController {
  constructor(private readonly telegramAuthService: TelegramAuthService) {}

  @TelegramProxy()
  async sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> {
    return await this.telegramAuthService.sendCodeByAppId(request);
  }

  @TelegramProxy()
  async verifyCodeByAppId(
    request: VerifyCodeByAppIdRequest,
  ): Promise<VerifyCodeByAppIdResponse> {
    return await this.telegramAuthService.verifyCodeByAppId(request);
  }
}
