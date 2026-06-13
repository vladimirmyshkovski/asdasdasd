import { Api } from 'telegram';
import {
  GetChannelInfoDto,
  GetChannelInfoSuccessResponseDto,
  GetTelegramChannelInfoByChannelIdOutputDto,
} from '../dto';
import { TelegramChannelClientParser } from '../parser';

export class GetChannelInfoOutputAdapter {
  public static toChannelInfoDto(channel: Api.Channel): GetChannelInfoDto {
    const resChannel = new GetChannelInfoDto();
    resChannel.creator = channel.creator ? channel.creator : false;
    resChannel.member = channel.left ? channel.left : false;
    resChannel.title = channel.title;
    resChannel.date = TelegramChannelClientParser.parseTgDatetoString(
      channel.date,
    );
    resChannel.username = channel.username ? channel.username : '';
    resChannel.member = channel.left ? channel.left : false;
    if (channel.photo.className == 'ChatPhoto')
      resChannel.photo = TelegramChannelClientParser.parseChatPhoto(
        channel.photo,
      );
    if (channel.accessHash)
      resChannel.accessHash = channel.accessHash.toString();
    else throw new Error('toChannelInfoDto::accessHash was null');
    resChannel.channelId = channel.id.toString();
    resChannel.participantsCount = channel.participantsCount;

    return resChannel;
  }

  public static toChannelInfoSuccessResponseDto(
    channel: GetTelegramChannelInfoByChannelIdOutputDto,
  ): GetChannelInfoSuccessResponseDto {
    return {
      ...channel,
      participantsCount: Number(channel.participantsCount),
      adminsCount: Number(channel.adminsCount),
      kickedCount: Number(channel.kickedCount),
      bannedCount: Number(channel.bannedCount),
      onlineCount: Number(channel.onlineCount),
      unreadCount: Number(channel.unreadCount),
      pinnedMsgId: Number(channel.pinnedMsgId),
      linkedChatId: Number(channel.linkedChatId),
      photo: String(channel.photo),
    };
  }
}
