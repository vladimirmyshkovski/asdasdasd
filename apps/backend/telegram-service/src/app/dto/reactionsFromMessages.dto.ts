import { Api } from 'telegram/tl/api';

export declare enum ReactionEmoji_ReactionTypes {
  EMPTY = 0,
  STANDART = 1,
  CUSTOM = 2,
  UNRECOGNIZED = -1,
}

// export enum ReactionTypes {
//   EMPTY,
//   STANDART,
//   CUSTOM,
// }

export class ReactionEmojiDto {
  type: ReactionEmoji_ReactionTypes;
  emoji?: string;
}

export class ReactionFromMessageDto {
  constructor(reactionCount: Api.ReactionCount) {
    if (!reactionCount)
      throw new Error(
        'ReactionFromMessage.constructor::reactionCount can not be null',
      );
    this.count = reactionCount.count;
    this.reactionEmoji = new ReactionEmojiDto();
    if (reactionCount.reaction.className === 'ReactionEmpty') {
      this.reactionEmoji.type = ReactionEmoji_ReactionTypes.EMPTY;
    } else if (reactionCount.reaction.className === 'ReactionEmoji') {
      this.reactionEmoji.type = ReactionEmoji_ReactionTypes.STANDART;
      this.reactionEmoji.emoji = reactionCount.reaction.emoticon;
    } else if (reactionCount.reaction.className === 'ReactionCustomEmoji') {
      this.reactionEmoji.type = ReactionEmoji_ReactionTypes.CUSTOM;
      this.reactionEmoji.emoji = reactionCount.reaction.documentId.toString();
    } else {
      throw new Error('ReactionFromMessage.constructor::unknown reaction type');
    }
  }

  count: number;
  reactionEmoji: ReactionEmojiDto;
}
