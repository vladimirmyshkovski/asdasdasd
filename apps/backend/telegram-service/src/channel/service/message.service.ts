import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  ChannelCredentials,
  ChannelCredentialsDto,
  DeleteMessagesFromChannelByAppIdRequestDto,
  DeleteMessagesFromChannelByAppIdResponseDto,
  EditMessageInChannelByAppIdRequestDto,
  EditMessageInChannelByAppIdResponseDto,
  FileDto,
  FileMetadata,
  ForwardMessagesRequestDto,
  ForwardMessagesResponseDto,
  GetMessageHistoryOfChannelByChannelIdResponseDto,
  ReadMessagesRequestDto,
  ReadMessagesResponseDto,
  SendMessageInChannelByChannelIdOutputDto,
  SendMessageInChannelByChannelIdRequestDto,
  SendMessageInChannelByChannelIdResponseDto,
} from '../dto';
import { RPCError } from 'telegram/errors';
import { Api, TelegramClient } from 'telegram';
import { GetMessageHistoryOfChannelByChannelUsernameRequestDto } from '../dto/messageDto/getMessageHistoryOfChannelByChannelUsername.dto';
import { GetMessageHistoryOfChannelByChannelIdRequest } from '@kvads/proto/dist/target/telegram/channel.pb';
import {
  GetMessageHistoryOfChannelRequestDto,
  GetMessageHistoryOfChannelSuccessResponseDto,
} from '../dto/messageDto/getMessageHistoryOfChannel.dto';
import { TelegramChannelParser } from '../channel.parser';
import {
  DownloadFileFromMessageRequestDto,
  DownloadFileFromMessageResponseDto,
} from '../dto/filesDto/getFile.dto';
import {
  BaseTelegramChannelService,
  ChannelTelegramChannelService,
  FileTelegramChannelService,
  PostTelegramChannelService,
} from '.';

@Injectable()
export class MessageTelegramChannelService {
  private readonly parser = new TelegramChannelParser();

  @Inject(forwardRef(() => PostTelegramChannelService))
  readonly postService: PostTelegramChannelService;

  constructor(
    readonly baseService: BaseTelegramChannelService,
    readonly channelService: ChannelTelegramChannelService,
    readonly fileService: FileTelegramChannelService,
  ) {}

  async sendSinlgeMessage(
    request: SendMessageInChannelByChannelIdRequestDto,
    channel: ChannelCredentials,
  ): Promise<SendMessageInChannelByChannelIdOutputDto> {
    const { channelId, username, accessHash, client } = channel;
    const message = request.files[0].text ? request.files[0].text : '';
    let resp: number;
    if (!request.files[0].url || request.files[0].url == '') {
      resp =
        await this.channelService.channelClient.sendMessageInChannelByChannelId(
          {
            client,
            message,
            channelId,
            accessHash,
          },
        );
    } else {
      const fileMetadata = await FileMetadata.fromUrl(request.files[0].url);
      resp = await this.channelService.channelClient.sendFile({
        sendMessageInput: {
          client,
          channelId,
          accessHash,
          message,
        },
        fileMetadata,
      });
    }

    return {
      url: `https://t.me/${username}/${resp}`,
      fileIds: [
        {
          messageContentId: request.files[0].id,
          tgId: resp.toString(),
        },
      ],
    };
  }

  async sendGroupOfMessages(
    request: SendMessageInChannelByChannelIdRequestDto,
    channel: ChannelCredentials,
  ): Promise<SendMessageInChannelByChannelIdOutputDto> {
    const { channelId, username, accessHash, client } = channel;
    const files: FileDto[] = await this.baseService.helper.groupMessages(
      request.files,
    );
    const resp = await this.channelService.channelClient.sendFiles({
      client,
      channelId,
      accessHash,
      files,
    });
    const tgId = resp.fileIds.length > 0 ? resp.fileIds[0].tgId : '';
    const url = `https://t.me/${username}/${tgId}`;
    return {
      ...resp,
      url,
    };
  }

  async sendMessages(
    request: SendMessageInChannelByChannelIdRequestDto,
    channel: ChannelCredentials,
  ): Promise<SendMessageInChannelByChannelIdResponseDto> {
    let response: SendMessageInChannelByChannelIdOutputDto = {
      url: ``,
      fileIds: [],
    };
    if (request.files.length == 1) {
      response = await this.sendSinlgeMessage(request, channel);
    } else {
      response = await this.sendGroupOfMessages(request, channel);
    }

    const { groupedId, fileIds } = response;
    const { id } = await this.postService.createTelegramPost({
      channel: request.channelId,
      url: response.url,
      raw: JSON.stringify({ groupedId, fileIds }),
    });
    return { success: { postId: id } };
  }

