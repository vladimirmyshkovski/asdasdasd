import { ReactionEmoji_ReactionTypes } from '@kvads/proto/src/target/telegram/channel.pb';
import { Injectable } from '@nestjs/common';
import * as bigInt from 'big-integer';
import { Api, TelegramClient } from 'telegram';
import { DownloadProfilePhotoParams } from 'telegram/client/downloads';
import { EntityLike, MessageIDLike } from 'telegram/define';

import {
  chunks,
  compressBigImage,
  FILE_PART_SIZE,
  md5,
  randomBigInteger,
} from '../../common/utils';
import {
  FileDto,
  FileMetadata,
  GetAdminedPublicChannelByIdSuccessResponseDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdSuccessResponseDto,
  GetAllPinnedMessagesInputDto,
  GetInputFileBigDto,
  GetInputFileDto,
  GetInputMediaUploadedDocumentDto,
  GetInputMediaUploadedPhoto,
  GetInputMultiMediaDto,
  GetInputPreviewDto,
  GetMessageByChannelUsernameInputDto,
  GetMessageInputDto,
  GetMessageMediaDto,
  GetMessagesInputDto,
  GetMessagesViewsInputDto,
  GetPinnedMessageInputDto,
  PinMessageInputDto,
  SendFileDto,
  SendFilesInputDto,
  SendFilesOutputDto,
  SendMediaDto,
  SendMessageInChannelByChannelIdInputDto,
  SendMultiMediaDto,
  UnpinMessageInputDto,
} from '../dto';
import { CancelReactionInputDto } from '../dto/reactionDto/cancelReaction.dto';
import FileSenderFactories from '../dto/fileSender/fileSenderFactories/fileSenderFactoriesMap';
import { ForwardMessagesInputDto } from '../dto/messageDto/forwardMessages.dto';
import {
  GetChannelInfoDto,
  GetChannelInfoInputDto,
  GetChannelInfoSuccessResponseDto,
  GetFullChannelInfoInputDto,
} from '../dto/channelDto/tgChannelDto/getChannelInfo.dto';
import {
  GetChannelParticipantInputDto,
  GetChannelParticipantSuccessResponseDto,
} from '../dto/channelDto/tgChannelDto/getChannelParticipant.dto';
import { InviteToTelegramChannelByUsernamesInputDto } from '../dto/channelDto/tgChannelDto/inviteToChannelByUsernames.dto';
import { JoinLeaveChannelInputDto } from '../dto/channelDto/tgChannelDto/joinLeaveChannel.dto';
import { ReadMessagesInputDto } from '../dto/messageDto/readMessages.dto';
import { SendReactionInputDto } from '../dto/reactionDto/sendReaction.dto';
import { TelegramChannelClientParser } from '../parser';
import {
  GetMessageHistoryOfChannelInputDto,
  MessageOfChannelOutputDto,
  GetMessagesHistoryOfChannelOutputDto,
} from '../dto/messageDto/getMessageHistoryOfChannel.dto';
import PhotoSenderFactory from '../dto/fileSender/fileSenderFactories/photoSenderFactory';
import { GetFileInputDto, GetFileOutputDto } from '../dto/filesDto/getFile.dto';
import { MessageHistoryAdapter } from '../adapters';
import { GetFullChannelInfoAdapter } from '../adapters/fullChannelAdapter';

@Injectable()
export class TelegramChannelClientProvider {
  constructor(private readonly parser: TelegramChannelClientParser) {}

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

  async getMessage({
    client,
    channelId,
    accessHash,
    id,
  }: GetMessageInputDto): Promise<MessageOfChannelOutputDto> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    const msg: Api.TypeInputMessage = new Api.InputMessageID({ id });
    const resp = await client.invoke(
      new Api.channels.GetMessages({ channel, id: [msg] }),
    );

