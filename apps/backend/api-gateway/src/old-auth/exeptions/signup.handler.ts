import { BadRequestException } from '@nestjs/common';
import { SignUpErrorResponse } from '../auth.pb';
import { parseSignUpErrorCode } from '../parsers/signup.parser';

export function parseSignUpErrorResponse(response: SignUpErrorResponse): void {
  const { code } = response;
  const message = parseSignUpErrorCode(code);
  /*
  if (code === SignUpErrorCode.UNRECOGNIZED) {
    throw new BadGatewayException(message);
  } else {
    throw new BadRequestException(message);
  }
  */
  throw new BadRequestException(message);
}
