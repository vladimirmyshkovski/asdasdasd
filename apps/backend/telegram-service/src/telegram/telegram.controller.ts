import { Controller } from '@nestjs/common';
import {
  TelegramAppService,
  TelegramAppServiceControllerMethods,
} from '../app';
import { TelegramService } from './telegram.service';
import {
  DeleteMessageByChannelIdRequest,
  DeleteMessageByChannelIdResponse,
  SendMessageByChannelIdRequest,
  SendMessageByChannelIdResponse,
  UpdateMessageByChannelIdRequest,
  UpdateMessageByChannelIdResponse,
} from './telegram.pb';

@Controller()
@TelegramAppServiceControllerMethods()
export class TelegramAppController {
  constructor(
    private readonly telegramAppService: TelegramAppService,
    private readonly telegramService: TelegramService,
  ) {}
  /*
  async sendCode(request: SendCodeRequest): Promise<SendCodeResponse> {
    const success = await this.telegramAppService.sendCode(request);
    return { success };
  }

  async signIn(request: SignInRequestDto): Promise<SignInResponseDto> {
    console.log(request);
    this.telegramService.signIn(request);
    return { success: { passwordRequired: false } };
  }

  async signInWithPassword(
    request: SignInWithPasswordRequest,
  ): Promise<SignInWithPasswordResponse> {
    return { success: { authenticated: false } };
  }

  async getAdminedPublicChannels(
    request: GetAdminedPublicChannelsRequestDto,
  ): Promise<GetAdminedPublicChannelsResponseDto> {
    const success = await this.telegramService.getAdminedPublicChannels(
      request,
    );
    console.log('success.channes', success.channels);
    if (success) {
      return { success };
    } else {
      return {
        error: {
          code: GetAdminedPublicChannelsErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }
  */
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
}
