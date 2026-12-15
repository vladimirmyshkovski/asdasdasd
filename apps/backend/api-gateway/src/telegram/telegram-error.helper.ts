import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { TelegramAppServiceErrorCode } from '@proto/telegram/app.pb';
import { TelegramChannelServiceErrorCode } from '@proto/telegram/channel.pb';
import {
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
} from '@proto/telegram/auth.pb';
import {
  CreateTelegramBotErrorCode,
  DeleteTelegramBotErrorCode,
  GetTelegramBotByIdErrorCode,
  GetTelegramBotsByAccountErrorCode,
  GetTelegramBotsCountByAccountErrorResponse_ErrorCode,
  HandleWebhookByBotIdErrorResponse_ErrorCode,
  UpdateTelegramBotErrorCode,
} from '@proto/telegram/bot.pb';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

/**
 * Unified mapping point for telegram-service gRPC error codes → HTTP/GQL
 * exceptions.
 *
 * The telegram proto contracts ship four different error enums
 * (`TelegramAppServiceErrorCode`, `TelegramChannelServiceErrorCode`, the
 * `SendCodeByAppId`/`VerifyCodeByAppId` auth enums and the bot enums). Each
 * has its own numbering, so every domain keeps its own table — the same
 * numeric value means different things per domain.
 *
 * Status mapping (REST surface, where a controller exists):
 *   - not found   -> 404 NotFound
 *   - permission  -> 403 Forbidden
 *   - conflict    -> 409 Conflict
 *   - invalid     -> 400 BadRequest
 *   - unknown     -> 502 BadGateway
 *
 * The original proto message is always preserved; it is only replaced by a
 * fallback when the service sent an empty message.
 */

/** Coarse error categories shared by every telegram proto error enum. */
export type TelegramErrorKind =
  | 'notFound'
  | 'permission'
  | 'conflict'
  | 'invalid'
  | 'unknown';

/** The telegram subdomains that carry their own error enum. */
export type TelegramErrorDomain = 'app' | 'channel' | 'auth' | 'bot';

export interface TelegramServiceError {
  code?: number | string;
  message?: string;
}

const APP_ERROR_KINDS: Record<number, TelegramErrorKind> = {
  [TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST]: 'notFound',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS]:
    'conflict',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS]:
    'conflict',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_INVALID_SESSION]: 'invalid',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_INVALID_PASSWORD]: 'invalid',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_INVALID_CODE]: 'invalid',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_EXISTS]: 'conflict',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_ACTIVATED]: 'conflict',
  [TelegramAppServiceErrorCode.TELEGRAM_APP_ALREADY_DEACTIVATED]: 'conflict',
  [TelegramAppServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS]: 'notFound',
  [TelegramAppServiceErrorCode.TELEGRAM_CHANNELS_DOES_NOT_EXISTS]: 'notFound',
  [TelegramAppServiceErrorCode.ACCOUNT_DOES_NOT_EXISTS]: 'notFound',
  [TelegramAppServiceErrorCode.FILES_ARE_NOT_LOADING_NOW]: 'unknown',
  [TelegramAppServiceErrorCode.USER_DOES_NOT_EXISTS]: 'notFound',
  [TelegramAppServiceErrorCode.USER_IS_NOT_PARTICIPANT]: 'permission',
  [TelegramAppServiceErrorCode.CHAT_ADMIN_REQUIRED]: 'permission',
  [TelegramAppServiceErrorCode.MESSAGE_IS_NOT_EXISTS]: 'notFound',
  [TelegramAppServiceErrorCode.MESSAGE_IS_NOT_MODIFIED]: 'conflict',
  [TelegramAppServiceErrorCode.CAN_NOT_CHANGE_ON_THIS_FILE]: 'invalid',
  [TelegramAppServiceErrorCode.WRONG_FILE_URL]: 'invalid',
  [TelegramAppServiceErrorCode.POST_IS_NOT_EXISTS]: 'notFound',
  [TelegramAppServiceErrorCode.MESSAGE_ID_INVALID]: 'invalid',
  [TelegramAppServiceErrorCode.MESSAGE_DELETE_FORBIDDEN]: 'permission',
  [TelegramAppServiceErrorCode.FILE_IS_TOO_BIG]: 'invalid',
  [TelegramAppServiceErrorCode.CAN_NOT_GROUP_DIFFERENT_FILES]: 'invalid',
  [TelegramAppServiceErrorCode.CAN_NOT_SEND_EMPTY_FILE]: 'invalid',
  [TelegramAppServiceErrorCode.UNRECOGNIZED]: 'unknown',
};

