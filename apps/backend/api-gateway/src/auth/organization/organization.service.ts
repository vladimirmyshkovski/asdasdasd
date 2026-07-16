import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { getLogger } from '@kvads/common-module';
import { parseGRPCResponse } from '../../common/helpers';
import {
  CheckPermissionRequest,
  CheckPermissionResponse,
  CreateOrganizationRequest,
  CreateOrganizationResponse,
  DeleteOrganizationRequest,
  DeleteOrganizationResponse,
  GetOrganizationRequest,
  GetOrganizationResponse,
  LeaveOrganizationRequest,
  LeaveOrganizationResponse,
  ListOrganizationsRequest,
  ListOrganizationsResponse,
  OrganizationServiceClient,
  OrganizationServiceErrorCode,
  SoftDeleteOrganizationRequest,
  SoftDeleteOrganizationResponse,
  UpdateOrganizationRequest,
  UpdateOrganizationResponse,
} from '@proto/auth/organization.pb';

const _logger = getLogger('OrganizationService');

function getOrganizationServiceError(error: {
  code: OrganizationServiceErrorCode;
  message?: string;
}): Error & { code: OrganizationServiceErrorCode } {
  const messages: Record<OrganizationServiceErrorCode, string> = {
    [OrganizationServiceErrorCode.ORG_NOT_FOUND]: 'Organization not found',
    [OrganizationServiceErrorCode.MEMBER_NOT_FOUND]: 'Member not found',
    [OrganizationServiceErrorCode.ROLE_NOT_FOUND]: 'Role not found',
    [OrganizationServiceErrorCode.PERMISSION_DENIED]: 'Permission denied',
    [OrganizationServiceErrorCode.INVITATION_NOT_FOUND]: 'Invitation not found',
    [OrganizationServiceErrorCode.INVITATION_EXPIRED]: 'Invitation expired',
    [OrganizationServiceErrorCode.TEAM_NOT_FOUND]: 'Team not found',
    [OrganizationServiceErrorCode.ALREADY_EXISTS]:
      'Organization already exists',
    [OrganizationServiceErrorCode.INVALID_ARGUMENT]: 'Invalid argument',
    [OrganizationServiceErrorCode.INTERNAL]: 'Internal error',
    [OrganizationServiceErrorCode.QUOTA_EXCEEDED]: 'Plan quota exceeded',
    [OrganizationServiceErrorCode.TRANSFER_REQUIRED]:
      'Transfer ownership before leaving',
    [OrganizationServiceErrorCode.UNRECOGNIZED]: 'Unrecognized error',
  };

  const message = error.message || messages[error.code] || 'Unknown error';
  // Attach the original gRPC error code so the controller can map to the
  // correct HTTP status (without this, OrganizationController's catch()
  // falls back to UNRECOGNIZED -> 502 instead of QUOTA_EXCEEDED -> 402).
  const wrapped = new Error(message) as Error & {
    code: OrganizationServiceErrorCode;
  };
  wrapped.code = error.code;
  return wrapped;
}

@Injectable()
export class OrganizationService implements OnModuleInit {
  private organizationGRPCService: OrganizationServiceClient;
  private readonly logger = getLogger('OrganizationService');

  constructor(
    @Inject('OrganizationService') private organizationClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.organizationGRPCService =
      this.organizationClient.getService<OrganizationServiceClient>(
        'OrganizationService',
      );
  }

  async createOrganization(
    request: CreateOrganizationRequest,
  ): Promise<CreateOrganizationResponse> {
    try {
      const response = this.organizationGRPCService.createOrganization(request);
      const result =
        await parseGRPCResponse<CreateOrganizationResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in createOrganization', error);
      throw error;
    }
  }

  async getOrganization(
    request: GetOrganizationRequest,
  ): Promise<GetOrganizationResponse> {
    try {
      const response = this.organizationGRPCService.getOrganization(request);
      const result = await parseGRPCResponse<GetOrganizationResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in getOrganization', error);
      throw error;
    }
  }

  async listOrganizations(
    request: ListOrganizationsRequest,
  ): Promise<ListOrganizationsResponse> {
    try {
      const response = this.organizationGRPCService.listOrganizations(request);
      const result =
        await parseGRPCResponse<ListOrganizationsResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in listOrganizations', error);
      throw error;
    }
  }

  async updateOrganization(
    request: UpdateOrganizationRequest,
  ): Promise<UpdateOrganizationResponse> {
    try {
      const response = this.organizationGRPCService.updateOrganization(request);
      const result =
        await parseGRPCResponse<UpdateOrganizationResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in updateOrganization', error);
      throw error;
    }
  }

  async deleteOrganization(
    request: DeleteOrganizationRequest,
  ): Promise<DeleteOrganizationResponse> {
    try {
      const response = this.organizationGRPCService.deleteOrganization(request);
      const result =
        await parseGRPCResponse<DeleteOrganizationResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in deleteOrganization', error);
      throw error;
    }
  }

  async softDeleteOrganization(
    request: SoftDeleteOrganizationRequest,
  ): Promise<SoftDeleteOrganizationResponse> {
    try {
      const response =
        this.organizationGRPCService.softDeleteOrganization(request);
      const result =
        await parseGRPCResponse<SoftDeleteOrganizationResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in softDeleteOrganization', error);
      throw error;
    }
  }

  async leaveOrganization(
    request: LeaveOrganizationRequest,
  ): Promise<LeaveOrganizationResponse> {
    try {
      const response = this.organizationGRPCService.leaveOrganization(request);
      const result =
        await parseGRPCResponse<LeaveOrganizationResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in leaveOrganization', error);
      throw error;
    }
  }

  async checkPermission(
    request: CheckPermissionRequest,
  ): Promise<CheckPermissionResponse> {
    try {
      const response = this.organizationGRPCService.checkPermission(request);
      const result = await parseGRPCResponse<CheckPermissionResponse>(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getOrganizationServiceError(result.error);
      }
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in checkPermission', error);
      throw error;
    }
  }
}
