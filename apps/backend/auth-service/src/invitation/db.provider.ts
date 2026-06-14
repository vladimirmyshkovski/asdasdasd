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

  async acceptInvitation(request: { token: string }) {
    return acceptInvitation(this.$gel.client, request);
  }

  async listInvitationsByOrgId(request: {
    org_id: string;
    accepted?: boolean;
  }) {
    return listInvitationsByOrgId(this.$gel.client, {
      org_id: request.org_id,
      accepted: request.accepted ?? false,
    });
  }

  async getInvitationById(
    id: string,
  ): Promise<{
    id: string;
    email: string;
    accepted: boolean;
    expires_at: string;
    role: { id: string; name: string } | null;
  } | null> {
    const result = await this.$gel.client.queryJSON(
      `SELECT auth::Invitation { id, email, accepted, expires_at, role: { id, name } } FILTER .id = <uuid>$0 LIMIT 1`,
      [id],
    );
    const invitations = JSON.parse(result);
    return invitations.length > 0 ? invitations[0] : null;
  }
}
