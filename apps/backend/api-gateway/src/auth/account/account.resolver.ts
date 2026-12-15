import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { GqlUser } from '../decorators';
import { AccountService } from './account.service';
import { AccountModel } from './models/account.model';

@Resolver(() => AccountModel)
export class AccountResolver {
  private readonly logger = getLogger('AccountResolver');

  constructor(private readonly accountService: AccountService) {}

  @Query(() => AccountModel)
  @UseGuards(GqlAuthGuard)
  async getCurrentAccount(@GqlUser() user: { token: string; account: string }) {
    const { token } = user;
    this.logger.log('getCurrentAccount', { account: user.account });

    try {
      const { success, error } = await this.accountService.getCurrentAccount({
        authToken: token,
      });

      if (success) {
        return {
          id: success.account,
          email: success.email ?? '',
          memberships: (success.memberships ?? []).map((membership) => ({
            organizationId: membership.organizationId,
            organizationName: membership.organizationName,
            roleId: membership.roleId,
            roleName: membership.roleName,
            permissions: membership.permissions ?? [],
          })),
        };
      }

      if (error) {
        this.logger.error('Error in getCurrentAccount', error);
        throw new GraphQLError(
          error.message || 'Failed to get current account',
        );
      }
    } catch (error) {
      this.logger.error('Error in getCurrentAccount', error);
      throw new GraphQLError('Failed to get current account');
    }
  }
}
