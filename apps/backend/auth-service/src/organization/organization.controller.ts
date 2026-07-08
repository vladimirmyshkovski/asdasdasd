import { Controller } from '@nestjs/common';
import {
  OrganizationServiceController,
  OrganizationServiceControllerMethods,
  CreateOrganizationRequest,
  CreateOrganizationResponse,
  GetOrganizationRequest,
  GetOrganizationResponse,
  ListOrganizationsRequest,
  ListOrganizationsResponse,
  UpdateOrganizationRequest,
  UpdateOrganizationResponse,
  DeleteOrganizationRequest,
  DeleteOrganizationResponse,
  SoftDeleteOrganizationRequest,
  SoftDeleteOrganizationResponse,
  LeaveOrganizationRequest,
  LeaveOrganizationResponse,
  CheckPermissionRequest,
  CheckPermissionResponse,
} from '@kvads/proto/target/auth/organization.pb';
import { OrganizationService } from './organization.service';

@Controller()
@OrganizationServiceControllerMethods()
export class OrganizationController implements OrganizationServiceController {
  constructor(private readonly organizationService: OrganizationService) {}

  async createOrganization(
    request: CreateOrganizationRequest,
  ): Promise<CreateOrganizationResponse> {
    return this.organizationService.createOrganization(request);
  }

  async getOrganization(
    request: GetOrganizationRequest,
  ): Promise<GetOrganizationResponse> {
    return this.organizationService.getOrganization(request);
  }

  async listOrganizations(
    request: ListOrganizationsRequest,
  ): Promise<ListOrganizationsResponse> {
    return this.organizationService.listOrganizations(request);
  }

  async updateOrganization(
    request: UpdateOrganizationRequest,
  ): Promise<UpdateOrganizationResponse> {
    return this.organizationService.updateOrganization(request);
  }

  async deleteOrganization(
    request: DeleteOrganizationRequest,
  ): Promise<DeleteOrganizationResponse> {
    return this.organizationService.deleteOrganization(request);
  }

  async softDeleteOrganization(
    request: SoftDeleteOrganizationRequest,
  ): Promise<SoftDeleteOrganizationResponse> {
    return this.organizationService.softDeleteOrganization(request);
  }

  async leaveOrganization(
    request: LeaveOrganizationRequest,
  ): Promise<LeaveOrganizationResponse> {
    return this.organizationService.leaveOrganization(request);
  }

  async checkPermission(
    request: CheckPermissionRequest,
  ): Promise<CheckPermissionResponse> {
    return this.organizationService.checkPermission(request);
  }
}
