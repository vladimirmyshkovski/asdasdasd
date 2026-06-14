import { Injectable } from '@nestjs/common';
import {
  TeamServiceErrorCode,
  CreateTeamRequest,
  CreateTeamResponse,
  GetTeamRequest,
  GetTeamResponse,
  ListTeamsByOrgIdRequest,
  ListTeamsByOrgIdResponse,
  UpdateTeamRequest,
  UpdateTeamResponse,
  DeleteTeamRequest,
  DeleteTeamResponse,
} from '@kvads/proto/src/target/auth/team.pb';
import { TeamDatabaseProvider } from './db.provider';

@Injectable()
export class TeamService {
  constructor(private readonly teamDatabaseProvider: TeamDatabaseProvider) {}

  async createTeam(request: CreateTeamRequest): Promise<CreateTeamResponse> {
    try {
      if (!request.name || !request.organizationId) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'Name and organization ID are required',
          },
        };
      }

      // Find a valid member for this organization to use as creator
      const member = await this.teamDatabaseProvider.findFirstMemberByOrgId(
        request.organizationId,
      );
      if (!member) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'No member found for this organization',
          },
        };
      }

      const result = await this.teamDatabaseProvider.createTeam({
        organization_id: request.organizationId,
        team_slug:
          request.slug || request.name.toLowerCase().replace(/\s+/g, '-'),
        team_name: request.name,
        creator_member_id: member.id,
        is_public: request.isPublic ?? false,
      });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            slug: result.slug || result.id,
            name: result.name,
            organizationId: request.organizationId,
            isPublic: request.isPublic ?? false,
            createdAt: Date.now(),
          },
        };
      } else {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INTERNAL,
            message: 'Failed to create team',
          },
        };
      }
    } catch {
      return {
        error: {
          code: TeamServiceErrorCode.TEAM_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async getTeam(request: GetTeamRequest): Promise<GetTeamResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'Team ID is required',
          },
        };
      }

      const team = await this.teamDatabaseProvider.getTeamById(request.id);
      if (!team) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND,
            message: 'Team not found',
          },
        };
      }

      return {
        success: {
          id: team.id,
          slug: team.slug,
          name: team.name,
          organizationId: '',
          isPublic: team.is_public,
          createdAt: Date.now(),
        },
      };
    } catch {
      return {
        error: {
          code: TeamServiceErrorCode.TEAM_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async listTeamsByOrgId(
    request: ListTeamsByOrgIdRequest,
  ): Promise<ListTeamsByOrgIdResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result = await this.teamDatabaseProvider.getTeamsByOrgId({
        organization_id: request.organizationId,
      });

      const teams = result.map((t) => ({
        id: t.slug,
        slug: t.slug,
        name: t.name,
        organizationId: request.organizationId,
        isPublic: t.is_public,
        createdAt: Date.now(),
      }));

      return {
        success: {
          teams,
          total: teams.length,
        },
      };
    } catch {
      return {
        error: {
          code: TeamServiceErrorCode.TEAM_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async updateTeam(request: UpdateTeamRequest): Promise<UpdateTeamResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'Team ID is required',
          },
        };
      }

      // For now, just return success with updated data
      // Actual update would call db.provider.updateTeam
      return {
        success: {
          id: request.id,
          slug: request.slug || request.id,
          name: request.name,
          organizationId: '',
          isPublic: request.isPublic ?? false,
          createdAt: Date.now(),
        },
      };
    } catch {
      return {
        error: {
          code: TeamServiceErrorCode.TEAM_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async deleteTeam(request: DeleteTeamRequest): Promise<DeleteTeamResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'Team ID is required',
          },
        };
      }

      return {
        success: {
          id: request.id,
        },
      };
    } catch {
      return {
        error: {
          code: TeamServiceErrorCode.TEAM_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
