import { OrganizationServiceErrorCode } from '@kvads/proto/target/auth/organization.pb';
import { OrganizationService } from './organization.service';

describe('OrganizationService', () => {
  function build() {
    const provider = {
      deleteOrganizationById: jest.fn(),
      softDeleteOrganization: jest.fn(),
      countOrganizationsByAccount: jest.fn(),
    };
    const service = new OrganizationService(
      provider as never,
      {} as never,
      {} as never,
      {} as never,
    );
    return { service, provider };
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

  it('rejects delete without an organization id', async () => {
    const { service, provider } = build();

    const response = await service.deleteOrganization({ id: '' } as never);

    expect(response.error?.code).toBe(
      OrganizationServiceErrorCode.INVALID_ARGUMENT,
    );
    expect(provider.deleteOrganizationById).not.toHaveBeenCalled();
  });

  it('deletes the organization the gateway already authorized', async () => {
    const { service, provider } = build();
    provider.deleteOrganizationById.mockResolvedValue({ id: 'org-1' });

    const response = await service.deleteOrganization({
      id: 'org-1',
    } as never);

    expect(provider.deleteOrganizationById).toHaveBeenCalledWith({
      id: 'org-1',
    });
    expect(response.success?.id).toBe('org-1');
  });
});
