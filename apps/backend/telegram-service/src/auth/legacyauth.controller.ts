import { Controller } from '@nestjs/common';
import {
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  TelegramLegacyAuthServiceController,
  TelegramLegacyAuthServiceControllerMethods,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
} from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { TelegramAuthService } from './auth.service';
import {
  SendCodeByAppIdRequestDto,
  SendCodeByAppIdResponseDto,
  VerifyCodeByAppIdRequestDto,
  VerifyCodeByAppIdResponseDto,
} from './dto';

@Controller()
@TelegramLegacyAuthServiceControllerMethods()
export class TelegramLegacyAuthController
  implements TelegramLegacyAuthServiceController
{
  constructor(private readonly telegramAuthService: TelegramAuthService) {}

  async sendCodeByAppId(
    request: SendCodeByAppIdRequestDto,
  ): Promise<SendCodeByAppIdResponseDto> {
    try {
      const { sent } = await this.telegramAuthService.sendCodeByAppId(request);
      return { success: { sent } };
    } catch {
      return {
        error: {
          message: '',
          code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async verifyCodeByAppId(
    request: VerifyCodeByAppIdRequestDto,
  ): Promise<VerifyCodeByAppIdResponseDto> {
    try {
      const { verified } = await this.telegramAuthService.verifyCodeByAppId(
        request,
      );
      return { success: { verified } };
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
