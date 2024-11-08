import { Pair } from '../../../common/utils';
import { EmoticonEnum } from '@kvads/proto/dist/target/telegram/channel.pb';

export type Emoticon =
  | 'UNKNOWN'
  | '\uD83D\uDC4D'
  | '❤'
  | '\uD83D\uDD25'
  | '\uD83D\uDD4A'
  | '\uD83E\uDEE1'
  | '\uD83D\uDC4C'
  | '\uD83D\uDCAF'
  | '\uD83D\uDCA9'
  | '\uD83D\uDE22'
  | '\uD83E\uDD23'
  | '\uD83E\uDD21'
  | '\uD83C\uDF7E';

type EmoticonsMap = Record<EmoticonEnum, Emoticon>;

export abstract class Emoji {
  private static readonly emojis: EmoticonsMap = {
    '-1': 'UNKNOWN',
    0: '\uD83D\uDC4D',
    1: '❤',
    2: '\uD83D\uDD25',
    3: '\uD83D\uDD4A',
    4: '\uD83E\uDEE1',
    5: '\uD83D\uDC4C',
    6: '\uD83D\uDCAF',
    7: '\uD83D\uDCA9',
    8: '\uD83D\uDE22',
    9: '\uD83E\uDD23',
    10: '\uD83E\uDD21',
    11: '\uD83C\uDF7E',
  };

  public static toEmoticon(tgEmoji: string): Emoticon {
    for (const key in Emoji.emojis) {
      const _key: EmoticonEnum = Number(key);
      if (Emoji.emojis[_key] == tgEmoji) return Emoji.emojis[_key];
    }
    throw new Error(
      `Emoji ${tgEmoji} \\u${tgEmoji[0]
        .charCodeAt(0)
        .toString(16)
        .toUpperCase()}\\u${tgEmoji[1]
        .charCodeAt(0)
        .toString(16)
        .toUpperCase()} not supported`,
    );
  }

  public static emojisToArray(): Pair<Emoticon, EmoticonEnum>[] {
    const res: Pair<Emoticon, EmoticonEnum>[] = [];
    for (const key in Emoji.emojis) {
      const _key: EmoticonEnum = Number(key);
      res.push({ left: Emoji.emojis[_key], right: _key });
    }
    return res;
  }

  public static getEmoji(emojiNumber: EmoticonEnum): Emoticon {
    if (emojiNumber == undefined) emojiNumber = 0;
    return Emoji.emojis[emojiNumber];
  }
}
