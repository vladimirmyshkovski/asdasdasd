import { resolveTreasuryAccountId } from './treasury';

describe('resolveTreasuryAccountId', () => {
  it('returns the configured account', () => {
    expect(
      resolveTreasuryAccountId({
        PLATFORM_TREASURY_ACCOUNT_ID: ' 11111111-1111-4111-8111-111111111111 ',
      }),
    ).toBe('11111111-1111-4111-8111-111111111111');
  });

  it('throws instead of falling back to a self-loop', () => {
    expect(() => resolveTreasuryAccountId({})).toThrow(
      'PLATFORM_TREASURY_ACCOUNT_ID is not set',
    );
    expect(() =>
      resolveTreasuryAccountId({ PLATFORM_TREASURY_ACCOUNT_ID: '   ' }),
    ).toThrow('PLATFORM_TREASURY_ACCOUNT_ID is not set');
  });
});
