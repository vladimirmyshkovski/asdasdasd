import { BadRequestException } from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { TelegramAppServiceErrorCode } from '@proto/telegram/app.pb';

interface TelegramAppError {
  code?: TelegramAppServiceErrorCode;
  message?: string;
}

/**
 * Single mapping point for TelegramAppService error codes → HTTP/GQL
 * exceptions. Kept in one place so REST and GQL callers surface the same
 * status for the same gRPC failure.
 */
export function getTelegramAppServiceError(error?: TelegramAppError): Error {
  switch (error?.code) {
    case TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS:
      return new GraphQLError(`Invalid value in 'apiHash' field`);
    case TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS:
      return new GraphQLError(`Invalid value in 'apiId' field`);
    case TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST:
      return new BadRequestException('Telegram app not found');
    default:
      return new BadRequestException(
        error?.message || 'Telegram app request failed',
      );
  }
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
