import { Injectable } from '@nestjs/common';
import {
  OrganizationServiceErrorCode,
  GetMemberRequest,
  GetMemberResponse,
  ListMembersRequest,
  ListMembersResponse,
  AssignRoleRequest,
  AssignRoleResponse,
} from '@kvads/proto/src/target/auth/auth.pb';
import { MemberDatabaseProvider } from './db.provider';

@Injectable()
export class MemberService {
  constructor(private readonly memberDatabaseProvider: MemberDatabaseProvider) {}

  async getMember(request: GetMemberRequest): Promise<GetMemberResponse> {
    try {
      if (!request.accountId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Account ID is required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.getMemberById({
        member_id: request.accountId,
      });

      if (result && result.account) {
        return {
          success: {
            member: {
              accountId: result.account.id,
              email: result.account.email ?? '',
              role: result.role.name,
              joinedAt: result.joined_at.getTime(),
            },
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.MEMBER_NOT_FOUND,
            message: 'Member not found',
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

  async listMembers(request: ListMembersRequest): Promise<ListMembersResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.listMembersByOrgId({
        org_id: request.organizationId,
      });

      const members = result.map((m) => ({
        accountId: m.account.id,
        email: m.account.email ?? '',
        role: m.role.name,
        joinedAt: m.joined_at.getTime(),
      }));

      return {
        success: {
          members,
          total: members.length,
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

  async assignRole(request: AssignRoleRequest): Promise<AssignRoleResponse> {
    try {
      if (!request.organizationId || !request.accountId || !request.role) {
        return {
          error: {
            code: OrganizationServiceErrorCode.INVALID_ARGUMENT,
            message: 'Organization ID, Account ID, and role are required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.addMember({
        account_id: request.accountId,
        org_id: request.organizationId,
        role_id: request.role,
      });

      if (result && result.id) {
        return {
          success: {
            member: {
              accountId: request.accountId,
              email: '',
              role: request.role,
              joinedAt: Date.now(),
            },
          },
        };
      } else {
        return {
          error: {
            code: OrganizationServiceErrorCode.UNRECOGNIZED,
            message: 'Failed to assign role',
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

  async removeMember(orgId: string, accountId: string): Promise<boolean> {
    try {
      const result = await this.memberDatabaseProvider.removeMember({
        account_id: accountId,
        org_id: orgId,
      });
      return result !== null;
    } catch {
      return false;
    }
  }
}
