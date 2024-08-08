import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import type {
  GetCurrentUserReturns,
  CreateUserReturns,
} from '../../edgeql/queries';
import { getCurrentUser, createUser } from '../../edgeql/queries';

@Injectable()
export class AuthDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async getCurrentUser(request: {
    auth_token: string;
  }): Promise<GetCurrentUserReturns> {
    const { auth_token } = request;
    return await getCurrentUser(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth_token,
      }),
    );
  }

  async createUser(request: {
    auth_token: string;
  }): Promise<CreateUserReturns> {
    const { auth_token } = request;
    return createUser(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth_token,
      }),
    );
  }
}
