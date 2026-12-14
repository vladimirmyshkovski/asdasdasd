import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createInvitation,
  getInvitationByToken,
  acceptInvitation,
  listInvitationsByOrgId,
  getInvitationById,
  deleteInvitation,
} from '../../edgeql/queries';

@Injectable()
export class InvitationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createInvitation(request: {
    email: string;
    orgId: string;
    roleId: string;
  }) {
    return createInvitation(this.$gel.client, request);
  }

  async getInvitationByToken(request: { token: string }) {
    return getInvitationByToken(this.$gel.client, request);
  }

  async acceptInvitation(request: { invitationId: string; accountId: string }) {
    return acceptInvitation(this.$gel.client, request);
  }

  async listInvitationsByOrgId(request: { orgId: string; accepted?: boolean }) {
    return listInvitationsByOrgId(this.$gel.client, {
      orgId: request.orgId,
      accepted: request.accepted ?? false,
    });
  }

  async getInvitationById(id: string): Promise<{
    id: string;
    email: string;
    token: string;
    accepted: boolean;
    expiresAt: Date;
    organization: { id: string };
    role: { id: string; name: string } | null;
  } | null> {
    const invitation = await getInvitationById(this.$gel.client, { id });
    return invitation ?? null;
  }

  async deleteInvitation(request: { id: string; orgId: string }) {
    return deleteInvitation(this.$gel.client, request);
  }
}
