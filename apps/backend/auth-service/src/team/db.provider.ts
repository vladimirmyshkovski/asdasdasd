import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createTeam,
  getTeamsByOrgId,
  addMemberToTeam,
  findFirstMemberByOrgId,
  listMembersByOrgId,
  getTeamById,
  updateTeam,
  deleteTeamMembershipsByTeam,
  deleteTeam,
} from '../../edgeql/queries';

@Injectable()
export class TeamDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createTeam(request: {
    organizationId: string;
    teamSlug: string;
    teamName: string;
    creatorMemberId: string;
    isPublic: boolean;
  }) {
    return createTeam(this.$gel.client, request);
  }

  async getTeamsByOrgId(request: { organizationId: string }) {
    return getTeamsByOrgId(this.$gel.client, request);
  }

  async addMemberToTeam(request: {
    teamId: string;
    memberId: string;
    teamRole: 'Maintainer' | 'Contributor' | 'Viewer';
  }) {
    return addMemberToTeam(this.$gel.client, request);
  }

  async listMembersByOrgId(organizationId: string) {
    return listMembersByOrgId(this.$gel.client, { orgId: organizationId });
  }

  async findFirstMemberByOrgId(orgId: string): Promise<{ id: string } | null> {
    const member = await findFirstMemberByOrgId(this.$gel.client, {
      organizationId: orgId,
    });
    return member ?? null;
  }

  async getTeamById(id: string): Promise<{
    id: string;
    slug: string;
    name: string;
    isPublic: boolean;
    organization: { id: string };
  } | null> {
    const team = await getTeamById(this.$gel.client, { id });
    return team ?? null;
  }

  async updateTeam(request: {
    id: string;
    organizationId: string;
    name: string;
    slug: string;
    isPublic: boolean;
    setIsPublic: boolean;
  }) {
    return updateTeam(this.$gel.client, request);
  }

  async deleteTeam(request: { id: string; organizationId: string }) {
    // TeamMember.team restricts Team deletion, so drop memberships first.
    return this.$gel.client.transaction(async (tx: any) => {
      await deleteTeamMembershipsByTeam(tx, request);
      return deleteTeam(tx, request);
    });
  }
}
