import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InternalWebhookGuard } from './internal-webhook.guard';

function contextWith(secret?: string): ExecutionContext {
  return {
    switchToRpc: () => ({
      getContext: () => ({
        metadata: {
          get: () => (secret === undefined ? [] : [secret]),
        },
      }),
    }),
  } as unknown as ExecutionContext;
}

function guardWith(configSecret: string): InternalWebhookGuard {
  const config = {
    get: (key: string) =>
      key === 'nowPayments.internalWebhookSecret' ? configSecret : undefined,
  } as unknown as ConfigService;
  return new InternalWebhookGuard(config);
}

describe('InternalWebhookGuard', () => {
  it('allows the matching shared secret', () => {
    expect(
      guardWith('shared-secret').canActivate(contextWith('shared-secret')),
    ).toBe(true);
  });

  it('rejects a wrong secret', () => {
    expect(guardWith('shared-secret').canActivate(contextWith('other'))).toBe(
      false,
    );
  });

  it('rejects when metadata is missing', () => {
    expect(guardWith('shared-secret').canActivate(contextWith())).toBe(false);
  });

  it('fails closed when the configured secret is empty', () => {
    expect(guardWith('').canActivate(contextWith(''))).toBe(false);
  });
});
