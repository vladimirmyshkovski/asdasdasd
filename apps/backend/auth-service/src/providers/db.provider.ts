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
    authToken: string;
  }): Promise<GetCurrentAccountReturns> {
    const { authToken } = request;
    return await getCurrentAccount(
      this.$gel.client.withGlobals({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        'ext::auth::client_token': authToken,
      }),
    );
  }

  async createAccount(request: {
    authToken: string;
  }): Promise<CreateAccountReturns> {
    const { authToken } = request;
    return createAccount(
      this.$gel.client.withGlobals({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        'ext::auth::client_token': authToken,
      }),
    );
  }
}
