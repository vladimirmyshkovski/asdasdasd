import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './channel.logger';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import {
  ChannelDto,
  ChannelResponseDto,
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
  CreateTelegramChannelsErrorResponse_ErrorCode,
  GetTelegramChannelByIdErrorResponse_ErrorCode,
  GetTelegramChannelsByAccountErrorResponse_ErrorCode,
  GetTelegramChannelsByAppIdErrorResponse_ErrorCode,
  UpdateTelegramChannelByIdErrorResponse_ErrorCode,
  GetTelegramChannelsCountByAccountErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { ConstraintViolationError } from 'edgedb/dist/errors';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = logger;
  constructor(private readonly database: TelegramChannelDatabaseProvider) {}

  private paresChannelOutputDto(
    channelsInput: ChannelDto[],
    channelsOutput: CreateTelegramChannelsOutputDto[],
  ): ChannelResponseDto[] {
    const result: ChannelResponseDto[] = [];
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
        code: CreateTelegramChannelsErrorResponse_ErrorCode.ALREADY_EXISTS,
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
          channelsRespons: this.paresChannelOutputDto(
            request.channels,
            channels,
          ),
        },
      };
    } catch (e: any) {
      if (
        e.code !== undefined &&
        e.code === CreateTelegramChannelsErrorResponse_ErrorCode.ALREADY_EXISTS
      ) {
        return {
          error: e,
        };
      } else if (e instanceof ConstraintViolationError) {
        return {
          error: {
            message: e.message,
            code: CreateTelegramChannelsErrorResponse_ErrorCode.UNRECOGNIZED,
          },
        };
      } else {
        return {
          error: {
            message: e,
            code: CreateTelegramChannelsErrorResponse_ErrorCode.UNRECOGNIZED,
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
          code: GetTelegramChannelByIdErrorResponse_ErrorCode.CHANNEL_DOES_NOT_EXIST,
        },
      };
    } catch (e: any) {
      console.log(e);
      if (e instanceof ConstraintViolationError) {
        return {
          error: {
            message: e.message,
            code: GetTelegramChannelByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          },
        };
      } else {
        return {
          error: {
            message: e,
            code: GetTelegramChannelByIdErrorResponse_ErrorCode.UNRECOGNIZED,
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
        code: GetTelegramChannelsCountByAccountErrorResponse_ErrorCode.UNRECOGNIZED,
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
        code: GetTelegramChannelsByAccountErrorResponse_ErrorCode.UNRECOGNIZED,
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
          code: GetTelegramChannelsByAppIdErrorResponse_ErrorCode.APP_DOES_NOT_EXIST,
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
        code: UpdateTelegramChannelByIdErrorResponse_ErrorCode.UNRECOGNIZED,
      },
    };
  }
}
