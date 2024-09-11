import { TelegramClient } from 'telegram';
import { ReactionEmojiDto } from './reactionsFromMessages.dto';
import { TelegramChannelServiceErrorCode } from '@kvads/proto/dist/target/telegram/channel.pb';

export class IfUserReactedOnMessageInputDto {
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  msgId: number;
  reaction: ReactionEmojiDto;
  client: TelegramClient;
}

export class IfUserReactedOnMessageRequestDto {
  channelId: string;
  msgId: number;
  emoji: string;
  client: TelegramClient;
}

export class IfUserReactedOnMessageSuccessResponseDto {
  hasReacted: boolean;
}

export class IfUserReactedOnMessageErrorResponseDto {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class IfUserReactedOnMessageResponseDto {
  error?: IfUserReactedOnMessageErrorResponseDto;
  success?: IfUserReactedOnMessageSuccessResponseDto;
}