    return MessageHistoryAdapter.fromTgMessage(
      (resp as Api.messages.Messages).messages[0],
    );
  }

  async getMessageByChannelUsername({
    client,
    channelUsername,
    id,
  }: GetMessageByChannelUsernameInputDto): Promise<MessageOfChannelOutputDto> {
    const message: Api.TypeInputMessage = new Api.InputMessageID({ id });
    const resp = await client.invoke(
      new Api.channels.GetMessages({ channel: channelUsername, id: [message] }),
    );

    return MessageHistoryAdapter.fromTgMessage(
      (resp as Api.messages.Messages).messages[0],
    );
  }

  async getMessages({
    client,
    channelId,
    accessHash,
    ids,
  }: GetMessagesInputDto): Promise<MessageOfChannelOutputDto[]> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    const msgs: Api.TypeInputMessage[] = [];
    for (const id of ids) {
      msgs.push(new Api.InputMessageID({ id }));
    }
    const resp = await client.invoke(
      new Api.channels.GetMessages({ channel, id: msgs }),
    );

    const res: MessageOfChannelOutputDto[] = [];

    for (const element of (resp as Api.messages.Messages).messages) {
      res.push(MessageHistoryAdapter.fromTgMessage(element));
    }

    return res;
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

  async getMessageReadParticipants({
    client,
    peer,
    msgId,
  }: {
    client: TelegramClient;
    peer: EntityLike;
    msgId: MessageIDLike;
  }) {
    return await client.invoke(
      new Api.messages.GetMessageReadParticipants({ peer, msgId }),
    );
  }

  async getAdminedPublicChannels(
    payload: GetAdminedPublicChannelsByIdInputDto & { client: TelegramClient },
  ): Promise<GetChannelInfoDto[]> {
    const { client, byLocation, checkLimit } = payload;
    if (!client) {
      throw Error('Client does not exist!');
    }
    const channels: GetChannelInfoDto[] = [];
    const response = await client.invoke(
      new Api.channels.GetAdminedPublicChannels({ byLocation, checkLimit }),
    );

    for (const chat of response.chats) {
      const channel = TelegramChannelClientParser.parseChannel(chat);

      if (channel) {
        channels.push(channel);
      }
    }

    return channels;
  }

  async checkUsername({
    client,
    username,
  }: {
    client: TelegramClient;
    username: string;
  }): Promise<boolean> {
    const resolved = await client.invoke(
      new Api.contacts.ResolveUsername({ username }),
    );
    if (resolved) return true;
    else return false;
  }

  async createChannel({
    client,
    username,
    title,
    about,
  }: {
    client: TelegramClient;
    username: string;
    title: string;
    about: string;
  }): Promise<bigInt.BigInteger> {
    const response: Api.TypeUpdates = await client.invoke(
      new Api.channels.CreateChannel({
        broadcast: true,
        title,
        about,
      }),
    );

    let channelId: bigInt.BigInteger | undefined = undefined;

    for (const update of (response as Api.Updates).updates) {
      if (update.className == 'UpdateChannel') {
        channelId = update.channelId;
        break;
      } //2286294177n
    }

    if (!channelId) {
      throw new Error(
        'Channel not created, UpdateChannel className was not found in updates of response',
      );
    }

    await client.invoke(
      new Api.channels.UpdateUsername({
        channel: new Api.PeerChannel({ channelId }),
        username,
      }),
    );

    return channelId;
  }

  public getInputChannel({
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

  async sendMessageInChannelByChannelId({
    client,
    message,
    channelId,
    accessHash,
  }: SendMessageInChannelByChannelIdInputDto): Promise<number> {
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
    return id;
  }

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
    for (let i = 0; i < parts.length; i++) {
      this.setLoadingState(((i + 1) * 100) / parts.length);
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
    const response = await this.sendMediaToChannel({
      sendMessageInput,
      inputMedia: await fileSenderFactory.getInputMedia({
        client: sendMessageInput.client,
        provider: this,
        fileMetadata,
        compressionCoefficient: 2.5,
      }),
    });

    return this.constructSendFileResponse(response);
  }

  async sendFiles({
    client,
    channelId,
    accessHash,
    files,
  }: SendFilesInputDto): Promise<SendFilesOutputDto> {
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

    const response = await client.invoke(
      new Api.messages.UploadMedia({
        peer: this.getInputChannel({ channelId, accessHash }),
        media,
      }),
    );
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
  ): SendFilesOutputDto {
    const result: SendFilesOutputDto = {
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
          messageContentId: files[i].id,
          tgId: msg.id.toString(),
        });
      }

    return result;
  }

  async getMessagesHistoryOfChannelByChannelId({
    client,
    username,
    limit,
    offset,
  }: GetMessageHistoryOfChannelInputDto): Promise<GetMessagesHistoryOfChannelOutputDto> {
    let response: Api.messages.TypeMessages;

    try {
      response = await client.invoke(
        new Api.messages.GetHistory({
          peer: username,
          addOffset: offset,
          limit: Number(limit),
        }),
      );
    } catch (e) {}

    let result: MessageOfChannelOutputDto[] = [];

    const messages = (response! as Api.messages.Messages).messages;
    for (let i = 0; i < messages.length; i++) {
      const message = messages[i];
      if (message.className == 'Message') {
        if (message.groupedId) {
          const lastGroupMessageOffset = offset + i + 1;
          const messageGroup = await this.getMessageGroup({
            client,
            channelUsername: username,
            lastGroupMessageOffset,
            groupedId: message.groupedId,
          });
          const adaptedMessage = MessageHistoryAdapter.fromTgMessage(message);
          result = result.concat(adaptedMessage, messageGroup);
          if (result.length >= limit) break;
          else {
            i += messageGroup.length;
            continue;
          }
        }
      }
      try {
        const adaptedMessage = MessageHistoryAdapter.fromTgMessage(message);
        result.push(adaptedMessage);
      } catch (e) {
        console.log(e);
        break;
      }
    }

    return { messages: result, newOffest: offset + result.length };
  }

  async getMessageGroup({
    client,
    channelUsername,
    lastGroupMessageOffset,
    groupedId,
  }: {
    client: TelegramClient;
    channelUsername: string;
    lastGroupMessageOffset: number;
    groupedId: bigInt.BigInteger;
  }) {
    let response: Api.messages.TypeMessages;
    const result: MessageOfChannelOutputDto[] = [];
    const MAX_MESSAGES_IN_GROUP = 10;
    const groupLength = MAX_MESSAGES_IN_GROUP - 1;
    const chunk = Math.round(Math.sqrt(groupLength));
    const steps = Math.ceil(groupLength / chunk);
    const lastChunk = groupLength - (steps - 1) * chunk;
    try {
      for (let i = 0; i < steps; i++) {
        const currentChunk =
          i == steps - 1 && steps * chunk > groupLength ? lastChunk : chunk;
        response = await client.invoke(
          new Api.messages.GetHistory({
            peer: channelUsername,
            addOffset: lastGroupMessageOffset + chunk * i,
            limit: currentChunk,
          }),
        );

        for (const message of (response! as Api.messages.Messages).messages) {
          if (
            message.className == 'Message' &&
            message.groupedId &&
            message.groupedId.equals(groupedId)
          ) {
            try {
              const adaptedMessage =
                MessageHistoryAdapter.fromTgMessage(message);
              result.push(adaptedMessage);
            } catch (e) {
              console.log(e);
            }
          } else return result;
        }
      }
    } catch (e) {}

    return result;
  }

  async isMessageGroup({
    client,
    channelId,
    accessHash,
    messageIds,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
    messageIds: number[];
  }): Promise<boolean> {
    if (messageIds.length <= 1) return false;
    const messages = await this.getMessages({
      client,
      channelId,
      accessHash,
      ids: messageIds,
    });

    const groupedId = messages[0].groupedId;
    if (!groupedId) return false;
    for (let i = 1; i < messages.length; i++) {
      const message = messages[i];
      if (!message.groupedId || message.groupedId.localeCompare(groupedId) != 0)
        return false;
    }
    return true;
  }

  async editChannelPhoto({
    client,
    channelId,
    accessHash,
    fileMetadata,
  }: {
    client: TelegramClient;
    channelId: bigInt.BigInteger;
    accessHash: bigInt.BigInteger;
    fileMetadata: FileMetadata;
  }): Promise<Api.TypeUpdates> {
    let uploadedFile: Api.InputFile;
    if (fileMetadata.MoreOneMB())
      uploadedFile = await this.getPreviewInputFile({
        client,
        fileMetadata,
        compressionCoefficient: 2.5,
        prefixName: '',
      });
    else
      uploadedFile = await this.GetInputFile({
        client,
        buffer: fileMetadata.GetFileBuffer(),
        name: fileMetadata.GetFileName(),
      });
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    const response = await client.invoke(
      new Api.channels.EditPhoto({
        channel: channel,
        photo: new Api.InputChatUploadedPhoto({ file: uploadedFile }),
      }),
    );
    return response;
  }

  async getFile({
    client,
    fileLocation,
    media,
  }: GetFileInputDto): Promise<GetFileOutputDto> {
    //const factory = FileSenderFactories.getFactory(media);
    //const fileLocation = factory.getInputFileLocation(media);
    const fileSize = fileLocation.size;
    let mtime = 0;
    let type: Api.storage.TypeFileType = new Api.storage.FileUnknown();
    let buffer: Buffer = Buffer.from([]);

    for (
      let offset = bigInt[0];
      offset.lesser(fileSize);
      offset = offset.plus(bigInt(1024 * 1024))
    ) {
      const response = await client.invoke(
        new Api.upload.GetFile({
          location: fileLocation.location,
          offset: offset,
          limit: 1024 * 1024,
        }),
      );
      if (response.className == 'upload.File') {
        mtime = response.mtime;
        type = response.type;
        buffer = Buffer.concat([buffer, response.bytes]);
      } else throw new Error('CDN_REDIRECT_NOT_IMPLEMENTED_YET');
    }

    return new GetFileOutputDto(
      GetFileOutputDto.getMimeTypeFromTypeContainer({
        typeFileType: type,
        typeMessageMedia: media,
      }),
      mtime,
      buffer,
    );
  }

  async deleteMessagesFromChannelByChannelId({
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

  async editMessageInChannelByChannelId({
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
  }: InviteToTelegramChannelByUsernamesInputDto): Promise<Api.TypeUpdates> {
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
    return response as unknown as Api.TypeUpdates;
  }

  async getChannelInfo({
    client,
    channelId,
  }: GetChannelInfoInputDto): Promise<GetChannelInfoDto> {
    const response = await client.invoke(
      new Api.channels.GetChannels({
        id: [new Api.PeerChannel({ channelId })],
      }),
    );
    const channel = TelegramChannelClientParser.parseChannel(response.chats[0]);
    if (!channel) throw new Error('getChannelInfo::channel can not be null');
    return channel;
  }

  async getFullChannelInfo({
    client,
    channelId,
    accessHash,
  }: GetFullChannelInfoInputDto): Promise<GetChannelInfoSuccessResponseDto> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response = await client.invoke(
      new Api.channels.GetFullChannel({ channel }),
    );

    return GetFullChannelInfoAdapter.toFullChannelInfoDto(
      response.fullChat as Api.ChannelFull,
    );
  }

  async getChannelParticipant({
    client,
    channelId,
    accessHash,
    username,
  }: GetChannelParticipantInputDto): Promise<GetChannelParticipantSuccessResponseDto> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const userId: bigInt.BigInteger = await this.getUserIdByUsername({
      client,
      username: username,
    });

    const response = await client.invoke(
      new Api.channels.GetParticipant({ channel, participant: userId }),
    );

    return TelegramChannelClientParser.parseChannelParticipant(response);
  }

  async readMessageContents({
    client,
    channelId,
    accessHash,
    ids,
  }: ReadMessagesInputDto): Promise<boolean> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response: boolean = await client.invoke(
      new Api.channels.ReadMessageContents({ channel, id: ids }),
    );
    return response;
  }

  async joinChannel({
    channelId,
    accessHash,
    client,
  }: JoinLeaveChannelInputDto) {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response: Api.TypeUpdates = await client.invoke(
      new Api.channels.JoinChannel({ channel }),
    );
    return response;
  }

  async leaveChannel({
    channelId,
    accessHash,
    client,
  }: JoinLeaveChannelInputDto) {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response: Api.TypeUpdates = await client.invoke(
      new Api.channels.LeaveChannel({ channel }),
    );
    return response;
  }

  async sendReaction({
    client,
    channelId,
    accessHash,
    msgId,
    reaction,
  }: SendReactionInputDto): Promise<Api.TypeUpdates> {
    if (
      reaction.type == ReactionEmoji_ReactionTypes.EMPTY ||
      reaction.type == ReactionEmoji_ReactionTypes.UNRECOGNIZED
    )
      throw new Error('sendReaction::reaction.type was EMPTY or UNRECOGNIZED');

    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    if (reaction.type == ReactionEmoji_ReactionTypes.STANDART) {
      const response: Api.TypeUpdates = await client.invoke(
        new Api.messages.SendReaction({
          peer: channel,
          msgId,
          reaction: [
            new Api.ReactionEmoji({ emoticon: String(reaction?.emoji) }),
          ],
          addToRecent: false,
        }),
      );
      return response;
    } else {
      throw new Error('sendReaction::custom reactions have not done yet');
    }
  }

  async cancelReaction({
    client,
    channelId,
    accessHash,
    msgId,
  }: CancelReactionInputDto): Promise<Api.TypeUpdates> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response: Api.TypeUpdates = await client.invoke(
      new Api.messages.SendReaction({
        peer: channel,
        msgId,
        reaction: [new Api.ReactionEmpty()],
        addToRecent: false,
      }),
    );
    return response;
  }

  async checkReacted({
    client,
    channelId,
    accessHash,
    msgId,
    reaction,
  }: SendReactionInputDto): Promise<boolean> {
    if (!reaction.emoji)
      throw new Error('checkReacted::reaction.emoji was undefined');

    const msg = await this.getMessage({
      client,
      channelId,
      accessHash,
      id: msgId,
    });

    for (const _reaction of msg.reactions) {
      if (
        _reaction.reactionEmoji.emoji !== undefined &&
        _reaction.reactionEmoji.emoji.localeCompare(reaction.emoji) == 0 &&
        _reaction.currentUserAlsoSent
      )
        return true;
    }
    return false;
  }

  async downloadProfilePhoto(params: {
    entiry: EntityLike;
    downloadProfilePhotoParams: DownloadProfilePhotoParams;
    client: TelegramClient;
  }) {
    const { client, entiry, downloadProfilePhotoParams } = params;
    const response = await client.downloadProfilePhoto(
      entiry,
      downloadProfilePhotoParams,
    );
    return response;
  }

  async forwardMessages({
    client,
    usernameFrom,
    usernameTo,
    ids,
  }: ForwardMessagesInputDto): Promise<number> {
    const response = await client.invoke(
      new Api.messages.ForwardMessages({
        fromPeer: usernameFrom,
        toPeer: usernameTo,
        id: ids,
      }),
    );
    if (response.className == 'Updates') {
      const messageId = response.updates[0];
      if (messageId.className == 'UpdateMessageID') {
        return messageId.id;
      } else {
        throw new Error(
          'can not resolve forward messageId with className ' +
            messageId.className,
        );
      }
    } else {
      throw new Error(
        'can not resolve forward updates with className ' + response.className,
      );
    }
  }

  async pinMessage({
    client,
    channelId,
    accessHash,
    id,
    silent,
  }: PinMessageInputDto) {
    const channel = this.getInputChannel({ channelId, accessHash });
    await client.invoke(
      new Api.messages.UpdatePinnedMessage({
        silent,
        unpin: false,
        pmOneside: false,
        peer: channel,
        id,
      }),
    );
  }

  async unpinMessage({
    client,
    channelId,
    accessHash,
    id,
    silent,
  }: UnpinMessageInputDto) {
    const channel = this.getInputChannel({ channelId, accessHash });
    await client.invoke(
      new Api.messages.UpdatePinnedMessage({
        silent,
        unpin: true,
        pmOneside: false,
        peer: channel,
        id,
      }),
    );
  }

  async getPinnedMessage({
    client,
    channelId,
    accessHash,
  }: GetPinnedMessageInputDto): Promise<MessageOfChannelOutputDto> {
    const fullChannel = await this.getFullChannelInfo({
      client,
      channelId,
      accessHash,
    });

    if (fullChannel.pinnedMsgId) {
      const message = await this.getMessage({
        client,
        channelId,
        accessHash,
        id: fullChannel.pinnedMsgId,
      });
      return message;
    } else throw new Error('NO_PINNED_MESSAGE');
  }

  async getAllPinnedMessages({
    client,
    channelId,
    accessHash,
    offset,
    limit,
  }: GetAllPinnedMessagesInputDto): Promise<MessageOfChannelOutputDto[]> {
    const channel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response = await client.invoke(
      new Api.messages.Search({
        peer: channel,
        q: '',
        addOffset: offset,
        limit,
        filter: new Api.InputMessagesFilterPinned(),
      }),
    );

    const result: MessageOfChannelOutputDto[] = [];
    const messages = (response! as Api.messages.Messages).messages;
    for (const message of messages) {
      const adaptedMessage = MessageHistoryAdapter.fromTgMessage(message);
      result.push(adaptedMessage);
    }
    return result;
  }
}
