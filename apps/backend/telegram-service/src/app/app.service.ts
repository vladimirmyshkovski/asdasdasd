import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { TelegramClient } from 'telegram';
import {
  CreateTelegramAppInputDto,
  CreateTelegramAppOutputDto,
  GetTelegramAppByIdInputDto,
  GetTelegramAppByIdOutputDto,
  GetTelegramAppsByAccountIntputDto,
  GetTelegramAppsByAccountOutputDto,
  SendCodeByAppIdInputDto,
  SendCodeByAppIdOutputDto,
  UpdateTelegramAppByIdInputDto,
  UpdateTelegramAppByIdOutputDto,
  VerifyCodeByAppIdInputDto,
  VerifyCodeByAppIdOutputDto,
} from './dto';
import {
  TelegramAppDatabaseProvider,
  TelegramClientProvider,
} from './provider';
import { logger } from './app.logger';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { message } from 'telegram/client';
import {
  GetAdminedPublicChannelByAppIdSuccessResponseDto,
  GetAdminedPublicChannelsByAppIdInputDto,
  GetAdminedPublicChannelsByAppIdOutputDto,
} from './dto/getAdminedPublicChannelsByAppId.dto';
import {
  DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode,
  EditMessageInChannelByAppIdErrorResponse_ErrorCode,
  GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode,
  GetChannelInfoErrorResponse_ErrorCode,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode,
  InviteToChannelByUsernamesErrorResponse_ErrorCode,
  InviteToChannelByUsernamesRequest,
  InviteToChannelByUsernamesResponse,
  SendMessageInChannelByAppIdErrorResponse_ErrorCode,
} from './app.pb';
import { TelegramChannelService } from '../channel/channel.service';
import {
  SendMessageInChannelByAppIdRequestDto,
  SendMessageInChannelByAppIdResponseDto,
} from './dto/sendMessageToChannelsByAppId.dto';
import bigInt = require('big-integer');
import {
  GetMessageHistoryOfChannelByAppIdRequestDto,
  GetMessageHistoryOfChannelByAppIdResponseDto,
  GetMessageHistoryOfChannelByAppIdSuccessResponseDto,
} from './dto/getMessageHistoryOfChannelByAppId.dto';
import {
  DeleteMessagesFromChannelByAppIdErrorResponseDto,
  DeleteMessagesFromChannelByAppIdRequestDto,
  DeleteMessagesFromChannelByAppIdResponseDto,
} from './dto/deleteMessagesFromChannelByAppId.dto';
import {
  EditMessageInChannelByAppIdRequestDto,
  EditMessageInChannelByAppIdResponseDto,
} from './dto/editMessageInChannelByAppId.dto';
import { ConstraintViolationError } from 'edgedb/dist/errors';
import { GetChannelInfoOutputDto } from './dto/getChannelInfo.dto';
//import bigInt from 'big-integer';

@Injectable()
export class TelegramAppService {
  private readonly logger: LoggerService = logger;
  constructor(
    @InjectQueue('telegram:auth') private authQueue: Queue,
    private readonly appDatabase: TelegramAppDatabaseProvider,

    public readonly client: TelegramClientProvider,
    private readonly database: TelegramAppDatabaseProvider,
    private readonly channelService: TelegramChannelService,
  ) {}

  async createTelegramApp(
    input: CreateTelegramAppInputDto,
  ): Promise<CreateTelegramAppOutputDto> {
    return await this.database.createTelegramApp(input);
  }

  async getTelegramAppById(
    input: GetTelegramAppByIdInputDto,
  ): Promise<GetTelegramAppByIdOutputDto | null> {
    return await this.database.getTelegramAppById(input);
  }

  async updateTelegramAppById(
    input: UpdateTelegramAppByIdInputDto,
  ): Promise<UpdateTelegramAppByIdOutputDto> {
    const { id } = input;
    const output = await this.database.updateTelegramAppById(input);
    if (output) {
      return { ...output };
    }
    return { id };
  }

  async getTelegramAppsByAccount(
    input: GetTelegramAppsByAccountIntputDto,
  ): Promise<GetTelegramAppsByAccountOutputDto[]> {
    return await this.database.getTelegramAppsByAccount(input);
  }

  async sendCodeByAppId(
    input: SendCodeByAppIdInputDto,
  ): Promise<SendCodeByAppIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.appDatabase.getTelegramAppById({ id });
      if (!app) {
        return { sent: false };
      }

      console.log('servce');
      const job = await this.authQueue.add('sendCode', {
        id: input.id,
        ...app,
      });

