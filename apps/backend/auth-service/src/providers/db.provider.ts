import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  getCurrentUser,
  type GetCurrentUserReturns,
} from '../../edgeql/queries';

@Injectable()
export class AuthDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async getCurrentUser(request: {
    auth_token: string;
  }): Promise<GetCurrentUserReturns> {
    const { auth_token } = request;
    return getCurrentUser(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth_token,
      }),
    );
  }
}
