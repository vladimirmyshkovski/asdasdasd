import { status } from '@grpc/grpc-js';
import { OrganizationServiceErrorCode } from '@kvads/proto/target/auth/organization.pb';
import { OrganizationService } from './organization.service';

describe('OrganizationService', () => {
  function build() {
    const provider = {
      deleteOrganizationById: jest.fn(),
      softDeleteOrganization: jest.fn(),
      countOrganizationsByAccount: jest.fn(),
      getOrganizationsByAccount: jest.fn(),
    };
    const audit = { recordAction: jest.fn() };
    const service = new OrganizationService(
      provider as never,
      {} as never,
      {} as never,
      audit as never,
    );
    return { service, provider, audit };
  }

  it('rejects create without a name', async () => {
    const { service } = build();

    const response = await service.createOrganization({
      name: '',
      accountId: 'account-1',
    } as never);

    expect(response.error?.code).toBe(
      OrganizationServiceErrorCode.INVALID_ARGUMENT,
    );
  });

  it('rejects create without an account', async () => {
    const { service } = build();

    const response = await service.createOrganization({
      name: 'Acme',
      accountId: '',
    } as never);

    expect(response.error?.code).toBe(
      OrganizationServiceErrorCode.INVALID_ARGUMENT,
    );
  });

  it('lists every organization of the account, sorted by name', async () => {
    const { service, provider } = build();
    provider.getOrganizationsByAccount.mockResolvedValue([
      {
        id: 'org-b',
        name: 'Beta',
        createdAt: new Date('2026-01-02T00:00:00Z'),
      },
      {
        id: 'org-a',
        name: 'Alpha',
        createdAt: new Date('2026-01-01T00:00:00Z'),
      },
    ]);

    const response = await service.listOrganizations({
      accountId: 'account-1',
    } as never);

    expect(provider.getOrganizationsByAccount).toHaveBeenCalledWith({
      accountId: 'account-1',
    });
    expect(response.success?.organizations.map((org) => org.id)).toEqual([
      'org-a',
      'org-b',
    ]);
    expect(response.success?.total).toBe(2);
    expect(response.success?.organizations[0]).toEqual({
      id: 'org-a',
      name: 'Alpha',
      description: '',
      createdAt: new Date('2026-01-01T00:00:00Z').getTime(),
    });
  });

  it('filters the list by organizationId when provided', async () => {
    const { service, provider } = build();
    provider.getOrganizationsByAccount.mockResolvedValue([
      {
        id: 'org-a',
        name: 'Alpha',
        createdAt: new Date('2026-01-01T00:00:00Z'),
      },
      {
        id: 'org-b',
        name: 'Beta',
        createdAt: new Date('2026-01-02T00:00:00Z'),
      },
    ]);

    const response = await service.listOrganizations({
      accountId: 'account-1',
      organizationId: 'org-b',
    } as never);

    expect(response.success?.organizations.map((org) => org.id)).toEqual([
      'org-b',
    ]);
    expect(response.success?.total).toBe(1);
  });

  it('rejects list without an account id', async () => {
    const { service, provider } = build();

    const response = await service.listOrganizations({
      accountId: '',
    } as never);

    expect(response.error?.code).toBe(
      OrganizationServiceErrorCode.INVALID_ARGUMENT,
    );
    expect(provider.getOrganizationsByAccount).not.toHaveBeenCalled();
  });

  it('maps a list failure to gRPC INTERNAL', async () => {
    const { service, provider } = build();
    provider.getOrganizationsByAccount.mockRejectedValue(new Error('db down'));

    await expect(
      service.listOrganizations({
        accountId: 'account-1',
      } as never),
    ).rejects.toMatchObject({
      message: 'Unrecognized error!',
      error: { code: status.INTERNAL, message: 'Unrecognized error!' },
    });
  });

  it('rejects delete without an organization id', async () => {
    const { service, provider } = build();

    const response = await service.deleteOrganization({ id: '' } as never);

    expect(response.error?.code).toBe(
      OrganizationServiceErrorCode.INVALID_ARGUMENT,
    );
    expect(provider.deleteOrganizationById).not.toHaveBeenCalled();
  });

  it('deletes the organization the gateway already authorized', async () => {
    const { service, provider, audit } = build();
    provider.deleteOrganizationById.mockResolvedValue({ id: 'org-1' });

    const response = await service.deleteOrganization({
      id: 'org-1',
    } as never);

    expect(provider.deleteOrganizationById).toHaveBeenCalledWith({
      id: 'org-1',
    });
    expect(response.success?.id).toBe('org-1');
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'OrganizationDelete',
        resourceId: 'org-1',
        organizationId: 'org-1',
      }),
    );
  });
});
