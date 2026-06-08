import { Controller } from '@nestjs/common';
import {
  TeamServiceController,
  TeamServiceControllerMethods,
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
} from '@kvads/proto/src/target/auth/auth.pb';
import { TeamService } from './team.service';

@Controller()
@TeamServiceControllerMethods()
export class TeamController implements TeamServiceController {
  constructor(private readonly teamService: TeamService) {}

  async createTeam(request: CreateTeamRequest): Promise<CreateTeamResponse> {
    return this.teamService.createTeam(request);
  }

  async getTeam(request: GetTeamRequest): Promise<GetTeamResponse> {
    return this.teamService.getTeam(request);
  }

  async listTeamsByOrgId(
    request: ListTeamsByOrgIdRequest,
  ): Promise<ListTeamsByOrgIdResponse> {
    return this.teamService.listTeamsByOrgId(request);
  }

  async updateTeam(request: UpdateTeamRequest): Promise<UpdateTeamResponse> {
    return this.teamService.updateTeam(request);
  }

  async deleteTeam(request: DeleteTeamRequest): Promise<DeleteTeamResponse> {
    return this.teamService.deleteTeam(request);
  }
}
