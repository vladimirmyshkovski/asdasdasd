export function parseSignUpErrorCode<SignUpErrorCode>(
  _code: SignUpErrorCode,
): string {
  const defaultErrorMessage = `Something's wrong. Try later`;
  /*
  if (code === SignUpErrorCode.ALREADY_EXISTS) {
    return 'User with this email already exists';
  } else if (code === SignUpErrorCode.UNRECOGNIZED) {
    return defaultErrorMessage;
  }
  */
  return defaultErrorMessage;
}
