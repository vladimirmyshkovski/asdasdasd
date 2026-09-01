import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  getMemberById,
  listMembersByOrgId,
  addMember,
  removeMember,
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

  async removeMember(request: { accountId: string; orgId: string }) {
    return removeMember(this.$gel.client, request);
  }
}
