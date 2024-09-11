import { TelegramClient } from 'telegram';
import { ReactionEmojiDto } from './reactionsFromMessages.dto';

export class SendReactionInputDto {
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  msgId: number;
  reaction: ReactionEmojiDto;
  client: TelegramClient;
}

export class SendReactionRequestDto {
  channelId: string;
  msgId: number;
  emoji: string;
  client: TelegramClient;
}
