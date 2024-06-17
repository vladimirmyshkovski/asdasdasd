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
import * as Sharp from 'sharp';

import {
  GetMessageHistoryOfChannelByAppIdInputDto,
  GetMessageHistoryOfChannelByAppIdSuccessResponseDto,
} from '../dto/getMessageHistoryOfChannelByAppId.dto';

import {
  GetChannelParticipantInputDto,
  GetChannelParticipantOutputDto,
} from '../dto/getChannelParticipant.dto';

import {
  SendMessageInChannelByAppIdInputDto,
  SendMessageInChannelByAppIdSuccessResponseDto,
} from '../dto/sendMessageToChannelsByAppId.dto';

import {
  FILE_PART_SIZE,
  chunks,
  compressBigImage,
  md5,
  randomBigInteger,
  saveFileData,
} from '../../common/utils';
import bigInt = require('big-integer');
import {
  GetInputFileBigDto,
  GetInputFileDto,
  GetInputMediaUploadedDocumentDto,
  GetInputMediaUploadedPhoto,
  GetInputPreviewDto,
  SendMediaDto,
  SendFileDto,
  ImageDementions,
  SendMultiMediaDto,
  FileMetadata,
  GetInputMultiMediaDto,
  SendFilesDto,
  GetMessageMediaDto,
  FileDto,
} from '../dto/sendMedia.dto';
import FileSenderFactories from '../dto/fileSender/fileSenderFactories/fileSenderFactoriesMap';
import FileSenderFactory from '../dto/fileSender/fileSenderFactories/fileSenderFactory';
import { GetMessageByIdInput } from '../dto/getMessageById.dto';

