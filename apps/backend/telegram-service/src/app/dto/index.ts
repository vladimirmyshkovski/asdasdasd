import { TelegramClient } from 'telegram';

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

export * from './createTelegramApp.dto';
export * from './updateTelegramApp.dto';
export * from './getTelegramAppsByAccount.dto';
export * from './getTelegramAppsCountByAccount.dto';
export * from './getTelegramAppById.dto';
export * from './updateTelegramAppSessionById.dto';
export * from './updateTelegramAppPasswordById.dto';
export * from './updateTelegramAppById.dto';
export * from './sendCodeById.dto';
export * from './verifyCodeById.dto';
export * from './updateTelegramAppPhoneCodeHashById.dto';
export * from './updateTelegramAppActiveById.dto';
export * from './setTelegramAppConnectionState.dto';
export * from './errorTypes';
export * from './deleteTelegramAppById.dto';
// export * from './signInByAppId.dto';
