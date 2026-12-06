import { authJobId } from './job-id';

describe('authJobId', () => {
  it('keys sendCode by app id', () => {
    expect(authJobId('sendCode', 'app-1')).toBe('sendCode:app-1');
  });

  it('keys verifyCode by app id + code', () => {
    expect(authJobId('verifyCode', 'app-1', '12345')).toBe(
      'verifyCode:app-1:12345',
    );
  });

  it('falls back to app id when verify code is missing', () => {
    expect(authJobId('verifyCode', 'app-1')).toBe('verifyCode:app-1');
  });
});
