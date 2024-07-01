import { Api, TelegramClient } from 'telegram';

export class GetClientInputOptionsDto {
  connectionRetries: number;
}

export class GetClientInputDto {
  stringSession: string; // StringSession;
  apiId: number;
  apiHash: string;
  options: GetClientInputOptionsDto;
}

export class SetClientInputDto extends GetClientInputDto {}

export class ChannelCredentials {
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  username: string;
  appId: string;
}

export class ChannelError<T> {
  code: T;
  message: string;
}

export class ChannelCredentialsDto<T> {
  channel?: ChannelCredentials;
  error?: ChannelError<T>;
}

export class InviteToChannelInputDto {
  //channelCredentialsDto: ChannelCredentialsDto;
  client: TelegramClient;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  usernames: string[];
}

export class GetMessagesInputDto {
  client: TelegramClient;
  channel: string;

  id: Api.TypeInputMessage[];
}

export class GetMessagesViewsInputDto {
  client: TelegramClient;
  peer: string;
  id: number[];
  increment: boolean;
}

export * from './createTelegramApp.dto';
export * from './getTelegramAppsByAccount.dto';
export * from './getTelegramAppById.dto';
export * from './updateTelegramAppSessionById.dto';
export * from './updateTelegramAppPasswordById.dto';
export * from './updateTelegramAppById.dto';
export * from './sendCodeByAppId.dto';
export * from './verifyCodeByAppId.dto';
// export * from './getAdminedPublicChannelsByAppId.dto';
export * from './updateTelegramAppPhoneCodeHashById.dto';
// export * from './signInByAppId.dto';
