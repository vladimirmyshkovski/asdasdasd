import { Injectable, Logger } from '@nestjs/common';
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
} from '@kvads/proto/target/auth/member.pb';
import { MemberDatabaseProvider } from './db.provider';

@Injectable()
export class MemberService {
  private readonly logger = new Logger(MemberService.name);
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
        accountId: request.accountId,
        orgId: request.organizationId,
        roleId: request.roleId || 'Member',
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
    } catch (error) {
      this.logger.error(
        'createMember failed',
        error instanceof Error ? error.stack : String(error),
      );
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
        memberId: request.id,
      });

      if (result && result.account) {
        return {
          success: {
            id: request.id,
            organizationId: result.organization?.id || '',
            accountId: result.account.id,
            roleId: result.role?.id || '',
            joinedAt: result.joinedAt?.getTime() || Date.now(),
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
    } catch (error) {
      this.logger.error(
        'getMember failed',
        error instanceof Error ? error.stack : String(error),
      );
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
        orgId: request.organizationId,
      });

      const members = result.map((m) => ({
        id: m.id,
        organizationId: request.organizationId,
        accountId: m.account.id,
        roleId: m.role?.id || '',
        joinedAt: m.joinedAt?.getTime() || Date.now(),
      }));

      return {
        success: {
          members,
          total: members.length,
        },
      };
    } catch (error) {
      this.logger.error(
        'listMembersByOrgId failed',
        error instanceof Error ? error.stack : String(error),
      );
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
      if (!request.id || !request.roleId || !request.organizationId) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
            message: 'Member ID, role ID and organization ID are required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.updateMemberRole({
        memberId: request.id,
        orgId: request.organizationId,
        roleId: request.roleId,
      });

      if (!result) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND,
            message: 'Member or role not found in this organization',
          },
        };
      }

      return {
        success: {
          id: result.id,
          organizationId: result.organization.id,
          accountId: result.account.id,
          roleId: result.role.id,
          joinedAt: result.joinedAt?.getTime() || Date.now(),
        },
      };
    } catch (error) {
      this.logger.error(
        'updateMember failed',
        error instanceof Error ? error.stack : String(error),
      );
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
      if (!request.id || !request.organizationId) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT,
            message: 'Member ID and organization ID are required',
          },
        };
      }

      const result = await this.memberDatabaseProvider.deleteMember({
        memberId: request.id,
        orgId: request.organizationId,
      });

      if (!result) {
        return {
          error: {
            code: MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND,
            message: 'Member not found',
          },
        };
      }

      return {
        success: {
          id: result.id,
        },
      };
    } catch (error) {
      this.logger.error(
        'deleteMember failed',
        error instanceof Error ? error.stack : String(error),
      );
      return {
        error: {
          code: MemberServiceErrorCode.MEMBER_INTERNAL,
          message: 'Unrecognized error!',
        },
      };
    }
  }
}