const CHANNEL_ERROR_KINDS: Record<number, TelegramErrorKind> = {
  [TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS]: 'conflict',
  [TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST]: 'notFound',
  [TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST]: 'notFound',
  [TelegramChannelServiceErrorCode.TELEGRAM_USER_DOES_NOT_EXISTS]: 'notFound',
  [TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS]:
    'notFound',
  [TelegramChannelServiceErrorCode.CAN_NOT_GROUP_DIFFERENT_FILES]: 'invalid',
  [TelegramChannelServiceErrorCode.CAN_NOT_SEND_EMPTY_FILE]: 'invalid',
  [TelegramChannelServiceErrorCode.WRONG_FILE_URL]: 'invalid',
  [TelegramChannelServiceErrorCode.FILE_IS_TOO_BIG]: 'invalid',
  [TelegramChannelServiceErrorCode.POST_IS_NOT_EXISTS]: 'notFound',
  [TelegramChannelServiceErrorCode.CAN_NOT_ADD_FILE_WHILE_EDITING]: 'conflict',
  [TelegramChannelServiceErrorCode.CAN_NOT_DELETE_FILE_WHILE_EDITING]:
    'conflict',
  [TelegramChannelServiceErrorCode.MESSAGE_DOES_NOT_EXIST]: 'notFound',
  [TelegramChannelServiceErrorCode.EMOJI_NOT_SUPPOTED]: 'invalid',
  [TelegramChannelServiceErrorCode.CHANNEL_PRIVATE]: 'permission',
  [TelegramChannelServiceErrorCode.CHANNEL_INVALID]: 'invalid',
  [TelegramChannelServiceErrorCode.CHANNELS_TOO_MUCH]: 'conflict',
  [TelegramChannelServiceErrorCode.USER_ALREADY_PARTICIPANT]: 'conflict',
  [TelegramChannelServiceErrorCode.USER_CHANNELS_TOO_MUCH]: 'conflict',
  [TelegramChannelServiceErrorCode.USER_CREATOR]: 'permission',
  [TelegramChannelServiceErrorCode.USER_NOT_PARTICIPANT]: 'permission',
  [TelegramChannelServiceErrorCode.MESSAGE_NOT_HAS_FILE]: 'invalid',
  [TelegramChannelServiceErrorCode.CHANNEL_NOT_HAS_PHOTO]: 'invalid',
  [TelegramChannelServiceErrorCode.IS_NOT_GROUP]: 'invalid',
  [TelegramChannelServiceErrorCode.NEED_MESSAGE_ID]: 'invalid',
  [TelegramChannelServiceErrorCode.IS_SERVICE_MESSAGE]: 'invalid',
  [TelegramChannelServiceErrorCode.PHOTO_NOT_HAS_PROGRESSIVE_FORMAT]: 'invalid',
  [TelegramChannelServiceErrorCode.USERNAME_OCCUPIED]: 'conflict',
  [TelegramChannelServiceErrorCode.USERNAME_INVALID]: 'invalid',
  [TelegramChannelServiceErrorCode.USERNAME_PURCHASE_AVAILABLE]: 'conflict',
  [TelegramChannelServiceErrorCode.NO_PINNED_MESSAGE]: 'notFound',
  [TelegramChannelServiceErrorCode.UNRECOGNIZED]: 'unknown',
};

/**
 * Auth (`SendCodeByAppId` / `VerifyCodeByAppId`) and bot error enums are
 * per-message and their numbers overlap across enums, so these tables are
 * keyed by the enum member *name* instead. A numeric code is turned into a
 * name through the enum's own reverse mapping.
 */
