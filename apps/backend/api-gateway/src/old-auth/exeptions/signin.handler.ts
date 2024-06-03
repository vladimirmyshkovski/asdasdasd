import { BadRequestException } from '@nestjs/common';
import { SignInErrorResponse } from '../auth.pb';
import { parseSignInErrorCode } from '../parsers/signin.parser';

export function parseSignInErrorResponse(response: SignInErrorResponse): void {
  const { code } = response;
  const message = parseSignInErrorCode(code);
  /*
  if (code === SignInErrorCode.UNRECOGNIZED) {
    throw new BadGatewayException(message);
  } else {
    throw new BadRequestException(message);
  }
  */
  throw new BadRequestException(message);
}
