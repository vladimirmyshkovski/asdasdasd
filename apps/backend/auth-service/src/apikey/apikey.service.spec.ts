import { ApiKeyServiceErrorCode } from '@kvads/proto/target/auth/apikey.pb';
import { ApikeyService } from './apikey.service';

describe('ApikeyService', () => {
  function build() {
    const provider = {
      createApiKey: jest.fn(),
      validateApiKey: jest.fn(),
      revokeApiKey: jest.fn(),
      listApiKeys: jest.fn(),
    };
    const audit = { recordAction: jest.fn() };
    return {
      service: new ApikeyService(provider as never, audit as never),
      provider,
      audit,
    };
  }

  it('rejects create without name, organization or account', async () => {
    const { service, provider } = build();

    const response = await service.create({
      name: '',
      organizationId: 'org-1',
      accountId: 'account-1',
    } as never);

    expect(response.error?.code).toBe(ApiKeyServiceErrorCode.INVALID_ARGUMENT);
    expect(provider.createApiKey).not.toHaveBeenCalled();
  });

  it('returns the plaintext key exactly once and stores its hash', async () => {
    const { service, provider, audit } = build();
    provider.createApiKey.mockResolvedValue({
      id: 'key-1',
      name: 'ci-key',
      keyPrefix: 'kvads_000000',
      organizationId: 'org-1',
      isActive: true,
      createdAt: new Date(),
    });

    const response = await service.create({
      name: 'ci-key',
      organizationId: 'org-1',
      accountId: 'account-1',
    } as never);

    expect(response.success?.plaintextKey).toMatch(/^kvads_/);
    expect(provider.createApiKey).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: 'org-1',
        accountId: 'account-1',
        keyHash: expect.stringMatching(/^[a-f0-9]{64}$/),
      }),
    );
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: 'account-1',
        action: 'ApiKeyCreate',
        resourceId: 'key-1',
        organizationId: 'org-1',
      }),
    );
  });

  it('rejects a revoked key', async () => {
    const { service, provider } = build();
    provider.validateApiKey.mockResolvedValue({
      id: 'key-1',
      keyHash: 'hash',
      organizationId: 'org-1',
      accountId: 'account-1',
      isActive: false,
    });

    const response = await service.validate({
      plaintextKey: 'kvads_00000000-0000-0000-0000-000000000000',
    } as never);

    expect(response.error?.code).toBe(ApiKeyServiceErrorCode.UNAUTHORIZED);
  });

  it('returns NOT_FOUND when revoking another organization key', async () => {
    const { service, provider } = build();
    provider.revokeApiKey.mockResolvedValue(null);

    const response = await service.revoke({
      id: 'key-1',
      organizationId: 'org-1',
    } as never);

    expect(provider.revokeApiKey).toHaveBeenCalledWith({
      id: 'key-1',
      organizationId: 'org-1',
    });
    expect(response.error?.code).toBe(ApiKeyServiceErrorCode.NOT_FOUND);
  });
});
