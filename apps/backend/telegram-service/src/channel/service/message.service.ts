import { Injectable } from '@nestjs/common';
import {
  ForwardMessagesRequestDto,
  ForwardMessagesResponseDto,
  ReadMessagesRequestDto,
  ReadMessagesResponseDto,
} from '../dto';
import { BaseTelegramChannelService } from './base.service';

@Injectable()
export class MessageTelegramChannelService {
  constructor(readonly baseService: BaseTelegramChannelService) {}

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
}
