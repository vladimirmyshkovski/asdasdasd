import bigInt from 'big-integer';
import { TelegramClient } from 'telegram/client/TelegramClient';
import { Api } from 'telegram/tl/api';
import {
  GetChannelInfoErrorResponse,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelInfoSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class GetChannelInfoRequestDto implements GetChannelInfoRequest {
  channelId: string;
}

export class GetChannelInfoSuccessResponseDto
  implements GetChannelInfoSuccessResponse
{
  blocked: boolean;
  hiddenPrehistory: boolean;
  antispam: boolean;
  participantsHidden: boolean;
  about: string;
  participantsCount: number;
  adminsCount: number;
  kickedCount: number;
  bannedCount: number;
  onlineCount?: number | undefined;
  unreadCount: number;
  pinnedMsgId?: number | undefined;
  linkedChatId?: number | undefined;
}

export class GetChannelInfoErrorResponseDto
  implements GetChannelInfoErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetChannelInfoResponseDto implements GetChannelInfoResponse {
  error?: GetChannelInfoErrorResponseDto;
  success?: GetChannelInfoSuccessResponseDto;
}

export class GetChannelInfoInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
}

export class GetFullChannelInfoInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class ChatPhoto {
  hasVideo?: boolean;
  id: bigInt.BigInteger;
  strippedThumb?: Buffer;
  dcId: number;
}

export class GetChannelInfoOutputDto {
  constructor(channel: Api.TypeChat) {
    if (channel.className == 'Channel') {
      channel.photo;
      this.setCreator(channel.creator);
      this.setLeft(channel.left);
      this.setTitle(channel.title);
      this.setDate(channel.date);
      this.setUsername(channel.username);
      if (channel.photo.className == 'ChatPhoto') this.setPhoto(channel.photo);
    } else
      throw new Error('GetChannelInfoOutputDto.constructor::IS_NOT_CHANNEL');
  }

  setCreator(creator: boolean | undefined) {
    if (creator === undefined) return;
    this.creator = creator;
  }

  setLeft(left: boolean | undefined) {
    if (left === undefined) return;
    this.left = left;
  }

  setTitle(title: string) {
    this.title = title;
  }

  setUsername(username: string | undefined) {
    if (username === undefined) return;
    this.username = username;
  }

  setDate(date: number) {
    this.date = date;
  }

  setPhoto(photo: Api.ChatPhoto | undefined) {
    if (photo)
      this.photo = {
        hasVideo: photo.hasVideo,
        id: photo.photoId,
        strippedThumb: photo.strippedThumb,
        dcId: photo.dcId,
      };
  }

  creator: boolean;
  left: boolean;
  title: string;
  username: string;
  photo?: ChatPhoto;
  date: number;
}

export class GetFullChannelInfoOutputDto
  implements GetChannelInfoSuccessResponse
{
  constructor(channelFull: Api.ChannelFull) {
    this.setBlocked(channelFull.blocked);
    this.setHiddenPrehistory(channelFull.hiddenPrehistory);
    this.setAntispam(channelFull.antispam);
    this.setInfosHidden(channelFull.participantsHidden);
    this.setAbout(channelFull.about);
    this.setInfosCount(channelFull.participantsCount);
    this.setAdminsCount(channelFull.adminsCount);
    this.setKickedCount(channelFull.kickedCount);
    this.setBannedCount(channelFull.bannedCount);
    this.setOnlineCount(channelFull.onlineCount);
    this.setUnreadCount(channelFull.unreadCount);
    this.setPinnedMsgId(channelFull.pinnedMsgId);
    this.setLinked_chat_id(channelFull.linkedChatId?.toJSNumber());
  }

  blocked: boolean;
  hiddenPrehistory: boolean;
  antispam: boolean;
  participantsHidden: boolean;
  about: string;
  participantsCount: number;
  adminsCount: number;
  kickedCount: number;
  bannedCount: number;
  onlineCount?: number;
  unreadCount: number;
  pinnedMsgId?: number;
  linkedChatId?: number;

  setBlocked(blocked: boolean | undefined) {
    if (blocked === undefined) return;
    this.blocked = blocked;
  }

  setHiddenPrehistory(hiddenPrehistory: boolean | undefined) {
    if (hiddenPrehistory === undefined) return;
    this.hiddenPrehistory = hiddenPrehistory;
  }

  setAntispam(antispam: boolean | undefined) {
    if (antispam === undefined) return;
    this.antispam = antispam;
  }

  setInfosHidden(participantsHidden: boolean | undefined) {
    if (participantsHidden === undefined) return;
    this.participantsHidden = participantsHidden;
  }

  setAbout(about: string | undefined) {
    if (about === undefined) return;
    this.about = about;
  }

  setInfosCount(participantsCount: number | undefined) {
    if (participantsCount === undefined) return;
    this.participantsCount = participantsCount;
  }

  setAdminsCount(adminsCount: number | undefined) {
    if (adminsCount === undefined) return;
    this.adminsCount = adminsCount;
  }

  setKickedCount(kickedCount: number | undefined) {
    if (kickedCount === undefined) return;
    this.kickedCount = kickedCount;
  }

  setBannedCount(bannedCount: number | undefined) {
    if (bannedCount === undefined) return;
    this.bannedCount = bannedCount;
  }

  setOnlineCount(onlineCount: number | undefined) {
    this.onlineCount = onlineCount;
  }

  setUnreadCount(unreadCount: number | undefined) {
    if (unreadCount === undefined) return;
    this.unreadCount = unreadCount;
  }

  setPinnedMsgId(pinnedMsgId: number | undefined) {
    this.pinnedMsgId = pinnedMsgId;
  }

  setLinked_chat_id(linked_chat_id: number | undefined) {
    this.linkedChatId = linked_chat_id;
  }

  ////////////

  getBlocked(): boolean {
    return this.blocked;
  }

  getHiddenPrehistory(): boolean {
    return this.hiddenPrehistory;
  }

  getAntispam(): boolean {
    return this.antispam;
  }

  getInfosHidden(): boolean {
    return this.participantsHidden;
  }

  getAbout(): string {
    return this.about;
  }

  getInfosCount(): number {
    return this.participantsCount;
  }

  getAdminsCount(): number {
    return this.adminsCount;
  }

  getKickedCount(): number {
    return this.kickedCount;
  }

  getBannedCount(): number {
    return this.bannedCount;
  }

  getOnlineCount(): number | undefined {
    return this.onlineCount;
  }

  getUnreadCount(): number {
    return this.unreadCount;
  }

  getPinnedMsgId(): number | undefined {
    return this.pinnedMsgId;
  }

  getLinked_chat_id(): number | undefined {
    return this.linkedChatId;
  }
}
