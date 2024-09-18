export type Emoticon =
  | 'UNKNOWN'
  | '\uD83D\uDC4D'
  | '❤'
  | '\uD83D\uDD25'
  | '\uD83D\uDD4A'
  | '\uD83E\uDEE1'
  | '\uD83D\uDC4C'
  | '\uD83D\uDCAF'
  | '\uD83D\uDCA9';

type EmoticonsMap = Record<string, Emoticon>;

export const emojis: EmoticonsMap = {
  thumbup: '\uD83D\uDC4D',
  heart: '❤',
  fire: '\uD83D\uDD25',
  dove: '\uD83D\uDD4A',
  salutingFace: '\uD83E\uDEE1',
  okHand: '\uD83D\uDC4C',
  hunderPoints: '\uD83D\uDCAF',
  shit: '\uD83D\uDCA9',
};

export function toEmoticon(tgEmoji: string): Emoticon {
  for (const key in emojis) {
    if (emojis[key] == tgEmoji) return emojis[key];
  }
  throw new Error('Emoji not supported');
}

function emojisToArray(): EmoticonsMap[] {
  const res: EmoticonsMap[] = [];
  for (const key in emojis) {
    res.push({ key: emojis[key] });
  }
  return res;
}

export const emojisArray: EmoticonsMap[] = emojisToArray();
