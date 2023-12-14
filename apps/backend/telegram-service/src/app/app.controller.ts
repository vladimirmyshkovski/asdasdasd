import { Controller } from '@nestjs/common';
import {
  UpdateTelegramAppByIdRequestDto,
  UpdateTelegramAppByIdResponseDto,
} from './dtos';
import {
  SendCodeByAppIdRequest,
  SendCodeByAppIdResponse,
  SignInByAppIdRequest,
  SignInByAppIdResponse,
  SignInWithPasswordByAppIdRequest,
  SignInWithPasswordByAppIdResponse,
  TelegramAppServiceControllerMethods,
  UpdateTelegramAppByIdErrorResponse_ErrorCode,
} from './app.pb';
import { TelegramAppService } from './app.service';

@Controller()
export class TelegramAppController {
  constructor(private readonly telegramAppService: TelegramAppService) {}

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
          code: UpdateTelegramAppByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: UpdateTelegramAppByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> {
    return {};
  }

  async signInByAppId(
    request: SignInByAppIdRequest,
  ): Promise<SignInByAppIdResponse> {
    return {};
  }

  async signInWithPasswordByAppId(
    request: SignInWithPasswordByAppIdRequest,
  ): Promise<SignInWithPasswordByAppIdResponse> {
    return {};
  }

  /*
  async sendMessage(
    request: SendMessageByChannelIdRequest,
  ): Promise<SendMessageByChannelIdResponse> {
    return { success: { id: '' }, error: { code: 0, message: '' } };
  }

  async deleteMessage(
    request: DeleteMessageByChannelIdRequest,
  ): Promise<DeleteMessageByChannelIdResponse> {
    return { success: { id: '' }, error: { code: 0, message: '' } };
  }

  async updateMessageByChannelId(
    request: UpdateMessageByChannelIdRequest,
  ): Promise<UpdateMessageByChannelIdResponse> {
    return { success: { id: '' }, error: { code: 0, message: '' } };
  }
  */
}