  async sendMessageToChannelsByAppId(
    request: SendMessageInChannelByChannelIdRequestDto,
  ): Promise<SendMessageInChannelByChannelIdResponseDto> {
    const { channel, error }: ChannelCredentialsDto =
      await this.channelService.getChannelCredentials({
        channelId: request.channelId,
      });
    if (channel) {
      const { client } = channel;
      try {
        await this.baseService.client.connect(client);
        return await this.sendMessages(request, channel);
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
    return { error };
  }

  async checkIfCanAddFile(
    channel: ChannelCredentials,
    id: number,
    newFileMetadata: FileMetadata | undefined,
  ) {
    const { client, channelId, accessHash } = channel;
    const msg = await this.channelService.channelClient.getMessage({
      client,
      channelId,
      accessHash,
      id,
    });
    if (!msg.media && newFileMetadata !== undefined) {
      throw new RPCError(
        'CAN_NOT_ADD_FILE_WHILE_EDITING',
        new Api.messages.SendMultiMedia({}),
      );
    }
    if (msg.media && newFileMetadata == undefined) {
      throw new RPCError(
        'CAN_NOT_DELETE_FILE_WHILE_EDITING',
        new Api.messages.SendMultiMedia({}),
      );
    }
  }

  async editMessageInChannelsByAppId(
    request: EditMessageInChannelByAppIdRequestDto,
  ): Promise<EditMessageInChannelByAppIdResponseDto> {
    const { newMessage, newFileMetadata } = request;
    const { channel, error }: ChannelCredentialsDto =
      await this.channelService.getChannelCredentials({
        channelId: request.channelId,
      });
    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;
    const id = Number(request.messageId);
    try {
      await this.baseService.client.connect(client);
      await this.checkIfCanAddFile(channel, id, request.newFileMetadata);
      await await this.channelService.channelClient.editMessageInChannelByChannelId(
        {
          client,
          messageId: id,
          newMessage,
          newFileMetadata,
          channelId,
          accessHash,
        },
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
    return { error };
  }

  async readMessages(
    readMessagesInput: ReadMessagesRequestDto,
  ): Promise<ReadMessagesResponseDto> {
    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: readMessagesInput.channelId,
    });

    if (!channel) return { error };
    let read: boolean;
    const { client, channelId, accessHash } = channel;
    const ids = readMessagesInput.messageIds.map((id) => Number(id));

    try {
      await this.baseService.client.connect(client);
      read = await this.channelService.channelClient.readMessageContents({
        client,
        channelId,
        accessHash,
        ids,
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
      success: { read },
    };
  }

  async checkIfChannelExistByUsername(
    client: TelegramClient,
    channelUsername: string,
  ) {
    const notExist = await this.channelService.channelClient.checkUsername({
      client,
      username: channelUsername,
    });
    if (notExist) {
      throw new Error('TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + channelUsername);
    }
  }

  async forwardMessages({
    appId,
    fromChannelUsername,
    toChannelUsername,
    messageIds,
  }: ForwardMessagesRequestDto): Promise<ForwardMessagesResponseDto> {
    const { client, error } = await this.baseService.getTelegramClientByAppId(
      appId,
    );
    if (!client) return { error };

    try {
      await this.baseService.client.connect(client);
      await this.checkIfChannelExistByUsername(client, fromChannelUsername);
      await this.checkIfChannelExistByUsername(client, toChannelUsername);

      const newMessageId =
        await this.channelService.channelClient.forwardMessages({
          client,
          usernameFrom: fromChannelUsername,
          usernameTo: toChannelUsername,
          ids: messageIds.map((id) => Number(id)),
        });
      return { success: { newMessageId: newMessageId.toString() } };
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

  async getMessageHistoryOfChannelByChannelUsername(
    input: GetMessageHistoryOfChannelByChannelUsernameRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    const username = input.channelUsername;
    const { offset, limit } = input;
    let client: TelegramClient | undefined;
    try {
      client = this.parser.parseClientResponse(
        await this.channelService.getTelegramClientByUsername(username),
      );
      return await this.getMessageHistoryOfChannel({
        client,
        username,
        offset,
        limit,
      });
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      if (client) await this.baseService.client.disconnect(client);
    }
  }

  async getMessageHistoryOfChannelByChannelId(
    input: GetMessageHistoryOfChannelByChannelIdRequest,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    const { channelId, offset, limit } = input;
    const { success } = await this.channelService.getTelegramChannelById({
      id: channelId,
    });
    let username = '';
    if (success) {
      username = success.username;
    }

    const { client } = await this.channelService.getTelegramClientByChannelId(
      channelId,
    );
    if (!client) {
      throw new Error();
    }

    const result = await this.getMessageHistoryOfChannel({
      client,
      username,
      limit,
      offset,
    });
    return result;
  }

  async getMessageHistoryOfChannel(
    request: GetMessageHistoryOfChannelRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    const { client, username, offset, limit } = request;
    try {
      await this.baseService.client.connect(client);
      const ifExists = await this.channelService.channelClient.checkUsername({
        client,
        username,
      });
      if (!ifExists) {
        throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
      }
    } catch (error) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error,
        }),
      };
    }

    const messages: GetMessageHistoryOfChannelSuccessResponseDto[] = [];

    try {
      const resultOutput =
        await this.channelService.channelClient.getMessagesHistoryOfChannelByChannelId(
          {
            client,
            username,
            limit,
            offset,
          },
        );
      /*   
      const messages = resultOutput
        .filter(({ forwardedFrom }) => forwardedFrom)
        .map(async ({ id, type, text, reactions, forwardedFrom }) => {
          let channelUsername = '';
          const message: GetMessageHistoryOfChannelSuccessResponseDto = {
            id,
            type,
            text,
            reactions,
          };
          try {
            const { username } =
              await this.channelService.channelClient.getChannelInfo({
                client,
                channelId: bigInt(String(forwardedFrom?.channelId)),
              });
            channelUsername = username;
          } catch (e) {
            channelUsername = this.baseService.helper.providerErrorsHandler({
              error: e,
            }).message;
          }
          message.forwardedFrom = {
            originalMessageId: String(forwardedFrom?.originalMessageId),
            channelUsername: channelUsername,
          };
          return message;
        });
      */
      for (const messageOutput of resultOutput) {
        const message: GetMessageHistoryOfChannelSuccessResponseDto = {
          id: messageOutput.id,
          type: messageOutput.type,
          text: messageOutput.text,
          reactions: messageOutput.reactions,
        };
        if (messageOutput.forwardedFrom) {
          let channelUsername = 'dont have access';
          try {
            const channel =
              await this.channelService.channelClient.getChannelInfo({
                client,
                channelId: messageOutput.forwardedFrom.channelId,
              });
            channelUsername = channel.username;
          } catch (e) {
            channelUsername = this.baseService.helper.providerErrorsHandler({
              error: e,
            }).message;
          }
          message.forwardedFrom = {
            originalMessageId: messageOutput.forwardedFrom.originalMessageId,
            channelUsername: channelUsername,
          };
        }

        messages.push(message);
      }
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
        messages,
      },
    };
  }

  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequestDto,
  ): Promise<DeleteMessagesFromChannelByAppIdResponseDto> {
    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: request.channelId,
    });
    if (!channel) return { error };

