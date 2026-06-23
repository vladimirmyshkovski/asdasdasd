import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiKeyServiceErrorCode } from '@proto/auth/apikey.pb';

export const getApikeyServiceError = (error: {
  code: ApiKeyServiceErrorCode;
  message?: string;
}) => {
  const message = error.message || 'API key service error';
  switch (error.code) {
    case ApiKeyServiceErrorCode.INVALID_ARGUMENT:
      return new BadRequestException(message);
    case ApiKeyServiceErrorCode.NOT_FOUND:
      return new NotFoundException(message);
    case ApiKeyServiceErrorCode.UNAUTHORIZED:
      return new UnauthorizedException(message);
    case ApiKeyServiceErrorCode.ALREADY_EXISTS:
      return new ConflictException(message);
    case ApiKeyServiceErrorCode.INTERNAL:
    case ApiKeyServiceErrorCode.UNRECOGNIZED:
    default:
      return new BadGatewayException(message);
  }
};
