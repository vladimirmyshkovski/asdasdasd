import { Controller } from '@nestjs/common';
import {
  CreateTelegramAppRequestDto,
  CreateTelegramAppResponseDto,
  GetTelegramAppByIdRequestDto,
  GetTelegramAppByIdResponseDto,
  GetTelegramAppsByAccountRequestDto,
  GetTelegramAppsByAccountResponseDto,
  SendCodeByAppIdRequestDto,
  SendCodeByAppIdResponseDto,
  UpdateTelegramAppByIdRequestDto,
  UpdateTelegramAppByIdResponseDto,
  VerifyCodeByAppIdRequestDto,
  VerifyCodeByAppIdResponseDto,
} from './dto';
import {
  CheckFileLoadingProgressRequest,
  CheckFileLoadingProgressResponse,
  CreateTelegramAppErrorResponse_ErrorCode,
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  EditMessageInChannelByAppIdRequest,
  EditMessageInChannelByAppIdResponse,
  GetAdminedPublicChannelsByAppIdRequest,
  GetAdminedPublicChannelsByAppIdResponse,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelParticipantRequest,
  GetChannelParticipantResponse,
  GetMessageHistoryOfChannelByAppIdRequest,
  GetMessageHistoryOfChannelByAppIdResponse,
  GetTelegramAppByIdErrorResponse_ErrorCode,
  GetTelegramAppsByAccountErrorResponse_ErrorCode,
  InviteToChannelByUsernamesRequest,
  InviteToChannelByUsernamesResponse,
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  TelegramAppServiceController,
  TelegramAppServiceControllerMethods,
  UpdateTelegramAppByIdErrorResponse_ErrorCode,
} from './app.pb';
import { TelegramAppService } from './app.service';
import {
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
} from '../auth/auth.pb';
import { getVideoPreview, saveFileData } from '../common/utils';
import { Observable } from 'rxjs';

@Controller()
@TelegramAppServiceControllerMethods()
export class TelegramAppController implements TelegramAppServiceController {
  constructor(private readonly telegramAppService: TelegramAppService) {}

  async createTelegramApp(
    request: CreateTelegramAppRequestDto,
  ): Promise<CreateTelegramAppResponseDto> {
    try {
      console.log('request', request);
      const success = await this.telegramAppService.createTelegramApp({
        ...request,
        apiId: Number(request.apiId),
        sessionString: '',
        phoneCodeHash: '',
      });
      console.log('success', success);
      if (success) {
        return { success };
      }

      return {
        error: {
          code: CreateTelegramAppErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch (error) {
      console.error('error', error);
      return {
        error: {
          code: CreateTelegramAppErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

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

  async getTelegramAppById(
    request: GetTelegramAppByIdRequestDto,
  ): Promise<GetTelegramAppByIdResponseDto> {
    const { id } = request;
    try {
      const success = await this.telegramAppService.getTelegramAppById(request);
      if (success) {
        return { success: { id, ...success } };
      }

      return {
        error: {
          code: GetTelegramAppByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: GetTelegramAppByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountRequestDto,
  ): Promise<GetTelegramAppsByAccountResponseDto> {
    try {
      const apps = await this.telegramAppService.getTelegramAppsByAccount(
        request,
      );
      if (apps) {
        return { success: { apps } };
      }

      return {
        error: {
          code: GetTelegramAppsByAccountErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: GetTelegramAppsByAccountErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async sendCodeByAppId(
    request: SendCodeByAppIdRequestDto,
  ): Promise<SendCodeByAppIdResponseDto> {
    try {
      console.log('controller');
      const { sent } = await this.telegramAppService.sendCodeByAppId(request);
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
      const { verified } = await this.telegramAppService.verifyCodeByAppId(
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

  async getAdminedPublicChannelsByAppId(
    request: GetAdminedPublicChannelsByAppIdRequest,
  ): Promise<GetAdminedPublicChannelsByAppIdResponse> {
    return await this.telegramAppService.getAdminedPublicChannelsByAppId(
      request,
    );
  }

  async sendMessageInChannelByAppId(
    request: SendMessageInChannelByAppIdRequest,
  ): Promise<SendMessageInChannelByAppIdResponse> {
    return await this.telegramAppService.sendMessageToChannelsByAppId(request);
  }

  async getMessageHistoryOfChannelByAppId(
    request: GetMessageHistoryOfChannelByAppIdRequest,
  ): Promise<GetMessageHistoryOfChannelByAppIdResponse> {
    return await this.telegramAppService.getMessageHistoryOfChannelByAppId(
      request,
    );
  }

  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdResponse> {
    return await this.telegramAppService.deleteMessagesFromChannelByAppId(
      request,
    );
  }
  async editMessageInChannelByAppId(
    request: EditMessageInChannelByAppIdRequest,
  ): Promise<EditMessageInChannelByAppIdResponse> {
    return await this.telegramAppService.editMessageToChannelsByAppId(request);
  }

  async inviteToChannelByUsernames(
    request: InviteToChannelByUsernamesRequest,
  ): Promise<InviteToChannelByUsernamesResponse> {
    return await this.telegramAppService.inviteToChannelByUsernames(request);
  }

  async getChannelInfo(
    request: GetChannelInfoRequest,
  ): Promise<GetChannelInfoResponse> {
    return await this.telegramAppService.getChannelInfo(request);
  }

  async getChannelParticipant(
    request: GetChannelParticipantRequest,
  ): Promise<GetChannelParticipantResponse> {
    // try {
    //   await new SimpleThumbnail().generate(
    //     'https://ws-cdn-video.rule34.xxx//images/6624/dc1eea34bcb311d5cddb6413edba81c1.mp4',
    //     'src/app/files/photos/test_thumb.png',
    //     '250x?',
    //     {},
    //   );
    //   // do something with the image generated in your root dir
    //   console.log('Done!');
    // } catch (err) {
    //   console.error(err);
    // }

    return await this.telegramAppService.getChannelParticipant(request);
  }

  async checkFileLoadingProgress(
    request: CheckFileLoadingProgressRequest,
  ): Promise<CheckFileLoadingProgressResponse> {
    return this.telegramAppService.checkFileLoadingProgress(request.url);
  }
}
