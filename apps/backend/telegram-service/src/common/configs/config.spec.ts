import { ProxyEnvSchema } from './config';

describe('ProxyEnvSchema', () => {
  it('treats TELEGRAM_USE_PROXY=false as disabled', () => {
    const result = ProxyEnvSchema.parse({ TELEGRAM_USE_PROXY: 'false' });

    expect(result.TELEGRAM_USE_PROXY).toBe(false);
  });

  it('treats TELEGRAM_USE_PROXY=true as enabled when a proxy key is set', () => {
    const result = ProxyEnvSchema.parse({
      TELEGRAM_USE_PROXY: 'true',
      ASOCKS_API_KEY: 'test-key',
    });

    expect(result.TELEGRAM_USE_PROXY).toBe(true);
  });

  it('rejects TELEGRAM_USE_PROXY=true without a proxy key', () => {
    expect(() => ProxyEnvSchema.parse({ TELEGRAM_USE_PROXY: 'true' })).toThrow(
      'TELEGRAM_USE_PROXY=true requires ASOCKS_API_KEY or IPROYAL_API_KEY',
    );
  });
});
