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
import * as sizeOf from 'image-size';

import {
  GetMessageHistoryOfChannelByAppIdInputDto,
  GetMessageHistoryOfChannelByAppIdSuccessResponseDto,
} from '../dto/getMessageHistoryOfChannelByAppId.dto';

import {
  GetChannelParticipantInputDto,
  GetChannelParticipantOutputDto,
} from '../dto/getChannelParticipant.dto';

import { SendMessageInChannelByAppIdInputDto } from '../dto/sendMessageToChannelsByAppId.dto';

import {
  FILE_PART_SIZE,
  GetFullNameFromPath,
  chunks,
  getAllFileData,
  md5,
  randomBigInteger,
} from '../../common/utils';
import bigInt = require('big-integer');
import { ISizeCalculationResult } from 'image-size/dist/types/interface';
import {
  DocumentAttributes,
  FileMetadata,
  GetInputFileBigDto,
  GetInputFileDto,
  GetInputMediaUploadedDocumentDto,
  GetInputMediaUploadedPhoto,
  GetInputPhotoDto,
  GetInputPreviewDto,
  PhotoDocumentAttributes,
  SendBigFileDto,
  SendMediaDto,
  SendFileDto,
  GetInputVideoDto,
  VideoDocumentAttributes,
  GetInputAudioDto,
  AudioDocumentAttributes,
} from '../dto/sendMedia.dto';
import FileSenderFactories from '../dto/fileSender/fileSenderFactories/fileSenderFactoriesMap';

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
  }: SendMessageInChannelByAppIdInputDto): Promise<number> {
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
    const id = ((response as Api.Updates).updates[0] as Api.UpdateMessageID).id;
    console.log(id);
    return id;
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
      // if (
      //   message.className == 'Message' &&
      //   (message as Api.Message).media?.className == 'MessageMediaDocument'
      // )
      //   console.log(
      //     (message as Api.Message).message,
      //     'thumbs',
      //     (
      //       ((message as Api.Message).media as Api.MessageMediaDocument)
      //         .document as Api.Document
      //     ).thumbs,
      //   );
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
      // await this.sendPhoto({
      //   sendMessageInput: {
      //     client,
      //     channelId,
      //     accessHash,
      //     message: 'test1',
      //   },
      //   path: 'src/app/files/photos/mapThumb.jpg',
      // });
      // await this.sendBigPhoto({
      //   sendMessageInput: {
      //     client,
      //     channelId,
      //     accessHash,
      //     message: 'test2',
      //   },
      //   path: 'src/app/files/photos/map.png',
      //   pathPreview: 'src/app/files/photos/mapThumb.jpg',
      // });
    } catch (e) {
      console.log('CreateFileMetadata', e);
    }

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

  /////////////// Sending Media ///////////////

  async GetInputFile({
    client,
    buffer,
    name,
  }: GetInputFileDto): Promise<Api.InputFile> {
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
      name,
      md5Checksum: md5(buffer),
    });

    return inputFile;
  }

  async GetInputFileBig({
    client,
    buffer,
    name,
  }: GetInputFileBigDto): Promise<Api.InputFileBig> {
    const fileBigId = randomBigInteger();

    const parts = chunks(buffer, FILE_PART_SIZE);
    //console.log(parts.length);
    for (let i = 0; i < parts.length; i++) {
      console.log(((i + 1) * 100) / parts.length, '%');
      await client.invoke(
        new Api.upload.SaveBigFilePart({
          bytes: parts[i],
          filePart: i,
          fileTotalParts: parts.length,
          fileId: fileBigId,
        }),
      );
    }

    const inputFileBig = new Api.InputFileBig({
      id: fileBigId,
      parts: parts.length,
      name,
    });

    return inputFileBig;
  }

  GetInputMediaUploadedPhoto({
    file,
  }: GetInputMediaUploadedPhoto): Api.InputMediaUploadedPhoto {
    const uploadedPhoto = new Api.InputMediaUploadedPhoto({ file });
    return uploadedPhoto;
  }

  GetInputMediaUploadedDocument({
    file,
    fileThumb,
    attributes,
    mimeType,
  }: GetInputMediaUploadedDocumentDto): Api.InputMediaUploadedDocument {
    const inputMediaUploadedDocument = new Api.InputMediaUploadedDocument({
      file: file,
      mimeType: mimeType,
      attributes: attributes,
      thumb: fileThumb,
    });

    return inputMediaUploadedDocument;
  }

  async sendMediaToChannel({
    sendMessageInput,
    inputMedia,
  }: SendMediaDto): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId: sendMessageInput.channelId,
      accessHash: sendMessageInput.accessHash,
    });

    const response: Api.TypeUpdates = await sendMessageInput.client.invoke(
      new Api.messages.SendMedia({
        peer: channel,
        media: inputMedia,
        message: sendMessageInput.message,
      }),
    );

    return response;
  }

  async sendFile({ sendMessageInput, fileMetadata }: SendFileDto) {
    await FileSenderFactories.getFactory(fileMetadata.GetFileType())
      .createFileSender()
      .sendFile({ sendMessageInput, fileMetadata }, this);
  }

  async sendBigPhoto({
    sendMessageInput,
    fileMetadata,
    fileMetadataPreview,
  }: SendBigFileDto) {
    const documentAttributes: DocumentAttributes =
      new PhotoDocumentAttributes();
    const inputFile = await this.GetInputFileBig({
      client: sendMessageInput.client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = this.GetInputMediaUploadedDocument({
      file: inputFile,
      fileThumb: await this.getPreviewInputFile({
        client: sendMessageInput.client,
        fileMetadata: fileMetadataPreview,
      }),
      mimeType: fileMetadata.GetMimeType(),
      attributes: await documentAttributes.getFileAttributes(fileMetadata),
    });

    await this.sendMediaToChannel({ sendMessageInput, inputMedia });
  }

  async getPhotoInputMedia({
    client,
    fileMetadata,
  }: GetInputPhotoDto): Promise<Api.InputMediaUploadedPhoto> {
    const inputFile = await this.GetInputFile({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = this.GetInputMediaUploadedPhoto({
      file: inputFile,
    });
    return inputMedia;
  }

  async getGifInputMedia({
    client,
    fileMetadata,
  }: GetInputPhotoDto): Promise<Api.InputMediaUploadedDocument> {
    const documentAttributes: DocumentAttributes =
      new PhotoDocumentAttributes();
    const inputFile = await this.GetInputFileBig({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = this.GetInputMediaUploadedDocument({
      file: inputFile,
      mimeType: fileMetadata.GetMimeType(),
      attributes: await documentAttributes.getFileAttributes(fileMetadata),
    });
    return inputMedia;
  }

  async getBigImageInputMedia({
    client,
    fileMetadata,
  }: GetInputPhotoDto): Promise<Api.InputMediaUploadedDocument> {
    const documentAttributes: DocumentAttributes =
      new PhotoDocumentAttributes();
    const inputFile = await this.GetInputFileBig({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = this.GetInputMediaUploadedDocument({
      file: inputFile,
      mimeType: fileMetadata.GetMimeType(),
      attributes: await documentAttributes.getFileAttributes(fileMetadata),
    });
    return inputMedia;
  }

  async getVideoInputMedia({
    client,
    fileMetadata,
  }: GetInputVideoDto): Promise<Api.InputMediaUploadedDocument> {
    const documentAttributes: DocumentAttributes =
      new VideoDocumentAttributes();

    const inputFile = await this.GetInputFileBig({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = this.GetInputMediaUploadedDocument({
      file: inputFile,
      mimeType: fileMetadata.GetMimeType(),
      attributes: await documentAttributes.getFileAttributes(fileMetadata, {
        supportsStreaming: true,
        preloadPrefixSize: 65536,
      }),
    });

    return inputMedia;
  }

  async getAudioInputMedia({
    client,
    fileMetadata,
  }: GetInputAudioDto): Promise<Api.InputMediaUploadedDocument> {
    const documentAttributes: DocumentAttributes =
      new AudioDocumentAttributes();

    const inputFile = await this.GetInputFileBig({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = this.GetInputMediaUploadedDocument({
      file: inputFile,
      mimeType: fileMetadata.GetMimeType(),
      attributes: await documentAttributes.getFileAttributes(fileMetadata),
    });

    return inputMedia;
  }

  async getPreviewInputFile({
    client,
    fileMetadata,
  }: GetInputPreviewDto): Promise<Api.InputFile | undefined> {
    if (!fileMetadata) return undefined;
    else {
      const inputFile = await this.GetInputFile({
        client,
        buffer: fileMetadata.GetFileBuffer(),
        name: fileMetadata.GetFileName(),
      });
      return inputFile;
    }
  }
}
