import { forwardRef, Inject, Injectable } from '@nestjs/common';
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
import { ChannelTelegramChannelService } from './channel.service';
import { PostTelegramChannelService } from './post.service';
import * as bigInt from 'big-integer';

@Injectable()
export class MessageTelegramChannelService {
  private readonly parser = new TelegramChannelParser();

  @Inject(forwardRef(() => PostTelegramChannelService))
  readonly postService: PostTelegramChannelService;

  constructor(
    readonly baseService: BaseTelegramChannelService,
    readonly channelService: ChannelTelegramChannelService,
  ) {}

  async sendMessageToChannelsByAppId(
    request: SendMessageInChannelByChannelIdRequestDto,
  ): Promise<SendMessageInChannelByChannelIdResponseDto> {
    const { channel, error } = await this.channelService.getChannelCredentials({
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
        const resp = await this.channelService.channelClient.sendFiles({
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
      const { id } = await this.postService.createTelegramPost({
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
      await this.channelService.getChannelCredentials({
        channelId: request.channelId,
      });
    if (!channel) return { error };
    const { client, channelId, accessHash } = channel;
    const id = Number(request.messageId);
    try {
      await this.baseService.client.connect(client);
      const msg = await this.channelService.channelClient.getMessage({
        client,
        channelId,
        accessHash,
        id,
      });
      if (!msg.media && request.newFileMetadata !== undefined) {
        throw new RPCError(
          'CAN_NOT_ADD_FILE_WHILE_EDITING',
          new Api.messages.SendMultiMedia({}),
        );
      }
      if (msg.media && request.newFileMetadata == undefined) {
        throw new RPCError(
          'CAN_NOT_DELETE_FILE_WHILE_EDITING',
          new Api.messages.SendMultiMedia({}),
        );
      }
      await this.channelService.channelClient.editMessageInChannelByChannelId({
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

      const fromNotExist =
        await this.channelService.channelClient.checkUsername({
          client,
          username: fromChannelUsername,
        });
      if (fromNotExist) {
        throw new Error(
          'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + fromChannelUsername,
        );
      }

      const toNotExist = await this.channelService.channelClient.checkUsername({
        client,
        username: toChannelUsername,
      });
      if (toNotExist) {
        throw new Error(
          'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + toChannelUsername,
        );
      }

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
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponse> {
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
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponse> {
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
}
