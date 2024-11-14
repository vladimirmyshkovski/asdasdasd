import { Api } from 'telegram';
import { GetChannelInfoSuccessResponseDto } from '../dto';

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
    channel.channelPhoto =
      channelFull.chatPhoto.className == 'Photo'
        ? channelFull.chatPhoto
        : undefined;
    return channel;
  }
}
