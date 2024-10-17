import {
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  GetEmojisListResponse,
  ReactionEmoji_ReactionTypes,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { forwardRef, Inject, Injectable, LoggerService } from '@nestjs/common';
import * as bigInt from 'big-integer';
import { ConstraintViolationError } from 'edgedb/dist/errors';
import * as Sharp from 'sharp';
import { Api, TelegramClient } from 'telegram';
import { RPCError } from 'telegram/errors';

import { TelegramAppService } from '../app';
import { TelegramClientProvider } from '../common/provider/client.provider';
import {
  CreateTelegramPostRequestDto,
  GetTelegramPostByIdSuccessResponseDto,
  TelegramPostService,
} from '../post';

import { logger } from './channel.logger';
import {
  CancelReactionRequestDto,
  CancelReactionResponseDto,
  ChannelCredentialsDto,
  ChannelDto,
  ChannelError,
  ChannelErrors,
  CheckReactionRequestDto,
  CheckReactionResponseDto,
  ContentDto,
  CreateTelegramChannelsErrorResponseDto,
  CreateTelegramChannelsOutputDto,
  CreateTelegramChannelsRequestDto,
  CreateTelegramChannelsResponseDto,
  DeleteMessagesFromChannelByAppIdRequestDto,
  DeleteMessagesFromChannelByAppIdResponseDto,
  EditMessageInChannelByAppIdRequestDto,
  EditMessageInChannelByAppIdResponseDto,
  Emoji,
  FileDto,
  FileMetadata,
  FileRequestDto,
  ForwardMessagesRequestDto,
  ForwardMessagesResponseDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
  GetChannelParticipantOutputDto,
  GetChannelParticipantRequestDto,
  GetChannelParticipantResponseDto,
  GetFullChannelInfoOutputDto,
  GetMessageHistoryOfChannelByChannelIdRequestDto,
  GetMessageHistoryOfChannelByChannelIdResponseDto,
  GetMessageHistoryOfChannelByChannelIdSuccessResponseDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
  GetTelegramChannelsByAppIdRequestDto,
  GetTelegramChannelsByAppIdResponseDto,
  GetTelegramChannelsCountByAccountRequestDto,
  GetTelegramChannelsCountByAccountResponseDto,
  ImageDementions,
  InviteToTelegramChannelByUsernamesRequestDto,
  InviteToTelegramChannelByUsernamesResponseDto,
  JoinLeaveChannelRequestDto,
  JoinLeaveChannelResponseDto,
  ReadMessagesRequestDto,
  ReadMessagesResponseDto,
  SendMessageInChannelByChannelIdOutputDto,
  SendMessageInChannelByChannelIdRequestDto,
  SendMessageInChannelByChannelIdResponseDto,
  SendReactionRequestDto,
  SendReactionResponseDto,
  TelegramChannelResponseDto,
  TelegramClientResponseDto,
  UpdatePostByIdRequestDto,
  UpdatePostByIdResponseDto,
  UpdateTelegramChannelByIdRequestDto,
  UpdateTelegramChannelByIdResponseDto,
} from './dto';
import { TelegramChannelClientProvider } from './provider/client.provider';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = logger;
  constructor(
    private readonly database: TelegramChannelDatabaseProvider,
    @Inject(forwardRef(() => TelegramAppService))
    private readonly appService: TelegramAppService,
    private readonly client: TelegramClientProvider,
    private readonly channelClient: TelegramChannelClientProvider,
    @Inject(forwardRef(() => TelegramPostService))
    private readonly postService: TelegramPostService,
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
    // const usernames = request.map((channel) => ({
    //   username: channel.username,
    // }));

    // const existingUsernames = await this.database.getExistingChannels({
    //   data: usernames,
    // });

    const client = await this.getTelegramClientByAppId(request[0].appId);
    if (!client.client) {
      if (client.error) throw new Error(client.error.message);
      else throw new Error('UNRECOGNIZED');
    }
    const existingUsernames: string[] = [];
    try {
      client.client.connect();
      for (const channelDto of request) {
        const usernameExists: boolean = await this.channelClient.checkUsername({
          client: client.client,
          username: channelDto.username,
        });
        if (usernameExists) {
          existingUsernames.push(channelDto.username);
        }
      }
    } catch (e) {
      console.log(e);
      throw new Error(e.message);
    } finally {
      client.client.disconnect();
    }

    if (existingUsernames.length > 0) {
      const existingUsernamesStr = existingUsernames.join(', ');
      const error: CreateTelegramChannelsErrorResponseDto = {
        code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS,
        message: `channels with usernames: ${existingUsernamesStr} already exists`,
      };
      // console.log(error);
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

      // console.log(channel);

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

  async getTelegramClientByAppId(
    appId: string,
  ): Promise<TelegramClientResponseDto> {
    const app = await this.appService.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: ChannelErrors.getErrorValue('TELEGRAM_APP_IS_NOT_EXISTS'), // SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
      // throw new Error('TELEGRAM_APP_IS_NOT_EXISTS');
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
    return { client };
  }

  getTelegramCientHandlingError(
    clientResponse: TelegramClientResponseDto,
  ): ChannelError {
    if (clientResponse.error) return clientResponse.error;
    else
      return {
        code: ChannelErrors.getErrorValue('UNRECOGNIZED'),
        message: 'UNRECOGNIZED',
      };
  }

  async getChannelCredentialsDto({
    channelIdStr,
  }: {
    channelIdStr: string;
  }): Promise<ChannelCredentialsDto> {
    const channel = await this.getTelegramChannelById({
      id: channelIdStr,
    });
    if (!channel.success) {
      console.log(ChannelErrors.getErrorValue('TELEGRAM_APP_IS_NOT_EXISTS'));
      return {
        error: {
          code: ChannelErrors.getErrorValue('TELEGRAM_CHANNEL_IS_NOT_EXISTS'), // SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash, username, appId } = channel.success;
    const clientResponse = await this.getTelegramClientByAppId(appId);
    if (!clientResponse.client) {
      if (clientResponse.error) {
        return { error: clientResponse.error };
      } else
        return {
          error: {
            code: ChannelErrors.getErrorValue('UNRECOGNIZED'), // SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
            message: 'UNRECOGNIZED',
          },
        };
    }

    return {
      channel: {
        client: clientResponse.client,
        channelId: bigInt(channelId),
        accessHash: bigInt(accessHash),
        username,
        appId,
      },
    };
  }

  providerErrorsHandler({ error }: { error: any }): ChannelError {
    if (error instanceof RPCError) {
      return {
        code: ChannelErrors.getErrorValue(error.errorMessage),
        message: error.errorMessage,
      };
    } else {
      const msg: string = error.message;
      if (msg.includes('no such file or directory'))
        return {
          code: ChannelErrors.getErrorValue('WRONG_FILE_URL'),
          message: error.message,
        };
      else if (msg.includes('Empty File'))
        return {
          code: ChannelErrors.getErrorValue('CAN_NOT_SEND_EMPTY_FILE'),
          message: error.message,
        };
      else if (msg.includes('Emoji not supported'))
        return {
          code: ChannelErrors.getErrorValue('EMOJI_NOT_SUPPOTED'),
          message: error.message,
        };
      // else if(channelErrors.getErrors().)
      return {
        code: ChannelErrors.handleError(msg), // channelErrors.getErrorValue('UNRECOGNIZED'),
        message: error.message,
      };
    }
  }

  async groupMessages(inputFiles: FileRequestDto[]): Promise<FileDto[]> {
    const outputFiles: FileDto[] = [];
    let type = '';
    let hasGif = false;
    let caption = '';
    for (let i = 0; i < inputFiles.length; i++) {
      const url = inputFiles[i].url;
      if (!url) {
        if (inputFiles.length > 1)
          throw new RPCError(
            'CAN_NOT_GROUP_DIFFERENT_FILES',
            new Api.messages.SendMultiMedia({}),
          );
        else {
          return [];
        }
      }

      let fileMetadata = await FileMetadata.fromUrl(url);
      if (type === '') type = fileMetadata.GetFileType();
      if (fileMetadata.GetFileType() === 'text') type = 'application';
      if (
        fileMetadata.GetFileType() === 'video' ||
        fileMetadata.GetFileType() === 'image'
      )
        type = 'graphics';
      else if (fileMetadata.GetFileType() !== type)
        throw new RPCError(
          'CAN_NOT_GROUP_DIFFERENT_FILES',
          new Api.messages.SendMultiMedia({}),
        );
      if (fileMetadata.GetFileType() === 'image') {
        if (fileMetadata.GetFileExt() === 'gif') {
          if (i === 0) {
            hasGif = true;
          } else if (i > 0 && hasGif === false) {
            throw new RPCError(
              'CAN_NOT_GROUP_DIFFERENT_FILES',
              new Api.messages.SendMultiMedia({}),
            );
          }
        } else if (fileMetadata.GetFileExt() !== 'gif' && hasGif === true) {
          throw new RPCError(
            'CAN_NOT_GROUP_DIFFERENT_FILES',
            new Api.messages.SendMultiMedia({}),
          );
        }
        if (fileMetadata.MoreOneMB() && fileMetadata.GetFileExt() !== 'gif') {
          const d = fileMetadata.getDementions() as ImageDementions;
          const width = Math.round(d.width / 2.5);
          const height = Math.round(d.height / 2.5);
          const buffer = await Sharp(fileMetadata.GetFileBuffer())
            .resize({
              width: width,
              height: height,
            })
            .jpeg({ mozjpeg: true })
            .toBuffer();
          fileMetadata = FileMetadata.fromBuffer(
            buffer,
            fileMetadata.GetUrl(),
            width,
            height,
          );
        }
      }
      const text = inputFiles[i].text;
      caption = text === undefined ? '' : text;
      outputFiles.push({
        fileMetadata,
        text: caption,
        id: inputFiles[i].id,
      });
    }
    return outputFiles;
  }

  async sendMessageToChannelsByAppId(
    messageInput: SendMessageInChannelByChannelIdRequestDto,
  ): Promise<SendMessageInChannelByChannelIdResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: messageInput.channelId,
      });

    console.log('messageInput', messageInput);

    // messageInput.message =
    //   messageInput.message === undefined ? '' : messageInput.message;
    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        let response: SendMessageInChannelByChannelIdOutputDto = {
          url: ``,
          fileIds: [],
        };
        if (messageInput.files.length == 1) {
          let resp: number;
          if (!messageInput.files[0].url || messageInput.files[0].url == '') {
            resp = await this.channelClient.sendMessageInChannelByChannelId({
              client: channelCredentialsDto.channel.client,
              message: messageInput.files[0].text
                ? messageInput.files[0].text
                : '',
              channelId: channelCredentialsDto.channel.channelId,
              accessHash: channelCredentialsDto.channel.accessHash,
            });
          } else {
            const fileMetadata = await FileMetadata.fromUrl(
              messageInput.files[0].url,
            );
            resp = await this.channelClient.sendFile({
              sendMessageInput: {
                client: channelCredentialsDto.channel.client,
                channelId: channelCredentialsDto.channel.channelId,
                accessHash: channelCredentialsDto.channel.accessHash,
                message: messageInput.files[0].text
                  ? messageInput.files[0].text
                  : '',
              },
              fileMetadata,
            });
          }
          response = {
            url: `https://t.me/${channelCredentialsDto.channel.username}/${resp}`,
            fileIds: [{ messageContentId: '1', tgId: resp.toString() }],
          };
        } else {
          const files: FileDto[] = await this.groupMessages(messageInput.files);

          console.log(files);
          const resp = await this.channelClient.sendFiles({
            client: channelCredentialsDto.channel.client,
            channelId: channelCredentialsDto.channel.channelId,
            accessHash: channelCredentialsDto.channel.accessHash,
            files,
          });

          response = {
            ...resp,
            url: `https://t.me/${channelCredentialsDto.channel.username}/${resp.fileIds[0].tgId}`,
          };
        }

        const { groupedId, fileIds } = response;
        const postId = await this.savePostInfoAndGetId({
          channel: messageInput.channelId,
          url: response.url,
          raw: JSON.stringify({ groupedId, fileIds }),
        });

        return { success: { postId } };
      } catch (e) {
        console.log('sendMessageToChannelsByAppId::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }
    }
    return { error: channelCredentialsDto.error };
  }

  private async savePostInfoAndGetId(
    postInput: CreateTelegramPostRequestDto,
  ): Promise<string> {
    const postId = await this.postService.createTelegramPost({
      channel: postInput.channel,
      url: postInput.url,
      raw: postInput.raw,
    });
    if (!postId.success) {
      console.log(postId.error);
      if (postId.error) throw new Error(postId.error.message);
      else throw new Error('UNRECOGNIZED');
    }
    return postId.success.id;
  }

  async getMessageHistoryOfChannelByChannelId(
    getMessagesInput: GetMessageHistoryOfChannelByChannelIdRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    // const channelCredentialsDto: ChannelCredentialsDto =
    //   await this.getChannelCredentialsDto({
    //     channelIdStr: getMessagesInput.channelId,
    //   });

    const clientResponse = await this.getTelegramClientByAppId(
      getMessagesInput.appId,
    );
    if (!clientResponse.client) {
      if (clientResponse.error) {
        return { error: clientResponse.error };
      }
      return {
        error: {
          code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          message: 'UNRECOGNIZED',
        },
      };
    }
    const client = clientResponse.client;
    const result: GetMessageHistoryOfChannelByChannelIdSuccessResponseDto[] =
      [];
    try {
      await this.client.connect(client);
      if (
        await this.channelClient.checkUsername({
          client: clientResponse.client,
          username: getMessagesInput.channelUsername,
        })
      ) {
        throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
      }
      const resultOutput =
        await this.channelClient.getMessagesHistoryOfChannelByChannelId({
          client,
          username: getMessagesInput.channelUsername,
          limit: getMessagesInput.limit,
          offset: getMessagesInput.offset,
        });
      for (const messageOutput of resultOutput) {
        const message: GetMessageHistoryOfChannelByChannelIdSuccessResponseDto =
          {
            id: messageOutput.id,
            type: messageOutput.type,
            text: messageOutput.text,
            reactions: messageOutput.reactions,
          };
        if (messageOutput.forwardedFrom) {
          let channelUsername = 'dont have access';
          try {
            const channel = await this.channelClient.getChannelInfo({
              client,
              channelId: messageOutput.forwardedFrom.channelId,
            });
            channelUsername = channel.username;
          } catch (e) {
            channelUsername = this.providerErrorsHandler({
              error: e,
            }).message;
            console.log(e);
          }
          message.forwardedFrom = {
            originalMessageId: messageOutput.forwardedFrom.originalMessageId,
            channelUsername: channelUsername,
          };
        }
        result.push(message);
      }
    } catch (e) {
      console.log('getMessageHistoryOfChannelByAppId::');
      return {
        error: this.providerErrorsHandler({
          error: e,
        }),
      };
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
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: deleteMessagesInput.channelId,
      });

    let result;
    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        // console.log('deleteMessagesFromChannelByAppId');
        // result = 2;
        result = await this.channelClient.deleteMessagesFromChannelByChannelId({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          messageIds: deleteMessagesInput.messageIds,
        });
      } catch (e) {
        console.log('deleteMessagesFromChannelByAppId::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }

      return {
        success: {
          deletedAmount: result,
        },
      };
    }
    return { error: channelCredentialsDto.error };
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

  async deletePostById(
    deletePostInput: DeletePostByIdRequest,
  ): Promise<DeletePostByIdResponse> {
    try {
      const post = await this.getPostAndHandleRequest(deletePostInput.postId);

      const messageIds: number[] = post.messages.map((msg) => Number(msg.tgId));

      console.log(messageIds);

      const resp = await this.deleteMessagesFromChannelByAppId({
        channelId: post.channel,
        messageIds,
      });
      const deletedPostId = await this.deletePostInfo(deletePostInput.postId);
      console.log('deletedPostId', deletedPostId);

      if (resp.success) {
        return {
          success: {
            deletedMessagesAmount: resp.success?.deletedAmount,
          },
        };
      } else {
        if (resp.error) return { error: resp.error };
        else
          return {
            error: {
              code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
              message: 'UNRECOGNIZED',
            },
          };
      }
    } catch (e) {
      console.log('editMessageInChannelsByAppId::', e.message);
      return {
        error: this.providerErrorsHandler({
          error: e,
        }),
      };
    }
  }

  private async deletePostInfo(id: string): Promise<string> {
    const postId = await this.postService.deleteTelegramPostById({
      id,
    });
    if (!postId.success) {
      console.log(postId.error);
      if (postId.error) throw new Error(postId.error.message);
      else throw new Error('UNRECOGNIZED');
    }
    return postId.success.id;
  }

  async editMessageInChannelsByAppId(
    newMessageInput: EditMessageInChannelByAppIdRequestDto,
  ): Promise<EditMessageInChannelByAppIdResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: newMessageInput.channelId,
      });

    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        const msg = await this.channelClient.getMessage({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          id: Number(newMessageInput.messageId),
        });
        if (!msg.hasMedia && newMessageInput.newFileMetadata !== undefined) {
          throw new RPCError(
            'CAN_NOT_ADD_FILE_WHILE_EDITING',
            new Api.messages.SendMultiMedia({}),
          );
        }
        if (msg.hasMedia && newMessageInput.newFileMetadata == undefined) {
          throw new RPCError(
            'CAN_NOT_DELETE_FILE_WHILE_EDITING',
            new Api.messages.SendMultiMedia({}),
          );
        }
        await this.channelClient.editMessageInChannelByChannelId({
          client: channelCredentialsDto.channel.client,
          messageId: Number(newMessageInput.messageId),
          newMessage: newMessageInput.newMessage,
          newFileMetadata: newMessageInput.newFileMetadata,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        console.log('editMessageInChannelsByAppId::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }
    }
    return { error: channelCredentialsDto.error };
  }

  async updatePostById(
    updatePostInput: UpdatePostByIdRequestDto,
  ): Promise<UpdatePostByIdResponseDto> {
    const oldContent: ContentDto = updatePostInput.oldContent!;
    const newContent: ContentDto = updatePostInput.newContent!;

    const postResp = await this.postService.getTelegramPostById({
      id: updatePostInput.postId,
    });

    if (!postResp.success) {
      if (!postResp.error)
        return {
          error: {
            code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
            message: 'UNRECOGNIZED',
          },
        };
      return {
        error: {
          code: TelegramChannelServiceErrorCode.POST_IS_NOT_EXISTS,
          message: postResp.error.message,
        },
      };
    }

    const post = postResp.success;

    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: post.channel,
      });

    if (channelCredentialsDto.channel) {
      try {
        const newFiles = await this.groupMessages(newContent.files);
        const diff = oldContent.calcDiff(newContent);
        await this.client.connect(channelCredentialsDto.channel.client);
        await this.deleteMessagesFromChannelByAppId({
          channelId: post.channel,
          messageIds: diff.deletedFiles.map((file) => Number(file.id)),
        });

        for (const file of diff.mutatedFiles) {
          const newFile = newFiles.find((newFile) => newFile.id == file.id);
          await this.editMessageInChannelsByAppId({
            channelId: post.channel,
            messageId: Number(
              post.messages.filter((x) => {
                if (x.messageContentId == file.prev) {
                  return x;
                }
              })[0].tgId,
            ),
            newMessage: file.text,
            newFileMetadata: newFile ? newFile.fileMetadata : undefined,
          });
        }

        for (const file of diff.mutatedFiles) {
          post.messages.map((x) => {
            if (x.messageContentId == file.prev) {
              x.messageContentId = file.id;
            }
          });
        }

        await this.postService.updateTelegramPostById({
          id: updatePostInput.postId,
          url: post.url,
          channel: post.channel,
          raw: '{}',
          messages: post.messages,
        });

        return {
          success: { postId: updatePostInput.postId },
        };
      } catch (e) {
        console.log('updatePostById::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }
    }
    return { error: channelCredentialsDto.error };
  }

  async inviteToChannelByUsernames(
    inviteInput: InviteToTelegramChannelByUsernamesRequestDto,
  ): Promise<InviteToTelegramChannelByUsernamesResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: inviteInput.id,
      });

    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        await this.channelClient.inviteToChannelByUsernames({
          client: channelCredentialsDto.channel.client,
          usernames: inviteInput.usernames,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        console.log('inviteToChannelByUsernames::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }
      return {
        success: {
          id: inviteInput.id,
        },
      };
    }
    return { error: channelCredentialsDto.error };
  }

  async getChannelInfo(
    getMessagesInput: GetChannelInfoRequestDto,
  ): Promise<GetChannelInfoResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: getMessagesInput.channelId,
      });

    if (channelCredentialsDto.channel) {
      let result: GetFullChannelInfoOutputDto;
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        result = await this.channelClient.getFullChannelInfo({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        console.log('getChannelInfo::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }

      return {
        success: result,
      };
    }
    return { error: channelCredentialsDto.error };
  }

  async getChannelParticipant(
    getParticipantInput: GetChannelParticipantRequestDto,
  ): Promise<GetChannelParticipantResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: getParticipantInput.channelId,
      });

    let result: GetChannelParticipantOutputDto;
    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        result = await this.channelClient.getChannelParticipant({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          username: getParticipantInput.username,
        });
      } catch (e) {
        console.log('getChannelParticipant::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }

      return {
        success: result,
      };
    }
    return { error: channelCredentialsDto.error };
  }

  async readMessages(
    readMessagesInput: ReadMessagesRequestDto,
  ): Promise<ReadMessagesResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: readMessagesInput.channelId,
      });

    let result: boolean;
    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        result = await this.channelClient.readMessageContents({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          ids: readMessagesInput.messageIds.map((id) => Number(id)),
        });
        console.log(result);
      } catch (e) {
        console.log('readMessages::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }

      return {
        success: { read: result },
      };
    }
    return { error: channelCredentialsDto.error };
  }

  getEmojisList(): GetEmojisListResponse {
    const emojis: string[] = [];
    const emojisInput = Emoji.emojisToArray();
    for (const emojiPair of emojisInput) {
      emojis.push(emojiPair.left);
    }
    return { emojis };
  }

  async sendReaction(
    sendReactionInput: SendReactionRequestDto,
  ): Promise<SendReactionResponseDto> {
    let client: TelegramClient | undefined = undefined;
    try {
      const post = await this.getPostAndHandleRequest(sendReactionInput.postId);
      const channelCredentialsDto: ChannelCredentialsDto =
        await this.getChannelCredentialsDto({
          channelIdStr: post.channel,
        });

      if (channelCredentialsDto.channel) {
        client = channelCredentialsDto.channel.client;
        await this.client.connect(client);
        await this.channelClient.readMessageContents({
          client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          ids: post.messages.map((message) => Number(message.tgId)),
        });
        await this.channelClient.sendReaction({
          client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          msgId: Number(post.messages[0].tgId),
          reaction: {
            type: ReactionEmoji_ReactionTypes.STANDART,
            emoji: sendReactionInput.emoji,
          },
        });

        return {
          success: { emoji: sendReactionInput.emoji },
        };
      }
      return { error: channelCredentialsDto.error };
    } catch (e) {
      console.log('sendReaction::');
      return {
        error: this.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      if (client) await this.client.disconnect(client);
    }
  }

  async cancelReaction(
    cancelReactionInput: CancelReactionRequestDto,
  ): Promise<CancelReactionResponseDto> {
    let client: TelegramClient | undefined = undefined;
    try {
      const post = await this.getPostAndHandleRequest(
        cancelReactionInput.postId,
      );
      const channelCredentialsDto: ChannelCredentialsDto =
        await this.getChannelCredentialsDto({
          channelIdStr: post.channel,
        });

      if (channelCredentialsDto.channel) {
        client = channelCredentialsDto.channel.client;
        await this.client.connect(channelCredentialsDto.channel.client);
        const resp = await this.channelClient.cancelReaction({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          msgId: Number(post.messages[0].tgId),
        });
        console.log(resp);

        return {
          success: { succeed: true },
        };
      }
      return { error: channelCredentialsDto.error };
    } catch (e) {
      console.log('sendReaction::', e);
      return {
        error: this.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      if (client) await this.client.disconnect(client);
    }
  }

  async ifUserReactedOnMessage(
    ifUserReactedInput: CheckReactionRequestDto,
  ): Promise<CheckReactionResponseDto> {
    let client: TelegramClient | undefined = undefined;
    try {
      const post = await this.getPostAndHandleRequest(
        ifUserReactedInput.postId,
      );
      const channelCredentialsDto: ChannelCredentialsDto =
        await this.getChannelCredentialsDto({
          channelIdStr: post.channel,
        });

      if (channelCredentialsDto.channel) {
        client = channelCredentialsDto.channel.client;
        await this.client.connect(channelCredentialsDto.channel.client);
        const result = await this.channelClient.checkReacted({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          msgId: Number(post.messages[0].tgId),
          reaction: {
            type: ReactionEmoji_ReactionTypes.STANDART,
            emoji: ifUserReactedInput.emoji,
          },
        });

        return {
          success: {
            isReacted: result,
          },
        };
      }
      return { error: channelCredentialsDto.error };
    } catch (e) {
      console.log('sendReaction::', e);
      return {
        error: this.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      if (client) await this.client.disconnect(client);
    }
  }

  async joinChannel({
    channelId,
  }: JoinLeaveChannelRequestDto): Promise<JoinLeaveChannelResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: channelId,
      });

    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        const channelInfo = await this.channelClient.getChannelInfo({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          // accessHash: channelCredentialsDto.channel.accessHash,
        });
        if (!channelInfo.left) throw new Error('USER_ALREADY_PARTICIPANT');
        await this.channelClient.joinChannel({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        console.log('joinChannel::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }

      return {
        success: {
          succeed: true,
        },
      };
    }
    return { error: channelCredentialsDto.error };
  }

  async leaveChannel({
    channelId,
  }: JoinLeaveChannelRequestDto): Promise<JoinLeaveChannelResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: channelId,
      });

    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        const channelInfo = await this.channelClient.getChannelInfo({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          // accessHash: channelCredentialsDto.channel.accessHash,
        });
        if (channelInfo.creator) throw new Error('USER_CREATOR');
        if (channelInfo.left) throw new Error('USER_NOT_PARTICIPANT');
        await this.channelClient.leaveChannel({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        console.log('leaveChannel::');
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }

      return {
        success: {
          succeed: true,
        },
      };
    }
    return { error: channelCredentialsDto.error };
  }

  async forwardMessages({
    appId,
    fromChannelUsername,
    toChannelUsername,
    messageIds,
  }: ForwardMessagesRequestDto): Promise<ForwardMessagesResponseDto> {
    const clientResponse = await this.getTelegramClientByAppId(appId);
    if (!clientResponse.client) {
      return {
        error: { ...this.getTelegramCientHandlingError(clientResponse) },
      };
    } else {
      try {
        await this.client.connect(clientResponse.client);

        const fromNotExist = await this.channelClient.checkUsername({
          client: clientResponse.client,
          username: fromChannelUsername,
        });
        if (fromNotExist) {
          throw new Error(
            'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + fromChannelUsername,
          );
        }

        const toNotExist = await this.channelClient.checkUsername({
          client: clientResponse.client,
          username: toChannelUsername,
        });
        if (toNotExist) {
          throw new Error(
            'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + toChannelUsername,
          );
        }

        const newMessageId = await this.channelClient.forwardMessages({
          client: clientResponse.client,
          usernameFrom: fromChannelUsername,
          usernameTo: toChannelUsername,
          ids: messageIds.map((id) => Number(id)),
        });
        return { success: { newMessageId: newMessageId.toString() } };
      } catch (e) {
        console.log('forwardMessages::' + e);
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(clientResponse.client);
      }
    }
  }
}
