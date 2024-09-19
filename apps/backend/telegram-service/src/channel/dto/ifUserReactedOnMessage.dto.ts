import { TelegramClient } from 'telegram';
import { ReactionEmojiDto } from './reactionsFromMessages.dto';
import {
  CheckReactionRequest,
  CheckReactionResponse,
  CheckReactionErrorResponse,
  CheckReactionSuccessResponse,
  TelegramChannelServiceErrorCode,
  EmoticonEnum,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class IfUserReactedOnMessageInputDto {
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  msgId: number;
  reaction: ReactionEmojiDto;
  client: TelegramClient;
}

export class CheckReactionRequestDto implements CheckReactionRequest {
  channelId: string;
  messageId: string;
  emoji: EmoticonEnum;
}

export class CheckReactionSuccessResponseDto
  implements CheckReactionSuccessResponse
{
  isReacted: boolean;
}

export class CheckReactionErrorResponseDto
  implements CheckReactionErrorResponse
{
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class CheckReactionResponseDto implements CheckReactionResponse {
  error?: CheckReactionErrorResponseDto;
  success?: CheckReactionSuccessResponseDto;
}
