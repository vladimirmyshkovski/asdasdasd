import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';
import {
  CreateTeamResponse,
  DeleteTeamResponse,
  GetTeamResponse,
  ListTeamsByOrgIdResponse,
  TeamServiceClient,
  TeamServiceErrorCode,
  UpdateTeamResponse,
} from '@proto/auth/team.pb';
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

function getTeamServiceError(error: {
  code: TeamServiceErrorCode;
  message?: string;
}): never {
  switch (error.code) {
    case TeamServiceErrorCode.TEAM_INVALID_ARGUMENT:
      throw new BadRequestException(error.message || 'Invalid argument');
    case TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND:
      throw new NotFoundException(error.message || 'Team not found');
    case TeamServiceErrorCode.TEAM_FORBIDDEN:
      throw new ForbiddenException(error.message || 'Permission denied');
    case TeamServiceErrorCode.TEAM_ALREADY_EXISTS:
      throw new ConflictException(error.message || 'Team already exists');
    case TeamServiceErrorCode.TEAM_INTERNAL:
    case TeamServiceErrorCode.TEAM_UNRECOGNIZED:
    default:
      throw new BadGatewayException(error.message || 'Unrecognized error');
  }
}

@Injectable()
export class TeamService implements OnModuleInit {
  private teamService: TeamServiceClient;

  constructor(@Inject('TeamService') private teamClient: ClientGrpc) {}

  onModuleInit() {
    this.teamService = withGrpcDeadline(
      this.teamClient.getService<TeamServiceClient>('TeamService'),
    );
  }

  async createTeam(
    organizationId: string,
    name: string,
    slug: string,
    isPublic = false,
    accountId = '',
  ): Promise<CreateTeamResponse> {
    const response = this.teamService.createTeam({
      name,
      slug,
      organizationId,
      isPublic,
      accountId,
    });
    const result = await parseGRPCResponse<CreateTeamResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getTeamServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async getTeam(id: string): Promise<GetTeamResponse> {
    const response = this.teamService.getTeam({ id });
    const result = await parseGRPCResponse<GetTeamResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getTeamServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async listTeamsByOrgId(
    organizationId: string,
  ): Promise<ListTeamsByOrgIdResponse> {
    const response = this.teamService.listTeamsByOrgId({
      organizationId,
    });
    const result = await parseGRPCResponse<ListTeamsByOrgIdResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getTeamServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async updateTeam(
    id: string,
    name: string,
    slug: string | undefined,
    isPublic: boolean | undefined,
    organizationId: string,
  ): Promise<UpdateTeamResponse> {
    const response = this.teamService.updateTeam({
      id,
      name,
      slug,
      isPublic,
      organizationId,
    });
    const result = await parseGRPCResponse<UpdateTeamResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getTeamServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async deleteTeam(
    id: string,
    organizationId: string,
  ): Promise<DeleteTeamResponse> {
    const response = this.teamService.deleteTeam({ id, organizationId });
    const result = await parseGRPCResponse<DeleteTeamResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getTeamServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }
}
