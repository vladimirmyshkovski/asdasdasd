import { Platform } from '@kvads/proto/target/cms/cms.interfaces';

const TELEGRAM_MESSAGE_URL_BASE = 'https://t.me';

export interface PlatformChannelRef {
  platform: Platform;
  username?: string | null;
}

export function buildPlatformChannelUrl(
  channel: PlatformChannelRef,
  messageId: string | number,
): string {
  if (channel.platform === 'Telegram') {
    if (!channel.username) {
      throw new Error(
        '[Telegram] channel has no username; cannot build message URL',
      );
    }
    return `${TELEGRAM_MESSAGE_URL_BASE}/${channel.username}/${messageId}`;
  }

  if (channel.platform === 'YouTube') {
    throw new Error(
      `[YouTube] platform URL builder not implemented (messageId=${String(messageId)})`,
    );
  }

  const unknownPlatform: never = channel.platform;
  throw new Error(`Unknown platform: ${String(unknownPlatform)}`);
}
