import {
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { forwardRef, Inject, Injectable, LoggerService } from '@nestjs/common';
import * as bigInt from 'big-integer';
import { ConstraintViolationError } from 'edgedb/dist/errors';

import { TelegramAppService } from '../../app';
import { TelegramClientProvider } from '../../common/provider/client.provider';
import { TelegramPostService } from '../../post';

import { TelegramChannelHelper } from './../channel.helper';
import { getLogger } from './../channel.logger';
import {
  ChannelCredentialsDto,
  ChannelDto,
  ChannelErrors,
  CreateTelegramChannelsErrorResponseDto,
  CreateTelegramChannelsRequestDto,
  CreateTelegramChannelsResponseDto,
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
  GetChannelParticipantOutputDto,
  GetChannelParticipantRequestDto,
  GetChannelParticipantResponseDto,
  GetFullChannelInfoOutputDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
  GetTelegramChannelsByAppIdRequestDto,
  GetTelegramChannelsByAppIdResponseDto,
  GetTelegramChannelsCountByAccountRequestDto,
  GetTelegramChannelsCountByAccountResponseDto,
  InviteToTelegramChannelByUsernamesRequestDto,
  InviteToTelegramChannelByUsernamesResponseDto,
  JoinLeaveChannelRequestDto,
  JoinLeaveChannelResponseDto,
  UpdateTelegramChannelByIdRequestDto,
  UpdateTelegramChannelByIdResponseDto,
} from './../dto';
import { TelegramChannelClientProvider } from './../provider/client.provider';
import { TelegramChannelDatabaseProvider } from './../provider/db.provider';
import { BaseTelegramChannelService } from './base.service';
import { MessageTelegramChannelService } from './message.service';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = getLogger('TelegramChannelService');
  @Inject(forwardRef(() => TelegramPostService))
  private readonly postService: TelegramPostService;
  @Inject(forwardRef(() => TelegramAppService))
  private readonly appService: TelegramAppService;

  constructor(
    private readonly baseService: BaseTelegramChannelService,
    private readonly messageService: MessageTelegramChannelService,
    private readonly client: TelegramClientProvider,
    private readonly channelClient: TelegramChannelClientProvider,
    private readonly helper: TelegramChannelHelper,
    private readonly database: TelegramChannelDatabaseProvider,
  ) {}

  async createTelegramChannel(
    request: CreateTelegramChannelsRequestDto,
  ): Promise<CreateTelegramChannelsResponseDto> {
    try {
      await this.checkExistingChannels(request.channels);

      request.channels.map(
        (channel) =>
          (channel.selected = channel.selected === undefined ? false : true), // костыль
      );

      return {
        success: {
          channels: this.helper.paresChannelOutputDto(
            request.channels,
            await this.database.createTelegramChannel({
              account: request.account,
              data: request.channels,
            }),
          ),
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

      if (channel) {
        const raw = String(channel.raw);
        const appId = channel.app.id;
        return {
          success: {
            ...channel,
            raw,
            appId,
          },
        };
      }
      return {
        error: {
          message: 'CHANNEL_DOES_NOT_EXIST',
          code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST,
        },
      };
    } catch (e) {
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

  async checkExistingChannels(request: ChannelDto[]) {
    const { client, error } = await this.baseService.getTelegramClientByAppId(
      request[0].appId,
    );
    if (!client) {
      if (error) throw new Error(error.message);
      else throw new Error('UNRECOGNIZED');
    }
    const existingUsernames: string[] = [];
    try {
      await client.connect();
      for (const { username } of request) {
        const usernameFree: boolean = await this.channelClient.checkUsername({
          client,
          username,
        });
        if (!usernameFree) {
          existingUsernames.push(username);
        }
      }
    } catch (e) {
      throw new Error(e.message);
    } finally {
      await client.disconnect();
    }

    if (existingUsernames.length > 0) {
      const existingUsernamesStr = existingUsernames.join(', ');
      const error: CreateTelegramChannelsErrorResponseDto = {
        code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS,
        message: `channels with usernames: ${existingUsernamesStr} already exists`,
      };
      throw error;
    }
  }

  async getTelegramChannelsCountByAccount(
    input: GetTelegramChannelsCountByAccountRequestDto,
  ): Promise<GetTelegramChannelsCountByAccountResponseDto> {
    const { account } = input;
    const success = await this.database.getTelegramChannelsCountByAccount({
      account,
    });
    if (success) {
      return {
        success,
      };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getTelegramChannelsByAccount(
    input: GetTelegramChannelsByAccountRequestDto,
  ): Promise<GetTelegramChannelsByAccountResponseDto> {
    const { account } = input;
    const channels = await this.database.getTelegramChannelsByAccount({
      account,
    });
    if (channels) {
      return {
        success: { channels },
      };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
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
          message: 'TELEGRAM_APP_DOES_NOT_EXIST',
          code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
        },
      };
    }
  }

  async updateTelegramChannelsById(
    input: UpdateTelegramChannelByIdRequestDto,
  ): Promise<UpdateTelegramChannelByIdResponseDto> {
    const success = await this.database.updateTelegramChannelById(input);
    if (success) {
      return {
        success,
      };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async deleteTelegramChannelsById(
    input: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    const success = await this.database.deleteTelegramChannelById(input);
    if (success) {
      return {
        success,
      };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getChannelCredentials({
    channelIdStr,
  }: {
    channelIdStr: string;
  }): Promise<ChannelCredentialsDto> {
    const { success } = await this.getTelegramChannelById({
      id: channelIdStr,
    });
    if (!success) {
      return {
        error: {
          code: ChannelErrors.getErrorValue('TELEGRAM_CHANNEL_IS_NOT_EXISTS'),
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash, username, appId } = success;
    const { client, error } = await this.baseService.getTelegramClientByAppId(
      appId,
    );
    if (!client) return { error };

    return {
      channel: {
        client,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
        username,
        appId,
      },
    };
  }

  async inviteToChannelByUsernames(
    input: InviteToTelegramChannelByUsernamesRequestDto,
  ): Promise<InviteToTelegramChannelByUsernamesResponseDto> {
    const { id, usernames } = input;
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: id,
    });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;

    try {
      await this.client.connect(client);
      await this.channelClient.inviteToChannelByUsernames({
        client,
        usernames,
        channelId,
        accessHash,
      });
    } catch (e) {
      return {
        error: this.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.client.disconnect(client);
    }
    return {
      success: {
        id,
      },
    };
  }

  async getChannelInfo(
    request: GetChannelInfoRequestDto,
  ): Promise<GetChannelInfoResponseDto> {
    const { channel, error }: ChannelCredentialsDto =
      await this.baseService.getChannelCredentials({
        channelId: request.channelId,
      });
    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;
    let success: GetFullChannelInfoOutputDto;
    try {
      await this.client.connect(client);
      success = await this.channelClient.getFullChannelInfo({
        client,
        channelId,
        accessHash,
      });
    } catch (e) {
      return {
        error: this.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.client.disconnect(client);
    }

    return {
      success,
    };
  }

  async getChannelParticipant(
    request: GetChannelParticipantRequestDto,
  ): Promise<GetChannelParticipantResponseDto> {
    const { username } = request;
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: request.channelId,
    });

    if (!channel) return { error };

    let success: GetChannelParticipantOutputDto;
    const { client, channelId, accessHash } = channel;
    try {
      await this.client.connect(client);
      success = await this.channelClient.getChannelParticipant({
        client,
        channelId,
        accessHash,
        username,
      });
    } catch (e) {
      return {
        error: this.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.client.disconnect(client);
    }

    return {
      success,
    };
  }

  async joinChannel(
    request: JoinLeaveChannelRequestDto,
  ): Promise<JoinLeaveChannelResponseDto> {
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: request.channelId,
    });
    if (!channel) return { error };

    const { client, channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(client);
      const channelInfo = await this.baseService.channelClient.getChannelInfo({
        client,
        channelId,
      });
      if (!channelInfo.left) throw new Error('USER_ALREADY_PARTICIPANT');
      await this.baseService.channelClient.joinChannel({
        client,
        channelId,
        accessHash,
      });
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.baseService.client.disconnect(client);
    }
    return {
      success: {
        succeed: true,
      },
    };
  }

  async leaveChannel(
    request: JoinLeaveChannelRequestDto,
  ): Promise<JoinLeaveChannelResponseDto> {
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: request.channelId,
    });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;

    try {
      await this.client.connect(channel.client);
      const { creator, left } = await this.channelClient.getChannelInfo({
        client,
        channelId,
      });
      // TODO: Need to return errors bellow throw gRPC
      if (creator) throw new Error('USER_CREATOR');
      if (left) throw new Error('USER_NOT_PARTICIPANT');
      await this.channelClient.leaveChannel({
        client,
        channelId,
        accessHash,
      });
    } catch (e) {
      return {
        error: this.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.client.disconnect(channel.client);
    }

    return {
      success: {
        succeed: true,
      },
    };
  }
}
