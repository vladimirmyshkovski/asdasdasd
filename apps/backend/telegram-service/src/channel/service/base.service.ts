import { TelegramChannelServiceErrorCode } from '@kvads/proto/dist/target/telegram/channel.pb';
import { forwardRef, Inject, Injectable, LoggerService } from '@nestjs/common';
import * as bigInt from 'big-integer';
import { ConstraintViolationError } from 'edgedb/dist/errors';

import { TelegramAppService } from '../../app';
import { TelegramClientProvider } from '../../common/provider/client.provider';
import {
  CreateTelegramPostRequestDto,
  GetTelegramPostByIdSuccessResponseDto,
  TelegramPostService,
} from '../../post';

import { TelegramChannelHelper } from '../channel.helper';
import { getLogger } from '../channel.logger';
import {
  ChannelCredentialsDto,
  ChannelDto,
  ChannelErrors,
  CreateTelegramChannelsErrorResponseDto,
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
  GetFullChannelInfoOutputDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  TelegramClientResponseDto,
} from '../dto';
import { TelegramChannelClientProvider } from '../provider/client.provider';
import { TelegramChannelDatabaseProvider } from '../provider/db.provider';

@Injectable()
export class BaseTelegramChannelService {
  private readonly logger: LoggerService = getLogger('TelegramChannelService');
  @Inject(forwardRef(() => TelegramPostService))
  private readonly postService: TelegramPostService;
  @Inject(forwardRef(() => TelegramAppService))
  private readonly appService: TelegramAppService;

  constructor(
    private readonly client: TelegramClientProvider,
    private readonly channelClient: TelegramChannelClientProvider,
    private readonly helper: TelegramChannelHelper,
    private readonly database: TelegramChannelDatabaseProvider,
  ) {}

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
    const { client, error } = await this.getTelegramClientByAppId(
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

  private async getTelegramClientByChannelId(
    channelId: string,
  ): Promise<TelegramClientResponseDto> {
    const { success, error } = await this.getTelegramChannelById({
      id: channelId,
    });
    if (!success || error) {
      throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
    }
    return await this.getTelegramClientByAppId(success.app.id);
  }

  private async getTelegramClientByAppId(
    appId: string,
  ): Promise<TelegramClientResponseDto> {
    const app = await this.appService.getTelegramAppById({ id: appId });
    if (!app) {
      throw new Error('TELEGRAM_APP_IS_NOT_EXISTS');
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
    if (!client) throw new Error(`Invalid client: ${client}`);
    return { client };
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
    const { client, error } = await this.getTelegramClientByAppId(appId);
    if (!client) {
      if (error) {
        return { error };
      } else
        return {
          error: {
            code: ChannelErrors.getErrorValue('UNRECOGNIZED'),
            message: 'UNRECOGNIZED',
          },
        };
    }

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

  private async savePostInfoAndGetId({
    channel,
    url,
    raw,
  }: CreateTelegramPostRequestDto): Promise<string> {
    const postId = await this.postService.createTelegramPost({
      channel,
      url,
      raw,
    });
    if (!postId.success) {
      if (postId.error) throw new Error(postId.error.message);
      else throw new Error('UNRECOGNIZED');
    }
    return postId.success.id;
  }

  private async getPostAndHandleRequest(
    postId: string,
  ): Promise<GetTelegramPostByIdSuccessResponseDto> {
    const post = await this.postService.getTelegramPostById({
      id: postId,
    });

    if (!post.success) {
      if (!post.error) throw new Error('UNRECOGNIZED');
      throw new Error(post.error.message);
    }

    return post.success;
  }

  async getChannelInfo(
    input: GetChannelInfoRequestDto,
  ): Promise<GetChannelInfoResponseDto> {
    const { channelId } = input;
    const { channel, error }: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: channelId,
      });
    if (channel) {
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
    return { error };
  }
}
