import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { assertPermission } from '../guards/assert-permission.helper';
import { GqlUser } from '../decorators';
import { OrganizationService } from '../organization/organization.service';
import { TeamService } from './team.service';
import {
  CreateTeamInput,
  TeamModel,
  UpdateTeamInput,
} from './models/team.model';

@Resolver(() => TeamModel)
export class TeamResolver {
  private readonly logger = getLogger('TeamResolver');

  constructor(
    private readonly teamService: TeamService,
    private readonly organizationService: OrganizationService,
  ) {}

  @Mutation(() => TeamModel)
  @UseGuards(GqlAuthGuard)
  async createTeam(
    @Args('createTeamData') input: CreateTeamInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('createTeam', { ...input, account: user.account });

    try {
      await assertPermission(
        this.organizationService,
        user.account,
        input.organizationId,
        'OrgChangeRoles',
      );
      const { success, error } = await this.teamService.createTeam(
        input.organizationId,
        input.name,
        input.slug ?? '',
        input.isPublic ?? false,
        user.account,
      );

      if (success) {
        return {
          id: success.id,
          name: success.name,
          slug: success.slug,
          description: '',
          organizationId: success.organizationId,
          isPublic: success.isPublic,
          createdAt: success.createdAt
            ? new Date(success.createdAt)
            : new Date(),
          members: [],
        };
      }

      if (error) {
        this.logger.error('Error in createTeam', error);
        throw new GraphQLError(error.message || 'Failed to create team');
      }
    } catch (error) {
      this.logger.error('Error in createTeam', error);
      throw new GraphQLError('Failed to create team');
    }
  }

  @Query(() => [TeamModel])
  @UseGuards(GqlAuthGuard)
  async getTeamsByOrgId(
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('getTeamsByOrgId', {
      organizationId,
      account: user.account,
    });

    try {
      const { success, error } =
        await this.teamService.listTeamsByOrgId(organizationId);

      if (success && success.teams) {
        return success.teams.map((t) => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          description: '',
          organizationId: t.organizationId,
          isPublic: t.isPublic,
          createdAt: t.createdAt ? new Date(t.createdAt) : new Date(),
          members: [],
        }));
      }

      if (error) {
        this.logger.error('Error in getTeamsByOrgId', error);
        throw new GraphQLError(error.message || 'Failed to get teams');
      }

      return [];
    } catch (error) {
      this.logger.error('Error in getTeamsByOrgId', error);
      throw new GraphQLError('Failed to get teams');
    }
  }

  @Query(() => TeamModel)
  @UseGuards(GqlAuthGuard)
  async getTeamById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('getTeamById', { id, account: user.account });

    try {
      const { success, error } = await this.teamService.getTeam(id);

      if (success) {
        return {
          id: success.id,
          name: success.name,
          slug: success.slug,
          description: '',
          organizationId: success.organizationId,
          isPublic: success.isPublic,
          createdAt: success.createdAt
            ? new Date(success.createdAt)
            : new Date(),
          members: [],
        };
      }

      if (error) {
        this.logger.error('Error in getTeamById', error);
        throw new GraphQLError(error.message || 'Failed to get team');
      }
    } catch (error) {
      this.logger.error('Error in getTeamById', error);
      throw new GraphQLError('Failed to get team');
    }
  }

  @Mutation(() => TeamModel)
  @UseGuards(GqlAuthGuard)
  async updateTeam(
    @Args('updateTeamData') input: UpdateTeamInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('updateTeam', { ...input, account: user.account });

    try {
      const { success: team } = await this.teamService.getTeam(input.id);
      const organizationId = team?.organizationId ?? '';
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'OrgChangeRoles',
      );
      const { success, error } = await this.teamService.updateTeam(
        input.id,
        input.name ?? '',
        input.slug,
        input.isPublic,
        organizationId,
      );

      if (success) {
        return {
          id: success.id,
          name: success.name,
          slug: success.slug,
          description: '',
          organizationId: success.organizationId,
          isPublic: success.isPublic,
          createdAt: success.createdAt
            ? new Date(success.createdAt)
            : new Date(),
          members: [],
        };
      }

      if (error) {
        this.logger.error('Error in updateTeam', error);
        throw new GraphQLError(error.message || 'Failed to update team');
      }
    } catch (error) {
      this.logger.error('Error in updateTeam', error);
      throw new GraphQLError('Failed to update team');
    }
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteTeam(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    this.logger.log('deleteTeam', { id, account: user.account });

    try {
      const { success: team } = await this.teamService.getTeam(id);
      const organizationId = team?.organizationId ?? '';
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'OrgChangeRoles',
      );
      const { success, error } = await this.teamService.deleteTeam(
        id,
        organizationId,
      );

      if (success) {
        return true;
      }

      if (error) {
        this.logger.error('Error in deleteTeam', error);
        throw new GraphQLError(error.message || 'Failed to delete team');
      }
    } catch (error) {
      this.logger.error('Error in deleteTeam', error);
      throw new GraphQLError('Failed to delete team');
    }
  }
}
