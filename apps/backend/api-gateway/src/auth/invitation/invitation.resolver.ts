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

function toInvitationModel(invitation: {
  id: string;
  email: string;
  organizationId: string;
  roleId: string;
  accepted?: boolean;
  token?: string;
  expiresAt?: number;
}) {
  return {
    id: invitation.id,
    email: invitation.email,
    organizationId: invitation.organizationId,
    roleId: invitation.roleId,
    accepted: invitation.accepted ?? false,
    token: invitation.token,
    expiresAt: invitation.expiresAt
      ? new Date(invitation.expiresAt)
      : new Date(),
  };
}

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
        return toInvitationModel(success);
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
        return toInvitationModel(success);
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
        return success.invitations.map(toInvitationModel);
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

  @Query(() => InvitationModel)
  @UseGuards(GqlAuthGuard)
  async getInvitation(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('getInvitation', { id, account: user.account });

    try {
      const { success, error } = await this.invitationService.getInvitation(id);

      if (success) {
        return toInvitationModel(success);
      }

      if (error) {
        this.logger.error('Error in getInvitation', error);
        throw new GraphQLError(error.message || 'Failed to get invitation');
      }
    } catch (error) {
      this.logger.error('Error in getInvitation', error);
      throw new GraphQLError('Failed to get invitation');
    }
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async revokeInvitation(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('revokeInvitation', { id, account: user.account });

    // Outside the try, so a denied permission keeps its own message.
    const { success: invitation } =
      await this.invitationService.getInvitation(id);
    const organizationId = invitation?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.account,
      organizationId,
      'OrgInvite',
    );

    try {
      const { success, error } = await this.invitationService.revokeInvitation(
        id,
        organizationId,
      );

      if (success) {
        return true;
      }

      if (error) {
        this.logger.error('Error in revokeInvitation', error);
        throw new GraphQLError(error.message || 'Failed to revoke invitation');
      }
    } catch (error) {
      this.logger.error('Error in revokeInvitation', error);
      throw new GraphQLError('Failed to revoke invitation');
    }
  }
}