    const { messageIds } = request;
    const { client, channelId, accessHash } = channel;
    try {
      await this.baseService.client.connect(client);
      const deletedAmount =
        await this.channelService.channelClient.deleteMessagesFromChannelByChannelId(
          {
            client,
            channelId,
            accessHash,
            messageIds,
          },
        );

      return { success: { deletedAmount } };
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

  async downloadFileFromMessage(
    request: DownloadFileFromMessageRequestDto,
  ): Promise<DownloadFileFromMessageResponseDto> {
    const { messageId } = request;
    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: request.channelId,
    });
    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;
    try {
      await this.baseService.client.connect(client);
      const message = await this.channelService.channelClient.getMessage({
        client,
        channelId,
        accessHash,
        id: Number(messageId),
      });
      if (message.media) {
        // const file = await this.channelService.channelClient.getFile({
        //   client,
        //   media: message.media,
        // });
        // const name =
        //   'testPhotoDownload.' + FileMetadata.GetFileExt(file.mimeType);
        // const fileInfo = await this.minio.putObject({
        //   account: '',
        //   bucketName: 'bucket',
        //   objectName: name,
        //   size: file.buffer.length,
        //   contentType: file.mimeType,
        //   buffer: file.buffer,
        // });
        // const url = await this.minio.presignedPutObject({
        //   account: '',
        //   bucketName: 'bucket',
        //   objectName: name,
        // });
        // console.log(url);
        // return {
        //   success: { downloadedFileUrl: url.substring(0, url.indexOf('?')) },
        // };
        const savedFile = await this.fileService.saveTgFileToMinio({
          client,
          media: message.media,
          objectName: 'testPhotoDownload',
        });
        return {
          success: { downloadedFileUrl: savedFile.url },
        };
      } else throw new Error('MESSAGE_NOT_HAS_FILE');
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
