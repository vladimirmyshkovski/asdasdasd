/* eslint-disable prettier/prettier */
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
  ChannelCredentialsDto,
  DeleteMessagesFromChannelByAppIdRequestDto,
  DeleteMessagesFromChannelByAppIdResponseDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
  ChannelErrors,
  ChannelError,
  SendMessageInChannelByAppIdRequestDto,
  SendMessageInChannelByAppIdResponseDto,
  SendMessageInChannelByAppIdOutputDto,
  FileMetadata,
  FileDto,
  ImageDementions,
  GetMessageHistoryOfChannelByAppIdRequestDto,
  GetMessageHistoryOfChannelByAppIdResponseDto,
  UpdatePostByIdResponseDto,
  UpdatePostByIdRequestDto,
  ContentDto,
  FileRequestDto,
} from './dto';
import {
  TelegramChannelServiceErrorCode,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  DeletePostByIdRequest,
  DeletePostByIdResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { ConstraintViolationError } from 'edgedb/dist/errors';

import { TelegramAppService } from '../app';
import { TelegramClientProvider } from '../common/provider/client.provider';
import { TelegramChannelClientProvider } from './provider/client.provider';

import { RPCError } from 'telegram/errors';
import * as bigInt from 'big-integer';

import { Api } from 'telegram';
import * as Sharp from 'sharp';
import { CreateTelegramPostRequestDto, TelegramPostService } from '../post';
import {
  EditMessageInChannelByAppIdRequestDto,
  EditMessageInChannelByAppIdResponseDto,
} from './dto/editMessageInChannelByAppId.dto';
import {
  InviteToTelegramChannelByUsernamesRequestDto,
  InviteToTelegramChannelByUsernamesResponseDto,
} from './dto/inviteToChannelByUsernames.dto';
import {
  GetChannelInfoOutputDto,
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
} from './dto/getChannelInfo.dto';
import {
  GetChannelParticipantOutputDto,
  GetChannelParticipantRequestDto,
  GetChannelParticipantResponseDto,
} from './dto/getChannelParticipant.dto';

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
  ) { }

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

  async getChannelCredentialsDto({
    channelIdStr,
  }: {
    channelIdStr: string;
  }): Promise<ChannelCredentialsDto> {
    const channel = await this.getTelegramChannelById({
      id: channelIdStr,
    });
    const channelErrors: ChannelErrors = new ChannelErrors();
    if (!channel.success) {
      console.log(channelErrors.getErrorValue('TELEGRAM_APP_IS_NOT_EXISTS'));
      return {
        error: {
          code: channelErrors.getErrorValue('TELEGRAM_CHANNEL_IS_NOT_EXISTS'), //SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_CHANNEL_IS_NOT_EXISTS,
          message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
        },
      };
    }

    const { channelId, accessHash, username, appId } = channel.success;

    const app = await this.appService.getTelegramAppById({ id: appId });
    if (!app) {
      return {
        error: {
          code: channelErrors.getErrorValue('TELEGRAM_APP_IS_NOT_EXISTS'), //SendMessageInChannelByAppIdErrorResponse_ErrorCode.TELEGRAM_APP_IS_NOT_EXISTS,
          message: 'TELEGRAM_APP_IS_NOT_EXISTS',
        },
      };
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

  providerErrorsHandler({ error }: { error: any }): ChannelError {
    const channelErrors: ChannelErrors = new ChannelErrors();
    if (error instanceof RPCError) {
      return {
        code: channelErrors.getErrorValue(error.errorMessage),
        message: error.errorMessage,
      };
    } else {
      const msg: string = error.message;
      if (msg.includes('no such file or directory'))
        return {
          code: channelErrors.getErrorValue('WRONG_FILE_URL'),
          message: error.message,
        };
      else if (msg.includes('Empty File'))
        return {
          code: channelErrors.getErrorValue('CAN_NOT_SEND_EMPTY_FILE'),
          message: error.message,
        };
      return {
        code: channelErrors.getErrorValue('UNRECOGNIZED'),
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
      let fileMetadata = await FileMetadata.fromUrl(
        inputFiles[i].url,
      );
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
        } else if (
          fileMetadata.GetFileExt() !== 'gif' &&
          hasGif === true
        ) {
          throw new RPCError(
            'CAN_NOT_GROUP_DIFFERENT_FILES',
            new Api.messages.SendMultiMedia({}),
          );
        }
        if (
          fileMetadata.MoreOneMB() &&
          fileMetadata.GetFileExt() !== 'gif'
        ) {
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
    
        caption =
          inputFiles[i].text === undefined
            ? ''
            : inputFiles[i].text;
        outputFiles.push({
          fileMetadata,
          text: caption,
          id: inputFiles[i].id,
        });
      }
    }
    return outputFiles;
  }

  async sendMessageToChannelsByAppId(
    messageInput: SendMessageInChannelByAppIdRequestDto,
  ): Promise<SendMessageInChannelByAppIdResponseDto> {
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
        let response: SendMessageInChannelByAppIdOutputDto = {
          url: ``,
          fileIds: [],
        };
        if (messageInput.files.length == 1) {
          let resp: number;
          if (!messageInput.files[0].url || messageInput.files[0].url == '') {
            resp = await this.channelClient.sendMessageInChannelByAppId({
              client: channelCredentialsDto.channel.client,
              message: messageInput.files[0].text,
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
                message: messageInput.files[0].text,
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

          // let type = '';
          // let hasGif = false;
          // let caption = '';
          // for (let i = 0; i < messageInput.files.length; i++) {
          //   let fileMetadata = await FileMetadata.fromUrl(
          //     messageInput.files[i].url,
          //   );
          //   if (type === '') type = fileMetadata.GetFileType();
          //   if (fileMetadata.GetFileType() === 'text') type = 'application';
          //   if (
          //     fileMetadata.GetFileType() === 'video' ||
          //     fileMetadata.GetFileType() === 'image'
          //   )
          //     type = 'graphics';
          //   else if (fileMetadata.GetFileType() !== type)
          //     throw new RPCError(
          //       'CAN_NOT_GROUP_DIFFERENT_FILES',
          //       new Api.messages.SendMultiMedia({}),
          //     );
          //   if (fileMetadata.GetFileType() === 'image') {
          //     if (fileMetadata.GetFileExt() === 'gif') {
          //       if (i === 0) {
          //         hasGif = true;
          //       } else if (i > 0 && hasGif === false) {
          //         throw new RPCError(
          //           'CAN_NOT_GROUP_DIFFERENT_FILES',
          //           new Api.messages.SendMultiMedia({}),
          //         );
          //       }
          //     } else if (
          //       fileMetadata.GetFileExt() !== 'gif' &&
          //       hasGif === true
          //     ) {
          //       throw new RPCError(
          //         'CAN_NOT_GROUP_DIFFERENT_FILES',
          //         new Api.messages.SendMultiMedia({}),
          //       );
          //     }
          //     if (
          //       fileMetadata.MoreOneMB() &&
          //       fileMetadata.GetFileExt() !== 'gif'
          //     ) {
          //       const d = fileMetadata.getDementions() as ImageDementions;
          //       const width = Math.round(d.width / 2.5);
          //       const height = Math.round(d.height / 2.5);
          //       const buffer = await Sharp(fileMetadata.GetFileBuffer())
          //         .resize({
          //           width: width,
          //           height: height,
          //         })
          //         .jpeg({ mozjpeg: true })
          //         .toBuffer();
          //       fileMetadata = FileMetadata.fromBuffer(
          //         buffer,
          //         fileMetadata.GetUrl(),
          //         width,
          //         height,
          //       );
          //     }
          //   }

          //   caption =
          //     messageInput.files[i].text === undefined
          //       ? ''
          //       : messageInput.files[i].text;
          //   files.push({
          //     fileMetadata,
          //     text: caption,
          //     id: messageInput.files[i].id,
          //   });
          // }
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

  async getMessageHistoryOfChannelByAppId(
    getMessagesInput: GetMessageHistoryOfChannelByAppIdRequestDto,
  ): Promise<GetMessageHistoryOfChannelByAppIdResponseDto> {
    const channelCredentialsDto: ChannelCredentialsDto =
      await this.getChannelCredentialsDto({
        channelIdStr: getMessagesInput.channelId,
      });

    if (channelCredentialsDto.channel) {
      let result;
      try {
        await this.client.connect(channelCredentialsDto.channel.client);

        result = await this.channelClient.getMessagesHistoryOfChannelByAppId({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          limit: getMessagesInput.limit,
          offset: getMessagesInput.offset,
        });
      } catch (e) {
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
          messages: result,
        },
      };
    }
    return { error: channelCredentialsDto.error };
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
        result = await this.channelClient.deleteMessagesFromChannelByAppId({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          messageIds: deleteMessagesInput.messageIds,
        });
      } catch (e) {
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

  async deletePostById(
    deletePostInput: DeletePostByIdRequest,
  ): Promise<DeletePostByIdResponse> {
    const post = await this.postService.getTelegramPostById({
      id: deletePostInput.postId,
    });

    if (!post.success) {
      if (!post.error)
        return {
          error: {
            code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
            message: 'UNRECOGNIZED',
          },
        };
      return {
        error: {
          code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
          message: post.error.message,
        },
      };
    }

    const messageIds: number[] = post.success.messages.map((msg) =>
      Number(msg.tgId),
    );

     console.log(messageIds);

    const resp = await this.deleteMessagesFromChannelByAppId({
      channelId: post.success.channel,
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
        // const fileMetadata =
        //   newMessageInput.newFileUrl !== undefined
        //     ? await FileMetadata.fromUrl(newMessageInput.newFileUrl)
        //     : undefined;

        await this.client.connect(channelCredentialsDto.channel.client);
        const msg = await this.channelClient.getMessage({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          id: Number(newMessageInput.message.id),
        });
        if (!msg.hasMedia && newMessageInput.message.fileMetadata !== undefined) {
          throw new RPCError('CAN_NOT_ADD_FILE_WHILE_EDITING',
                new Api.messages.SendMultiMedia({}),)
        }
        await this.channelClient.editMessageInChannelByAppId({
          client: channelCredentialsDto.channel.client,
          messageId: Number(newMessageInput.message.id),
          newMessage: newMessageInput.message.text,
          newFileMetadata: newMessageInput.message.fileMetadata,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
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

        //const postData = JSON.parse(postSuccses.raw);
        for (const file of diff.mutatedFiles) {
          await this.editMessageInChannelsByAppId({
            channelId: post.channel,
            message: {
              id:  post.messages.filter((x) => {
                if (x.messageContentId == file.prev) {
                  return x;
                }
              })[0].tgId,
              text: file.text,
              fileMetadata: newFiles.filter((newFile) => newFile.id == file.id)[0].fileMetadata
            }
            // messageId: Number(
            //   post.messages.filter((x) => {
            //     if (x.messageContentId == file.prev) {
            //       return x;
            //     }
            //   })[0].tgId,
            // ), //Number(file.id),
            // newMessage: file.text !== '' ? file.text : undefined,
            // newFileUrl: file.url !== '' ? file.url : undefined,
          });
        }

        for (const file of diff.mutatedFiles) {
          post.messages.map((x) => {
            if (x.id == file.prev) {
              x.id = file.id;
            }
          });
        }

        await this.postService.updateTelegramPostById({
          id: updatePostInput.postId,
          url: post.url,
          channel: post.channel,
          raw: '',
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
      let result: GetChannelInfoOutputDto;
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        result = await this.channelClient.getChannelInfo({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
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

  checkFileLoadingProgress(url: string): number {
    const progress = this.channelClient.getLoadingState();
    if (progress === 0.0) return -1;
    return progress;
  }
}
