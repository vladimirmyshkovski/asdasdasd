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
  SendFileRequest,
  SendFileResponse,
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
import {
  GetBufferToKreyaString,
  GetFullNameFromPath,
  getAllFileData,
  saveFileData,
} from '../common/utils';
import { FileMetadata } from './dto/sendMedia.dto';
import { fromBlob } from 'image-resize-compress';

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
    return await this.telegramAppService.getChannelParticipant(request);
  }
  async sendFile(request: SendFileRequest): Promise<SendFileResponse> {
    //const data = await getAllFileData('src/app/files/videos/blat.mp4');
    //console.log(GetBufferToKreyaString(data));
    //const size = 13461;
    //const data = [...request.photo.subarray(request.photo.length - size)];
    //path = 'src/app/files/photos/dukov_copy.png';
    //saveFileData(Buffer.from(data), path);

    //const test = await FileMetadata.from('src/app/files/videos/blat.mp4');
    //request.buffer = data;
    //const test = new FileMetadata(Buffer.from(request.buffer), request.name);
    //console.log(test);

    //console.log(GetFullNameFromPath('http://src/app/files/videos/blat.mp4'));
    const response = this.telegramAppService.sendFileToChannelsByAppId({
      channelId: request.channelId,
      appId: request.appId,
      text: request.text,
      name: request.name,
      url: request.url,
    });

    return response;

    // const handleBlob = (blobFile: Blob) => {
    //   console.log(blob.size);
    //   // quality value for webp and jpeg formats.
    //   const quality = 80;
    //   // output width. 0 will keep its original width and 'auto' will calculate its scale from height.
    //   const width = 0;
    //   // output height. 0 will keep its original height and 'auto' will calculate its scale from width.
    //   const height = 0;
    //   // file format: png, jpeg, bmp, gif, webp. If null, original format will be used.
    //   const format = 'webp';

    //   // note only the blobFile argument is required
    //   fromBlob(blobFile, quality, width, height, format).then((blob: Blob) => {
    //     // will output the converted blob file
    //     console.log(blob.size);
    //     // will generate a url to the converted file
    //     //blobToURL(blob).then((url) => console.log(url));
    //   });
    // };

    // const data = await getAllFileData(request.url);
    // const blob: Blob = new Blob([data]);
    // handleBlob(blob);

    // return {
    //   success: {
    //     channelId: request.channelId,
    //   },
    // };
  }
}
