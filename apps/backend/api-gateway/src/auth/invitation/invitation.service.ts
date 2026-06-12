import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { getLogger } from '@kvads/common-module';
import {
  AcceptInvitationResponse,
  CreateInvitationResponse,
  GetInvitationByTokenResponse,
  GetInvitationResponse,
  InvitationServiceClient,
  InvitationServiceErrorCode,
  ListInvitationsByOrgIdResponse,
  RevokeInvitationResponse,
} from '@proto/auth/invitation.pb';

const _logger = getLogger('InvitationService');

function getInvitationServiceError(error: {
  code: InvitationServiceErrorCode;
  message?: string;
}): Error {
  const messages: Record<number, string> = {
    [InvitationServiceErrorCode.INVITATION_INVALID_ARGUMENT]:
      'Invalid argument',
    [InvitationServiceErrorCode.INVITATION_ENTITY_NOT_FOUND]:
      'Invitation not found',
    [InvitationServiceErrorCode.INVITATION_FORBIDDEN]: 'Permission denied',
    [InvitationServiceErrorCode.INVITATION_ALREADY_EXISTS]:
      'Invitation already exists',
    [InvitationServiceErrorCode.INVITATION_EXPIRED_STATUS]:
      'Invitation expired',
    [InvitationServiceErrorCode.INVITATION_ALREADY_ACCEPTED]:
      'Invitation already accepted',
    [InvitationServiceErrorCode.INVITATION_INTERNAL]: 'Internal error',
    [InvitationServiceErrorCode.INVITATION_UNRECOGNIZED]: 'Unrecognized error',
  };

  const message = error.message || messages[error.code] || 'Unknown error';
  return new Error(message);
}

@Injectable()
export class InvitationService implements OnModuleInit {
  private invitationService: InvitationServiceClient;
  private readonly logger = getLogger('InvitationService');

  constructor(
    @Inject('InvitationService') private invitationClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.invitationService =
      this.invitationClient.getService<InvitationServiceClient>(
        'InvitationService',
      );
  }

  async createInvitation(
    organizationId: string,
    email: string,
    roleId: string,
    authToken: string,
  ): Promise<CreateInvitationResponse> {
    try {
      const response = this.invitationService.createInvitation({
        organizationId,
        email,
        roleId,
        authToken,
      });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getInvitationServiceError(result.error);
      }
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in createInvitation', error);
      throw error;
    }
  }

  async getInvitation(id: string): Promise<GetInvitationResponse> {
    try {
      const response = this.invitationService.getInvitation({ id });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getInvitationServiceError(result.error);
      }
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in getInvitation', error);
      throw error;
    }
  }

  async getInvitationByToken(
    token: string,
  ): Promise<GetInvitationByTokenResponse> {
    try {
      const response = this.invitationService.getInvitationByToken({ token });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getInvitationServiceError(result.error);
      }
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in getInvitationByToken', error);
      throw error;
    }
  }

  async listInvitationsByOrgId(
    organizationId: string,
    authToken = '',
  ): Promise<ListInvitationsByOrgIdResponse> {
    try {
      const response = this.invitationService.listInvitationsByOrgId({
        organizationId,
        authToken,
      });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getInvitationServiceError(result.error);
      }
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in listInvitationsByOrgId', error);
      throw error;
    }
  }

  async acceptInvitation(
    token: string,
    authToken: string,
  ): Promise<AcceptInvitationResponse> {
    try {
      const response = this.invitationService.acceptInvitation({
        token,
        authToken,
      });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getInvitationServiceError(result.error);
      }
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in acceptInvitation', error);
      throw error;
    }
  }

  async revokeInvitation(
    id: string,
    authToken: string,
  ): Promise<RevokeInvitationResponse> {
    try {
      const response = this.invitationService.revokeInvitation({
        id,
        authToken,
      });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getInvitationServiceError(result.error);
      }
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in revokeInvitation', error);
      throw error;
    }
  }
}
