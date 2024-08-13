import { forwardRef, Inject, LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './channel.logger';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import {
  ChannelDto,
  TelegramChannelResponseDto,
  CreateTelegramChannelsErrorResponseDto,
  CreateTelegramChannelsOutputDto,
  CreateTelegramChannelsRequestDto,
  CreateTelegramChannelsResponseDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
  GetTelegramChannelsByAppIdRequestDto,
  GetTelegramChannelsByAppIdResponseDto,
  GetTelegramChannelsCountByAccountRequestDto,
  GetTelegramChannelsCountByAccountResponseDto,
  UpdateTelegramChannelByIdRequestDto,
  UpdateTelegramChannelByIdResponseDto,
} from './dto';
import {
  TelegramChannelServiceErrorCode,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { ConstraintViolationError } from 'edgedb/dist/errors';
import {
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
} from './dto/getAdminedPublicChannelsById.dto';
import { TelegramAppService } from '../app';
import { TelegramClientProvider } from '../common/provider/client.provider';
import { TelegramChannelClientProvider } from './provider/client.provider';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = logger;
  constructor(
    private readonly database: TelegramChannelDatabaseProvider,
    @Inject(forwardRef(() => TelegramAppService))
    private readonly appService: TelegramAppService,
    private readonly client: TelegramClientProvider,
    private readonly channelClient: TelegramChannelClientProvider,
  ) {}

  private paresChannelOutputDto(
    channelsInput: ChannelDto[],
    channelsOutput: CreateTelegramChannelsOutputDto[],
  ): TelegramChannelResponseDto[] {
    const result: TelegramChannelResponseDto[] = [];
    for (let i = 0; i < channelsOutput.length; i++) {
      result.push({
        username: channelsInput[i].username,
        id: channelsOutput[i].id,
      });
    }
    return result;
  }

  async checkExistingChannels(request: ChannelDto[]) {
    const usernames = request.map((channel) => ({
      username: channel.username,
    }));

    const existingUsernames = await this.database.getExistingChannels({
      data: usernames,
    });

    if (existingUsernames.length > 0) {
      const existingUsernamesStr = existingUsernames
        .map((existingUsername) => existingUsername.username)
        .join(', ');
      const error: CreateTelegramChannelsErrorResponseDto = {
        code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS,
        message: `channels with usernames: ${existingUsernamesStr} already exists`,
      };
      //console.log(error);
      throw error;
    }
  }

  async createTelegramChannel(
    request: CreateTelegramChannelsRequestDto,
  ): Promise<CreateTelegramChannelsResponseDto> {
    try {
      await this.checkExistingChannels(request.channels);

      request.channels.map(
        (channel) =>
          (channel.selected = channel.selected === undefined ? false : true), // костыль
      );

      const channels = await this.database.createTelegramChannel({
        account: request.account,
        data: request.channels,
      });

      return {
        success: {
          channels: this.paresChannelOutputDto(request.channels, channels),
        },
      };
    } catch (e: any) {
      if (
        e.code !== undefined &&
        e.code ===
          TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST
      ) {
        return {
          error: e,
        };
      } else if (e instanceof ConstraintViolationError) {
        return {
          error: {
            message: e.message,
            code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          },
        };
      } else {
        return {
          error: {
            message: e,
            code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          },
        };
      }
    }
  }

  async getTelegramChannelById(
    input: GetTelegramChannelByIdRequestDto,
  ): Promise<GetTelegramChannelByIdResponseDto> {
    try {
      const channel = await this.database.getTelegramChannelById({
        id: input.id,
      });

      //console.log(channel);

      if (channel) {
        return {
          success: {
            ...channel,
            raw: String(channel.raw),
            appId: channel.app.id,
          },
        };
      }
      return {
        error: {
          message: 'CHANNEL_DOES_NOT_EXIST',
          code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST,
        },
      };
    } catch (e: any) {
      console.log(e);
      if (e instanceof ConstraintViolationError) {
        return {
          error: {
            message: e.message,
            code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          },
        };
      } else {
        return {
          error: {
            message: e,
            code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          },
        };
      }
    }
  }

  async getTelegramChannelsCountByAccount(
    input: GetTelegramChannelsCountByAccountRequestDto,
  ): Promise<GetTelegramChannelsCountByAccountResponseDto> {
    const response = await this.database.getTelegramChannelsCountByAccount({
      account: input.account,
    });
    if (response) {
      return {
        success: { ...response },
      };
    }
    return {
      error: {
        message: '',
        code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getTelegramChannelsByAccount(
    input: GetTelegramChannelsByAccountRequestDto,
  ): Promise<GetTelegramChannelsByAccountResponseDto> {
    const response = await this.database.getTelegramChannelsByAccount({
      account: input.account,
    });
    if (response) {
      const channels = response.map((ch) => {
        return {
          id: ch.id,
          username: ch.username,
          account: ch.account,
          selected: ch.selected,
          channelId: ch.channelId,
          accessHash: ch.accessHash,
          app: ch.app,
        };
      });
      return {
        success: { channels },
      };
    }
    return {
      error: {
        message: '',
        code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getTelegramChannelsByAppId(
    input: GetTelegramChannelsByAppIdRequestDto,
  ): Promise<GetTelegramChannelsByAppIdResponseDto> {
    const channels = await this.database.getTelegramChannelsByAppId(input);

    if (channels) {
      return {
        success: { channels },
      };
    } else {
      return {
        error: {
          message: '',
          code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
        },
      };
    }
  }

  async updateTelegramChannelsById(
    input: UpdateTelegramChannelByIdRequestDto,
  ): Promise<UpdateTelegramChannelByIdResponseDto> {
    const channel = await this.database.updateTelegramChannelById(input);
    if (channel) {
      return {
        success: { ...channel },
      };
    }
    return {
      error: {
        message: '',
        code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async deleteTelegramChannelsById(
    input: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    const channel = await this.database.deleteTelegramChannelById(input);
    if (channel) {
      return {
        success: { ...channel },
      };
    }
    return {
      error: {
        message: '',
        code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  // async getAdminedPublicChannelsById(
  //   input: GetAdminedPublicChannelsByIdInputDto,
  // ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
  //   return {
  //     error: {
  //       code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
  //       message: 'CHANNELS_NOT_EXISTS',
  //     },
  //   };
  // }

  async getAdminedPublicChannelsById(
    input: GetAdminedPublicChannelsByIdInputDto,
  ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.appService.getTelegramAppById({ id });
      if (!app) {
        throw new Error('app does not exists');
      }
      const { sessionString, apiHash } = app;
      const apiId = parseInt(app.apiId);
      const client = this.client.getClient({
        stringSession: sessionString,
        apiId,
        apiHash,
        options: {
          connectionRetries: 5,
        },
      });

      let channels: any;
      // {
      //  username: string;
      //  title: string;
      //  channelId: string;
      //  photo: { id: string; buffer: string };
      //  creator: boolean;
      //  accessHash?: string;
      //  participantsCount: number;
      // }[] = [];

      try {
        await this.client.connect(client);
        channels = await this.channelClient.getAdminedPublicChannels({
          ...input,
          client,
        });
      } finally {
        await this.client.disconnect(client);
      }

      console.log('channels', channels);

      return {
        success: {
          channels,
        },
      };
    } catch (error) {
      console.error('error', error);
      return {
        error: {
          code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
          message: 'CHANNELS_NOT_EXISTS',
        },
      };
    }
  }
}
