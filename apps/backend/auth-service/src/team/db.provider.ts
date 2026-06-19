import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createTeam,
  getTeamsByOrgId,
  addMemberToTeam,
  findFirstMemberByOrgId,
  getTeamById,
} from '@edgeql/queries';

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

  async findFirstMemberByOrgId(orgId: string): Promise<{ id: string } | null> {
    const member = await findFirstMemberByOrgId(this.$gel.client, {
      organization_id: orgId,
    });
    return member ?? null;
  }

  async getTeamById(id: string): Promise<{
    id: string;
    slug: string;
    name: string;
    is_public: boolean;
  } | null> {
    const team = await getTeamById(this.$gel.client, { id });
    return team ?? null;
  }
}