      /*
      this.authQueue.on('completed', function (result: { id: string }) {
        console.log('result', result);
        if (result.id === job.id) {
          return result;
        }
      });
      const finished = await job.finished();
      console.log('finished', finished);
      */
      console.log('sendCode job', job);
      return { sent: true };
    } catch (error) {
      console.error('error', error);
      return { sent: false };
    }
  }

  async verifyCodeByAppId(
    input: VerifyCodeByAppIdInputDto,
  ): Promise<VerifyCodeByAppIdOutputDto> {
    try {
      const { id, code } = input;
      const app = await this.appDatabase.getTelegramAppById({ id });
      if (!app) {
        return { verified: false };
      }
      const job = await this.authQueue.add('verifyCode', {
        id,
        code,
      });
      console.log('verify job', job);
      return { verified: true };
    } catch (error) {
      console.error('error', error);
      return { verified: false };
    }
  }

  async getAdminedPublicChannelsByAppId(
    input: GetAdminedPublicChannelsByAppIdInputDto,
  ): Promise<GetAdminedPublicChannelsByAppIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.appDatabase.getTelegramAppById({ id });
      if (!app) {
        throw new Error('app does not exists');
      }
      const { sessionString, apiId, apiHash } = app;
      const client = await this.client.getClient({
        stringSession: sessionString,
        apiId,
        apiHash,
        options: {
          connectionRetries: 5,
        },
      });

      let channels: any;
      try {
        await this.client.connect(client);
        channels = await this.client.getAdminedPublicChannels({
          ...input,
          client,
        });
      } finally {
        await this.client.disconnect(client);
      }

      //console.log('channels', channels);

      // try {
      //   await this.saveAdminedPublicChannelsByAppId(id, channels);
      // } catch (e) {
      //   console.log(e.message);
      // }

      return {
        success: {
          channels,
        },
      };
    } catch (error) {
      console.error('error', error);
      return {
        error: {
          code: GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode.CHANNELS_NOT_EXISTS,
          message: 'CHANNELS_NOT_EXISTS',
        },
      };
    }
  }

  // async saveAdminedPublicChannelsByAppId(
  //   account: string,
  //   channels: GetAdminedPublicChannelByAppIdSuccessResponseDto[],
  // ) {
  //   for (const channel of channels) {
  //     await this.channelService.createTelegramChannel({
  //       channels: [
  //         {
  //           account,
  //           username: channel.username,
  //           raw: '',
  //           selected: false,
  //           channelId: channel.channelId,
  //           accessHash: channel.accessHash,
  //         },
  //       ],
  //     });
  //   }
  // }

  async sendMessageToChannelsByAppId(
    messageInput: SendMessageInChannelByAppIdRequestDto,
  ): Promise<SendMessageInChannelByAppIdResponseDto> {
    const { appId } = messageInput;
    const app = await this.appDatabase.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
    }
    const { sessionString, apiId, apiHash } = app;
    const client = await this.client.getClient({
      stringSession: sessionString,
      apiId,
      apiHash,
      options: {
        connectionRetries: 5,
      },
    });
    const channel = await this.channelService.getTelegramChannelById({
      id: messageInput.channelId,
    });

    if (!channel.success) {
      return {
        error: {
          code: SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash } = channel.success;

    try {
      await this.client.connect(client);
      await this.client.sendMessageInChannelByAppId({
        client,
        message: messageInput.message,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
      });
    } finally {
      await this.client.disconnect(client);
    }

    //console.log(result);
    return {
      success: {
        channelId: messageInput.channelId,
        appId: messageInput.appId,
      },
    };
  }

  async getMessageHistoryOfChannelByAppId(
    getMessagesInput: GetMessageHistoryOfChannelByAppIdRequestDto,
  ): Promise<GetMessageHistoryOfChannelByAppIdResponseDto> {
    const { appId } = getMessagesInput;
    const app = await this.appDatabase.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
    }
    const { sessionString, apiId, apiHash } = app;
    const client = await this.client.getClient({
      stringSession: sessionString,
      apiId,
      apiHash,
      options: {
        connectionRetries: 5,
      },
    });
    const channel = await this.channelService.getTelegramChannelById({
      id: getMessagesInput.channelId,
    });

    if (!channel.success) {
      return {
        error: {
          code: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash } = channel.success;
    let result: GetMessageHistoryOfChannelByAppIdSuccessResponseDto[];
    try {
      await this.client.connect(client);
      result = await this.client.getMessagesHistoryOfChannelByAppId({
        client,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
        offset: getMessagesInput.offset,
        limit: getMessagesInput.limit,
      });
    } finally {
      await this.client.disconnect(client);
    }

    return {
      success: {
        messages: result,
      },
    };
  }

  async deleteMessagesFromChannelByAppId(
    deleteMessagesInput: DeleteMessagesFromChannelByAppIdRequestDto,
  ): Promise<DeleteMessagesFromChannelByAppIdResponseDto> {
    const { appId } = deleteMessagesInput;
    const app = await this.appDatabase.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
    }
    const { sessionString, apiId, apiHash } = app;
    const client = await this.client.getClient({
      stringSession: sessionString,
      apiId,
      apiHash,
      options: {
        connectionRetries: 5,
      },
    });
    const channel = await this.channelService.getTelegramChannelById({
      id: deleteMessagesInput.channelId,
    });

    if (!channel.success) {
      return {
        error: {
          code: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    let result;
    const { channelId, accessHash } = channel.success;
    try {
      await this.client.connect(client);
      result = await this.client.deleteMessagesFromChannelByAppId({
        client,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
        messageIds: deleteMessagesInput.messageIds,
      });
    } finally {
      await this.client.disconnect(client);
    }

    return {
      success: {
        deletedAmount: result,
      },
    };
  }

  async editMessageToChannelsByAppId(
    newMessageInput: EditMessageInChannelByAppIdRequestDto,
  ): Promise<EditMessageInChannelByAppIdResponseDto> {
    const { appId } = newMessageInput;
    const app = await this.appDatabase.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: EditMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
    }
    const { sessionString, apiId, apiHash } = app;
    const client = await this.client.getClient({
      stringSession: sessionString,
      apiId,
      apiHash,
      options: {
        connectionRetries: 5,
      },
    });
    const channel = await this.channelService.getTelegramChannelById({
      id: newMessageInput.channelId,
    });

    if (!channel.success) {
      return {
        error: {
          code: EditMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash } = channel.success;

    try {
      await this.client.connect(client);
      await this.client.editMessageInChannelByAppId({
        client,
        messageId: newMessageInput.messageId,
        newMaeesge: newMessageInput.newMessage,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
      });
    } catch (e) {
      if (e.errorMessage === 'MESSAGE_ID_INVALID') {
        return {
          error: {
            code: EditMessageInChannelByAppIdErrorResponse_ErrorCode.MESSAGE_IS_NOT_EXISTS,
            message: 'MESSAGE_IS_NOT_EXISTS',
          },
        };
      }
    } finally {
      await this.client.disconnect(client);
    }
    //console.log(result);
    return {
      success: {
        channelId: newMessageInput.channelId,
        appId: newMessageInput.appId,
      },
    };
  }

  async inviteToChannelByUsernames(
    inviteInput: InviteToChannelByUsernamesRequest,
  ): Promise<InviteToChannelByUsernamesResponse> {
    const { appId } = inviteInput;
    const app = await this.appDatabase.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: InviteToChannelByUsernamesErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
    }
    const { sessionString, apiId, apiHash } = app;
    const client = await this.client.getClient({
      stringSession: sessionString,
      apiId,
      apiHash,
      options: {
        connectionRetries: 5,
      },
    });
    const channel = await this.channelService.getTelegramChannelById({
      id: inviteInput.channelId,
    });

    if (!channel.success) {
      return {
        error: {
          code: InviteToChannelByUsernamesErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash } = channel.success;

    try {
      await this.client.connect(client);
      await this.client.inviteToChannelByUsernames({
        client,
        usernames: inviteInput.usernames,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
      });
    } catch (e) {
      if (e.errorMessage === 'USERNAME_INVALID') {
        return {
          error: {
            code: InviteToChannelByUsernamesErrorResponse_ErrorCode.USER_IS_NOT_EXISTS,
            message: 'USER_IS_NOT_EXISTS',
          },
        };
      }
    } finally {
      await this.client.disconnect(client);
    }

    return {
      success: {
        channelId: inviteInput.channelId,
        appId: inviteInput.appId,
      },
    };
  }

  async getChannelInfo(
    getMessagesInput: GetChannelInfoRequest,
  ): Promise<GetChannelInfoResponse> {
    const { appId } = getMessagesInput;
    const app = await this.appDatabase.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: GetChannelInfoErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
    }
    const { sessionString, apiId, apiHash } = app;
    const client = await this.client.getClient({
      stringSession: sessionString,
      apiId,
      apiHash,
      options: {
        connectionRetries: 5,
      },
    });
    const channel = await this.channelService.getTelegramChannelById({
      id: getMessagesInput.channelId,
    });

    if (!channel.success) {
      return {
        error: {
          code: GetChannelInfoErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash } = channel.success;
    let result: GetChannelInfoOutputDto;
    try {
      await this.client.connect(client);
      result = await this.client.getChannelInfo({
        client,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
      });
    } finally {
      await this.client.disconnect(client);
    }

    return {
      success: result,
    };
  }
}
