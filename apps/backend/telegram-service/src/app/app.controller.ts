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
  CreateTelegramAppErrorResponse_ErrorCode,
  DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode,
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  EditMessageInChannelByAppIdErrorResponse_ErrorCode,
  EditMessageInChannelByAppIdRequest,
  EditMessageInChannelByAppIdResponse,
  GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode,
  GetAdminedPublicChannelsByAppIdRequest,
  GetAdminedPublicChannelsByAppIdResponse,
  GetChannelInfoErrorResponse_ErrorCode,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelParticipantRequest,
  GetChannelParticipantResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode,
  GetMessageHistoryOfChannelByAppIdRequest,
  GetMessageHistoryOfChannelByAppIdResponse,
  GetTelegramAppByIdErrorResponse_ErrorCode,
  GetTelegramAppsByAccountErrorResponse_ErrorCode,
  InviteToChannelByUsernamesErrorResponse_ErrorCode,
  InviteToChannelByUsernamesRequest,
  InviteToChannelByUsernamesResponse,
  SendMessageInChannelByAppIdErrorResponse_ErrorCode,
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  // SendMessageErrorResponse_SendMessageErrorCode,
  // SendMessageRequest,
  // SendMessageResponse,
  TelegramAppServiceController,
  TelegramAppServiceControllerMethods,
  UpdateTelegramAppByIdErrorResponse_ErrorCode,
} from './app.pb';
import { TelegramAppService } from './app.service';
import {
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
} from '../auth/auth.pb';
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
    try {
      return await this.telegramAppService.getAdminedPublicChannelsByAppId(
        request,
      );
    } catch {
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async sendMessageInChannelByAppId(
    request: SendMessageInChannelByAppIdRequest,
  ): Promise<SendMessageInChannelByAppIdResponse> {
    try {
      return await this.telegramAppService.sendMessageToChannelsByAppId(
        request,
      );
    } catch (err) {
      console.log(err);
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: SendMessageInChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async getMessageHistoryOfChannelByAppId(
    request: GetMessageHistoryOfChannelByAppIdRequest,
  ): Promise<GetMessageHistoryOfChannelByAppIdResponse> {
    try {
      return await this.telegramAppService.getMessageHistoryOfChannelByAppId(
        request,
      );
    } catch (err) {
      console.log(err);
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdResponse> {
    try {
      return await this.telegramAppService.deleteMessagesFromChannelByAppId(
        request,
      );
    } catch (err) {
      console.log(err);
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }
  async editMessageInChannelByAppId(
    request: EditMessageInChannelByAppIdRequest,
  ): Promise<EditMessageInChannelByAppIdResponse> {
    try {
      return await this.telegramAppService.editMessageToChannelsByAppId(
        request,
      );
    } catch (err) {
      console.log(err);
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: EditMessageInChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async inviteToChannelByUsernames(
    request: InviteToChannelByUsernamesRequest,
  ): Promise<InviteToChannelByUsernamesResponse> {
    try {
      return await this.telegramAppService.inviteToChannelByUsernames(request);
    } catch (err) {
      console.log(err);
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: InviteToChannelByUsernamesErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async getChannelInfo(
    request: GetChannelInfoRequest,
  ): Promise<GetChannelInfoResponse> {
    try {
      return await this.telegramAppService.getChannelInfo(request);
    } catch (err) {
      console.log(err);
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: GetChannelInfoErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async getChannelParticipant(
    request: GetChannelParticipantRequest,
  ): Promise<GetChannelParticipantResponse> {
    return await this.telegramAppService.getChannelParticipant(request);
  }
}
