import { InvitationServiceErrorCode } from '@kvads/proto/target/auth/invitation.pb';
import { InvitationService } from './invitation.service';

describe('InvitationService', () => {
  function build() {
    const provider = {
      getInvitationByToken: jest.fn(),
      acceptInvitation: jest.fn(),
      deleteInvitation: jest.fn(),
    };
    const audit = { recordAction: jest.fn() };
    return {
      service: new InvitationService(provider as never, audit as never),
      provider,
      audit,
    };
  }

  it('rejects accept without an authenticated account', async () => {
    const { service, provider } = build();

    const response = await service.acceptInvitation({ token: 't' } as never);

    expect(response.error?.code).toBe(
      InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
    );
    expect(provider.acceptInvitation).not.toHaveBeenCalled();
  });

  it('does not accept an expired invitation', async () => {
    const { service, provider } = build();
    provider.getInvitationByToken.mockResolvedValue({
      id: 'inv-1',
      email: 'invitee@example.com',
      accepted: false,
      expiresAt: new Date(Date.now() - 60_000),
      organization: { id: 'org-1' },
      role: { id: 'role-1' },
    });

    const response = await service.acceptInvitation({
      token: 't',
      accountId: 'account-1',
    } as never);

    expect(response.error?.code).toBe(
      InvitationServiceErrorCode.INVITATION_EXPIRED_STATUS,
    );
    expect(provider.acceptInvitation).not.toHaveBeenCalled();
  });

  it('joins the invitee with the invitation role', async () => {
    const { service, provider, audit } = build();
    provider.getInvitationByToken.mockResolvedValue({
      id: 'inv-1',
      email: 'invitee@example.com',
      accepted: false,
      expiresAt: new Date(Date.now() + 60_000),
      organization: { id: 'org-1' },
      role: { id: 'role-1' },
    });
    provider.acceptInvitation.mockResolvedValue({ id: 'inv-1' });

    const response = await service.acceptInvitation({
      token: 't',
      accountId: 'account-1',
    } as never);

    expect(provider.acceptInvitation).toHaveBeenCalledWith({
      invitationId: 'inv-1',
      accountId: 'account-1',
    });
    expect(response.success).toMatchObject({
      organizationId: 'org-1',
      roleId: 'role-1',
    });
    expect(audit.recordAction).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: 'account-1',
        action: 'InvitationAccept',
        resourceId: 'inv-1',
        organizationId: 'org-1',
      }),
    );
  });

  it('returns ENTITY_NOT_FOUND when revoking another organization invitation', async () => {
    const { service, provider } = build();
    provider.deleteInvitation.mockResolvedValue(null);

    const response = await service.revokeInvitation({
      id: 'inv-1',
      organizationId: 'org-1',
    } as never);

    expect(provider.deleteInvitation).toHaveBeenCalledWith({
      id: 'inv-1',
      orgId: 'org-1',
    });
    expect(response.error?.code).toBe(
      InvitationServiceErrorCode.INVITATION_ENTITY_NOT_FOUND,
    );
  });
});
