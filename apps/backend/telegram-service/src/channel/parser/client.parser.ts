import { Injectable } from '@nestjs/common';
import type { Api } from 'telegram';
import {
  ChatPhoto,
  GetChannelInfoDto,
  GetChannelInfoSuccessResponseDto,
  GetChannelParticipantSuccessResponseDto,
} from '../dto';
import { GetChannelInfoOutputAdapter } from '../adapters/channelAdapter';
import { GetFullChannelInfoAdapter } from '../adapters/fullChannelAdapter';

@Injectable()
export class TelegramChannelClientParser {
  public static parseChatPhoto(
    photo: Api.TypeChatPhoto,
  ): ChatPhoto | undefined {
    if (photo.className === 'ChatPhoto') {
      return {
        hasVideo: photo.hasVideo,
        id: photo.photoId,
        strippedThumb: photo.strippedThumb,
        dcId: photo.dcId,
      };
    }
    return undefined;
  }

  public static parseFullChannel(
    channel: Api.ChannelFull,
  ): GetChannelInfoSuccessResponseDto {
    return GetFullChannelInfoAdapter.toFullChannelInfoDto(channel);
  }

  public static parseChannel(
    chat: Api.TypeChat,
  ): GetChannelInfoDto | undefined {
    if (chat.className != 'Channel') return;
    if (!chat.originalArgs.broadcast) return;
    return GetChannelInfoOutputAdapter.toChannelInfoDto(chat);
  }

  public static parseChannelParticipant(
    channelParticipant: Api.channels.ChannelParticipant,
  ): GetChannelParticipantSuccessResponseDto {
    const participant = channelParticipant.participant;
    if (
      participant.className == 'ChannelParticipant' ||
      participant.className == 'ChannelParticipantAdmin' ||
      participant.className == 'ChannelParticipantSelf'
    ) {
      return {
        dateJoined: TelegramChannelClientParser.parseTgDatetoString(
          participant.date,
        ),
      };
    } else if (participant.className == 'ChannelParticipantCreator')
      throw new Error('USER_CREATOR');
    else throw new Error('USER_NOT_PARTICIPANT');
  }

  // parseChat(chat: Api.TypeChat) {
  //   if (chat.className != 'Channel') return;
  //   const adminRights = chat.adminRights;
  //   if (!adminRights) return;
  //   if (!chat.originalArgs.broadcast) return;
  //   //if (!('creator' in chat.originalArgs)) return;

  //   let image = {
  //     id: '',
  //     data: '',
  //   };
  //   const { photo, title, id, participantsCount, creator, date } =
  //     chat.originalArgs;

  //   const channel = chat.originalArgs as Api.Channel;
  //   let username: string | undefined;
  //   let accessHash;
  //   if (channel) {
  //     username = channel.username;
  //     if (channel.accessHash) accessHash = channel.accessHash;
  //   }

  //   if (
  //     typeof photo.originalArgs === 'object' &&
  //     'photoId' in photo.originalArgs
  //   ) {
  //     image = {
  //       id: photo.originalArgs.photoId.toString(),
  //       data: `${photo.originalArgs.strippedThumb}`, //.toString(),
  //     };
  //   }

  //   return {
  //     username: username ? username : '',
  //     photo: {
  //       id: '',
  //       buffer: '',
  //     },
  //     title,
  //     channelId: id.toString(),
  //     accessHash: accessHash?.toString(),
  //     participantsCount: participantsCount ? participantsCount : 0,
  //     creator: Boolean(creator),
  //     date: date.toString(),
  //     image,
  //   };
  // }

  // parseUser(user: Api.TypeUser) {
  //   if (user.className === 'UserEmpty') {
  //   } else if (user.className === 'User') {
  //     const accessHash = user.accessHash;
  //     const langCode = user.langCode;
  //   }
  //   return user;
  // }

  public static parseTgDatetoString(date: number): string {
    return new Date(date * 1000).toString();
  }
}
