import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { assertPermission } from '../guards/assert-permission.helper';
import { GqlUser } from '../decorators';
import { OrganizationService } from '../organization/organization.service';
import { MemberService } from './member.service';
import { MemberModel } from './models/member.model';

@Resolver(() => MemberModel)
export class MemberResolver {
  private readonly logger = getLogger('MemberResolver');

  constructor(
    private readonly memberService: MemberService,
    private readonly organizationService: OrganizationService,
  ) {}

  @Query(() => MemberModel)
  @UseGuards(GqlAuthGuard)
  async getMember(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('getMember', { id, account: user.account });

    try {
      const { success, error } = await this.memberService.getMember(id);

      if (success) {
        return {
          id: success.id,
          accountId: success.accountId,
          organizationId: success.organizationId,
          roleId: success.roleId,
          joinedAt: success.joinedAt ? new Date(success.joinedAt) : new Date(),
        };
      }

      if (error) {
        this.logger.error('Error in getMember', error);
        throw new GraphQLError(error.message || 'Failed to get member');
      }
    } catch (error) {
      this.logger.error('Error in getMember', error);
      throw new GraphQLError('Failed to get member');
    }
  }

  @Query(() => [MemberModel])
  @UseGuards(GqlAuthGuard)
  async listMembersByOrgId(
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('listMembersByOrgId', {
      organizationId,
      account: user.account,
    });

    try {
      const { success, error } =
        await this.memberService.listMembersByOrgId(organizationId);

      if (success && success.members) {
        return success.members.map((m) => ({
          id: m.id,
          accountId: m.accountId,
          organizationId: m.organizationId,
          roleId: m.roleId,
          joinedAt: m.joinedAt ? new Date(m.joinedAt) : new Date(),
        }));
      }

      if (error) {
        this.logger.error('Error in listMembersByOrgId', error);
        throw new GraphQLError(error.message || 'Failed to list members');
      }

      return [];
    } catch (error) {
      this.logger.error('Error in listMembersByOrgId', error);
      throw new GraphQLError('Failed to list members');
    }
  }

  @Mutation(() => MemberModel)
  @UseGuards(GqlAuthGuard)
  async updateMember(
    @Args('id', { type: () => ID }) id: string,
    @Args('roleId', { type: () => ID }) roleId: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('updateMember', { id, roleId, account: user.account });

    try {
      const { success: member } = await this.memberService.getMember(id);
      const organizationId = member?.organizationId ?? '';
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'OrgChangeRoles',
      );
      const { success, error } = await this.memberService.updateMember(
        id,
        roleId,
        organizationId,
      );

      if (success) {
        return {
          id: success.id,
          accountId: success.accountId,
          organizationId: success.organizationId,
          roleId: success.roleId,
          joinedAt: success.joinedAt ? new Date(success.joinedAt) : new Date(),
        };
      }

      if (error) {
        this.logger.error('Error in updateMember', error);
        throw new GraphQLError(error.message || 'Failed to update member');
      }
    } catch (error) {
      this.logger.error('Error in updateMember', error);
      throw new GraphQLError('Failed to update member');
    }
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteMember(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('deleteMember', { id, account: user.account });

    try {
      const { success: member } = await this.memberService.getMember(id);
      const organizationId = member?.organizationId ?? '';
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'OrgRemoveMember',
      );
      const { success, error } = await this.memberService.deleteMember(
        id,
        organizationId,
      );

      if (success) {
        return true;
      }

      if (error) {
        this.logger.error('Error in deleteMember', error);
        throw new GraphQLError(error.message || 'Failed to delete member');
      }
    } catch (error) {
      this.logger.error('Error in deleteMember', error);
      throw new GraphQLError('Failed to delete member');
    }
  }
}
