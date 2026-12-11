import { TelegramAppServiceErrorCode } from '@proto/telegram/app.pb';
import { getTelegramServiceError } from '../telegram-error.helper';

interface TelegramAppError {
  code?: TelegramAppServiceErrorCode;
  message?: string;
}

const APP_ERROR_FALLBACK_MESSAGE = 'Telegram app request failed';

/**
 * Single mapping point for TelegramAppService error codes → HTTP/GQL
 * exceptions. Kept in one place so REST and GQL callers surface the same
 * status for the same gRPC failure.
 *
 * Thin wrapper over the unified `getTelegramServiceError()` — the app
 * domain keeps two legacy messages that name the offending DTO field and its
 * own fallback message for empty upstream errors.
 */
export function getTelegramAppServiceError(error?: TelegramAppError): Error {
  const withFallbackMessage: TelegramAppError = {
    ...error,
    message: error?.message || APP_ERROR_FALLBACK_MESSAGE,
  };
  if (
    error?.code ===
    TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS
  ) {
    return getTelegramServiceError(
      { message: `Invalid value in 'apiHash' field` },
      'app',
    );
  }
  if (
    error?.code ===
    TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS
  ) {
    return getTelegramServiceError(
      { message: `Invalid value in 'apiId' field` },
      'app',
    );
  }
  return getTelegramServiceError(withFallbackMessage, 'app');
}

export function unwrapTelegramAppResponse<T>(response: {
  success?: T;
  error?: TelegramAppError;
}): T {
  if (response.success) {
    return response.success;
  }
  throw getTelegramAppServiceError(response.error);
}
