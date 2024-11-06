import { Api } from 'telegram';
import { Emoji, ReactionEmojiDto, ReactionFromMessageDto } from '../dto';
import { ReactionEmoji_ReactionTypes } from '@kvads/proto/dist/target/telegram/channel.pb';

export class ReactionAdapter {
  public static toReactionFromMessageDto(
    reactionCount: Api.ReactionCount,
  ): ReactionFromMessageDto {
    const reaction = new ReactionFromMessageDto();
    if (!reactionCount)
      throw new Error(
        'ReactionFromMessage.constructor::reactionCount can not be null',
      );
    reaction.count = reactionCount.count;
    if (reactionCount.chosenOrder != undefined)
      reaction.currentUserAlsoSent = true;
    else reaction.currentUserAlsoSent = false;
    reaction.reactionEmoji = new ReactionEmojiDto();
    if (reactionCount.reaction.className === 'ReactionEmpty') {
      reaction.reactionEmoji.type = ReactionEmoji_ReactionTypes.EMPTY;
    } else if (reactionCount.reaction.className === 'ReactionEmoji') {
      reaction.reactionEmoji.type = ReactionEmoji_ReactionTypes.STANDART;
      try {
        reaction.reactionEmoji.emoji = Emoji.toEmoticon(
          reactionCount.reaction.emoticon,
        );
      } catch (err) {
        reaction.reactionEmoji.emoji = Emoji.getEmoji(-1);
      }
    } else if (reactionCount.reaction.className === 'ReactionCustomEmoji') {
      reaction.reactionEmoji.type = ReactionEmoji_ReactionTypes.CUSTOM;
      reaction.reactionEmoji.emoji = undefined;
    } else {
      throw new Error('ReactionFromMessage.constructor::unknown reaction type');
    }
    return reaction;
  }
}