const AUTH_ERROR_KINDS: Record<string, TelegramErrorKind> = {
  APP_DOES_NOT_EXIST: 'notFound',
  INVALID_CODE: 'invalid',
  UNRECOGNIZED: 'unknown',
};

const BOT_ERROR_KINDS: Record<string, TelegramErrorKind> = {
  TELEGRAM_BOT_ALREADY_EXISTS: 'conflict',
  BOTS_ACCOUNT_DOES_NOT_EXIST: 'notFound',
  BOT_ACCOUNT_DOES_NOT_EXIST: 'notFound',
  ACCOUNT_DOES_NOT_EXIST: 'notFound',
  BOT_DOES_NOTXIST: 'notFound',
  UPDATED_BOT_DOES_NOT_EXIST: 'notFound',
  DELETED_BOT_DOES_NOT_EXIST: 'notFound',
  UNRECOGNIZED: 'unknown',
};

/**
 * Numeric → member name for the auth and bot enums. Numeric enums carry a
 * reverse mapping, so `Enum[code]` yields the member name — but the auth
 * and bot domains hold several enums each, so the candidate names of one
 * domain are collected and the first one that maps to a known kind wins.
 */
const AUTH_ENUMS: Record<number, string>[] = [
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
] as unknown as Record<number, string>[];

const BOT_ENUMS: Record<number, string>[] = [
  CreateTelegramBotErrorCode,
  GetTelegramBotsByAccountErrorCode,
  GetTelegramBotByIdErrorCode,
  GetTelegramBotsCountByAccountErrorResponse_ErrorCode,
  HandleWebhookByBotIdErrorResponse_ErrorCode,
  UpdateTelegramBotErrorCode,
  DeleteTelegramBotErrorCode,
] as unknown as Record<number, string>[];

const DOMAIN_TABLES: Record<
  'app' | 'channel',
  Record<number, TelegramErrorKind>
> = {
  app: APP_ERROR_KINDS,
  channel: CHANNEL_ERROR_KINDS,
};

/**
 * Resolve the category of a telegram error code.
 *
 * `code` may be the numeric proto value or the enum member name. An unknown
 * code resolves to `'unknown'`.
 */
export function getTelegramErrorKind(
  domain: TelegramErrorDomain,
  code?: number | string,
): TelegramErrorKind {
  if (code === undefined || code === null) {
    return 'unknown';
  }
  if (domain === 'auth' || domain === 'bot') {
    const table = domain === 'auth' ? AUTH_ERROR_KINDS : BOT_ERROR_KINDS;
    const enums = domain === 'auth' ? AUTH_ENUMS : BOT_ENUMS;
    if (typeof code === 'number') {
      for (const enumObject of enums) {
        const name = enumObject[code];
        if (name && table[name]) {
          return table[name];
        }
      }
      return 'unknown';
    }
    return table[String(code).toUpperCase()] ?? 'unknown';
  }
  const table = DOMAIN_TABLES[domain] as Record<string, TelegramErrorKind>;
  return table[String(code)] ?? 'unknown';
}

/**
 * Build the HTTP exception for a telegram service error.
 *
 * The original `message` is preserved for every code; it is only replaced by
 * a generic fallback when the service sent an empty message. Unrecognised
 * codes map to 502 BadGateway.
 */
export function getTelegramServiceError(
  error: TelegramServiceError | undefined,
  domain: TelegramErrorDomain = 'app',
): HttpException {
  const kind = getTelegramErrorKind(domain, error?.code);
  const message = error?.message?.trim() || undefined;
  switch (kind) {
    case 'notFound':
      return new NotFoundException(message || 'Telegram resource not found');
    case 'permission':
      return new ForbiddenException(
        message || 'Permission denied for telegram operation',
      );
    case 'conflict':
      return new ConflictException(message || 'Telegram resource conflict');
    case 'invalid':
      return new BadRequestException(message || 'Invalid telegram request');
    default:
      return new BadGatewayException(message || UNRECOGNIZED_ERROR_MESSAGE);
  }
}
