import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { assertPermission } from '../guards/assert-permission.helper';
import { GqlUser } from '../decorators';
import { OrganizationService } from '../organization/organization.service';
import { CustomRoleService } from './customrole.service';
import {
  CreateRoleInput,
  CustomRoleModel,
  UpdateRoleInput,
} from './models/customrole.model';

@Resolver(() => CustomRoleModel)
export class CustomRoleResolver {
  private readonly logger = getLogger('CustomRoleResolver');

  constructor(
    private readonly customRoleService: CustomRoleService,
    private readonly organizationService: OrganizationService,
  ) {}

  @Mutation(() => CustomRoleModel)
  @UseGuards(GqlAuthGuard)
  async createRole(
    @Args('createRoleData') input: CreateRoleInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('createRole', { ...input, account: user.account });

    try {
      await assertPermission(
        this.organizationService,
        user.account,
        input.organizationId,
        'OrgChangeRoles',
      );
      const { success, error } = await this.customRoleService.createCustomRole(
        input.organizationId,
        input.name,
        input.permissions ?? [],
      );

      if (success) {
        return {
          id: success.id,
          name: success.name,
          organizationId: success.organizationId,
          permissions: success.permissions,
        };
      }

      if (error) {
        this.logger.error('Error in createRole', error);
        throw new GraphQLError(error.message || 'Failed to create role');
      }
    } catch (error) {
      this.logger.error('Error in createRole', error);
      throw new GraphQLError('Failed to create role');
    }
  }

  @Query(() => [CustomRoleModel])
  @UseGuards(GqlAuthGuard)
  async listRolesByOrgId(
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('listRolesByOrgId', {
      organizationId,
      account: user.account,
    });

    try {
      const { success, error } =
        await this.customRoleService.listCustomRolesByOrgId(organizationId);

      if (success && success.customRoles) {
        return success.customRoles.map((r: any) => ({
          id: r.id,
          name: r.name,
          organizationId: r.organizationId,
          permissions: r.permissions,
        }));
      }

      if (error) {
        this.logger.error('Error in listRolesByOrgId', error);
        throw new GraphQLError(error.message || 'Failed to list roles');
      }

      return [];
    } catch (error) {
      this.logger.error('Error in listRolesByOrgId', error);
      throw new GraphQLError('Failed to list roles');
    }
  }

  @Mutation(() => CustomRoleModel)
  @UseGuards(GqlAuthGuard)
  async updateRole(
    @Args('updateRoleData') input: UpdateRoleInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('updateRole', { ...input, account: user.account });

    try {
      const { success: role } = await this.customRoleService.getCustomRole(
        input.id,
      );
      const organizationId = role?.organizationId ?? '';
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'OrgChangeRoles',
      );
      const { success, error } = await this.customRoleService.updateCustomRole(
        input.id,
        input.name ?? '',
        input.permissions,
        organizationId,
      );

      if (success) {
        return {
          id: success.id,
          name: success.name,
          organizationId: success.organizationId,
          permissions: success.permissions,
        };
      }

      if (error) {
        this.logger.error('Error in updateRole', error);
        throw new GraphQLError(error.message || 'Failed to update role');
      }
    } catch (error) {
      this.logger.error('Error in updateRole', error);
      throw new GraphQLError('Failed to update role');
    }
  }

  @Query(() => CustomRoleModel)
  @UseGuards(GqlAuthGuard)
  async getRole(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('getRole', { id, account: user.account });

    try {
      const { success, error } = await this.customRoleService.getCustomRole(id);

      if (success) {
        return {
          id: success.id,
          name: success.name,
          permissions: success.permissions,
        };
      }

      if (error) {
        this.logger.error('Error in getRole', error);
        throw new GraphQLError(error.message || 'Failed to get role');
      }
    } catch (error) {
      this.logger.error('Error in getRole', error);
      throw new GraphQLError('Failed to get role');
    }
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteRole(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('deleteRole', { id, account: user.account });

    // Outside the try, so a denied permission keeps its own message.
    const { success: role } = await this.customRoleService.getCustomRole(id);
    const organizationId = role?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.account,
      organizationId,
      'OrgChangeRoles',
    );

    try {
      const { success, error } = await this.customRoleService.deleteCustomRole(
        id,
        organizationId,
      );

      if (success) {
        return true;
      }

      if (error) {
        this.logger.error('Error in deleteRole', error);
        throw new GraphQLError(error.message || 'Failed to delete role');
      }
    } catch (error) {
      this.logger.error('Error in deleteRole', error);
      throw new GraphQLError('Failed to delete role');
    }
  }
}
