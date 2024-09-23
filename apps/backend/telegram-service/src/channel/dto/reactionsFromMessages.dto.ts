import { Api } from 'telegram/tl/api';
import {
  ReactionEmoji,
  ReactionEmoji_ReactionTypes,
  ReactionFromMessage,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Emoticon, Emoji } from './emoticons.dto';

// export enum ReactionTypes {
//   EMPTY,
//   STANDART,
//   CUSTOM,
// }

export class ReactionEmojiDto implements ReactionEmoji {
  type: ReactionEmoji_ReactionTypes;
  emoji?: Emoticon;
}

export class ReactionFromMessageDto implements ReactionFromMessage {
  constructor(reactionCount: Api.ReactionCount) {
    if (!reactionCount)
      throw new Error(
        'ReactionFromMessage.constructor::reactionCount can not be null',
      );
    this.count = reactionCount.count;
    if (reactionCount.chosenOrder != undefined) this.currentUserAlsoSent = true;
    else this.currentUserAlsoSent = false;
    this.reactionEmoji = new ReactionEmojiDto();
    if (reactionCount.reaction.className === 'ReactionEmpty') {
      this.reactionEmoji.type = ReactionEmoji_ReactionTypes.EMPTY;
    } else if (reactionCount.reaction.className === 'ReactionEmoji') {
      this.reactionEmoji.type = ReactionEmoji_ReactionTypes.STANDART;
      try {
        this.reactionEmoji.emoji = Emoji.toEmoticon(
          reactionCount.reaction.emoticon,
        ); //reactionCount.reaction.emoticon as Emoticon;
      } catch (err) {
        console.log(err.message);
        this.reactionEmoji.emoji = Emoji.getEmoji(-1);
      }
    } else if (reactionCount.reaction.className === 'ReactionCustomEmoji') {
      this.reactionEmoji.type = ReactionEmoji_ReactionTypes.CUSTOM;
      this.reactionEmoji.emoji = undefined; //reactionCount.reaction.documentId.toString();
    } else {
      throw new Error('ReactionFromMessage.constructor::unknown reaction type');
    }
  }

  count: number;
  reactionEmoji: ReactionEmojiDto;
  currentUserAlsoSent: boolean;
}
