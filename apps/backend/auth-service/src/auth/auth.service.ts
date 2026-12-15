import { Injectable, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { logAndFailRpc } from '../common/rpc-error';
import { status } from '@grpc/grpc-js';
import { AuthDatabaseProvider } from '../providers';
import {
  AuthServiceErrorCode,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
  UpdateAccountRequest,
  UpdateAccountResponse,
} from '@kvads/proto/target/auth/account.pb';

type AccountWithMemberships = NonNullable<
  Awaited<ReturnType<AuthDatabaseProvider['getCurrentAccount']>>
>;

function toMemberships(account: AccountWithMemberships | null | undefined) {
  return (account?.memberships ?? []).map((membership) => ({
    organizationId: membership.organization.id,
    organizationName: membership.organization.name,
    roleId: membership.role.id,
    roleName: membership.role.name,
    permissions: [...membership.role.permissions],
  }));
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(private readonly authDatabaseProvider: AuthDatabaseProvider) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    try {
      let success = await this.authDatabaseProvider.getCurrentAccount({
        authToken: request.authToken,
      });
      if (!success) {
        const user = await this.authDatabaseProvider.createAccount({
          authToken: request.authToken,
        });
        success = await this.authDatabaseProvider.getCurrentAccount({
          authToken: request.authToken,
        });
        if (user) {
          return {
            success: {
              account: user.id,
              email: success && success.email ? success.email : '',
              memberships: toMemberships(success),
            },
          };
        }
      }
      if (success) {
        return {
          success: {
            account: success.id,
            email: success && success.email ? success.email : '',
            memberships: toMemberships(success),
          },
        };
      } else {
        return {
          error: {
            message: 'Invalid authentication token',
            code: AuthServiceErrorCode.INVALID_AUTH_TOKEN,
          },
        };
      }
    } catch (error) {
      logAndFailRpc(this.logger, 'getCurrentAccount failed', error);
    }
  }

  async updateAccount(
    _request: UpdateAccountRequest,
  ): Promise<UpdateAccountResponse> {
    // The contract carries name/avatarUrl, but the Account schema stores
    // neither, so there is nothing to write. Report UNIMPLEMENTED instead of
    // returning success for a mutation that never happened.
    throw new RpcException({
      code: status.UNIMPLEMENTED,
      message: 'UpdateAccount is not implemented',
    });
  }
}
