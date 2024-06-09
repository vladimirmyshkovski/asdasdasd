import { Injectable } from '@nestjs/common';
import { AuthDatabaseProvider } from '../../providers/db.provider';
import { GetCurrentAccountErrorResponse_ErrorCode } from './auth.pb';
import type {
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
} from './auth.pb';

@Injectable()
export class AuthService {
  constructor(private readonly authDatabaseProvider: AuthDatabaseProvider) {}

  async getCurrentUser(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    try {
      const success = await this.authDatabaseProvider.getCurrentUser({
        auth_token: request.authToken,
      });
      if (!success) {
        const user = await this.authDatabaseProvider.createUser({
          auth_token: request.authToken,
        });
        if (user) {
          return { success: { account: user.id } };
        }
      }
      if (success) {
        return { success: { account: success.id } };
      } else {
        return {
          error: {
            message: 'Invalid authentication token',
            code: GetCurrentAccountErrorResponse_ErrorCode.INVALID_AUTH_TOKEN,
          },
        };
      }
    } catch {
      return {
        error: {
          message: 'Unrecognized error!',
          code: GetCurrentAccountErrorResponse_ErrorCode.UNRECOGNIZED,
        },
      };
    }
  }
}
