import { Controller } from '@nestjs/common';
import {
  CreateTelegramAppRequestDto,
  CreateTelegramAppResponseDto,
  FileRequestDto,
  GetTelegramAppByIdRequestDto,
  GetTelegramAppByIdResponseDto,
  GetTelegramAppsByAccountRequestDto,
  GetTelegramAppsByAccountResponseDto,
  GetTelegramAppsCountByAccountRequestDto,
  GetTelegramAppsCountByAccountResponseDto,
  SendCodeByIdRequestDto,
  SendCodeByIdResponseDto,
  SendMessageInChannelByAppIdRequestDto,
  UpdateTelegramAppByIdRequestDto,
  UpdateTelegramAppByIdResponseDto,
  VerifyCodeByIdRequestDto,
  VerifyCodeByIdResponseDto,
} from './dto';
import {
  CheckFileLoadingProgressRequest,
  CheckFileLoadingProgressResponse,
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdResponse,
  EditMessageInChannelByAppIdRequest,
  EditMessageInChannelByAppIdResponse,
  // GetAdminedPublicChannelsByIdRequest,
  // GetAdminedPublicChannelsByIdResponse,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelParticipantRequest,
  GetChannelParticipantResponse,
  GetMessageHistoryOfChannelByAppIdRequest,
  GetMessageHistoryOfChannelByAppIdResponse,
  InviteToChannelByUsernamesRequest,
  InviteToChannelByUsernamesResponse,
  // SendMessageInChannelByAppIdRequest,
  // SendMessageInChannelByAppIdResponse,
  TelegramAppServiceController,
  TelegramAppServiceControllerMethods,
  TelegramAppServiceErrorCode,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { TelegramAppService } from './app.service';
import { MinioClientService } from '@kvads/minio-client-module';
import { ConstraintViolationError } from 'edgedb';
import { UpdatePostByIdRequestDto } from './dto/updatePostById.dto';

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
    console.log('request in createTelegramApp', request);
    try {
      const success = await this.telegramAppService.createTelegramApp({
        ...request,
        sessionString: '',
        phoneCodeHash: '',
      });
      console.log('success in createTelegramApp', success);
      if (success) {
        return { success };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch (error) {
      console.error('error', error);
      console.error('error.stack', error.stack);
      console.error('error.message', error.message);
      if (error instanceof ConstraintViolationError) {
        if (error.stack?.includes(`apiId violates exclusivity constraint`)) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
              message: error.message,
            },
          };
        } else if (
          error.stack?.includes(`apiHash violates exclusivity constraint`)
        ) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
              message: error.message,
            },
          };
        } else if (
          error.stack?.includes(`phoneNumber violates exclusivity constraint`)
        ) {
          return {
            error: {
              code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
              message: error.message,
            },
          };
        } else {
          return {
            error: {
              code: TelegramAppServiceErrorCode.UNRECOGNIZED,
              message: error.message,
            },
          };
        }
      }
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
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
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async deleteTelegramAppById(
    request: DeleteTelegramAppByIdRequest,
  ): Promise<DeleteTelegramAppByIdResponse> {
    try {
      const success = await this.telegramAppService.deleteTelegramAppById(
        request,
      );
      if (success) {
        return { success };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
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
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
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
      console.log('apps', apps);
      if (apps) {
        return { success: { apps } };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      console.log('error');
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async getTelegramAppsCountByAccount(
    request: GetTelegramAppsCountByAccountRequestDto,
  ): Promise<GetTelegramAppsCountByAccountResponseDto> {
    try {
      const { count } =
        await this.telegramAppService.getTelegramAppsCountByAccount(request);
      if (count) {
        return { success: { count } };
      }

      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    } catch {
      console.log('error');
      return {
        error: {
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async sendCodeById(
    request: SendCodeByIdRequestDto,
  ): Promise<SendCodeByIdResponseDto> {
    try {
      const { sent } = await this.telegramAppService.sendCodeByAppId(request);
      return { success: { sent } };
    } catch {
      return {
        error: {
          message: '',
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async verifyCodeById(
    request: VerifyCodeByIdRequestDto,
  ): Promise<VerifyCodeByIdResponseDto> {
    try {
      console.log('request in verifyCodeByAppId in TelegramService', request);
      const { verified } = await this.telegramAppService.verifyCodeByAppId(
        request,
      );
      return { success: { verified } };
    } catch {
      return {
        error: {
          message: '',
          code: TelegramAppServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  // async getAdminedPublicChannelsById(
  //   request: GetAdminedPublicChannelsByIdRequest,
  // ): Promise<GetAdminedPublicChannelsByIdResponse> {
  //   return await this.telegramAppService.getAdminedPublicChannelsById(request);
  // }

  // async sendMessageInChannelByAppId(
  //   request: SendMessageInChannelByAppIdRequest,
  // ): Promise<SendMessageInChannelByAppIdResponse> {
  //   return await this.telegramAppService.sendMessageToChannelsByAppId(
  //     new SendMessageInChannelByAppIdRequestDto(request),
  //   );
  // }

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
    return await this.telegramAppService.editMessageInChannelsByAppId(request);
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

  async updatePostById(
    request: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> {
    return await this.telegramAppService.updatePostById(
      new UpdatePostByIdRequestDto(request),
    );
  }

  async checkFileLoadingProgress(
    request: CheckFileLoadingProgressRequest,
  ): Promise<CheckFileLoadingProgressResponse> {
    return this.telegramAppService.checkFileLoadingProgress(request.url);
  }
}
