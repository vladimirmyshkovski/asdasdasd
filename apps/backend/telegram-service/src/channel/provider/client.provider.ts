import { Api, TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import { TelegramChannelClientParser } from '../parser';
import { GetAdminedPublicChannelsByIdInputDto } from '../dto/getAdminedPublicChannelsById.dto';

@Injectable()
export class TelegramChannelClientProvider {
  constructor(private readonly parser: TelegramChannelClientParser) {}

  async getAdminedPublicChannels(
    payload: GetAdminedPublicChannelsByIdInputDto & {
      client: TelegramClient;
    },
  ) {
    try {
      const { client, byLocation, checkLimit } = payload;
      if (!client) {
        throw Error('Client does not exist!');
      }
      const channels = [];
      const response = await client.invoke(
        new Api.channels.GetAdminedPublicChannels({ byLocation, checkLimit }),
      );

      console.error(
        'response in `TelegramClientProvider.getAdminedPublicChannels`',
        response,
      );

      for (const chat of response.chats) {
        const channel = this.parser.parseChat(chat);
        if (channel) {
          channels.push(channel);
        }
      }

      return channels;
    } catch (error) {
      console.error(
        'error in `TelegramClientProvider.getAdminedPublicChannels`',
        error,
      );
      return [];
    }
  }
}
