import { CustomRoleServiceErrorCode } from '@kvads/proto/target/auth/customrole.pb';
import { RoleService } from './role.service';

describe('RoleService', () => {
  function build() {
    const provider = {
      updateCustomRole: jest.fn(),
      deleteCustomRole: jest.fn(),
      isCustomRoleInUse: jest.fn(),
      getCustomRoleById: jest.fn(),
    };
    return { service: new RoleService(provider as never), provider };
  }

  it('keeps permissions when a rename sends an empty permission list', async () => {
    const { service, provider } = build();
    provider.updateCustomRole.mockResolvedValue({
      id: 'role-1',
      name: 'Renamed',
      permissions: ['CmsPostRead'],
      organization: { id: 'org-1' },
    });

    const response = await service.updateCustomRole({
      id: 'role-1',
      organizationId: 'org-1',
      name: 'Renamed',
      permissions: [],
    } as never);

    expect(provider.updateCustomRole).toHaveBeenCalledWith({
      roleId: 'role-1',
      orgId: 'org-1',
      name: 'Renamed',
      permissions: '',
    });
    expect(response.success?.permissions).toEqual(['CmsPostRead']);
  });

  it('refuses to delete a role that is still assigned', async () => {
    const { service, provider } = build();
    provider.isCustomRoleInUse.mockResolvedValue(true);

    const response = await service.deleteCustomRole({
      id: 'role-1',
      organizationId: 'org-1',
    } as never);

    expect(response.error?.code).toBe(
      CustomRoleServiceErrorCode.ROLE_INVALID_ARGUMENT,
    );
    expect(provider.deleteCustomRole).not.toHaveBeenCalled();
  });

  it('returns ENTITY_NOT_FOUND when the role is in another organization', async () => {
    const { service, provider } = build();
    provider.isCustomRoleInUse.mockResolvedValue(false);
    provider.deleteCustomRole.mockResolvedValue(null);

    const response = await service.deleteCustomRole({
      id: 'role-1',
      organizationId: 'org-1',
    } as never);

    expect(response.error?.code).toBe(
      CustomRoleServiceErrorCode.ROLE_ENTITY_NOT_FOUND,
    );
  });
});
