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
import { GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode } from './app.pb';
import { TelegramChannelService } from '../channel/channel.service';
import { SendMessageToChannelsByAppIdDto } from './dto/sendMessageToChannelsByAppId.dto';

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

      const channels: any = await this.client.getAdminedPublicChannels({
        ...input,
        client,
      });

      console.log('channels', channels);

      //this.saveAdminedPublicChannelsByAppId(id, channels);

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

  async saveAdminedPublicChannelsByAppId(
    account: string,
    channels: GetAdminedPublicChannelByAppIdSuccessResponseDto[],
  ) {
    channels.forEach((channel) => {
      this.channelService.createTelegramChannel({
        account,
        username: channel.username,
        raw: '',
        selected: false,
      });
    });
  }

  async sendMessageToChannelsByAppId(
    messageInput: SendMessageToChannelsByAppIdDto,
  ) {
    const { appId } = messageInput;
    const app = await this.appDatabase.getTelegramAppById({ id: appId });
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

    const channel = this.channelService.getTelegramChannelById({
      id: messageInput.channelId,
    });

    // const result = await this.client.sendMessage({
    //   client,
    //   message: messageInput.message,
    //   null,
    // });
    // console.log(result);
  }
}
