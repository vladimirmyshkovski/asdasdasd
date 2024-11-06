import {
  ReactionEmoji,
  ReactionEmoji_ReactionTypes,
  ReactionFromMessage,
} from '@kvads/proto/dist/target/telegram/channel.pb';

// export enum ReactionTypes {
//   EMPTY,
//   STANDART,
//   CUSTOM,
// }

export class ReactionEmojiDto implements ReactionEmoji {
  type: ReactionEmoji_ReactionTypes;
  emoji?: string;
}

export class ReactionFromMessageDto implements ReactionFromMessage {
  count: number;
  reactionEmoji: ReactionEmojiDto;
  currentUserAlsoSent: boolean;
}
