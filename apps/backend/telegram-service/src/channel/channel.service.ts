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
import { Api, TelegramClient } from 'telegram';
import { RPCError } from 'telegram/errors';

import { TelegramAppService } from '../app';
import { TelegramClientProvider } from '../common/provider/client.provider';
import {
  CreateTelegramPostRequestDto,
  GetTelegramPostByIdSuccessResponseDto,
  TelegramPostService,
} from '../post';

import { TelegramChannelHelper } from './channel.helper';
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
    private readonly helper: TelegramChannelHelper,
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
      for (const channelDto of request) {
        const usernameFree: boolean = await this.channelClient.checkUsername({
          client,
          username: channelDto.username,
        });
        if (!usernameFree) {
          existingUsernames.push(channelDto.username);
        }
      }
    } catch (e) {
      console.log(e);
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
    const channels = await this.database.getTelegramChannelsByAccount({
      account: input.account,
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
        throw new Error('Telegram App does not exist');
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

      try {
        await this.client.connect(client);
        channels = await this.channelClient.getAdminedPublicChannels({
          ...input,
          client,
        });
      } finally {
        await this.client.disconnect(client);
      }

      return {
        success: {
          channels,
        },
      };
    } catch (error) {
      return {
        error: {
          code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
          message: 'CHANNELS_NOT_EXISTS',
        },
      };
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

  async getChannelCredentials({
    channelIdStr,
  }: {
    channelIdStr: string;
  }): Promise<ChannelCredentialsDto> {
    const channel = await this.getTelegramChannelById({
      id: channelIdStr,
    });
    if (!channel.success) {
      return {
        error: {
          code: ChannelErrors.getErrorValue('TELEGRAM_CHANNEL_IS_NOT_EXISTS'),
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
            code: ChannelErrors.getErrorValue('UNRECOGNIZED'),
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
      return {
        code: ChannelErrors.handleError(msg),
        message: error.message,
      };
    }
  }

  async sendMessageToChannelsByAppId(
    messageInput: SendMessageInChannelByChannelIdRequestDto,
  ): Promise<SendMessageInChannelByChannelIdResponseDto> {
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: messageInput.channelId,
      });

    // messageInput.message =
    //   messageInput.message === undefined ? '' : messageInput.message;
    if (channelCredentials.channel) {
      try {
        await this.client.connect(channelCredentials.channel.client);
        let response: SendMessageInChannelByChannelIdOutputDto = {
          url: ``,
          fileIds: [],
        };
        if (messageInput.files.length == 1) {
          let resp: number;
          if (!messageInput.files[0].url || messageInput.files[0].url == '') {
            resp = await this.channelClient.sendMessageInChannelByChannelId({
              client: channelCredentials.channel.client,
              message: messageInput.files[0].text
                ? messageInput.files[0].text
                : '',
              channelId: channelCredentials.channel.channelId,
              accessHash: channelCredentials.channel.accessHash,
            });
          } else {
            const fileMetadata = await FileMetadata.fromUrl(
              messageInput.files[0].url,
            );
            resp = await this.channelClient.sendFile({
              sendMessageInput: {
                client: channelCredentials.channel.client,
                channelId: channelCredentials.channel.channelId,
                accessHash: channelCredentials.channel.accessHash,
                message: messageInput.files[0].text
                  ? messageInput.files[0].text
                  : '',
              },
              fileMetadata,
            });
          }
          response = {
            url: `https://t.me/${channelCredentials.channel.username}/${resp}`,
            fileIds: [{ messageContentId: '1', tgId: resp.toString() }],
          };
        } else {
          const files: FileDto[] = await this.helper.groupMessages(
            messageInput.files,
          );

          const resp = await this.channelClient.sendFiles({
            client: channelCredentials.channel.client,
            channelId: channelCredentials.channel.channelId,
            accessHash: channelCredentials.channel.accessHash,
            files,
          });

          response = {
            ...resp,
            url: `https://t.me/${channelCredentials.channel.username}/${resp.fileIds[0].tgId}`,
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
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }
    }
    return { error: channelCredentials.error };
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

  async getMessageHistoryOfChannelByChannelId(
    input: GetMessageHistoryOfChannelByChannelIdRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    const { channelId, offset, limit } = input;
    const { success, error } = await this.getTelegramChannelById({
      id: channelId,
    });
    let username = '';
    if (success) {
      username = success.username;
    }
    // TODO: It is necessary to save history in the database and read from it.
    // Use this method only for filling the database, not for reading from the
    // client.
    // Need to refactor this method. Need to simplify, break it down into
    // simpler functions.
    /*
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
    */
    const { client } = await this.getTelegramClientByChannelId(channelId);
    if (!client) {
      throw new Error();
    }
    const result: GetMessageHistoryOfChannelByChannelIdSuccessResponseDto[] =
      [];
    try {
      await this.client.connect(client);
      if (
        await this.channelClient.checkUsername({
          client,
          username,
        })
      ) {
        throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
      }
    } catch (error) {
      return {
        error: this.providerErrorsHandler({
          error,
        }),
      };
    }

    try {
      const resultOutput =
        await this.channelClient.getMessagesHistoryOfChannelByChannelId({
          client,
          username,
          limit: limit,
          offset: offset,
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
          }
          message.forwardedFrom = {
            originalMessageId: messageOutput.forwardedFrom.originalMessageId,
            channelUsername: channelUsername,
          };
        }
        result.push(message);
      }
    } catch (e) {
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
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: deleteMessagesInput.channelId,
      });

    let result;
    if (channelCredentials.channel) {
      try {
        await this.client.connect(channelCredentials.channel.client);
        // result = 2;
        result = await this.channelClient.deleteMessagesFromChannelByChannelId({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
          messageIds: deleteMessagesInput.messageIds,
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }

      return {
        success: {
          deletedAmount: result,
        },
      };
    }
    return { error: channelCredentials.error };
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

      const resp = await this.deleteMessagesFromChannelByAppId({
        channelId: post.channel,
        messageIds,
      });
      // const deletedPostId = await
      // this.deletePostInfo(deletePostInput.postId);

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
      if (postId.error) throw new Error(postId.error.message);
      else throw new Error('UNRECOGNIZED');
    }
    return postId.success.id;
  }

  async editMessageInChannelsByAppId(
    newMessageInput: EditMessageInChannelByAppIdRequestDto,
  ): Promise<EditMessageInChannelByAppIdResponseDto> {
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: newMessageInput.channelId,
      });

    if (channelCredentials.channel) {
      try {
        await this.client.connect(channelCredentials.channel.client);
        const msg = await this.channelClient.getMessage({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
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
          client: channelCredentials.channel.client,
          messageId: Number(newMessageInput.messageId),
          newMessage: newMessageInput.newMessage,
          newFileMetadata: newMessageInput.newFileMetadata,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }
    }
    return { error: channelCredentials.error };
  }

  async updatePostById(
    updatePostInput: UpdatePostByIdRequestDto,
  ): Promise<UpdatePostByIdResponseDto> {
    if (!updatePostInput.oldContent || !updatePostInput.newContent)
      return {
        error: {
          code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          message: 'CONTENT_UNDEFINED',
        },
      };
    const oldContent: ContentDto = updatePostInput.oldContent;
    const newContent: ContentDto = updatePostInput.newContent;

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

    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: post.channel,
      });

    if (channelCredentials.channel) {
      try {
        const newFiles = await this.helper.groupMessages(newContent.files);
        const diff = oldContent.calcDiff(newContent);
        await this.client.connect(channelCredentials.channel.client);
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
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }
    }
    return { error: channelCredentials.error };
  }

  async inviteToChannelByUsernames(
    inviteInput: InviteToTelegramChannelByUsernamesRequestDto,
  ): Promise<InviteToTelegramChannelByUsernamesResponseDto> {
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: inviteInput.id,
      });

    if (channelCredentials.channel) {
      try {
        await this.client.connect(channelCredentials.channel.client);
        await this.channelClient.inviteToChannelByUsernames({
          client: channelCredentials.channel.client,
          usernames: inviteInput.usernames,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }
      return {
        success: {
          id: inviteInput.id,
        },
      };
    }
    return { error: channelCredentials.error };
  }

  async getChannelInfo(
    getMessagesInput: GetChannelInfoRequestDto,
  ): Promise<GetChannelInfoResponseDto> {
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: getMessagesInput.channelId,
      });

    if (channelCredentials.channel) {
      let result: GetFullChannelInfoOutputDto;
      try {
        await this.client.connect(channelCredentials.channel.client);
        result = await this.channelClient.getFullChannelInfo({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }

      return {
        success: result,
      };
    }
    return { error: channelCredentials.error };
  }

  async getChannelParticipant(
    getParticipantInput: GetChannelParticipantRequestDto,
  ): Promise<GetChannelParticipantResponseDto> {
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: getParticipantInput.channelId,
      });

    let result: GetChannelParticipantOutputDto;
    if (channelCredentials.channel) {
      try {
        await this.client.connect(channelCredentials.channel.client);
        result = await this.channelClient.getChannelParticipant({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
          username: getParticipantInput.username,
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }

      return {
        success: result,
      };
    }
    return { error: channelCredentials.error };
  }

  async readMessages(
    readMessagesInput: ReadMessagesRequestDto,
  ): Promise<ReadMessagesResponseDto> {
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: readMessagesInput.channelId,
      });

    let result: boolean;
    if (channelCredentials.channel) {
      try {
        await this.client.connect(channelCredentials.channel.client);
        result = await this.channelClient.readMessageContents({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
          ids: readMessagesInput.messageIds.map((id) => Number(id)),
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }

      return {
        success: { read: result },
      };
    }
    return { error: channelCredentials.error };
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
      const channelCredentials: ChannelCredentialsDto =
        await this.getChannelCredentials({
          channelIdStr: post.channel,
        });

      if (channelCredentials.channel) {
        client = channelCredentials.channel.client;
        await this.client.connect(client);
        await this.channelClient.readMessageContents({
          client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
          ids: post.messages.map((message) => Number(message.tgId)),
        });
        await this.channelClient.sendReaction({
          client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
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
      return { error: channelCredentials.error };
    } catch (e) {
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
      const channelCredentials: ChannelCredentialsDto =
        await this.getChannelCredentials({
          channelIdStr: post.channel,
        });

      if (channelCredentials.channel) {
        client = channelCredentials.channel.client;
        await this.client.connect(channelCredentials.channel.client);
        const resp = await this.channelClient.cancelReaction({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
          msgId: Number(post.messages[0].tgId),
        });

        return {
          success: { succeed: true },
        };
      }
      return { error: channelCredentials.error };
    } catch (e) {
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
      const channelCredentials: ChannelCredentialsDto =
        await this.getChannelCredentials({
          channelIdStr: post.channel,
        });

      if (channelCredentials.channel) {
        client = channelCredentials.channel.client;
        await this.client.connect(channelCredentials.channel.client);
        const result = await this.channelClient.checkReacted({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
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
      return { error: channelCredentials.error };
    } catch (e) {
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
    const channelCredentials: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: channelId,
      });

    if (channelCredentials.channel) {
      try {
        await this.client.connect(channelCredentials.channel.client);
        const channelInfo = await this.channelClient.getChannelInfo({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
        });
        if (!channelInfo.left) throw new Error('USER_ALREADY_PARTICIPANT');
        await this.channelClient.joinChannel({
          client: channelCredentials.channel.client,
          channelId: channelCredentials.channel.channelId,
          accessHash: channelCredentials.channel.accessHash,
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
            error: e,
          }),
        };
      } finally {
        await this.client.disconnect(channelCredentials.channel.client);
      }

      return {
        success: {
          succeed: true,
        },
      };
    }
    return { error: channelCredentials.error };
  }

  async leaveChannel({
    channelId,
  }: JoinLeaveChannelRequestDto): Promise<JoinLeaveChannelResponseDto> {
    const { channel, error }: ChannelCredentialsDto =
      await this.getChannelCredentials({
        channelIdStr: channelId,
      });

    if (channel) {
      try {
        await this.client.connect(channel.client);
        const channelInfo = await this.channelClient.getChannelInfo({
          client: channel.client,
          channelId: channel.channelId,
        });
        if (channelInfo.creator) throw new Error('USER_CREATOR');
        if (channelInfo.left) throw new Error('USER_NOT_PARTICIPANT');
        await this.channelClient.leaveChannel({
          client: channel.client,
          channelId: channel.channelId,
          accessHash: channel.accessHash,
        });
      } catch (e) {
        return {
          error: this.providerErrorsHandler({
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
    return { error };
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
