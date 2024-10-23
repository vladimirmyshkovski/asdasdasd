import { Injectable } from '@nestjs/common';
import {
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
import { BaseTelegramChannelService } from './base.service';
import { RPCError } from 'telegram/errors';
import { Api, TelegramClient } from 'telegram';
import { GetMessageHistoryOfChannelByChannelUsernameRequestDto } from '../dto/getMessageHistoryOfChannelByChannelUsername.dto';
import {
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetMessageHistoryOfChannelByChannelIdResponse,
} from 'libs/proto/dist/target/telegram/channel.pb';
import {
  GetMessageHistoryOfChannelRequestDto,
  GetMessageHistoryOfChannelSuccessResponseDto,
} from '../dto/getMessageHistoryOfChannel.dto';
import { TelegramChannelParser } from '../channel.parser';

@Injectable()
export class MessageTelegramChannelService {
  private readonly parser = new TelegramChannelParser();
  constructor(readonly baseService: BaseTelegramChannelService) {}
  async sendMessageToChannelsByAppId(
    request: SendMessageInChannelByChannelIdRequestDto,
  ): Promise<SendMessageInChannelByChannelIdResponseDto> {
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: request.channelId,
    });
    if (!channel) return { error };
    const { channelId, username, accessHash, client } = channel;
    try {
      await this.baseService.client.connect(client);
      let response: SendMessageInChannelByChannelIdOutputDto = {
        url: ``,
        fileIds: [],
      };
      if (request.files.length == 1) {
        const message = request.files[0].text ? request.files[0].text : '';
        let resp: number;
        if (!request.files[0].url || request.files[0].url == '') {
          resp =
            await this.baseService.channelClient.sendMessageInChannelByChannelId(
              {
                client,
                message,
                channelId,
                accessHash,
              },
            );
        } else {
          const fileMetadata = await FileMetadata.fromUrl(request.files[0].url);
          resp = await this.baseService.channelClient.sendFile({
            sendMessageInput: {
              client,
              channelId,
              accessHash,
              message,
            },
            fileMetadata,
          });
        }
        response = {
          url: `https://t.me/${channel.username}/${resp}`,
          fileIds: [
            {
              messageContentId: request.files[0].id,
              tgId: resp.toString(),
            },
          ],
        };
      } else {
        const files: FileDto[] = await this.baseService.helper.groupMessages(
          request.files,
        );
        const resp = await this.baseService.channelClient.sendFiles({
          client,
          channelId,
          accessHash,
          files,
        });
        const tgId = resp.fileIds.length > 0 ? resp.fileIds[0].tgId : '';
        const url = `https://t.me/${username}/${tgId}`;
        response = {
          ...resp,
          url,
        };
      }

      const { groupedId, fileIds } = response;
      const { id } = await this.baseService.createTelegramPost({
        channel: request.channelId,
        url: response.url,
        raw: JSON.stringify({ groupedId, fileIds }),
      });
      return { success: { postId: id } };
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

  async editMessageInChannelsByAppId(
    request: EditMessageInChannelByAppIdRequestDto,
  ): Promise<EditMessageInChannelByAppIdResponseDto> {
    const { newMessage, newFileMetadata } = request;
    const { channel, error }: ChannelCredentialsDto =
      await this.baseService.getChannelCredentials({
        channelId: request.channelId,
      });
    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;
    const id = Number(request.messageId);
    try {
      await this.baseService.client.connect(client);
      const msg = await this.baseService.channelClient.getMessage({
        client,
        channelId,
        accessHash,
        id,
      });
      if (!msg.media && input.newFileMetadata !== undefined) {
        throw new RPCError(
          'CAN_NOT_ADD_FILE_WHILE_EDITING',
          new Api.messages.SendMultiMedia({}),
        );
      }
      if (msg.media && input.newFileMetadata == undefined) {
        throw new RPCError(
          'CAN_NOT_DELETE_FILE_WHILE_EDITING',
          new Api.messages.SendMultiMedia({}),
        );
      }
      await this.baseService.channelClient.editMessageInChannelByChannelId({
        client,
        messageId: id,
        newMessage,
        newFileMetadata,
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
    return { error };
  }

  async readMessages(
    readMessagesInput: ReadMessagesRequestDto,
  ): Promise<ReadMessagesResponseDto> {
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: readMessagesInput.channelId,
    });

    if (!channel) return { error };
    let read: boolean;
    const { client, channelId, accessHash } = channel;
    const ids = readMessagesInput.messageIds.map((id) => Number(id));

    try {
      await this.baseService.client.connect(client);
      read = await this.baseService.channelClient.readMessageContents({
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

      const fromNotExist = await this.baseService.channelClient.checkUsername({
        client,
        username: fromChannelUsername,
      });
      if (fromNotExist) {
        throw new Error(
          'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + fromChannelUsername,
        );
      }

      const toNotExist = await this.baseService.channelClient.checkUsername({
        client,
        username: toChannelUsername,
      });
      if (toNotExist) {
        throw new Error(
          'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + toChannelUsername,
        );
      }

      const newMessageId = await this.baseService.channelClient.forwardMessages(
        {
          client,
          usernameFrom: fromChannelUsername,
          usernameTo: toChannelUsername,
          ids: messageIds.map((id) => Number(id)),
        },
      );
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
    const { appId, channelUsername, offset, limit } = input;
    let client: TelegramClient | undefined;
    try {
      client = this.parser.parseClientResponse(
        await this.baseService.getTelegramClientByAppId(appId),
      );
      return await this.getMessageHistoryOfChannel({
        client,
        channelUsername,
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
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponse> {
    const { channelId, offset, limit } = input;
    const { success } = await this.baseService.getTelegramChannelById({
      id: channelId,
    });
    let username = '';
    if (success) {
      username = success.username;
    }

    const { client } = await this.baseService.getTelegramClientByChannelId(
      channelId,
    );
    if (!client) {
      throw new Error();
    }

    const result = await this.getMessageHistoryOfChannel({
      client,
      channelUsername: username,
      limit,
      offset,
    });
    return result;
  }

  async getMessageHistoryOfChannel(
    input: GetMessageHistoryOfChannelRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponse> {
    try {
      await this.baseService.client.connect(input.client);
      const ifExists = await this.baseService.channelClient.checkUsername({
        client: input.client,
        username: input.channelUsername,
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

    const result: GetMessageHistoryOfChannelSuccessResponseDto[] = [];

    try {
      const resultOutput =
        await this.baseService.channelClient.getMessagesHistoryOfChannelByChannelId(
          {
            client: input.client,
            username: input.channelUsername,
            limit: input.limit,
            offset: input.offset,
          },
        );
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
            const channel = await this.baseService.channelClient.getChannelInfo(
              {
                client: input.client,
                channelId: messageOutput.forwardedFrom.channelId,
              },
            );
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
        // if (messageOutput.media) {
        //   const file = await this.channelClient.getFile({
        //     client: input.client,
        //     media: messageOutput.media,
        //     channelUsername: input.channelUsername,
        //     messageId: messageOutput.id,
        //   });
        //   await saveFileData(
        //     file.buffer,
        //     join(
        //       process.cwd(),
        //       'testPhotoDownload.' + FileMetadata.GetFileExt(file.mimeType),
        //     ),
        //   );
        // }
        result.push(message);
      }
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      await this.baseService.client.disconnect(input.client);
    }

    return {
      success: {
        messages: result,
      },
    };
  }

  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequestDto,
  ): Promise<DeleteMessagesFromChannelByAppIdResponseDto> {
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: request.channelId,
    });
    if (!channel) return { error };

    const { messageIds } = request;
    const { client, channelId, accessHash } = channel;
    let result;
    try {
      await this.baseService.client.connect(client);
      // result = 2;
      result =
        await this.baseService.channelClient.deleteMessagesFromChannelByChannelId(
          {
            client,
            channelId,
            accessHash,
            messageIds,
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

    return {
      success: {
        deletedAmount: result,
      },
    };
  }
}
