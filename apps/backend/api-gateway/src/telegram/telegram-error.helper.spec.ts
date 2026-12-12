import { HttpStatus } from '@nestjs/common';
import { TelegramAppServiceErrorCode } from '@proto/telegram/app.pb';
import { TelegramChannelServiceErrorCode } from '@proto/telegram/channel.pb';
import {
  getTelegramErrorKind,
  getTelegramServiceError,
} from './telegram-error.helper';

describe('getTelegramServiceError', () => {
  it('maps a not-found app code to 404 and keeps the original message', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
        message: 'Telegram app not found',
      },
      'app',
    );

    expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(error.message).toBe('Telegram app not found');
  });

  it('maps a conflict app code to 409', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS,
        message: 'App already exists',
      },
      'app',
    );

    expect(error.getStatus()).toBe(HttpStatus.CONFLICT);
    expect(error.message).toBe('App already exists');
  });

  it('maps an invalid app code to 400', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramAppServiceErrorCode.TELEGRAM_APP_INVALID_CODE,
        message: 'Invalid code',
      },
      'app',
    );

    expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    expect(error.message).toBe('Invalid code');
  });

  it('maps a permission app code to 403', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramAppServiceErrorCode.CHAT_ADMIN_REQUIRED,
        message: 'Chat admin required',
      },
      'app',
    );

    expect(error.getStatus()).toBe(HttpStatus.FORBIDDEN);
    expect(error.message).toBe('Chat admin required');
  });

  it('maps a not-found channel code to 404', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST,
        message: 'Channel not found',
      },
      'channel',
    );

    expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(error.message).toBe('Channel not found');
  });

  it('maps a permission channel code to 403', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramChannelServiceErrorCode.CHANNEL_PRIVATE,
        message: 'Channel is private',
      },
      'channel',
    );

    expect(error.getStatus()).toBe(HttpStatus.FORBIDDEN);
    expect(error.message).toBe('Channel is private');
  });

  it('maps a conflict channel code to 409', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS,
        message: 'Channel already exists',
      },
      'channel',
    );

    expect(error.getStatus()).toBe(HttpStatus.CONFLICT);
    expect(error.message).toBe('Channel already exists');
  });

  it('maps an invalid channel code to 400', () => {
    const error = getTelegramServiceError(
      {
        code: TelegramChannelServiceErrorCode.CHANNEL_INVALID,
        message: 'Channel is invalid',
      },
      'channel',
    );

    expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    expect(error.message).toBe('Channel is invalid');
  });

  it('falls back to 502 for an unknown code and keeps the original message', () => {
    const error = getTelegramServiceError(
      { code: 987654, message: 'Something went sideways' },
      'channel',
    );

    expect(error.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
    expect(error.message).toBe('Something went sideways');
  });

  it('falls back to 502 when the service sent no code at all', () => {
    const error = getTelegramServiceError(undefined, 'app');

    expect(error.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
    expect(error.message).toBe('Unrecognized error!');
  });

  it('falls back to 502 when the service sent an empty message', () => {
    const error = getTelegramServiceError(
      { code: 987654, message: '   ' },
      'app',
    );

    expect(error.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
    expect(error.message).toBe('Unrecognized error!');
  });

  it('uses a fallback message when the service sent none', () => {
    const error = getTelegramServiceError(
      { code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST },
      'channel',
    );

    expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(error.message).toBe('Telegram resource not found');
  });

  it('keeps the domains apart: the same number means different things', () => {
    // 0 is TELEGRAM_APP_DOES_NOT_EXIST in the app enum (not found) but
    // TELEGRAM_CHANNEL_ALREADY_EXISTS in the channel enum (conflict).
    expect(getTelegramErrorKind('app', 0)).toBe('notFound');
    expect(getTelegramErrorKind('channel', 0)).toBe('conflict');
  });
});
