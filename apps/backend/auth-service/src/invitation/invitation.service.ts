import { Injectable } from '@nestjs/common';
import {
  OrganizationServiceErrorCode,
  InviteToOrganizationRequest,
  InviteToOrganizationResponse,
  AcceptInvitationRequest,
  AcceptInvitationResponse,
  ListInvitationsRequest,
  ListInvitationsResponse,
  Invitation,
} from '@kvads/proto/src/target/auth/auth.pb';
import { InvitationDatabaseProvider } from './db.provider';

@Injectable()
export class InvitationService {
  constructor(private readonly invitationDatabaseProvider: InvitationDatabaseProvider) {}

  async inviteToOrganization(
    request: InviteToOrganizationRequest,
  ): Promise<InviteToOrganizationResponse> {
    try {
      if (!request.email || !request.organizationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Email and organization ID are required',
          },
        };
      }

      const result = await this.invitationDatabaseProvider.createInvitation({
        email: request.email,
        org_id: request.organizationId,
        role_id: request.role ?? 'Member',
      });

      if (result && result.id) {
        const invitation: Invitation = {
          id: result.id,
          organizationId: request.organizationId,
          email: request.email,
          role: request.role,
          status: 'pending',
          expiresAt: 0,
          createdAt: Date.now(),
        };
        return {
          success: { invitation },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.UNRECOGNIZED,
            message: 'Failed to create invitation',
          },
        };
      }
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async acceptInvitation(
    request: AcceptInvitationRequest,
  ): Promise<AcceptInvitationResponse> {
    try {
      if (!request.invitationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Invitation ID is required',
          },
        };
      }

      const invitation = await this.invitationDatabaseProvider.getInvitationByToken({
        token: request.invitationId,
      });

      if (!invitation) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVITATION_NOT_FOUND,
            message: 'Invitation not found',
          },
        };
      }

      if (invitation.accepted) {
        return {
          error: {
            code: OrganizationServiceErrorCode.ALREADY_EXISTS,
            message: 'Invitation already accepted',
          },
        };
      }

      if (invitation.expires_at < new Date()) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVITATION_EXPIRED,
            message: 'Invitation has expired',
          },
        };
      }

      const result = await this.invitationDatabaseProvider.acceptInvitation({
        account_id: '', // Would be filled from authenticated user context
        token: request.invitationId,
      });

      if (result && result.id) {
        return {
          success: {
            organizationId: invitation.organization.id,
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.UNRECOGNIZED,
            message: 'Failed to accept invitation',
          },
        };
      }
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async listInvitations(
    request: ListInvitationsRequest,
  ): Promise<ListInvitationsResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result = await this.invitationDatabaseProvider.listInvitationsByOrgId({
        org_id: request.organizationId,
        accepted: false, // Default to pending invitations
      });

      const invitations: Invitation[] = result.map((inv) => ({
        id: inv.id,
        organizationId: request.organizationId,
        email: inv.email,
        role: inv.role.name,
        status: inv.accepted ? 'accepted' : 'pending',
        expiresAt: inv.expires_at.getTime(),
        createdAt: 0,
      }));

      return {
        success: {
          invitations,
          total: invitations.length,
        },
      };
    } catch {
      return {
        error: {
          code: OrganizationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
