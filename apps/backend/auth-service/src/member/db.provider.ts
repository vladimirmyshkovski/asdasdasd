import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  getMemberById,
  listMembersByOrgId,
  addMember,
  removeMember,
} from '@edgeql/queries';

@Injectable()
export class MemberDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async getMemberById(request: { member_id: string }) {
    return getMemberById(this.$gel.client, request);
  }

  async listMembersByOrgId(request: { org_id: string }) {
    return listMembersByOrgId(this.$gel.client, request);
  }

  async addMember(request: {
    account_id: string;
    org_id: string;
    role_id: string;
  }) {
    return addMember(this.$gel.client, request);
  }

  async removeMember(request: { account_id: string; org_id: string }) {
    return removeMember(this.$gel.client, request);
  }
}
