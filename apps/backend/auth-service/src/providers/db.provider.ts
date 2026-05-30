import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import type {
  GetCurrentAccountReturns,
  CreateAccountReturns,
} from '../../edgeql/queries';
import { getCurrentAccount, createAccount } from '../../edgeql/queries';

@Injectable()
export class AuthDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async getCurrentAccount(request: {
    auth_token: string;
  }): Promise<GetCurrentAccountReturns> {
    const { auth_token } = request;
    return await getCurrentAccount(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth_token,
      }),
    );
  }

  async createAccount(request: {
    auth_token: string;
  }): Promise<CreateAccountReturns> {
    const { auth_token } = request;
    return createAccount(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth_token,
      }),
    );
  }
}
