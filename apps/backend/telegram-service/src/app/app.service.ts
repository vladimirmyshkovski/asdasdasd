import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import {
  ChannelCredentialsDto,
  ChannelError,
  CreateTelegramAppInputDto,
  CreateTelegramAppOutputDto,
  GetTelegramAppByIdInputDto,
  GetTelegramAppByIdOutputDto,
  GetTelegramAppsByAccountIntputDto,
  GetTelegramAppsByAccountOutputDto,
  SendCodeByIdInputDto,
  SendCodeByIdOutputDto,
  UpdateTelegramAppByIdInputDto,
  UpdateTelegramAppByIdOutputDto,
  VerifyCodeByIdInputDto,
  VerifyCodeByIdOutputDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
  SendMessageInChannelByAppIdErrors,
  SendMessageInChannelByAppIdRequestDto,
  SendMessageInChannelByAppIdResponseDto,
  GetMessageHistoryOfChannelByAppIdErrors,
  GetMessageHistoryOfChannelByAppIdRequestDto,
  GetMessageHistoryOfChannelByAppIdResponseDto,
  DeleteMessagesFromChannelByAppIdErrors,
  DeleteMessagesFromChannelByAppIdRequestDto,
  DeleteMessagesFromChannelByAppIdResponseDto,
  EditMessageInChannelByAppIdErrors,
  EditMessageInChannelByAppIdRequestDto,
  EditMessageInChannelByAppIdResponseDto,
  GetChannelInfoErrors,
  GetChannelInfoOutputDto,
  GetChannelParticipantErrors,
  GetChannelParticipantOutputDto,
  ChannelErrors,
  InviteToChannelByUsernamesErrors,
  FileDto,
  FileMetadata,
  ImageDementions,
  SendMessageInChannelByAppIdOutputDto,
  GetTelegramAppsCountByAccountIntputDto,
  GetTelegramAppsCountByAccountOutputDto,
} from './dto';
import {
  TelegramAppDatabaseProvider,
  TelegramClientProvider,
} from './provider';
import { logger } from './app.logger';
import {
  CheckFileLoadingProgressErrorResponse_ErrorCode,
  CheckFileLoadingProgressResponse,
  DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode,
  EditMessageInChannelByAppIdErrorResponse_ErrorCode,
  GetAdminedPublicChannelsByIdErrorResponse_ErrorCode,
  GetChannelInfoErrorResponse_ErrorCode,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelParticipantErrorResponse_ErrorCode,
  GetChannelParticipantRequest,
  GetChannelParticipantResponse,
  GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode,
  InviteToChannelByUsernamesErrorResponse_ErrorCode,
  InviteToChannelByUsernamesRequest,
  InviteToChannelByUsernamesResponse,
  SendMessageInChannelByAppIdErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { RPCError } from 'telegram/errors/RPCBaseErrors';
import { Api } from 'telegram/tl/api';
import * as Sharp from 'sharp';
import { TelegramChannelService } from '../channel/channel.service';
import { CreateTelegramPostRequestDto, TelegramPostService } from '../post';
import * as bigInt from 'big-integer';
import {
  ContentDto,
  UpdatePostByIdRequestDto,
  UpdatePostByIdResponseDto,
} from './dto/updatePostById.dto';

@Injectable()
export class TelegramAppService {
  private readonly logger: LoggerService = logger;
  constructor(
    @InjectQueue('telegram:auth') private authQueue: Queue,
    public readonly client: TelegramClientProvider,
    private readonly database: TelegramAppDatabaseProvider,
    private readonly channelService: TelegramChannelService,
    private readonly postService: TelegramPostService,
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

  async getTelegramAppsCountByAccount(
    input: GetTelegramAppsCountByAccountIntputDto,
  ): Promise<GetTelegramAppsCountByAccountOutputDto> {
    return await this.database.getTelegramAppsCountByAccount(input);
  }

  async sendCodeByAppId(
    input: SendCodeByIdInputDto,
  ): Promise<SendCodeByIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.database.getTelegramAppById({ id });
      if (!app) {
        return { sent: false };
      }

      const job = await this.authQueue.add(
        'sendCode',
        {
          id: input.id,
          ...app,
        },
        { timeout: 30000 },
      );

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
    input: VerifyCodeByIdInputDto,
  ): Promise<VerifyCodeByIdOutputDto> {
    try {
      const { id, code } = input;
      const app = await this.database.getTelegramAppById({ id });
      console.log('app in verifyCodeByAppId', app);
      if (!app) {
        return { verified: false };
      }
      const job = await this.authQueue.add(
        'verifyCode',
        {
          id,
          code,
        },
        { timeout: 30000 },
      );
      console.log('verify job in verifyCodeByAppId', job);
      return { verified: true };
    } catch (error) {
      console.error('error', error);
      return { verified: false };
    }
  }

  async getAdminedPublicChannelsById(
    input: GetAdminedPublicChannelsByIdInputDto,
  ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.database.getTelegramAppById({ id });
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
      /*{
        username: string;
        title: string;
        channelId: string;
        photo: { id: string; buffer: string };
        creator: boolean;
        accessHash?: string;
        participantsCount: number;
      }[] = [];
      */
      try {
        await this.client.connect(client);
        channels = await this.client.getAdminedPublicChannels({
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
          code: GetAdminedPublicChannelsByIdErrorResponse_ErrorCode.CHANNELS_NOT_EXISTS,
          message: 'CHANNELS_NOT_EXISTS',
        },
      };
    }
  }

  async getChannelCredentialsDto<T>({
    channelIdStr,
    channelErrors,
  }: {
    channelIdStr: string;
    channelErrors: ChannelErrors<T>;
  }): Promise<ChannelCredentialsDto<T>> {
    const channel = await this.channelService.getTelegramChannelById({
      id: channelIdStr,
    });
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

    const app = await this.database.getTelegramAppById({ id: appId });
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

  providerErrorsHandler<T>({
    channelErrors,
    error,
  }: {
    channelErrors: ChannelErrors<T>;
    error: any;
  }): ChannelError<T> {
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

  async sendMessageToChannelsByAppId(
    messageInput: SendMessageInChannelByAppIdRequestDto,
  ): Promise<SendMessageInChannelByAppIdResponseDto> {
    const channelErrors: SendMessageInChannelByAppIdErrors =
      new SendMessageInChannelByAppIdErrors();
    const channelCredentialsDto: ChannelCredentialsDto<SendMessageInChannelByAppIdErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<SendMessageInChannelByAppIdErrorResponse_ErrorCode>(
        {
          channelIdStr: messageInput.channelId,
          channelErrors,
        },
      );

    console.log('messageInput', messageInput);

    // messageInput.message =
    //   messageInput.message === undefined ? '' : messageInput.message;
    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        let response: SendMessageInChannelByAppIdOutputDto = {
          url: ``,
          singleMessageId: -1,
          fileIds: [],
        };
        // if (!messageInput.files || messageInput.files.length == 0) {
        //   const resp = await this.client.sendMessageInChannelByAppId({
        //     client: channelCredentialsDto.channel.client,
        //     message: messageInput.message,
        //     channelId: channelCredentialsDto.channel.channelId,
        //     accessHash: channelCredentialsDto.channel.accessHash,
        //   });

        //   response = {
        //     url: `https://t.me/${channelCredentialsDto.channel.username}/${resp}`,
        //     singleMessageId: resp,
        //     fileIds: [],
        //   };
        // } else
        if (messageInput.files.length == 1) {
          let resp: number;
          if (!messageInput.files[0].url || messageInput.files[0].url == '') {
            resp = await this.client.sendMessageInChannelByAppId({
              client: channelCredentialsDto.channel.client,
              message: messageInput.files[0].text,
              channelId: channelCredentialsDto.channel.channelId,
              accessHash: channelCredentialsDto.channel.accessHash,
            });
          } else {
            const fileMetadata = await FileMetadata.fromUrl(
              messageInput.files[0].url,
            );
            resp = await this.client.sendFile({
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
            singleMessageId: resp,
            fileIds: [],
          };
        } else {
          const files: FileDto[] = [];
          let type = '';
          let hasGif = false;
          let caption = '';
          //const hasCaption = false;
          for (let i = 0; i < messageInput.files.length; i++) {
            let fileMetadata = await FileMetadata.fromUrl(
              messageInput.files[i].url,
            );
            //console.log(fileMetadata.GetFileName(), fileMetadata.GetFileType());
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
              //console.log(fileMetadata.GetFileName());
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
            }

            caption =
              messageInput.files[i].text === undefined
                ? ''
                : messageInput.files[i].text;
            //console.log(caption);
            //if (caption !== '') hasCaption = true;
            files.push({
              fileMetadata,
              text: caption,
              id: messageInput.files[i].id,
            });
          }
          // if (!hasCaption) {
          //   files[0].text = messageInput.message;
          // }
          console.log(files);
          const resp = await this.client.sendFiles({
            client: channelCredentialsDto.channel.client,
            channelId: channelCredentialsDto.channel.channelId,
            accessHash: channelCredentialsDto.channel.accessHash,
            files,
          });

          response = {
            ...resp,
            url: `https://t.me/${channelCredentialsDto.channel.username}/${resp.fileIds[0].messageId}`,
          };
        }

        const { groupedId, singleMessageId, fileIds } = response;
        const postId = await this.savePostInfoAndGetId({
          channel: messageInput.channelId,
          url: response.url,
          raw: JSON.stringify({ groupedId, singleMessageId, fileIds }),
        });

        return { success: { postId } };
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<SendMessageInChannelByAppIdErrorResponse_ErrorCode>(
              {
                channelErrors,
                error: e,
              },
            ),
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
    const channelErrors: GetMessageHistoryOfChannelByAppIdErrors =
      new GetMessageHistoryOfChannelByAppIdErrors();

    const channelCredentialsDto: ChannelCredentialsDto<GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode>(
        {
          channelIdStr: getMessagesInput.channelId,
          channelErrors,
        },
      );

    if (channelCredentialsDto.channel) {
      let result;
      try {
        await this.client.connect(channelCredentialsDto.channel.client);

        result = await this.client.getMessagesHistoryOfChannelByAppId({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          limit: getMessagesInput.limit,
          offset: getMessagesInput.offset,
        });
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode>(
              {
                channelErrors,
                error: e,
              },
            ),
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
    const post = await this.postService.getTelegramPostById({
      id: deleteMessagesInput.postId,
    });

    if (!post.success) {
      if (!post.error)
        return {
          error: {
            code: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'UNRECOGNIZED',
          },
        };
      return {
        error: {
          code: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: post.error.message,
        },
      };
    }

    const postData = JSON.parse(post.success.raw);
    console.log('deleteMessagesInput', deleteMessagesInput);
    if (
      postData.singleMessageId !== undefined ||
      (postData.fileIds !== undefined && postData.fileIds.length == 0) ||
      deleteMessagesInput.messageIds == undefined ||
      deleteMessagesInput.messageIds.length == 0 ||
      postData.fileIds.length == deleteMessagesInput.messageIds.length
    ) {
      if (
        deleteMessagesInput.messageIds == undefined ||
        deleteMessagesInput.messageIds.length == 0
      ) {
        deleteMessagesInput.messageIds = postData.fileIds.map((x: any) => {
          return Number(x.messageId);
        });
        const deletedPostId = await this.deletePostInfo(
          deleteMessagesInput.postId,
        );
        console.log('deletedPostId', deletedPostId);
      }

      //console.log('deletedPostId');
    }
    // const messageIds: number[] = [];
    // if (postData.singleMessageId !== undefined) {
    //   messageIds.push(Number(postData.singleMessageId));
    // } else {
    //   for (const message of postData.fileIds) {
    //     messageIds.push(Number(message.id));
    //   }
    // }
    // this.telegramAppService.deleteMessagesFromChannelByAppId({
    //   appId: '',
    //   channelId: post.success.channel,
    //   messageIds: [Number(postData.singleMessageId)],
    // });

    const channelId = post.success.channel;

    const channelErrors: DeleteMessagesFromChannelByAppIdErrors =
      new DeleteMessagesFromChannelByAppIdErrors();
    const channelCredentialsDto: ChannelCredentialsDto<DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode>(
        {
          channelIdStr: channelId,
          channelErrors,
        },
      );

    let result;
    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        // console.log('deleteMessagesFromChannelByAppId');
        // result = 2;
        result = await this.client.deleteMessagesFromChannelByAppId({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          messageIds: deleteMessagesInput.messageIds,
        });
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode>(
              {
                channelErrors,
                error: e,
              },
            ),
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
    const channelErrors: EditMessageInChannelByAppIdErrors =
      new EditMessageInChannelByAppIdErrors();
    const channelCredentialsDto: ChannelCredentialsDto<EditMessageInChannelByAppIdErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<EditMessageInChannelByAppIdErrorResponse_ErrorCode>(
        {
          channelIdStr: newMessageInput.channelId,
          channelErrors,
        },
      );

    if (channelCredentialsDto.channel) {
      try {
        const fileMetadata =
          newMessageInput.newFileUrl !== undefined
            ? await FileMetadata.fromUrl(newMessageInput.newFileUrl)
            : undefined;

        await this.client.connect(channelCredentialsDto.channel.client);
        await this.client.editMessageInChannelByAppId({
          client: channelCredentialsDto.channel.client,
          messageId: newMessageInput.messageId,
          newMessage: newMessageInput.newMessage,
          newFileMetadata: fileMetadata,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<EditMessageInChannelByAppIdErrorResponse_ErrorCode>(
              {
                channelErrors,
                error: e,
              },
            ),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }
    }
    return { error: channelCredentialsDto.error };
  }

  async inviteToChannelByUsernames(
    inviteInput: InviteToChannelByUsernamesRequest,
  ): Promise<InviteToChannelByUsernamesResponse> {
    const channelErrors: InviteToChannelByUsernamesErrors =
      new InviteToChannelByUsernamesErrors();
    const channelCredentialsDto: ChannelCredentialsDto<InviteToChannelByUsernamesErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<InviteToChannelByUsernamesErrorResponse_ErrorCode>(
        {
          channelIdStr: inviteInput.channelId,
          channelErrors,
        },
      );

    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        await this.client.inviteToChannelByUsernames({
          client: channelCredentialsDto.channel.client,
          usernames: inviteInput.usernames,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<InviteToChannelByUsernamesErrorResponse_ErrorCode>(
              {
                channelErrors,
                error: e,
              },
            ),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }
      return {
        success: {
          channelId: inviteInput.channelId,
        },
      };
    }
    return { error: channelCredentialsDto.error };
  }

  async getChannelInfo(
    getMessagesInput: GetChannelInfoRequest,
  ): Promise<GetChannelInfoResponse> {
    const channelErrors: GetChannelInfoErrors = new GetChannelInfoErrors();
    const channelCredentialsDto: ChannelCredentialsDto<GetChannelInfoErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<GetChannelInfoErrorResponse_ErrorCode>(
        {
          channelIdStr: getMessagesInput.channelId,
          channelErrors,
        },
      );

    if (channelCredentialsDto.channel) {
      let result: GetChannelInfoOutputDto;
      try {
        await this.client.connect(channelCredentialsDto.channel.client);
        result = await this.client.getChannelInfo({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
        });
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<GetChannelInfoErrorResponse_ErrorCode>({
              channelErrors,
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
    getParticipantInput: GetChannelParticipantRequest,
  ): Promise<GetChannelParticipantResponse> {
    const channelErrors: GetChannelParticipantErrors =
      new GetChannelParticipantErrors();
    const channelCredentialsDto: ChannelCredentialsDto<GetChannelParticipantErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<GetChannelParticipantErrorResponse_ErrorCode>(
        {
          channelIdStr: getParticipantInput.channelId,
          channelErrors,
        },
      );

    let result: GetChannelParticipantOutputDto;
    if (channelCredentialsDto.channel) {
      try {
        await this.client.connect(channelCredentialsDto.channel.client);

        result = await this.client.getChannelParticipant({
          client: channelCredentialsDto.channel.client,
          channelId: channelCredentialsDto.channel.channelId,
          accessHash: channelCredentialsDto.channel.accessHash,
          username: getParticipantInput.username,
        });
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<GetChannelParticipantErrorResponse_ErrorCode>(
              {
                channelErrors,
                error: e,
              },
            ),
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

  async updatePostById(
    updatePostInput: UpdatePostByIdRequestDto,
  ): Promise<UpdatePostByIdResponseDto> {
    const oldContent: ContentDto = updatePostInput.oldContent!;
    const newContent: ContentDto = updatePostInput.newContent!;

    const post = await this.postService.getTelegramPostById({
      id: updatePostInput.postId,
    });

    if (!post.success) {
      if (!post.error)
        return {
          error: {
            code: EditMessageInChannelByAppIdErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'UNRECOGNIZED',
          },
        };
      return {
        error: {
          code: EditMessageInChannelByAppIdErrorResponse_ErrorCode.POST_IS_NOT_EXISTS,
          message: post.error.message,
        },
      };
    }

    const channelErrors: EditMessageInChannelByAppIdErrors =
      new EditMessageInChannelByAppIdErrors();
    const channelCredentialsDto: ChannelCredentialsDto<EditMessageInChannelByAppIdErrorResponse_ErrorCode> =
      await this.getChannelCredentialsDto<EditMessageInChannelByAppIdErrorResponse_ErrorCode>(
        {
          channelIdStr: post.success.channel,
          channelErrors,
        },
      );

    if (channelCredentialsDto.channel) {
      try {
        const diff = oldContent.calcDiff(newContent);
        await this.client.connect(channelCredentialsDto.channel.client);
        await this.deleteMessagesFromChannelByAppId({
          postId: updatePostInput.postId,
          messageIds: diff.deletedFiles.map((file) => Number(file.id)),
        });

        for (const file of diff.mutatedFiles) {
          await this.editMessageInChannelsByAppId({
            channelId: post.success.channel,
            messageId: Number(file.id),
            newMessage: file.text !== '' ? file.text : undefined,
            newFileUrl: file.url !== '' ? file.url : undefined,
          });
        }

        return {
          success: { postId: updatePostInput.postId },
        };
      } catch (e) {
        return {
          error:
            this.providerErrorsHandler<EditMessageInChannelByAppIdErrorResponse_ErrorCode>(
              {
                channelErrors,
                error: e,
              },
            ),
        };
      } finally {
        await this.client.disconnect(channelCredentialsDto.channel.client);
      }
    }
    return { error: channelCredentialsDto.error };
  }

  checkFileLoadingProgress(url: string): CheckFileLoadingProgressResponse {
    const progress = this.client.getLoadingState();
    if (progress === 0.0)
      return {
        error: {
          code: CheckFileLoadingProgressErrorResponse_ErrorCode.FILES_ARE_NOT_LOADING_NOW,
          message: 'FILES_ARE_NOT_LOADING_NOW',
        },
      };
    return { success: { progress } };
  }
}
