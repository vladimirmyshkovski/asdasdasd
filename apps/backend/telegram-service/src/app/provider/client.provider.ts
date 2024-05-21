import { Api, TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import {
  GetClientInputDto,
  GetMessagesInputDto,
  GetMessagesViewsInputDto,
  InviteToChannelInputDto,
} from '../dto';
import { TelegramAppClientParser } from '../parser/';
import { GetAdminedPublicChannelsByAppIdInputDto } from '../dto/getAdminedPublicChannelsByAppId.dto';
import { StringSession } from 'telegram/sessions/StringSession';
import { message } from 'telegram/client';
import { GetMessageHistoryOfChannelByAppIdSuccessResponseDto } from '../dto/getMessageHistoryOfChannelByAppId.dto';

@Injectable()
export class TelegramClientProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  getClient({
    stringSession,
    apiId,
    apiHash,
    options,
  }: GetClientInputDto): TelegramClient {
    return new TelegramClient(
      new StringSession(stringSession),
      apiId,
      apiHash,
      options,
    );
  }

  private async sendCode({
    client,
    apiId,
    apiHash,
    phone,
  }: {
    client: TelegramClient;
    apiId: number;
    apiHash: string;
    phone: string;
  }): Promise<{ phoneCodeHash: string; isCodeViaApp: boolean }> {
    return await client.sendCode(
      {
        apiId,
        apiHash,
      },
      phone,
    );
  }

  private async signInWithPassword({
    client,
    apiId,
    apiHash,
    password,
  }: {
    client: TelegramClient;
    apiId: number;
    apiHash: string;
    password: string;
  }) {
    await client.signInWithPassword(
      {
        apiId,
        apiHash,
      },
      {
        password: async () => password,
        onError: (err) => {
          throw err;
        },
      },
    );
  }

  private async signIn({
    client,
    phoneNumber,
    phoneCode,
    phoneCodeHash,
  }: {
    client: TelegramClient;
    phoneNumber: string;
    phoneCode: string;
    phoneCodeHash: string;
  }) {
    return await client.invoke(
      new Api.auth.SignIn({
        phoneNumber,
        phoneCodeHash,
        phoneCode,
      }),
    );
  }

  // async inviteToChannel({ client, channel, users }: InviteToChannelInputDto) {
  //   return await client.invoke(
  //     new Api.channels.InviteToChannel({ channel, users }),
  //   );
  // }

  async getMessages({ client, channel, id }: GetMessagesInputDto) {
    return await client.invoke(new Api.channels.GetMessages({ channel, id }));
  }

  async getMessagesViews({
    client,
    peer,
    id,
    increment,
  }: GetMessagesViewsInputDto) {
    return await client.invoke(
      new Api.messages.GetMessagesViews({ peer, id, increment }),
    );
  }

  async getAdminedPublicChannels(
    payload: GetAdminedPublicChannelsByAppIdInputDto & {
      client: TelegramClient;
    },
  ) {
    try {
      const { client, byLocation, checkLimit } = payload;
      console.log('payload', payload);
      console.log('client', client);
      if (!client) {
        throw Error('Client does not exist!');
      }
      await client.connect();
      const channels = [];
      const response = await client.invoke(
        new Api.channels.GetAdminedPublicChannels({ byLocation, checkLimit }),
      );

      for (const chat of response.chats) {
        const channel = this.parser.parseChat(chat);
        if (channel) {
          channels.push(channel);
        }
      }

      await client.disconnect();
      return channels;
    } catch (error) {
      console.error('error', error);
      return { channels: [] };
    }
  }

  private getInputChannel({
    channelId,
    accessHash,
  }: {
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
  }): Api.InputPeerChannel {
    const channel: Api.InputPeerChannel = new Api.InputPeerChannel({
      channelId,
      accessHash,
    });
    return channel;
  }

  async sendMessageInChannelByAppId({
    client,
    message,
    channelId,
    accessHash,
  }: {
    client: TelegramClient;
    message: string;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
  }): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    await client.connect();
    const response = await client.invoke(
      new Api.messages.SendMessage({
        message,
        peer: channel,
      }),
    );
    await client.disconnect();
    return response;
  }

  async getMessagesHistoryOfChannelByAppId({
    client,
    channelId,
    accessHash,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
  }): Promise<GetMessageHistoryOfChannelByAppIdSuccessResponseDto[]> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    await client.connect();
    const response: Api.messages.TypeMessages = await client.invoke(
      new Api.messages.GetHistory({ peer: channel }),
    );
    await client.disconnect();

    const result: GetMessageHistoryOfChannelByAppIdSuccessResponseDto[] = [];

    (response as Api.messages.Messages).messages.forEach((message) => {
      let adaptedMessage;
      try {
        adaptedMessage =
          new GetMessageHistoryOfChannelByAppIdSuccessResponseDto(
            message as Api.Message,
          );
      } catch (e) {
        console.log(e);
        return;
      }

      result.push(adaptedMessage);
    });

    return result;
  }

  async deleteMessagesFromChannelByAppId({
    client,
    channelId,
    accessHash,
    messageIds,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
    messageIds: number[];
  }): Promise<number> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    await client.connect();
    const response = await client.invoke(
      new Api.channels.DeleteMessages({ channel, id: messageIds }),
    );
    await client.disconnect();
    return response.ptsCount;
  }

  async editMessageInChannelByAppId({
    client,
    channelId,
    accessHash,
    messageId,
    newMaeesge,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
    messageId: number;
    newMaeesge: string;
  }): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    await client.connect();
    const response = await client.invoke(
      new Api.messages.EditMessage({
        peer: channel,
        id: messageId,
        message: newMaeesge,
      }),
    );
    await client.disconnect();
    return response;
  }

  private async getUserIdByUsername({
    client,
    username,
  }: {
    client: TelegramClient;
    username: string;
  }): Promise<bigInt.BigInteger> {
    const response = await client.invoke(
      new Api.contacts.ResolveUsername({ username }),
    );
    return (response.peer as Api.PeerUser).userId;
  }

  private async getUsersIdByUsername({
    client,
    usernames,
  }: {
    client: TelegramClient;
    usernames: string[];
  }): Promise<bigInt.BigInteger[]> {
    const userIds: bigInt.BigInteger[] = [];

    for (const username of usernames) {
      userIds.push(await this.getUserIdByUsername({ client, username }));
    }

    return userIds;
  }

  async inviteToChannelByUsernames({
    client,
    channelId,
    accessHash,
    usernames,
  }: InviteToChannelInputDto): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    await client.connect();
    const userIds: bigInt.BigInteger[] = await this.getUsersIdByUsername({
      client,
      usernames: usernames,
    });

    const response = await client.invoke(
      new Api.channels.InviteToChannel({
        channel,
        users: userIds,
      }),
    );
    await client.disconnect();
    return response;
  }

  private async getUserFullByUserId({
    client,
    userId,
  }: {
    client: TelegramClient;
    userId: bigInt.BigInteger;
  }): Promise<Api.users.UserFull> {
    const response = await client.invoke(
      new Api.users.GetFullUser({ id: userId }),
    );
    return response;
  }
}
