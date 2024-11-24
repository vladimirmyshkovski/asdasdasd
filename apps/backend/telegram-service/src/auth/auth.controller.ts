import { Controller } from '@nestjs/common';
import {
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  SendCodeByAppIdRequest,
  SendCodeByAppIdResponse,
  TelegramAuthServiceController,
  TelegramAuthServiceControllerMethods,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
  VerifyCodeByAppIdRequest,
  VerifyCodeByAppIdResponse,
} from '@kvads/proto/dist/target/telegram/auth.pb';
import { TelegramAuthService } from './auth.service';
import {
  SendCodeByAppIdRequestDto,
  SendCodeByAppIdResponseDto,
  VerifyCodeByAppIdRequestDto,
  VerifyCodeByAppIdResponseDto,
} from './dto';

@Controller()
@TelegramAuthServiceControllerMethods()
export class TelegramAuthController implements TelegramAuthServiceController {
  constructor(private readonly telegramAuthService: TelegramAuthService) {}

  async sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> {
    return await this.telegramAuthService.sendCodeByAppId(request);
  }

  async verifyCodeByAppId(
    request: VerifyCodeByAppIdRequest,
  ): Promise<VerifyCodeByAppIdResponse> {
    return await this.telegramAuthService.verifyCodeByAppId(request);
  }
}
