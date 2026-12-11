import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';
import { getOrganizationServiceError } from './organization.helper';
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
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

@Injectable()
export class OrganizationService implements OnModuleInit {
  private organizationGRPCService: OrganizationServiceClient;

  constructor(
    @Inject('OrganizationService') private organizationClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.organizationGRPCService = withGrpcDeadline(
      this.organizationClient.getService<OrganizationServiceClient>(
        'OrganizationService',
      ),
    );
  }

  async createOrganization(
    request: CreateOrganizationRequest,
  ): Promise<CreateOrganizationResponse> {
    const response = this.organizationGRPCService.createOrganization(request);
    const result =
      await parseGRPCResponse<CreateOrganizationResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async getOrganization(
    request: GetOrganizationRequest,
  ): Promise<GetOrganizationResponse> {
    const response = this.organizationGRPCService.getOrganization(request);
    const result = await parseGRPCResponse<GetOrganizationResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async listOrganizations(
    request: ListOrganizationsRequest,
  ): Promise<ListOrganizationsResponse> {
    const response = this.organizationGRPCService.listOrganizations(request);
    const result = await parseGRPCResponse<ListOrganizationsResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async updateOrganization(
    request: UpdateOrganizationRequest,
  ): Promise<UpdateOrganizationResponse> {
    const response = this.organizationGRPCService.updateOrganization(request);
    const result =
      await parseGRPCResponse<UpdateOrganizationResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async deleteOrganization(
    request: DeleteOrganizationRequest,
  ): Promise<DeleteOrganizationResponse> {
    const response = this.organizationGRPCService.deleteOrganization(request);
    const result =
      await parseGRPCResponse<DeleteOrganizationResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async softDeleteOrganization(
    request: SoftDeleteOrganizationRequest,
  ): Promise<SoftDeleteOrganizationResponse> {
    const response =
      this.organizationGRPCService.softDeleteOrganization(request);
    const result =
      await parseGRPCResponse<SoftDeleteOrganizationResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async leaveOrganization(
    request: LeaveOrganizationRequest,
  ): Promise<LeaveOrganizationResponse> {
    const response = this.organizationGRPCService.leaveOrganization(request);
    const result = await parseGRPCResponse<LeaveOrganizationResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async checkPermission(
    request: CheckPermissionRequest,
  ): Promise<CheckPermissionResponse> {
    const response = this.organizationGRPCService.checkPermission(request);
    const result = await parseGRPCResponse<CheckPermissionResponse>(response);
    if (result.success) {
      return result;
    }
    throw getOrganizationServiceError(
      result.error ?? {
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }
}
