import {
  BadGatewayException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthServiceErrorCode } from '@proto/auth/account.pb';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

export const getAccountServiceError = (error: {
  message?: string;
  code: AuthServiceErrorCode;
}) => {
  if (error.code === AuthServiceErrorCode.INVALID_AUTH_TOKEN) {
    return new UnauthorizedException(
      error.message || 'Invalid authentication token',
    );
  }
  if (error.code === AuthServiceErrorCode.UNRECOGNIZED) {
    return new BadGatewayException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
  }
  return new BadRequestException(error.message || UNRECOGNIZED_ERROR_MESSAGE);
};
