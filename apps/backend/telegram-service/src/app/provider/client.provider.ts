import { Api, TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import {
  GetClientInputDto,
  GetMessagesInputDto,
  GetMessagesViewsInputDto,
  InviteToChannelInputDto,
} from '../dto/';
import {
  GetChannelInfoInputDto,
  GetChannelInfoOutputDto,
} from '../dto/getChannelInfo.dto';
import { TelegramAppClientParser } from '../parser/';
import { GetAdminedPublicChannelsByAppIdInputDto } from '../dto/getAdminedPublicChannelsByAppId.dto';
import { StringSession } from 'telegram/sessions/StringSession';
import { message } from 'telegram/client';

import {
  GetMessageHistoryOfChannelByAppIdInputDto,
  GetMessageHistoryOfChannelByAppIdSuccessResponseDto,
} from '../dto/getMessageHistoryOfChannelByAppId.dto';

import {
  GetChannelParticipantInputDto,
  GetChannelParticipantOutputDto,
} from '../dto/getChannelParticipant.dto';

import { SendMessageInChannelByAppIdInputDto } from '../dto/sendMessageToChannelsByAppId.dto';

import * as fsPromise from 'fs/promises';
import { md5, randomBigInteger } from '../../common/utils';
import { getInputMedia } from 'telegram/Utils';

@Injectable()
export class TelegramClientProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  async connect(client: TelegramClient) {
    if (!client.connected) await client.connect();
  }

  async disconnect(client: TelegramClient) {
    if (client.connected) await client.disconnect();
  }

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
      if (!client) {
        throw Error('Client does not exist!');
      }
      const channels = [];
      const response = await client.invoke(
        new Api.channels.GetAdminedPublicChannels({ byLocation, checkLimit }),
      );

      //console.error('response', response);

      for (const chat of response.chats) {
        const channel = this.parser.parseChat(chat);
        if (channel) {
          channels.push(channel);
        }
      }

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
  }: SendMessageInChannelByAppIdInputDto): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    const response = await client.invoke(
      new Api.messages.SendMessage({
        message,
        peer: channel,
      }),
    );
    return response;
  }

  async getMessagesHistoryOfChannelByAppId({
    client,
    channelId,
    accessHash,
    limit,
    offset,
  }: GetMessageHistoryOfChannelByAppIdInputDto): Promise<
    GetMessageHistoryOfChannelByAppIdSuccessResponseDto[]
  > {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response: Api.messages.TypeMessages = await client.invoke(
      new Api.messages.GetHistory({
        peer: channel,
        addOffset: offset,
        limit: limit,
      }),
    );

    const result: GetMessageHistoryOfChannelByAppIdSuccessResponseDto[] = [];

    (response as Api.messages.Messages).messages.forEach((message) => {
      if (message.className == 'MessageService')
        console.log(message as Api.MessageService);
      let adaptedMessage;
      try {
        adaptedMessage =
          new GetMessageHistoryOfChannelByAppIdSuccessResponseDto(message);
      } catch (e) {
        console.log((message as Api.Message).id, e.message);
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
    const response = await client.invoke(
      new Api.channels.DeleteMessages({ channel, id: messageIds }),
    );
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
    const response = await client.invoke(
      new Api.messages.EditMessage({
        peer: channel,
        id: messageId,
        message: newMaeesge,
      }),
    );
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

  async getChannelInfo({
    client,
    channelId,
    accessHash,
  }: GetChannelInfoInputDto): Promise<GetChannelInfoOutputDto> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response = await client.invoke(
      new Api.channels.GetFullChannel({ channel }),
    );

    return new GetChannelInfoOutputDto(response.fullChat as Api.ChannelFull);
  }

  async getChannelParticipant({
    client,
    channelId,
    accessHash,
    username,
  }: GetChannelParticipantInputDto): Promise<GetChannelParticipantOutputDto> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    try {
      const buf = await this.openFile('src/app/files/photos/dukov.png');
      await this.sendMediaToChannel({
        client,
        channelId,
        accessHash,
        buffer: buf,
        message: 'dukov',
      });
    } catch (e) {
      console.log('sendMediaToChannel', e);
    }

    //console.log('BigInt', randomBigInteger());

    const userId: bigInt.BigInteger = await this.getUserIdByUsername({
      client,
      username: username,
    });

    const response = await client.invoke(
      new Api.channels.GetParticipant({ channel, participant: userId }),
    );

    return new GetChannelParticipantOutputDto(
      response.participant as Api.ChannelParticipant,
    );
  }

  async openFile(path: string): Promise<Buffer> {
    const file = await fsPromise.open(path, 'r');
    const buffer: Buffer = await file.readFile();
    file.close();
    return buffer;
  }

  async sendMediaToChannel({
    client,
    channelId,
    accessHash,
    message,
    buffer,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
    message: string;
    buffer: Buffer;
  }) {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const fileId = randomBigInteger();

    await client.invoke(
      new Api.upload.SaveFilePart({
        bytes: buffer,
        filePart: 0,
        fileId: fileId,
      }),
    );

    const inputFile = new Api.InputFile({
      id: fileId,
      parts: 1,
      name: 'dukov.png',
      md5Checksum: md5(buffer),
    });
    const inputMedia = new Api.InputMediaUploadedPhoto({ file: inputFile });

    const response = await client.invoke(
      new Api.messages.SendMedia({
        peer: channel,
        media: inputMedia,
        message,
      }),
    );
  }
}
