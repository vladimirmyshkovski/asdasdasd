import { Injectable, Logger } from '@nestjs/common';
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
} from '@kvads/proto/target/auth/team.pb';
import { TeamDatabaseProvider } from './db.provider';

@Injectable()
export class TeamService {
  private readonly logger = new Logger(TeamService.name);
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

      // Attribute the team to the caller when the gateway forwards the
      // account; legacy callers without it fall back to the first member.
      const member = request.accountId
        ? (
            await this.teamDatabaseProvider.listMembersByOrgId(
              request.organizationId,
            )
          ).find((item) => item.account?.id === request.accountId)
        : await this.teamDatabaseProvider.findFirstMemberByOrgId(
            request.organizationId,
          );
      if (!member) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: request.accountId
              ? 'Caller is not a member of this organization'
              : 'No member found for this organization',
          },
        };
      }

      const result = await this.teamDatabaseProvider.createTeam({
        organizationId: request.organizationId,
        teamSlug:
          request.slug || request.name.toLowerCase().replace(/\s+/g, '-'),
        teamName: request.name,
        creatorMemberId: member.id,
        isPublic: request.isPublic ?? false,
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
    } catch (error) {
      this.logger.error(
        'createTeam failed',
        error instanceof Error ? error.stack : String(error),
      );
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
          organizationId: team.organization?.id ?? '',
          isPublic: team.isPublic,
          createdAt: Date.now(),
        },
      };
    } catch (error) {
      this.logger.error(
        'getTeam failed',
        error instanceof Error ? error.stack : String(error),
      );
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
        organizationId: request.organizationId,
      });

      const teams = result.map((t) => ({
        id: t.slug,
        slug: t.slug,
        name: t.name,
        organizationId: request.organizationId,
        isPublic: t.isPublic,
        createdAt: Date.now(),
      }));

      return {
        success: {
          teams,
          total: teams.length,
        },
      };
    } catch (error) {
      this.logger.error(
        'listTeamsByOrgId failed',
        error instanceof Error ? error.stack : String(error),
      );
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
      if (!request.id || !request.organizationId) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'Team ID and organization ID are required',
          },
        };
      }

      const result = await this.teamDatabaseProvider.updateTeam({
        id: request.id,
        organizationId: request.organizationId,
        name: request.name ?? '',
        slug: request.slug ?? '',
        isPublic: request.isPublic ?? false,
        setIsPublic: request.isPublic !== undefined,
      });

      if (!result) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND,
            message: 'Team not found',
          },
        };
      }

      return {
        success: {
          id: result.id,
          slug: result.slug,
          name: result.name,
          organizationId: result.organization.id,
          isPublic: result.isPublic,
          createdAt: Date.now(),
        },
      };
    } catch (error) {
      this.logger.error(
        'updateTeam failed',
        error instanceof Error ? error.stack : String(error),
      );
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
      if (!request.id || !request.organizationId) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
            message: 'Team ID and organization ID are required',
          },
        };
      }

      const result = await this.teamDatabaseProvider.deleteTeam({
        id: request.id,
        organizationId: request.organizationId,
      });

      if (!result) {
        return {
          error: {
            code: TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND,
            message: 'Team not found',
          },
        };
      }

      return {
        success: {
          id: result.id,
        },
      };
    } catch (error) {
      this.logger.error(
        'deleteTeam failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: TeamServiceErrorCode.TEAM_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
