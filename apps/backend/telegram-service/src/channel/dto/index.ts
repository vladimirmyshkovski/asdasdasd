import { TelegramClient } from 'telegram';
import { ChannelError } from './errorTypes';

export class ChannelCredentials {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  username: string;
  appId: string;
}

export class ChannelCredentialsDto {
  channel?: ChannelCredentials;
  error?: ChannelError;
}

export class GetMessagesInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;

  ids: number[];
}

export class GetMessageInputDto {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  id: number;
}

export class GetMessageByChannelUsernameInputDto {
  client: TelegramClient;
  channelUsername: string;
  id: number;
}

export class GetMessagesViewsInputDto {
  client: TelegramClient;
  peer: string;
  id: number[];
  increment: boolean;
}

export * from './createTelegramChannel.dto';
export * from './cancelReaction.dto';
export * from './getTelegramChannelById.dto';
export * from './getTelegramChannelsByAccount.dto';
export * from './getTelegramChannelsCountByAccount.dto';
export * from './getTelegramChannelsByAppId.dto';
export * from './getExistingChannels.dto';
export * from './updateTelegramChannelById.dto';
export * from './getMessageHistoryOfChannelByChannelId.dto';
export * from './sendMessageToChannelsByChannelId.dto';
export * from './sendMedia.dto';
export * from './getAdminedPublicChannelsById.dto';
export * from './deleteMessagesFromChannelByAppId.dto';
export * from './editMessageInChannelByAppId.dto';
export * from './updatePostById.dto';
export * from './errorTypes';
export * from './forwardMessages.dto';
export * from './joinLeaveChannel.dto';
export * from './readMessages.dto';
export * from './emoticons.dto';
export * from './reactionsFromMessages.dto';
export * from './sendReaction.dto';
export * from './getChannelParticipant.dto';
export * from './getChannelInfo.dto';
export * from './inviteToChannelByUsernames.dto';
export * from './telegramClient.dto';
export * from './ifUserReactedOnMessage.dto';
export * from './getMessageHistoryOfChannel.dto';
