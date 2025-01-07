import { Api } from 'telegram';
import {
  CreateTelegramChannelInfoInputDto,
  GetChannelInfoSuccessResponseDto,
} from '../dto';

export class GetFullChannelInfoAdapter {
  public static toFullChannelInfoDto(
    channelFull: Api.ChannelFull,
  ): GetChannelInfoSuccessResponseDto {
    const channel = new GetChannelInfoSuccessResponseDto();
    channel.blocked = channelFull.blocked ? channelFull.blocked : false;
    channel.hiddenPrehistory = channelFull.hiddenPrehistory
      ? channelFull.hiddenPrehistory
      : false;
    channel.antispam = channelFull.antispam ? channelFull.antispam : false;
    channel.participantsHidden = channelFull.participantsHidden
      ? channelFull.participantsHidden
      : false;
    channel.about = channelFull.about;
    channel.participantsCount = channelFull.participantsCount
      ? channelFull.participantsCount
      : 0;
    channel.adminsCount = channelFull.adminsCount ? channelFull.adminsCount : 0;
    channel.kickedCount = channelFull.kickedCount ? channelFull.kickedCount : 0;
    channel.bannedCount = channelFull.bannedCount ? channelFull.bannedCount : 0;
    channel.onlineCount = channelFull.onlineCount ? channelFull.onlineCount : 0;
    channel.unreadCount = channelFull.unreadCount ? channelFull.unreadCount : 0;
    channel.pinnedMsgId = channelFull.pinnedMsgId;
    channel.linkedChatId = channelFull.linkedChatId
      ? channelFull.linkedChatId?.toJSNumber()
      : undefined;
    channel.photo =
      channelFull.chatPhoto.className == 'Photo'
        ? channelFull.chatPhoto.id.toString()
        : undefined;
    return channel;
  }

  public static fromResponseToInputDto(
    channelId: string,
    channelFull: GetChannelInfoSuccessResponseDto,
    photo: string | undefined,
  ): CreateTelegramChannelInfoInputDto {
    const channel = new CreateTelegramChannelInfoInputDto();
    channel.channelId = channelId;
    channel.blocked = channelFull.blocked;
    channel.hiddenPrehistory = channelFull.hiddenPrehistory;
    channel.antispam = channelFull.antispam;
    channel.participantsHidden = channelFull.participantsHidden;
    channel.about = channelFull.about;
    channel.participantsCount = String(channelFull.participantsCount);
    channel.adminsCount = String(channelFull.adminsCount);
    channel.kickedCount = String(channelFull.kickedCount);
    channel.bannedCount = String(channelFull.bannedCount);
    channel.onlineCount = String(channelFull.onlineCount);
    channel.unreadCount = String(channelFull.unreadCount);
    channel.pinnedMsgId = String(channelFull.pinnedMsgId);
    channel.linkedChatId = String(channelFull.linkedChatId);
    channel.photo = photo;
    return channel;
  }
}
