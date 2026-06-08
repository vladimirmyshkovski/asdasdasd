import { Injectable } from '@nestjs/common';
import { AccountDatabaseProvider } from './db.provider';
import {
  AuthServiceErrorCode,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
} from '@kvads/proto/src/target/auth/auth.pb';

@Injectable()
export class AccountService {
  constructor(
    private readonly accountDatabaseProvider: AccountDatabaseProvider,
  ) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    try {
      let success = await this.accountDatabaseProvider.getCurrentAccount({
        auth_token: request.authToken,
      });
      if (!success) {
        const user = await this.accountDatabaseProvider.createAccount({
          auth_token: request.authToken,
        });
        success = await this.accountDatabaseProvider.getCurrentAccount({
          auth_token: request.authToken,
        });
        if (user) {
          return {
            success: {
              account: user.id,
              email: success && success.email ? success.email : '',
            },
          };
        }
      }
      if (success) {
        return {
          success: {
            account: success.id,
            email: success && success.email ? success.email : '',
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
    } catch {
      return {
        error: {
          message: 'Unrecognized error!',
          code: AuthServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }
}
