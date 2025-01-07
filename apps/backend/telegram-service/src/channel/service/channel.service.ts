import {
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { forwardRef, Inject, Injectable, LoggerService } from '@nestjs/common';
import * as bigInt from 'big-integer';
import { ConstraintViolationError } from 'edgedb/dist/errors';
import { TelegramAppService } from '../../app';
import { getLogger } from './../channel.logger';
import {
  ChannelCredentialsDto,
  ChannelDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
  GetChannelParticipantSuccessResponseDto,
  GetChannelParticipantRequestDto,
  GetChannelParticipantResponseDto,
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
  TelegramClientResponseDto,
  UpdateTelegramChannelByIdRequestDto,
  UpdateTelegramChannelByIdResponseDto,
  GetChannelInfoSuccessResponseDto,
  GetAdminedPublicChannelByIdSuccessResponseDto,
  ChatPhoto,
  SaveTgFileToMinioOutputDto,
  FileMetadata,
  SetAdminedPublicChannelsRequestDto,
  SetAdminedPublicChannelsResponseDto,
  SetAdminedPublicChannelsErrorResponseDto,
  CreateTelegramChannelRequestDto,
  CreateTelegramChannelResponseDto,
} from './../dto';
import {
  TelegramChannelDatabaseProvider,
  TelegramChannelClientProvider,
} from './../provider';
import {
  telegramChannelServiceErrorHandler,
  TelegramChannelHelper,
} from '../channel.helper';
import { BaseTelegramChannelService } from './base.service';
import {
  GetTelegramChannelByUsernameArgs,
  GetTelegramChannelByUsernameReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import { GetFullChannelInfoAdapter } from '../adapters/fullChannelAdapter';
import { Api, TelegramClient } from 'telegram';
import { FileTelegramChannelService } from '.';
import {
  DownloadChannelPhotoByIdErrorResponseDto,
  DownloadChannelPhotoByIdRequestDto,
  DownloadChannelPhotoByIdResponseDto,
} from '../dto/channelDto/tgChannelDto/downloadChannelPhotoById.dto';
import {
  EditChannelPhotoByIdRequestDto,
  EditChannelPhotoByIdResponseDto,
} from '../dto/channelDto/tgChannelDto/editChannelPhotoById.dto';
import { GetChannelInfoOutputAdapter } from '../adapters/channelAdapter';

@Injectable()
export class ChannelTelegramChannelService {
  private readonly logger: LoggerService = getLogger('TelegramChannelService');

  @Inject(forwardRef(() => TelegramAppService))
  private readonly appService: TelegramAppService;

  constructor(
    readonly channelClient: TelegramChannelClientProvider,
    private readonly baseService: BaseTelegramChannelService,
    private readonly database: TelegramChannelDatabaseProvider,
    @Inject(forwardRef(() => FileTelegramChannelService))
    private readonly fileService: FileTelegramChannelService,
  ) {}

  async setAdminedPublicChannels(
    request: SetAdminedPublicChannelsRequestDto,
  ): Promise<SetAdminedPublicChannelsResponseDto> {
    try {
      await this.checkExistingChannels(request.channels);

      request.channels.map(
        (channel) =>
          (channel.selected = channel.selected === undefined ? false : true), // костыль
      );

      return {
        success: {
          channels: this.baseService.helper.paresChannelOutputDto(
            request.channels,
            await this.database.createTelegramChannels({
              //account: request.account,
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
        return telegramChannelServiceErrorHandler({
          message: e.message,
        });
      } else {
        return telegramChannelServiceErrorHandler({
          message: e,
        });
      }
    }
  }

  async getTelegramChannelByUsername(
    input: GetTelegramChannelByUsernameArgs,
  ): Promise<GetTelegramChannelByUsernameReturns> {
    return this.database.getTelegramChannelByUsername(input);
  }

  async getTelegramChannelById({
    id,
  }: GetTelegramChannelByIdRequestDto): Promise<GetTelegramChannelByIdResponseDto> {
    try {
      const channel = await this.database.getTelegramChannelById({
        id,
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
      return telegramChannelServiceErrorHandler({
        code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST,
      });
    } catch (e) {
      if (e instanceof ConstraintViolationError) {
        return telegramChannelServiceErrorHandler({
          message: e.message,
        });
      } else {
        return telegramChannelServiceErrorHandler({
          message: e,
        });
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
      const error: SetAdminedPublicChannelsErrorResponseDto = {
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
    return telegramChannelServiceErrorHandler();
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
    return telegramChannelServiceErrorHandler();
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
      return telegramChannelServiceErrorHandler({
        code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
      });
    }
  }

  async updateTelegramChannelById(
    input: UpdateTelegramChannelByIdRequestDto,
  ): Promise<UpdateTelegramChannelByIdResponseDto> {
    const success = await this.database.updateTelegramChannelById(input);
    if (success) {
      return {
        success,
      };
    }
    return telegramChannelServiceErrorHandler();
  }

  async deleteTelegramChannelById(
    input: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    const success = await this.database.deleteTelegramChannelById(input);
    if (success) {
      return {
        success,
      };
    }
    return telegramChannelServiceErrorHandler();
  }

  async getChannelCredentials(request: {
    channelId: string;
  }): Promise<ChannelCredentialsDto> {
    const id = request.channelId;
    const { success } = await this.getTelegramChannelById({
      id,
    });
    if (!success) {
      return telegramChannelServiceErrorHandler({
        code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS,
      });
    }

    const { channelId, accessHash, username, appId } = success;
    const { client, error } = await this.baseService.getTelegramClientByAppId(
      appId,
    );
    if (!client) {
      if (error) {
        return { error };
      } else {
        return telegramChannelServiceErrorHandler();
      }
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

  async editChannelPhotoById(
    request: EditChannelPhotoByIdRequestDto,
  ): Promise<EditChannelPhotoByIdResponseDto> {
    const { channel, error } = await this.getChannelCredentials({
      channelId: request.channelId,
    });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;
    try {
      const fileMetadata = await FileMetadata.fromUrl(request.newPhotoUrl);
      await this.baseService.client.connect(client);
      await this.channelClient.editChannelPhoto({
        client,
        channelId,
        accessHash,
        fileMetadata,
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

    return { success: { succeed: true } };
  }

  async inviteToChannelByUsernames(
    input: InviteToTelegramChannelByUsernamesRequestDto,
  ): Promise<InviteToTelegramChannelByUsernamesResponseDto> {
    const { id, usernames } = input;
    const { channel, error } = await this.getChannelCredentials({
      channelId: id,
    });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(client);
      await this.channelClient.inviteToChannelByUsernames({
        client,
        usernames,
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
        id,
      },
    };
  }

  async getChannelInfo(
    request: GetChannelInfoRequestDto,
  ): Promise<GetChannelInfoResponseDto> {
    const channelInfo = await this.database.getTelegramChannelInfoByChannelId({
      channelId: request.channelId,
    });

    if (channelInfo) {
      return {
        success:
          GetChannelInfoOutputAdapter.toChannelInfoSuccessResponseDto(
            channelInfo,
          ),
      };
    }

    const { channel, error }: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelId: request.channelId,
      });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;
    let success: GetChannelInfoSuccessResponseDto;

    try {
      await this.baseService.client.connect(client);
      success = await this.channelClient.getFullChannelInfo({
        client,
        channelId,
        accessHash,
      });

      let photoUrl: string | undefined;
      if (success.photo) {
        const photo = await this.getChannelPhoto({
          client,
          channelId,
          accessHash,
          photoId: bigInt(success.photo),
        });
        photoUrl = photo.url;
      }

      await this.database.createTelegramChannelInfo(
        GetFullChannelInfoAdapter.fromResponseToInputDto(
          request.channelId,
          success,
          photoUrl,
        ),
      );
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
      success,
    };
  }

  async getChannelParticipant(
    request: GetChannelParticipantRequestDto,
  ): Promise<GetChannelParticipantResponseDto> {
    const { username } = request;
    const { channel, error } = await this.getChannelCredentials({
      channelId: request.channelId,
    });

    if (!channel) return { error };
    let success: GetChannelParticipantSuccessResponseDto;
    const { client, channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(client);
      success = await this.channelClient.getChannelParticipant({
        client,
        channelId,
        accessHash,
        username,
      });
      // try {

      // } catch (e) {
      //   console.log(e.message);
      // }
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
      success,
    };
  }

  async joinChannel(
    request: JoinLeaveChannelRequestDto,
  ): Promise<JoinLeaveChannelResponseDto> {
    const { channel, error } = await this.getChannelCredentials({
      channelId: request.channelId,
    });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(client);
      const { member: left } = await this.channelClient.getChannelInfo({
        client,
        channelId,
      });
      if (!left) throw new Error('USER_ALREADY_PARTICIPANT');
      await this.channelClient.joinChannel({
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
    const { channel, error } = await this.getChannelCredentials({
      channelId: request.channelId,
    });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(channel.client);
      const { creator, member: left } = await this.channelClient.getChannelInfo(
        {
          client,
          channelId,
        },
      );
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
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.baseService.client.disconnect(channel.client);
    }

    return {
      success: {
        succeed: true,
      },
    };
  }

  async getAdminedPublicChannelsById(
    input: GetAdminedPublicChannelsByIdInputDto,
  ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.appService.getTelegramAppSuccessById({ id });
      if (!app) {
        throw new Error('Telegram App does not exist');
      }
      const { sessionString, apiHash } = app;
      const apiId = parseInt(app.apiId);
      const client = this.baseService.client.getClient({
        stringSession: sessionString,
        apiId,
        apiHash,
        options: {
          connectionRetries: 5,
        },
      });

      try {
        await this.baseService.client.connect(client);
        const channelsInfo = await this.channelClient.getAdminedPublicChannels({
          ...input,
          client,
        });
        const channels: GetAdminedPublicChannelByIdSuccessResponseDto[] = [];
        for (const channel of channelsInfo) {
          let url = 'no_photo';
          if (channel.photo) {
            const savedFile = await this.getChannelPhoto({
              client,
              channelId: bigInt(channel.channelId),
              accessHash: bigInt(channel.accessHash),
              photoId: channel.photo.id,
            });
            url = savedFile.url;
          }
          channels.push({ ...channel, photo: url });
        }
        return {
          success: { channels },
        };
      } finally {
        await this.baseService.client.disconnect(client);
      }
    } catch (error) {
      return telegramChannelServiceErrorHandler({
        code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
      });
    }
  }

  async downloadChannelPhotoById(
    request: DownloadChannelPhotoByIdRequestDto,
  ): Promise<DownloadChannelPhotoByIdResponseDto> {
    const { channel, error } = await this.getChannelCredentials({
      channelId: request.channelId,
    });

    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(client);
      const channel = await this.channelClient.getChannelInfo({
        client,
        channelId,
      });
      if (!channel.photo) throw new Error('CHANNEL_NOT_HAS_PHOTO');
      const photo = await this.getChannelPhoto({
        client,
        channelId,
        accessHash,
        photoId: channel.photo.id,
      });
      return { success: { downloadedPhotoUrl: photo.url } };
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.baseService.client.disconnect(channel.client);
    }
  }

  async getChannelPhoto({
    client,
    channelId,
    accessHash,
    photoId,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
    photoId: bigInt.BigInteger;
  }): Promise<SaveTgFileToMinioOutputDto> {
    const peer = this.channelClient.getInputChannel({
      channelId,
      accessHash,
    });
    const savedFile = await this.fileService.saveTgFileToMinio({
      client,
      media: new Api.MessageMediaPhoto({}),
      location: new Api.InputPeerPhotoFileLocation({
        big: true,
        peer,
        photoId,
      }),
      objectName: photoId.toString(),
    });
    return savedFile;
  }

  async getTelegramClientByChannelId(
    channelId: string,
  ): Promise<TelegramClientResponseDto> {
    const { success, error } = await this.getTelegramChannelById({
      id: channelId,
    });
    if (!success || error) {
      throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
    }
    return await this.baseService.getTelegramClientByAppId(success.app.id);
  }

  async getTelegramClientByUsername(
    username: string,
  ): Promise<TelegramClientResponseDto> {
    const channel = await this.getTelegramChannelByUsername({
      username,
    });
    if (!channel) {
      throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
    }
    return await this.baseService.getTelegramClientByAppId(channel.app.id);
  }

  async createTelegramChannel(
    request: CreateTelegramChannelRequestDto,
  ): Promise<CreateTelegramChannelResponseDto> {
    const { appId, username, title, about } = request;
    const clientResp = await this.baseService.getTelegramClientByAppId(appId);
    if (!clientResp.client) {
      return {
        error: TelegramChannelHelper.getTelegramClientHandlingError(clientResp),
      };
    }
    const client = clientResp.client;
    try {
      await this.baseService.client.connect(client);
      const channelTgId = await this.channelClient.createChannel({
        client,
        username,
        title,
        about,
      });
      const channel = await this.channelClient.getChannelInfo({
        client,
        channelId: channelTgId,
      });
      const channelId = await this.database.createTelegramChannel({
        appId,
        username,
        raw: {},
        selected: false,
        channelId: channelTgId.toString(),
        accessHash: channel.accessHash,
      });
      return { success: { id: channelId.id } };
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.baseService.client.disconnect(client);
    }
  }
}
