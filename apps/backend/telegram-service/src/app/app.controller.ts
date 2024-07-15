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
  RestoreMessagesByPostIdRequest,
  RestoreMessagesByPostIdResponse,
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
import {
  downloadAllFileData,
  getAllFileData,
  getVideoPreview,
  saveFileData,
} from '../common/utils';
import { Observable } from 'rxjs';
import SimpleThumbnail from 'simple-thumbnail-ts';
import * as http from 'https'; // or 'https' for https:// URLs
import * as stream from 'stream';
import { WritableBufferStream } from '@myrotvorets/buffer-stream/dist/lib/writablebufferstream';
import { MinioClientService } from '@kvads/minio-client-module';
import { FileMetadata } from './dto/sendMedia.dto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const getMediaDimensions = require('get-media-dimensions');

@Controller()
@TelegramAppServiceControllerMethods()
export class TelegramAppController implements TelegramAppServiceController {
  constructor(
    private readonly telegramAppService: TelegramAppService,
    private readonly minio: MinioClientService,
  ) {}

  async createTelegramApp(
    request: CreateTelegramAppRequestDto,
  ): Promise<CreateTelegramAppResponseDto> {
    try {
      const success = await this.telegramAppService.createTelegramApp({
        ...request,
        sessionString: '',
        phoneCodeHash: '',
      });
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
    // saveFileData(
    //   await getAllFileData('http://localhost:9000/bucket/blat.mp4'),
    //   'src/app/files/videos/blat_copy.mp4',
    // );

    // const res = await this.minio.presignedGetObject({
    //   account: '',
    //   bucketName: 'bucket',
    //   objectName: 'blat.mp4',
    // });

    // try {
    //   // const fmd = await FileMetadata.fromUrl(
    //   //   'http://localhost:9000/bucket/blat.mp4',
    //   // );
    //   console.log(res);
    // } catch (err) {
    //   console.log(err);
    // }

    return await this.telegramAppService.getChannelParticipant(request);
  }

  async checkFileLoadingProgress(
    request: CheckFileLoadingProgressRequest,
  ): Promise<CheckFileLoadingProgressResponse> {
    return this.telegramAppService.checkFileLoadingProgress(request.url);
  }

  async restoreMessagesByPostId(
    request: RestoreMessagesByPostIdRequest,
  ): Promise<RestoreMessagesByPostIdResponse> {
    throw new Error('restoreMessagesByPostId not implemented');
  }
}
