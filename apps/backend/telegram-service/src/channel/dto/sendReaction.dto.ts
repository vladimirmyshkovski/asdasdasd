import { TelegramClient } from 'telegram';
import { ReactionEmojiDto } from './reactionsFromMessages.dto';
import {
  SendReactionRequest,
  SendReactionResponse,
  SendReactionErrorResponse,
  SendReactionSuccessResponse,
  TelegramChannelServiceErrorCode,
  EmoticonEnum,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class SendReactionInputDto {
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  msgId: number;
  reaction: ReactionEmojiDto;
  client: TelegramClient;
}

export class SendReactionRequestDto implements SendReactionRequest {
  channelId: string;
  messageId: string;
  emoji: EmoticonEnum;
}

export class SendReactionResponseDto implements SendReactionResponse {
  error?: SendReactionErrorResponseDto;
  success?: SendReactionSuccessResponseDto;
}

export class SendReactionSuccessResponseDto
  implements SendReactionSuccessResponse
{
  emoji: string;
}

export class SendReactionErrorResponseDto implements SendReactionErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}
