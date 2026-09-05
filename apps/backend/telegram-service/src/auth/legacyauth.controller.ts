import { Controller } from '@nestjs/common';
import {
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  TelegramLegacyAuthServiceController,
  TelegramLegacyAuthServiceControllerMethods,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
} from '@kvads/proto/target/telegram/legacyauth.pb';
import { TelegramAuthService } from './auth.service';
import { TelegramProxy } from '../common/decorators/telegram-proxy.decorator';
import {
  SendCodeByAppIdRequestDto,
  SendCodeByAppIdResponseDto,
  VerifyCodeByAppIdRequestDto,
  VerifyCodeByAppIdResponseDto,
} from './dto';

@Controller()
@TelegramLegacyAuthServiceControllerMethods()
export class TelegramLegacyAuthController implements TelegramLegacyAuthServiceController {
  constructor(private readonly telegramAuthService: TelegramAuthService) {}

  @TelegramProxy()
  async sendCodeByAppId(
    request: SendCodeByAppIdRequestDto,
  ): Promise<SendCodeByAppIdResponseDto> {
    try {
      const sent = await this.telegramAuthService.sendCodeByAppId(request);
      return sent;
    } catch {
      return {
        error: {
          message: '',
          code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  @TelegramProxy()
  async verifyCodeByAppId(
    request: VerifyCodeByAppIdRequestDto,
  ): Promise<VerifyCodeByAppIdResponseDto> {
    try {
      const verified =
        await this.telegramAuthService.verifyCodeByAppId(request);
      return verified;
    } catch {
      return {
        error: {
          message: '',
          code: VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode.UNRECOGNIZED,
        },
      };
    }
  }
}
