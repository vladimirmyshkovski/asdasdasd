import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { GqlUser } from '../decorators';
import { OrganizationService } from './organization.service';
import {
  CreateOrganizationInput,
  LeaveOrganizationResult,
  OrganizationModel,
  SoftDeleteOrganizationResult,
  UpdateOrganizationInput,
} from './models/organization.model';

@Resolver(() => OrganizationModel)
export class OrganizationResolver {
  private readonly logger = getLogger('OrganizationResolver');

  constructor(private readonly organizationService: OrganizationService) {}

  @Mutation(() => OrganizationModel)
  @UseGuards(GqlAuthGuard)
  async createOrganization(
    @Args('createOrganizationData') input: CreateOrganizationInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    this.logger.log('createOrganization', { ...input, account });

    try {
      const { success, error } =
        await this.organizationService.createOrganization({
          name: input.name,
          description: input.description ?? '',
          accountId: account,
        });

      if (success) {
        return {
          id: success.id,
          name: success.name,
          description: success.description,
          createdAt: new Date(),
        };
      }

      if (error) {
        this.logger.error('Error in createOrganization', error);
        throw new GraphQLError(
          error.message || 'Failed to create organization',
        );
      }
    } catch (error) {
      this.logger.error('Error in createOrganization', error);
      throw new GraphQLError('Failed to create organization');
    }
  }

  @Query(() => OrganizationModel)
  @UseGuards(GqlAuthGuard)
  async getOrganization(@Args('id', { type: () => ID }) id: string) {
    this.logger.log('getOrganization', { id });

    try {
      const { success, error } = await this.organizationService.getOrganization(
        { id },
      );

      if (success) {
        return {
          id: success.id,
          name: success.name,
          description: success.description,
          createdAt: success.createdAt
            ? new Date(success.createdAt)
            : new Date(),
        };
      }

      if (error) {
        this.logger.error('Error in getOrganization', error);
        throw new GraphQLError(error.message || 'Failed to get organization');
      }
    } catch (error) {
      this.logger.error('Error in getOrganization', error);
      throw new GraphQLError('Failed to get organization');
    }
  }

  @Query(() => [OrganizationModel])
  @UseGuards(GqlAuthGuard)
  async getOrganizations(
    @Args('accountId', { type: () => ID }) accountId: string,
  ) {
    this.logger.log('getOrganizations', { accountId });

    try {
      const { success, error } =
        await this.organizationService.listOrganizations({ accountId });

      if (success) {
        return success.organizations.map((org) => ({
          id: org.id,
          name: org.name,
          description: org.description,
          createdAt: new Date(org.createdAt),
        }));
      }

      if (error) {
        this.logger.error('Error in getOrganizations', error);
        throw new GraphQLError(error.message || 'Failed to get organizations');
      }

      return [];
    } catch (error) {
      this.logger.error('Error in getOrganizations', error);
      throw new GraphQLError('Failed to get organizations');
    }
  }

  @Mutation(() => OrganizationModel)
  @UseGuards(GqlAuthGuard)
  async updateOrganization(
    @Args('updateOrganizationData') input: UpdateOrganizationInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    this.logger.log('updateOrganization', { ...input, account });

    try {
      await assertPermission(
        this.organizationService,
        account,
        input.id,
        'OrgChangeRoles',
      );
      const { success, error } =
        await this.organizationService.updateOrganization({
          id: input.id,
          name: input.name ?? '',
          description: input.description ?? '',
        });

      if (success) {
        return {
          id: success.id,
          name: success.name,
          description: success.description,
          createdAt: new Date(),
        };
      }

      if (error) {
        this.logger.error('Error in updateOrganization', error);
        throw new GraphQLError(
          error.message || 'Failed to update organization',
        );
      }
    } catch (error) {
      this.logger.error('Error in updateOrganization', error);
      throw new GraphQLError('Failed to update organization');
    }
  }

  @Mutation(() => SoftDeleteOrganizationResult)
  @UseGuards(GqlAuthGuard)
  async softDeleteOrganization(
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<SoftDeleteOrganizationResult> {
    const { account } = user;
    this.logger.log('softDeleteOrganization', { organizationId, account });

    try {
      await assertPermission(
        this.organizationService,
        account,
        organizationId,
        'OrgChangeRoles',
      );
      const { success, error } =
        await this.organizationService.softDeleteOrganization({
          organizationId,
          accountId: account,
        });

      if (success) {
        return {
          organizationId: success.organizationId,
          deletedAt: String(success.deletedAt),
        };
      }

      if (error) {
        this.logger.error('Error in softDeleteOrganization', error);
        throw new GraphQLError(
          error.message || 'Failed to soft-delete organization',
        );
      }

      throw new GraphQLError('Failed to soft-delete organization');
    } catch (error) {
      this.logger.error('Error in softDeleteOrganization', error);
      throw new GraphQLError('Failed to soft-delete organization');
    }
  }

  @Mutation(() => LeaveOrganizationResult)
  @UseGuards(GqlAuthGuard)
  async leaveOrganization(
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<LeaveOrganizationResult> {
    const { account } = user;
    this.logger.log('leaveOrganization', { organizationId, account });

    try {
      const { success, error } =
        await this.organizationService.leaveOrganization({
          organizationId,
          accountId: account,
        });

      if (success) {
        return {
          organizationId: success.organizationId,
          wasOwner: success.wasOwner,
          organizationDeleted: success.organizationDeleted,
        };
      }

      if (error) {
        this.logger.error('Error in leaveOrganization', error);
        throw new GraphQLError(error.message || 'Failed to leave organization');
      }

      throw new GraphQLError('Failed to leave organization');
    } catch (error) {
      this.logger.error('Error in leaveOrganization', error);
      throw new GraphQLError('Failed to leave organization');
    }
  }
}
