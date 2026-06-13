export function parseSignInErrorCode<SignInErrorCode>(
  _code: SignInErrorCode,
): string {
  const defaultErrorMessage = `Something's wrong. Try later`;
  /*
  if (code === SignInErrorCode.INVALID_PASSWORD) {
    return 'Invalid password';
  } else if (code === SignInErrorCode.NOT_EXIST) {
    return 'User with this email does not exist';
  } else if (code === SignInErrorCode.NOT_VERIFIED) {
    return 'User not verified';
  } else if (code === SignInErrorCode.UNRECOGNIZED) {
    return defaultErrorMessage;
  }
  */
  return defaultErrorMessage;
}
