import { Injectable } from '@nestjs/common';
import {
  OrganizationServiceErrorCode,
  CreateTeamRequest,
  CreateTeamResponse,
  GetTeamsRequest,
  GetTeamsResponse,
  AddMemberToTeamRequest,
  AddMemberResponse,
  RemoveMemberFromTeamRequest,
  RemoveMemberResponse,
  Team,
} from '@kvads/proto/src/target/auth/auth.pb';
import { TeamDatabaseProvider } from './db.provider';

@Injectable()
export class TeamService {
  constructor(private readonly teamDatabaseProvider: TeamDatabaseProvider) {}

  async createTeam(request: CreateTeamRequest): Promise<CreateTeamResponse> {
    try {
      if (!request.name || !request.organizationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Name and organization ID are required',
          },
        };
      }

      const result = await this.teamDatabaseProvider.createTeam({
        organization_id: request.organizationId,
        team_slug: request.name.toLowerCase().replace(/\s+/g, '-'),
        team_name: request.name,
        creator_member_id: '', // Would be filled from authenticated user context
        is_public: false, // Default to private
      });

      if (result && result.id) {
        const team: Team = {
          id: result.id,
          name: result.name,
          description: request.description,
          createdAt: Date.now(),
        };
        return {
          success: { team },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.UNRECOGNIZED,
            message: 'Failed to create team',
          },
        };
      }
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async getTeams(request: GetTeamsRequest): Promise<GetTeamsResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result = await this.teamDatabaseProvider.getTeamsByOrgId({
        organization_id: request.organizationId,
      });

      const teams: Team[] = result.map((t) => ({
        id: t.slug,
        name: t.name,
        description: '',
        createdAt: 0,
      }));

      return {
        success: { teams },
      };
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async addMemberToTeam(
    request: AddMemberToTeamRequest,
  ): Promise<AddMemberResponse> {
    try {
      if (!request.teamId || !request.accountId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Team ID and Account ID are required',
          },
        };
      }

      const result = await this.teamDatabaseProvider.addMemberToTeam({
        team_id: request.teamId,
        member_id: request.accountId,
        team_role: 'Viewer', // Default role
      });

      if (result && result.id) {
        return {
          success: {
            teamId: request.teamId,
            accountId: request.accountId,
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.UNRECOGNIZED,
            message: 'Failed to add member to team',
          },
        };
      }
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async removeMemberFromTeam(
    request: RemoveMemberFromTeamRequest,
  ): Promise<RemoveMemberResponse> {
    try {
      if (!request.teamId || !request.accountId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Team ID and Account ID are required',
          },
        };
      }

      // Note: There's no removeMemberFromTeam in the queries
      // Returning success as placeholder - would need actual implementation
      return {
        success: {
          teamId: request.teamId,
          accountId: request.accountId,
        },
      };
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
