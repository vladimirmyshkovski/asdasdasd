import { Injectable } from '@nestjs/common';
import {
  MemberServiceErrorCode,
  CreateMemberRequest,
  CreateMemberResponse,
  GetMemberRequest,
  GetMemberResponse,
  ListMembersByOrgIdRequest,
  ListMembersByOrgIdResponse,
  UpdateMemberRequest,
  UpdateMemberResponse,
  DeleteMemberRequest,
  DeleteMemberResponse,
} from '@kvads/proto/src/target/auth/member.pb';
import { MemberDatabaseProvider } from './db.provider';

@Injectable()
export class MemberService {
  constructor(
    private readonly memberDatabaseProvider: MemberDatabaseProvider,
  ) {}

  async createMember(
    request: CreateMemberRequest,
  ): Promise<CreateMemberResponse> {
    try {
      if (!request.organizationId || !request.accountId) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
            message: 'Organization ID and Account ID are required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.addMember({
        account_id: request.accountId,
        org_id: request.organizationId,
        role_id: request.roleId || 'Member',
      });

      if (result && result.id) {
        return {
          success: {
            id: result.id,
            organizationId: request.organizationId,
            accountId: request.accountId,
            roleId: request.roleId || 'Member',
            joinedAt: Date.now(),
          },
        };
      } else {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INTERNAL,
            message: 'Failed to create member',
          },
        };
      }
    } catch {
      return {
        error: {
          code: MemberServiceErrorCode.MEMBER_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async getMember(request: GetMemberRequest): Promise<GetMemberResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
            message: 'Member ID is required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.getMemberById({
        member_id: request.id,
      });

      if (result && result.account) {
        return {
          success: {
            id: request.id,
            organizationId: result.organization?.id || '',
            accountId: result.account.id,
            roleId: result.role?.id || '',
            joinedAt: result.joined_at?.getTime() || Date.now(),
          },
        };
      } else {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND,
            message: 'Member not found',
          },
        };
      }
    } catch {
      return {
        error: {
          code: MemberServiceErrorCode.MEMBER_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async listMembersByOrgId(
    request: ListMembersByOrgIdRequest,
  ): Promise<ListMembersByOrgIdResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
            message: 'Organization ID is required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.listMembersByOrgId({
        org_id: request.organizationId,
      });

      const members = result.map((m) => ({
        id: m.account.id,
        organizationId: request.organizationId,
        accountId: m.account.id,
        roleId: m.role?.id || '',
        joinedAt: m.joined_at?.getTime() || Date.now(),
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
          code: MemberServiceErrorCode.MEMBER_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async updateMember(
    request: UpdateMemberRequest,
  ): Promise<UpdateMemberResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
            message: 'Member ID is required',
          },
        };
      }

      // Placeholder - would call db.provider.updateMember
      return {
        success: {
          id: request.id,
          organizationId: '',
          accountId: '',
          roleId: request.roleId,
          joinedAt: Date.now(),
        },
      };
    } catch {
      return {
        error: {
          code: MemberServiceErrorCode.MEMBER_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }

  async deleteMember(
    request: DeleteMemberRequest,
  ): Promise<DeleteMemberResponse> {
    try {
      if (!request.id) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
            message: 'Member ID is required',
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
          code: MemberServiceErrorCode.MEMBER_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
