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

  async findFirstMemberByOrgId(orgId: string): Promise<{ id: string } | null> {
    const result = await this.$gel.client.queryJSON(
      `SELECT auth::Member { id } FILTER .organization.id = <uuid>$0 LIMIT 1`,
      [orgId],
    );
    const members = JSON.parse(result);
    return members.length > 0 ? { id: members[0].id } : null;
  }

  async getTeamById(id: string): Promise<{
    id: string;
    slug: string;
    name: string;
    is_public: boolean;
  } | null> {
    const result = await this.$gel.client.queryJSON(
      `SELECT auth::Team { id, slug, name, is_public } FILTER .id = <uuid>$0 LIMIT 1`,
      [id],
    );
    const teams = JSON.parse(result);
    return teams.length > 0 ? teams[0] : null;
  }
}
