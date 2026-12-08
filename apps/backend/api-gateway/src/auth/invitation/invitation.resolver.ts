import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { assertPermission } from '../guards/assert-permission.helper';
import { GqlUser } from '../decorators';
import { OrganizationService } from '../organization/organization.service';
import { InvitationService } from './invitation.service';
import {
  CreateInvitationInput,
  InvitationModel,
} from './models/invitation.model';

@Resolver(() => InvitationModel)
export class InvitationResolver {
  private readonly logger = getLogger('InvitationResolver');

  constructor(
    private readonly invitationService: InvitationService,
    private readonly organizationService: OrganizationService,
  ) {}

  @Mutation(() => InvitationModel)
  @UseGuards(GqlAuthGuard)
  async createInvitation(
    @Args('createInvitationData') input: CreateInvitationInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('createInvitation', { ...input, account: user.account });

    try {
      await assertPermission(
        this.organizationService,
        user.account,
        input.organizationId,
        'OrgInvite',
      );
      const { success, error } = await this.invitationService.createInvitation(
        input.organizationId,
        input.email,
        input.roleId ?? '',
      );

      if (success) {
        return {
          id: success.id,
          email: success.email,
          organizationId: success.organizationId,
          roleId: success.roleId,
          accepted: false,
          expiresAt: success.expiresAt
            ? new Date(success.expiresAt)
            : new Date(),
        };
      }

      if (error) {
        this.logger.error('Error in createInvitation', error);
        throw new GraphQLError(error.message || 'Failed to create invitation');
      }
    } catch (error) {
      this.logger.error('Error in createInvitation', error);
      throw new GraphQLError('Failed to create invitation');
    }
  }

  @Query(() => InvitationModel)
  @UseGuards(GqlAuthGuard)
  async getInvitationByToken(
    @Args('token', { type: () => String }) token: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('getInvitationByToken', { token, account: user.account });

    try {
      const { success, error } =
        await this.invitationService.getInvitationByToken(token);

      if (success) {
        return {
          id: success.id,
          email: success.email,
          organizationId: success.organizationId,
          roleId: success.roleId,
          accepted: success.accepted,
          expiresAt: success.expiresAt
            ? new Date(success.expiresAt)
            : new Date(),
        };
      }

      if (error) {
        this.logger.error('Error in getInvitationByToken', error);
        throw new GraphQLError(error.message || 'Failed to get invitation');
      }
    } catch (error) {
      this.logger.error('Error in getInvitationByToken', error);
      throw new GraphQLError('Failed to get invitation');
    }
  }

  @Mutation(() => String)
  @UseGuards(GqlAuthGuard)
  async acceptInvitation(
    @Args('token', { type: () => String }) token: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('acceptInvitation', { token, account: user.account });

    try {
      const { success, error } = await this.invitationService.acceptInvitation(
        token,
        user.account,
      );

      if (success) {
        return success.organizationId;
      }

      if (error) {
        this.logger.error('Error in acceptInvitation', error);
        throw new GraphQLError(error.message || 'Failed to accept invitation');
      }
    } catch (error) {
      this.logger.error('Error in acceptInvitation', error);
      throw new GraphQLError('Failed to accept invitation');
    }
  }

  @Query(() => [InvitationModel])
  @UseGuards(GqlAuthGuard)
  async listInvitationsByOrgId(
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('listInvitationsByOrgId', {
      organizationId,
      account: user.account,
    });

    try {
      const { success, error } =
        await this.invitationService.listInvitationsByOrgId(organizationId);

      if (success && success.invitations) {
        return success.invitations.map((inv) => ({
          id: inv.id,
          email: inv.email,
          organizationId: inv.organizationId,
          roleId: inv.roleId,
          accepted: inv.accepted,
          expiresAt: inv.expiresAt ? new Date(inv.expiresAt) : new Date(),
        }));
      }

      if (error) {
        this.logger.error('Error in listInvitationsByOrgId', error);
        throw new GraphQLError(error.message || 'Failed to list invitations');
      }

      return [];
    } catch (error) {
      this.logger.error('Error in listInvitationsByOrgId', error);
      throw new GraphQLError('Failed to list invitations');
    }
  }
}
