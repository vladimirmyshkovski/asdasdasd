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

export * from './channelDto/dbChannelDto/setChannelAutoImport.dto';
export * from './channelDto/dbChannelDto/setAdminedPublicChannels.dto';
export * from './reactionDto/cancelReaction.dto';
export * from './channelDto/dbChannelDto/getTelegramChannelById.dto';
export * from './channelDto/dbChannelDto/getTelegramChannelsByAccount.dto';
export * from './channelDto/dbChannelDto/getTelegramChannelsCountByAccount.dto';
export * from './channelDto/dbChannelDto/getTelegramChannelsByAppId.dto';
export * from './channelDto/getExistingChannels.dto';
export * from './channelDto/dbChannelDto/updateTelegramChannelById.dto';
export * from './messageDto/getMessageHistoryOfChannelByChannelId.dto';
export * from './messageDto/sendMessageToChannelsByChannelId.dto';
export * from './filesDto/sendMedia.dto';
export * from './channelDto/tgChannelDto/getAdminedPublicChannelsById.dto';
export * from './messageDto/deleteMessagesFromChannelByAppId.dto';
export * from './messageDto/editMessageInChannelByAppId.dto';
export * from './postDto/updatePostById.dto';
export * from './errorTypes';
export * from './messageDto/forwardMessages.dto';
export * from './channelDto/tgChannelDto/joinLeaveChannel.dto';
export * from './messageDto/readMessages.dto';
export * from './reactionDto/emoticons.dto';
export * from './reactionDto/reactionsFromMessages.dto';
export * from './reactionDto/sendReaction.dto';
export * from './channelDto/tgChannelDto/getChannelParticipant.dto';
export * from './channelDto/tgChannelDto/getChannelInfo.dto';
export * from './channelDto/tgChannelDto/inviteToChannelByUsernames.dto';
export * from './telegramClient.dto';
export * from './reactionDto/ifUserReactedOnMessage.dto';
export * from './messageDto/getMessageHistoryOfChannel.dto';
export * from './filesDto/getFile.dto';
export * from './filesDto/saveTgFileToMinio.dto';
export * from './messageDto/getContentFromTgMessages.dto';
export * from './channelDto/tgChannelDto/createTelegramChannel.dto';
export * from './messageDto/pinMessage.dto';
export * from './messageDto/unpinMessage.dto';
export * from './messageDto/getPinnedMessage.dto';
export * from './messageDto/getAllPinnedMessages.dto';
export * from './channelDto/dbChannelDto/getTelegramChannelInfoByChannelId.dto';
export * from './channelDto/dbChannelDto/createTelegramChannelInfo.dto';
