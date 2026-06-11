import { Injectable } from '@nestjs/common';
import {
  InvitationServiceErrorCode,
  CreateInvitationRequest,
  CreateInvitationResponse,
  GetInvitationRequest,
  GetInvitationResponse,
  GetInvitationByTokenRequest,
  GetInvitationByTokenResponse,
  ListInvitationsByOrgIdRequest,
  ListInvitationsByOrgIdResponse,
  AcceptInvitationRequest,
  AcceptInvitationResponse,
  RevokeInvitationRequest,
  RevokeInvitationResponse,
} from '@kvads/proto/src/target/auth/invitation.pb';
import { InvitationDatabaseProvider } from './db.provider';

@Injectable()
export class InvitationService {
  constructor(
    private readonly invitationDatabaseProvider: InvitationDatabaseProvider,
  ) {}

  async createInvitation(
    request: CreateInvitationRequest,
  ): Promise<CreateInvitationResponse> {
    try {
      if (!request.email || !request.organizationId) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
            message: 'Email and organization ID are required',
          },
        };
      }

      const result = await this.invitationDatabaseProvider.createInvitation({
        email: request.email,
        org_id: request.organizationId,
        role_id: request.roleId || 'Member',
      });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            email: request.email,
            organizationId: request.organizationId,
            roleId: request.roleId || 'Member',
            token: result.id,
            expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
            accepted: false,
          },
        };
      } else {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INTERNAL,
            message: 'Failed to create invitation',
          },
        };
      }
    } catch {
      return {
        error: {
          code: InvitationServiceErrorCode.INVITATION_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async getInvitation(
    request: GetInvitationRequest,
  ): Promise<GetInvitationResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
            message: 'Invitation ID is required',
          },
        };
      }

      const invitations =
        await this.invitationDatabaseProvider.listInvitationsByOrgId({
          org_id: request.id,
        });

      const invitation = invitations.find((inv) => inv.id === request.id);
      if (!invitation) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_ENTITY_NOT_FOUND,
            message: 'Invitation not found',
          },
        };
      }

      return {
        success: {
          id: invitation.id,
          email: invitation.email,
          organizationId: request.id,
          roleId: invitation.role?.id || '',
          expiresAt: invitation.expires_at?.getTime() || 0,
          accepted: invitation.accepted,
        },
      };
    } catch {
      return {
        error: {
          code: InvitationServiceErrorCode.INVITATION_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async getInvitationByToken(
    request: GetInvitationByTokenRequest,
  ): Promise<GetInvitationByTokenResponse> {
    try {
      if (!request.token) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
            message: 'Token is required',
          },
        };
      }

      const invitation =
        await this.invitationDatabaseProvider.getInvitationByToken({
          token: request.token,
        });

      if (!invitation) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_ENTITY_NOT_FOUND,
            message: 'Invitation not found',
          },
        };
      }

      return {
        success: {
          id: invitation.id,
          email: invitation.email,
          organizationId: invitation.organization?.id || '',
          roleId: invitation.role?.id || '',
          token: request.token,
          expiresAt: invitation.expires_at?.getTime() || 0,
          accepted: invitation.accepted,
        },
      };
    } catch {
      return {
        error: {
          code: InvitationServiceErrorCode.INVITATION_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async listInvitationsByOrgId(
    request: ListInvitationsByOrgIdRequest,
  ): Promise<ListInvitationsByOrgIdResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result =
        await this.invitationDatabaseProvider.listInvitationsByOrgId({
          org_id: request.organizationId,
        });

      const invitations = result.map((inv) => ({
        id: inv.id,
        email: inv.email,
        organizationId: request.organizationId,
        roleId: inv.role?.id || '',
        token: inv.id,
        expiresAt: inv.expires_at?.getTime() || 0,
        accepted: inv.accepted,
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
          code: InvitationServiceErrorCode.INVITATION_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async acceptInvitation(
    request: AcceptInvitationRequest,
  ): Promise<AcceptInvitationResponse> {
    try {
      if (!request.token) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
            message: 'Token is required',
          },
        };
      }

      const invitation =
        await this.invitationDatabaseProvider.getInvitationByToken({
          token: request.token,
        });

      if (!invitation) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_ENTITY_NOT_FOUND,
            message: 'Invitation not found',
          },
        };
      }

      if (invitation.accepted) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_ALREADY_ACCEPTED,
            message: 'Invitation already accepted',
          },
        };
      }

      if (invitation.expires_at && invitation.expires_at < new Date()) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_EXPIRED_STATUS,
            message: 'Invitation has expired',
          },
        };
      }

      const result = await this.invitationDatabaseProvider.acceptInvitation({
        account_id: '',
        token: request.token,
      });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            email: invitation.email,
            organizationId: invitation.organization?.id || '',
            roleId: invitation.role?.id || '',
            joinedAt: Date.now(),
          },
        };
      } else {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INTERNAL,
            message: 'Failed to accept invitation',
          },
        };
      }
    } catch {
      return {
        error: {
          code: InvitationServiceErrorCode.INVITATION_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async revokeInvitation(
    request: RevokeInvitationRequest,
  ): Promise<RevokeInvitationResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT,
            message: 'Invitation ID is required',
          },
        };
      }

      return {
        success: {
          id: request.id,
        },
      };
    } catch {
      return {
        error: {
          code: InvitationServiceErrorCode.INVITATION_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
