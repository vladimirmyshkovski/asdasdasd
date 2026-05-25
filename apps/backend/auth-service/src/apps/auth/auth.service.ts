import { Injectable } from '@nestjs/common';
import { AuthDatabaseProvider } from '../../providers';
import {
  AuthServiceErrorCode,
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
  MemberInfo,
} from '@kvads/proto/src/target/auth/auth.pb';

@Injectable()
export class AuthService {
  constructor(private readonly authDatabaseProvider: AuthDatabaseProvider) {}

  async getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> {
    try {
      let success = await this.authDatabaseProvider.getCurrentAccount({
        auth_token: request.authToken,
      });
      if (!success) {
        const user = await this.authDatabaseProvider.createAccount({
          auth_token: request.authToken,
        });
        success = await this.authDatabaseProvider.getCurrentAccount({
          auth_token: request.authToken,
        });
        if (user) {
          return {
            success: {
              account: user.id,
              email: success && success.email ? success.email : '',
            },
          };
        }
      }
      if (success) {
        return {
          success: {
            account: success.id,
            email: success && success.email ? success.email : '',
          },
        };
      } else {
        return {
          error: {
            message: 'Invalid authentication token',
            code: AuthServiceErrorCode.INVALID_AUTH_TOKEN,
          },
        };
      }
    } catch {
      return {
        error: {
          message: 'Unrecognized error!',
          code: AuthServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async checkPermission(
    request: CheckPermissionRequest,
  ): Promise<CheckPermissionResponse> {
    const hasPermission = await this.authDatabaseProvider.checkPermission({
      account_id: request.accountId,
      org_id: request.orgId,
      permission: request.permission,
    });
    return { hasPermission };
  }

  async createOrganization(
    request: CreateOrganizationRequest,
  ): Promise<CreateOrganizationResponse> {
    const organizationId = await this.authDatabaseProvider.createOrganization({
      name: request.name,
      account_id: request.accountId,
    });
    return { organizationId };
  }

  async inviteToOrganization(
    request: InviteToOrganizationRequest,
  ): Promise<InviteToOrganizationResponse> {
    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.authDatabaseProvider.inviteToOrganization({
      email: request.email,
      org_id: request.orgId,
      role: request.role,
      token,
      expires_at: expiresAt,
    });
    return { token };
  }

  async acceptInvitation(
    request: AcceptInvitationRequest,
  ): Promise<AcceptInvitationResponse> {
    await this.authDatabaseProvider.acceptInvitation({
      token: request.token,
      account_id: request.accountId,
    });
    return { success: true };
  }

  async createCustomRole(
    request: CreateCustomRoleRequest,
  ): Promise<CreateCustomRoleResponse> {
    const roleId = await this.authDatabaseProvider.createCustomRole({
      org_id: request.orgId,
      name: request.name,
      permissions: request.permissions,
    });
    return { roleId };
  }

  async updateCustomRole(
    request: UpdateCustomRoleRequest,
  ): Promise<UpdateCustomRoleResponse> {
    await this.authDatabaseProvider.updateCustomRole({
      role_id: request.roleId,
      permissions: request.permissions,
    });
    return { success: true };
  }

  async addMember(request: AddMemberRequest): Promise<AddMemberResponse> {
    await this.authDatabaseProvider.addMember({
      org_id: request.orgId,
      account_id: request.accountId,
      role_id: request.roleId,
    });
    return { success: true };
  }

  async removeMember(request: RemoveMemberRequest): Promise<RemoveMemberResponse> {
    await this.authDatabaseProvider.removeMember({
      org_id: request.orgId,
      account_id: request.accountId,
    });
    return { success: true };
  }

  async getOrganizationMembers(
    request: GetOrganizationMembersRequest,
  ): Promise<GetOrganizationMembersResponse> {
    const rawMembers = await this.authDatabaseProvider.getOrganizationMembers({
      org_id: request.orgId,
    });
    const members: MemberInfo[] = (rawMembers as any[]).map((m) => ({
      accountId: m.account?.id ?? '',
      email: m.account?.email ?? '',
      roleName: m.role?.name ?? '',
      joinedAt: m.joined_at?.toString() ?? '',
    }));
    return { members };
  }

  private generateToken(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    for (let i = 0; i < 32; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
  }
}
