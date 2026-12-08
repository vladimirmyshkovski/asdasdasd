import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  getMemberById,
  listMembersByOrgId,
  addMember,
  updateMemberRole,
  deleteTeamMemberships,
  deleteMemberById,
} from '../../edgeql/queries';

@Injectable()
export class MemberDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async getMemberById(request: { memberId: string }) {
    return getMemberById(this.$gel.client, request);
  }

  async listMembersByOrgId(request: { orgId: string }) {
    return listMembersByOrgId(this.$gel.client, request);
  }

  async addMember(request: {
    accountId: string;
    orgId: string;
    roleId: string;
  }) {
    return addMember(this.$gel.client, request);
  }

  async updateMemberRole(request: {
    memberId: string;
    orgId: string;
    roleId: string;
  }) {
    return updateMemberRole(this.$gel.client, request);
  }

  async deleteMember(request: { memberId: string; orgId: string }) {
    // TeamMember.member restricts Member deletion, so drop memberships first.
    return this.$gel.client.transaction(async (tx: any) => {
      await deleteTeamMemberships(tx, request);
      return deleteMemberById(tx, request);
    });
  }
}
