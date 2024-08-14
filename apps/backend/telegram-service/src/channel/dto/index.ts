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

export * from './createTelegramChannel.dto';
export * from './getTelegramChannelById.dto';
export * from './getTelegramChannelsByAccount.dto';
export * from './getTelegramChannelsCountByAccount.dto';
export * from './getTelegramChannelsByAppId.dto';
export * from './getExistingChannels.dto';
export * from './updateTelegramChannelById.dto';