@Injectable()
export class TelegramClientProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  private loadingState = 0.0;

  setLoadingState(progrerss: number) {
    if (progrerss < 0.0 || progrerss > 100.0)
      throw new Error(
        'TelegramClientProvider.setLoadingState::inavlid progress value',
      );
    this.loadingState = progrerss;
  }

  resetLoadingState() {
    this.loadingState = 0.0;
  }

  getLoadingState(): number {
    return this.loadingState;
  }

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
        limit: Number(limit),
      }),
    );

    const result: GetMessageHistoryOfChannelByAppIdSuccessResponseDto[] = [];

    for (const message of (response as Api.messages.Messages).messages) {
      // if (message.className == 'Message') {
      //   if (
      //     message.media !== undefined &&
      //     message.media.className == 'MessageMediaDocument'
      //   ) {
      //     const thumbs = (message.media.document as Api.Document).thumbs;
      //     if (thumbs !== undefined) {
      //       const thumb = thumbs[0] as Api.PhotoStrippedSize;
      //       saveFileData(thumb.bytes, 'src/app/files/photos/thumb_map');
      //     }
      //   }
      // }
      try {
        const adaptedMessage =
          new GetMessageHistoryOfChannelByAppIdSuccessResponseDto(message);
        result.push(adaptedMessage);
      } catch (e) {
        console.log((message as Api.Message).id, e.message);
        break;
      }
    }

    return result;
  }

  async getMessageById({
    client,
    channelId,
    accessHash,
    id,
  }: GetMessageByIdInput): Promise<Api.Message> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    const response = await client.invoke(
      new Api.channels.GetMessages({
        channel,
        id: [new Api.InputMessageID({ id })],
      }),
    );

    return (response as Api.messages.Messages).messages[0] as Api.Message;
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
    newMessage,
    newFileMetadata,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
    messageId: number;
    newMessage?: string;
    newFileMetadata?: FileMetadata;
  }): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const media =
      newFileMetadata !== undefined
        ? await FileSenderFactories.getFactory(newFileMetadata).getInputMedia({
            client,
            provider: this,
            fileMetadata: newFileMetadata,
            compressionCoefficient: 2.5,
          })
        : undefined;

    const response = await client.invoke(
      new Api.messages.EditMessage({
        peer: channel,
        id: messageId,
        message: newMessage,
        media,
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

    // try {
    //   // const resp = await this.sendMultiMediaToChannel({
    //   //   sendMessageInput: {
    //   //     client,
    //   //     channelId,
    //   //     accessHash,
    //   //     message: 'test13',
    //   //   },
    //   //   inputFileUrls: [
    //   //     'src/app/files/photos/mapThumb.jpg',
    //   //     'src/app/files/photos/dukov.png',
    //   //   ],
    //   // });
    //   // console.log(resp);
    //   // await this.sendBigPhoto({
    //   //   sendMessageInput: {
    //   //     client,
    //   //     channelId,
    //   //     accessHash,
    //   //     message: 'test2',
    //   //   },
    //   //   path: 'src/app/files/photos/map.png',
    //   //   pathPreview: 'src/app/files/photos/mapThumb.jpg',
    //   // });
    // } catch (e) {
    //   console.log('CreateFileMetadata', e);
    // }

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
    console.log(parts.length);
    for (let i = 0; i < parts.length; i++) {
      this.setLoadingState(((i + 1) * 100) / parts.length);
      console.log(this.getLoadingState(), '%');
      await client.invoke(
        new Api.upload.SaveBigFilePart({
          bytes: parts[i],
          filePart: i,
          fileTotalParts: parts.length,
          fileId: fileBigId,
        }),
      );
    }

    this.resetLoadingState();
    console.log(this.getLoadingState(), '%');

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

  async sendFile({
    sendMessageInput,
    fileMetadata,
  }: SendFileDto): Promise<number> {
    const fileSenderFactory = FileSenderFactories.getFactory(fileMetadata);
    return await fileSenderFactory.createFileSender().sendFile(
      { sendMessageInput, fileMetadata },
      this,
      await fileSenderFactory.getInputMedia({
        client: sendMessageInput.client,
        provider: this,
        fileMetadata,
        compressionCoefficient: 2.5,
      }),
    );
  }

  async sendFiles({
    client,
    channelId,
    accessHash,
    files,
  }: SendFilesDto): Promise<SendMessageInChannelByAppIdSuccessResponseDto> {
    const response = await this.sendMultiMediaToChannel({
      channelId: channelId,
      accessHash: accessHash,
      client: client,
      inputSingleMedias: await this.getMultiMedia({
        client,
        channelId,
        accessHash,
        files,
        compressionCoefficient: 2.5,
      }),
    });

    return this.constructSendFilesResponse(response, files);

    // const res = await fileSenderFactory.createFileSender().sendFiles(
    //   { client, channelId, accessHash, files },
    //   this,
    //   await this.getMultiMedia({
    //     client,
    //     channelId,
    //     accessHash,
    //     files,
    //     compressionCoefficient: 2.5,
    //   }),
    // );

    // return res;
  }

  async getPreviewInputFile({
    client,
    fileMetadata,
    compressionCoefficient,
    prefixName,
  }: GetInputPreviewDto): Promise<Api.InputFile> {
    const thumbBuffer = await compressBigImage(
      fileMetadata,
      compressionCoefficient,
    );

    const inputFileThumb = await this.GetInputFile({
      client,
      buffer: thumbBuffer,
      name: prefixName + fileMetadata.GetFileName(),
    });

    return inputFileThumb;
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

  constructSendFileResponse(response: Api.TypeUpdates): number {
    return ((response as Api.Updates).updates[0] as Api.UpdateMessageID).id;
  }

  async getMessageMedia({
    client,
    channelId,
    accessHash,
    fileMetadata,
    factory,
  }: GetMessageMediaDto): Promise<Api.TypeMessageMedia> {
    const media = await factory.getInputMedia({
      client,
      provider: this,
      fileMetadata,
      compressionCoefficient: 0,
    });

    //console.log(media);

    const response = await client.invoke(
      new Api.messages.UploadMedia({
        peer: this.getInputChannel({ channelId, accessHash }),
        media,
      }),
    );

    // console.log(
    //   'response',
    //   ((response as Api.MessageMediaDocument).document as Api.Document)
    //     .attributes,
    // );
    return response;
  }

  async getMultiMedia({
    client,
    files,
    channelId,
    accessHash,
  }: GetInputMultiMediaDto): Promise<Api.InputSingleMedia[]> {
    const multiMedia: Api.InputSingleMedia[] = [];
    for (const file of files) {
      const factory = FileSenderFactories.getFactory(file.fileMetadata);
      const messageMedia = await this.getMessageMedia({
        client,
        channelId,
        accessHash,
        fileMetadata: file.fileMetadata,
        factory,
      });
      const inputUploadedMedia = factory.getInputUploadedMedia(messageMedia);
      multiMedia.push(
        new Api.InputSingleMedia({
          media: inputUploadedMedia,
          //randomId: randomBigInteger(),
          message: file.text,
        }),
      );
    }
    return multiMedia;
  }

  async sendMultiMediaToChannel({
    channelId,
    accessHash,
    client,
    inputSingleMedias,
  }: SendMultiMediaDto): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId: channelId,
      accessHash: accessHash,
    });

    const response: Api.TypeUpdates = await client.invoke(
      new Api.messages.SendMultiMedia({
        peer: channel,
        multiMedia: inputSingleMedias,
      }),
    );

    return response;
  }

  constructSendFilesResponse(
    response: Api.TypeUpdates,
    files: FileDto[],
  ): SendMessageInChannelByAppIdSuccessResponseDto {
    const result: SendMessageInChannelByAppIdSuccessResponseDto = {
      groupedId: bigInt(-1).toString(),
      fileIds: [],
    };

    const updates = (response as Api.Updates).updates.filter(
      (update) => update.className === 'UpdateNewChannelMessage',
    );
    for (let i = 0; i < updates.length; i++)
      if (updates[i].className === 'UpdateNewChannelMessage') {
        const msg = (updates[i] as Api.UpdateNewChannelMessage)
          .message as Api.Message;
        if (
          result.groupedId == bigInt(-1).toString() &&
          msg.groupedId !== undefined
        )
          result.groupedId = msg.groupedId.toString();
        result.fileIds.push({
          fileUrl: files[i].fileMetadata.GetUrl(),
          id: msg.id,
        });
      }

    return result;
  }
}
