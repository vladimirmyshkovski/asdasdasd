import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createInvitation,
  getInvitationByToken,
  acceptInvitation,
  listInvitationsByOrgId,
} from '@edgeql/queries';

@Injectable()
export class InvitationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createInvitation(request: {
    email: string;
    org_id: string;
    role_id: string;
  }) {
    return createInvitation(this.$gel.client, request);
  }

  async getInvitationByToken(request: { token: string }) {
    return getInvitationByToken(this.$gel.client, request);
  }

  async acceptInvitation(request: { account_id: string; token: string }) {
    return acceptInvitation(this.$gel.client, request);
  }

  async listInvitationsByOrgId(request: {
    org_id: string;
    accepted?: boolean;
  }) {
    return listInvitationsByOrgId(this.$gel.client, request as any);
  }
}
