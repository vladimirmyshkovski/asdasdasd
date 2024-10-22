import { ReactionEmoji_ReactionTypes } from '@kvads/proto/dist/target/telegram/channel.pb';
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
  GetAdminedPublicChannelsByIdInputDto,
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
  SendFileDto,
  SendFilesInputDto,
  SendFilesOutputDto,
  SendMediaDto,
  SendMessageInChannelByChannelIdInputDto,
  SendMultiMediaDto,
} from '../dto';
import { CancelReactionInputDto } from '../dto/cancelReaction.dto';
import FileSenderFactories from '../dto/fileSender/fileSenderFactories/fileSenderFactoriesMap';
import { ForwardMessagesInputDto } from '../dto/forwardMessages.dto';
import {
  GetChannelInfoInputDto,
  GetChannelInfoOutputDto,
  GetFullChannelInfoInputDto,
  GetFullChannelInfoOutputDto,
} from '../dto/getChannelInfo.dto';
import {
  GetChannelParticipantInputDto,
  GetChannelParticipantOutputDto,
} from '../dto/getChannelParticipant.dto';
import { InviteToTelegramChannelByUsernamesInputDto } from '../dto/inviteToChannelByUsernames.dto';
import { JoinLeaveChannelInputDto } from '../dto/joinLeaveChannel.dto';
import { ReadMessagesInputDto } from '../dto/readMessages.dto';
import { SendReactionInputDto } from '../dto/sendReaction.dto';
import { TelegramChannelClientParser } from '../parser';
import {
  GetMessageHistoryOfChannelInputDto,
  GetMessageHistoryOfChannelOutputDto,
} from '../dto/getMessageHistoryOfChannel.dto';
import PhotoSenderFactory from '../dto/fileSender/fileSenderFactories/photoSenderFactory';
import { GetFileInputDto, GetFileOutputDto } from '../dto/getFile.dto';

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
  }: GetMessageInputDto): Promise<GetMessageHistoryOfChannelOutputDto> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });
    const msg: Api.TypeInputMessage = new Api.InputMessageID({ id });
    const resp = await client.invoke(
      new Api.channels.GetMessages({ channel, id: [msg] }),
    );

    return new GetMessageHistoryOfChannelOutputDto(
      (resp as Api.messages.Messages).messages[0],
    );
  }

  async getMessageByChannelUsername({
    client,
    channelUsername,
    id,
  }: GetMessageByChannelUsernameInputDto): Promise<GetMessageHistoryOfChannelOutputDto> {
    // const channel: Api.InputPeerChannel = this.getInputChannel({
    //   channelId,
    //   accessHash,
    // });
    const msg: Api.TypeInputMessage = new Api.InputMessageID({ id });
    const resp = await client.invoke(
      new Api.channels.GetMessages({ channel: channelUsername, id: [msg] }),
    );

    return new GetMessageHistoryOfChannelOutputDto(
      (resp as Api.messages.Messages).messages[0],
    );
  }

  async getMessages({
    client,
    channelId,
    accessHash,
    ids,
  }: GetMessagesInputDto): Promise<GetMessageHistoryOfChannelOutputDto[]> {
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

    const res: GetMessageHistoryOfChannelOutputDto[] = [];

    for (const element of (resp as Api.messages.Messages).messages) {
      res.push(new GetMessageHistoryOfChannelOutputDto(element));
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
  ) {
    try {
      const { client, byLocation, checkLimit } = payload;
      if (!client) {
        throw Error('Client does not exist!');
      }
      const channels: {
        accessHash: string;
        participantsCount: number;
        creator: boolean;
        date: string;
        title: string;
        username: string;
        channelId: string;
        photo: {
          id: string;
          buffer: string;
        };
      }[] = [];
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
          channels.push({ ...channel, accessHash: String(channel.accessHash) });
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
    console.log(id);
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

    // console.log(media);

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
          // randomId: randomBigInteger(),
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
  }: GetMessageHistoryOfChannelInputDto): Promise<
    GetMessageHistoryOfChannelOutputDto[]
  > {
    // const channel: Api.InputPeerChannel = this.getInputChannel({
    //   channelId,
    //   accessHash,
    // });

    let response: Api.messages.TypeMessages;

    try {
      response = await client.invoke(
        new Api.messages.GetHistory({
          peer: username,
          addOffset: offset,
          limit: Number(limit),
        }),
      );
    } catch (e) {
      console.log(e.message);
    }

    const result: GetMessageHistoryOfChannelOutputDto[] = [];

    for (const message of (response! as Api.messages.Messages).messages) {
      if (message.className == 'Message') {
        // console.log('canSeeList', message.reactions?.canSeeList);
        // const resp = await client.invoke(
        //   new Api.messages.GetMessagesReactions({
        //     peer: channel,
        //     id: [message.id],
        //   }),
        //);
        // console.log(
        //   ((resp as Api.Updates).updates[0] as Api.UpdateMessageReactions)
        //     .reactions,
        //);
        //
        //    if (
        //      message.media !== undefined &&
        //      message.media.className == 'MessageMediaDocument'
        //    ) {
        //      const thumbs = (message.media.document as Api.Document).thumbs;
        //      if (thumbs !== undefined) {
        //        const thumb = thumbs[0] as Api.PhotoStrippedSize;
        //        saveFileData(thumb.bytes, 'src/app/files/photos/thumb_map');
        //      }
        //    }
      }
      try {
        const adaptedMessage = new GetMessageHistoryOfChannelOutputDto(message);
        result.push(adaptedMessage);
      } catch (e) {
        console.log((message as Api.Message).id, e.message);
        break;
      }
    }

    return result;
  }

  async getFile({ client, media }: GetFileInputDto): Promise<GetFileOutputDto> {
    const factory = new PhotoSenderFactory();
    const location = factory.getInputFileLocation(media);
    const response = await client.invoke(
      new Api.upload.GetFile({
        location,
        offset: bigInt[0],
        limit: 1024 * 1024,
      }),
    );
    if (response.className == 'upload.File') {
      return new GetFileOutputDto(
        response.type,
        response.mtime,
        response.bytes,
      );
    }
    throw new Error('CDN_REDIRECT_NOT_IMPLEMENTED_YET');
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
    return response;
  }

  async getChannelInfo({
    client,
    channelId,
  }: GetChannelInfoInputDto): Promise<GetChannelInfoOutputDto> {
    // const channel: Api.InputPeerChannel = this.getInputChannel({
    //   channelId,
    //   accessHash,
    // });

    const response = await client.invoke(
      new Api.channels.GetChannels({
        id: [new Api.PeerChannel({ channelId })],
      }),
    );

    return new GetChannelInfoOutputDto(response.chats[0]);
  }

  async getFullChannelInfo({
    client,
    channelId,
    accessHash,
  }: GetFullChannelInfoInputDto): Promise<GetFullChannelInfoOutputDto> {
    const channel: Api.InputPeerChannel = this.getInputChannel({
      channelId,
      accessHash,
    });

    const response = await client.invoke(
      new Api.channels.GetFullChannel({ channel }),
    );

    return new GetFullChannelInfoOutputDto(
      response.fullChat as Api.ChannelFull,
    );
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
    //   const response = await client.invoke(
    //     new Api.messages.GetSearchCounters({
    //       peer: channel,
    //       filters: [new Api.InputMessagesFilterDocument()],
    //     }),
    //   );
    //   console.log(response);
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
      // const channelTo = response.chats[0];
      // if (channelTo.className == 'Channel') {
      //   console.log('channelTo username: ', channelTo.username);
      // }
      // if (channelTo.className == 'Chat') {
      //   console.log('chatTo username: ', channelTo.id);
      // }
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
}
