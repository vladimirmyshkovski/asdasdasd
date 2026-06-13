import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { GqlUser } from '../decorators';
import { OrganizationService } from './organization.service';
import {
  CreateOrganizationInput,
  OrganizationModel,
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
}
