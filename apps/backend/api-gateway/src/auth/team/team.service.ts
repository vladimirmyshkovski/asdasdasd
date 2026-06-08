import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { getLogger } from '@kvads/common-module';
import {
  TeamServiceClient,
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
  TeamServiceErrorCode,
} from '@proto/auth/auth.pb';

const logger = getLogger('TeamService');

function getTeamServiceError(error: {
  code: TeamServiceErrorCode;
  message?: string;
}): Error {
  const messages: Record<number, string> = {
    [TeamServiceErrorCode.TEAM_INVALID_ARGUMENT]: 'Invalid argument',
    [TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND]: 'Team not found',
    [TeamServiceErrorCode.TEAM_FORBIDDEN]: 'Permission denied',
    [TeamServiceErrorCode.TEAM_ALREADY_EXISTS]: 'Team already exists',
    [TeamServiceErrorCode.TEAM_INTERNAL]: 'Internal error',
    [TeamServiceErrorCode.TEAM_UNRECOGNIZED]: 'Unrecognized error',
  };

  const message = error.message || messages[error.code] || 'Unknown error';
  return new Error(message);
}

@Injectable()
export class TeamService implements OnModuleInit {
  private teamService: TeamServiceClient;
  private readonly logger = getLogger('TeamService');

  constructor(
    @Inject('TeamService') private teamClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.teamService =
      this.teamClient.getService<TeamServiceClient>('TeamService');
  }

  async createTeam(
    organizationId: string,
    name: string,
    slug: string,
    isPublic = false,
    authToken = '',
  ): Promise<CreateTeamResponse> {
    try {
      const response = this.teamService.createTeam({
        name,
        slug,
        organizationId,
        isPublic,
        authToken,
      });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getTeamServiceError(result.error);
      }
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in createTeam', error);
      throw error;
    }
  }

  async getTeam(id: string): Promise<GetTeamResponse> {
    try {
      const response = this.teamService.getTeam({ id });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getTeamServiceError(result.error);
      }
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in getTeam', error);
      throw error;
    }
  }

  async listTeamsByOrgId(organizationId: string, authToken = ''): Promise<ListTeamsByOrgIdResponse> {
    try {
      const response = this.teamService.listTeamsByOrgId({ organizationId, authToken });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getTeamServiceError(result.error);
      }
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in listTeamsByOrgId', error);
      throw error;
    }
  }

  async updateTeam(
    id: string,
    name: string,
    authToken: string,
    slug?: string,
    isPublic?: boolean,
  ): Promise<UpdateTeamResponse> {
    try {
      const response = this.teamService.updateTeam({ id, name, authToken, slug, isPublic });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getTeamServiceError(result.error);
      }
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in updateTeam', error);
      throw error;
    }
  }

  async deleteTeam(id: string, authToken: string): Promise<DeleteTeamResponse> {
    try {
      const response = this.teamService.deleteTeam({ id, authToken });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getTeamServiceError(result.error);
      }
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in deleteTeam', error);
      throw error;
    }
  }
}