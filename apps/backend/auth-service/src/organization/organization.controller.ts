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
  CheckPermissionRequest,
  CheckPermissionResponse,
} from '@kvads/proto/src/target/auth/auth.pb';
import { OrganizationService } from './organization.service';

@Controller()
@OrganizationServiceControllerMethods()
export class OrganizationController implements OrganizationServiceController {
  constructor(
    private readonly organizationService: OrganizationService,
  ) {}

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

  async checkPermission(
    request: CheckPermissionRequest,
  ): Promise<CheckPermissionResponse> {
    return this.organizationService.checkPermission(request);
  }
}
