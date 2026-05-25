import { Controller } from '@nestjs/common';
import {
  AuthServiceController,
  AuthServiceControllerMethods,
  GetCurrentAccountRequest,
  GetCurrentAccountResponse,
  CheckPermissionRequest,
  CheckPermissionResponse,
  CreateOrganizationRequest,
  CreateOrganizationResponse,
  InviteToOrganizationRequest,
  InviteToOrganizationResponse,
  AcceptInvitationRequest,
  AcceptInvitationResponse,
  CreateCustomRoleRequest,
  CreateCustomRoleResponse,
  UpdateCustomRoleRequest,
  UpdateCustomRoleResponse,
  AddMemberRequest,
  AddMemberResponse,
  RemoveMemberRequest,
  RemoveMemberResponse,
  GetOrganizationMembersRequest,
  GetOrganizationMembersResponse,
} from '@kvads/proto/src/target/auth/auth.pb';
import { AuthService } from './auth.service';

@Controller()
@AuthServiceControllerMethods()
export class AuthController implements AuthServiceController {
  constructor(private readonly authService: AuthService) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    return await this.authService.getCurrentAccount(request);
  }

  async checkPermission(
    request: CheckPermissionRequest,
  ): Promise<CheckPermissionResponse> {
    return await this.authService.checkPermission(request);
  }

  async createOrganization(
    request: CreateOrganizationRequest,
  ): Promise<CreateOrganizationResponse> {
    return await this.authService.createOrganization(request);
  }

  async inviteToOrganization(
    request: InviteToOrganizationRequest,
  ): Promise<InviteToOrganizationResponse> {
    return await this.authService.inviteToOrganization(request);
  }

  async acceptInvitation(
    request: AcceptInvitationRequest,
  ): Promise<AcceptInvitationResponse> {
    return await this.authService.acceptInvitation(request);
  }

  async createCustomRole(
    request: CreateCustomRoleRequest,
  ): Promise<CreateCustomRoleResponse> {
    return await this.authService.createCustomRole(request);
  }

  async updateCustomRole(
    request: UpdateCustomRoleRequest,
  ): Promise<UpdateCustomRoleResponse> {
    return await this.authService.updateCustomRole(request);
  }

  async addMember(request: AddMemberRequest): Promise<AddMemberResponse> {
    return await this.authService.addMember(request);
  }

  async removeMember(request: RemoveMemberRequest): Promise<RemoveMemberResponse> {
    return await this.authService.removeMember(request);
  }

  async getOrganizationMembers(
    request: GetOrganizationMembersRequest,
  ): Promise<GetOrganizationMembersResponse> {
    return await this.authService.getOrganizationMembers(request);
  }
}
