import { MemberServiceErrorCode } from '@kvads/proto/target/auth/member.pb';
import { MemberService } from './member.service';

describe('MemberService', () => {
  function build() {
    const provider = {
      addMember: jest.fn(),
      updateMemberRole: jest.fn(),
      deleteMember: jest.fn(),
      getMemberById: jest.fn(),
      listMembersByOrgId: jest.fn(),
    };
    const audit = { recordAction: jest.fn() };
    return {
      service: new MemberService(provider as never, audit as never),
      provider,
      audit,
    };
  }

  it('rejects create without an organization or account', async () => {
    const { service, provider } = build();

    const response = await service.createMember({
      organizationId: '',
      accountId: '',
    } as never);

    expect(response.error?.code).toBe(
      MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
    );
    expect(provider.addMember).not.toHaveBeenCalled();
  });

  it('carries the account email and role name in the member list', async () => {
    const { service, provider } = build();
    provider.listMembersByOrgId.mockResolvedValue([
      {
        id: 'member-1',
        account: { id: 'account-1', email: 'member@example.com' },
        role: { id: 'role-1', name: 'Member' },
        joinedAt: new Date(),
      },
    ]);

    const response = await service.listMembersByOrgId({
      organizationId: 'org-1',
    } as never);

    expect(response.success?.members).toEqual([
      expect.objectContaining({
        id: 'member-1',
        email: 'member@example.com',
        roleName: 'Member',
      }),
    ]);
  });

  it('scopes a role change to the resource organization', async () => {
    const { service, provider, audit } = build();
    provider.updateMemberRole.mockResolvedValue({
      id: 'member-1',
      organization: { id: 'org-1' },
      account: { id: 'account-1', email: 'member@example.com' },
      role: { id: 'role-2', name: 'Admin' },
      joinedAt: new Date(),
    });

    const response = await service.updateMember({
      id: 'member-1',
      roleId: 'role-2',
      organizationId: 'org-1',
    } as never);

    expect(provider.updateMemberRole).toHaveBeenCalledWith({
      memberId: 'member-1',
      orgId: 'org-1',
      roleId: 'role-2',
    });
    expect(response.success?.roleId).toBe('role-2');
    expect(response.success?.email).toBe('member@example.com');
    expect(response.success?.roleName).toBe('Admin');
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'MemberRoleChange',
        resourceId: 'member-1',
        organizationId: 'org-1',
      }),
    );
  });

  it('returns ENTITY_NOT_FOUND when the member is not in the organization', async () => {
    const { service, provider } = build();
    provider.updateMemberRole.mockResolvedValue(null);

    const response = await service.updateMember({
      id: 'member-1',
      roleId: 'role-2',
      organizationId: 'org-1',
    } as never);

    expect(response.error?.code).toBe(
      MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND,
    );
  });

  it('returns ENTITY_NOT_FOUND when delete matches nothing', async () => {
    const { service, provider } = build();
    provider.deleteMember.mockResolvedValue(null);

    const response = await service.deleteMember({
      id: 'member-1',
      organizationId: 'org-1',
    } as never);

    expect(provider.deleteMember).toHaveBeenCalledWith({
      memberId: 'member-1',
      orgId: 'org-1',
    });
    expect(response.error?.code).toBe(
      MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND,
    );
  });
});
