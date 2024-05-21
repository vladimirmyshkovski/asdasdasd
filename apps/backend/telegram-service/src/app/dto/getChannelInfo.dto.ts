import bigInt from 'big-integer';
import { TelegramClient } from 'telegram/client/TelegramClient';
import { Api } from 'telegram/tl/api';

export class GetChannelInfoInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class GetChannelInfoOutputDto {
  constructor(channelFull: Api.ChannelFull) {
    this.setBlocked(channelFull.blocked);
    this.setHiddenPrehistory(channelFull.hiddenPrehistory);
    this.setAntispam(channelFull.antispam);
    this.setParticipantsHidden(channelFull.participantsHidden);
    this.setAbout(channelFull.about);
    this.setParticipantsCount(channelFull.participantsCount);
    this.setAdminsCount(channelFull.adminsCount);
    this.setKickedCount(channelFull.kickedCount);
    this.setBannedCount(channelFull.bannedCount);
    this.setOnlineCount(channelFull.onlineCount);
    this.setUnreadCount(channelFull.unreadCount);
    this.setPinnedMsgId(channelFull.pinnedMsgId);
    this.setLinked_chat_id(channelFull.linkedChatId);
    this.setAvailableReactions(channelFull.availableReactions);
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
  linkedChatId?: bigInt.BigInteger;
  availableReactions?: Api.TypeChatReactions;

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

  setParticipantsHidden(participantsHidden: boolean | undefined) {
    if (participantsHidden === undefined) return;
    this.participantsHidden = participantsHidden;
  }

  setAbout(about: string | undefined) {
    if (about === undefined) return;
    this.about = about;
  }

  setParticipantsCount(participantsCount: number | undefined) {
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

  setLinked_chat_id(linked_chat_id: bigInt.BigInteger | undefined) {
    this.linkedChatId = linked_chat_id;
  }

  setAvailableReactions(availableReactions: Api.TypeChatReactions | undefined) {
    this.availableReactions = availableReactions;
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

  getParticipantsHidden(): boolean {
    return this.participantsHidden;
  }

  getAbout(): string {
    return this.about;
  }

  getParticipantsCount(): number {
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

  getLinked_chat_id(): bigInt.BigInteger | undefined {
    return this.linkedChatId;
  }

  getAvailableReactions(): Api.TypeChatReactions | undefined {
    return this.availableReactions;
  }
}
