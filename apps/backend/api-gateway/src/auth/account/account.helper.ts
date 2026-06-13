import {
  BadGatewayException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthServiceErrorCode } from '@proto/auth/account.pb';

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
    return new BadGatewayException(error.message || 'Unrecognized error');
  }
  return new BadRequestException(error.message || 'Unrecognized error');
};
