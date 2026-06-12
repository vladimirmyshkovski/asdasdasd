import { Injectable } from '@nestjs/common';
import { AuthDatabaseProvider } from '../providers';
import {
  AuthServiceErrorCode,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
  UpdateAccountRequest,
  UpdateAccountResponse,
} from '@kvads/proto/src/target/auth/account.pb';

@Injectable()
export class AuthService {
  constructor(private readonly authDatabaseProvider: AuthDatabaseProvider) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    try {
      let success = await this.authDatabaseProvider.getCurrentAccount({
        auth_token: request.authToken,
      });
      if (!success) {
        const user = await this.authDatabaseProvider.createAccount({
          auth_token: request.authToken,
        });
        success = await this.authDatabaseProvider.getCurrentAccount({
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

  async updateAccount(
    request: UpdateAccountRequest,
  ): Promise<UpdateAccountResponse> {
    return {
      success: {
        account: '',
        name: request.name,
        email: request.authToken,
        avatarUrl: request.avatarUrl,
      },
    };
  }
}
