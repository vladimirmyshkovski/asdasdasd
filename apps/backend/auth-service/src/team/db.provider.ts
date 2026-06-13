import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import { createTeam, getTeamsByOrgId, addMemberToTeam } from '@edgeql/queries';

@Injectable()
export class TeamDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createTeam(request: {
    organization_id: string;
    team_slug: string;
    team_name: string;
    creator_member_id: string;
    is_public: boolean;
  }) {
    return createTeam(this.$gel.client, request);
  }

  async getTeamsByOrgId(request: { organization_id: string }) {
    return getTeamsByOrgId(this.$gel.client, request);
  }

  async addMemberToTeam(request: {
    team_id: string;
    member_id: string;
    team_role: 'Maintainer' | 'Contributor' | 'Viewer';
  }) {
    return addMemberToTeam(this.$gel.client, request);
  }
}
