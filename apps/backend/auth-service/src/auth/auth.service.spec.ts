import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  function build() {
    const provider = {
      getCurrentAccount: jest.fn(),
      createAccount: jest.fn(),
    };
    return { service: new AuthService(provider as never), provider };
  }

  it('reports account update as UNIMPLEMENTED instead of a fake success', async () => {
    const { service } = build();

    const error = await service
      .updateAccount({ name: 'nobody' } as never)
      .catch((e) => e);

    expect(error).toBeInstanceOf(RpcException);
    expect(error.getError()).toEqual({
      code: status.UNIMPLEMENTED,
      message: 'UpdateAccount is not implemented',
    });
  });

  it('creates the account on first lookup', async () => {
    const { service, provider } = build();
    provider.getCurrentAccount.mockResolvedValueOnce(null);
    provider.createAccount.mockResolvedValue({ id: 'account-1' });
    provider.getCurrentAccount.mockResolvedValueOnce({
      id: 'account-1',
      email: 'user@example.com',
      memberships: [
        {
          organization: { id: 'org-1', name: 'Org One' },
          role: {
            id: 'role-1',
            name: 'Admin',
            permissions: ['TelegramBotCreate', 'Owner'],
          },
        },
      ],
    });

    const response = await service.getCurrentAccount({
      authToken: 'token',
    } as never);

    expect(provider.createAccount).toHaveBeenCalledWith({ authToken: 'token' });
    expect(response.success).toEqual({
      account: 'account-1',
      email: 'user@example.com',
      memberships: [
        {
          organizationId: 'org-1',
          organizationName: 'Org One',
          roleId: 'role-1',
          roleName: 'Admin',
          permissions: ['TelegramBotCreate', 'Owner'],
        },
      ],
    });
  });
});
