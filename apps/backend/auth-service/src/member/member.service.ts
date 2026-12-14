import { status } from '@grpc/grpc-js';
import { Injectable, Logger } from '@nestjs/common';
import { logAndFailRpc, rpcError } from '../common/rpc-error';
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
import { AuditLogService } from '../audit-log';
import { MemberDatabaseProvider } from './db.provider';

@Injectable()
export class MemberService {
  private readonly logger = new Logger(MemberService.name);
  constructor(
    private readonly memberDatabaseProvider: MemberDatabaseProvider,
    private readonly auditLog: AuditLogService,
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
        await this.auditLog.recordAction({
          action: 'MemberInvite',
          resourceType: 'Member',
          resourceId: result.id,
          organizationId: request.organizationId,
          metadata: {
            accountId: request.accountId,
            roleId: request.roleId || 'Member',
          },
        });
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
        throw rpcError('Failed to create member', status.INTERNAL);
      }
    } catch (error) {
      logAndFailRpc(this.logger, 'createMember failed', error);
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
            email: result.account.email ?? '',
            roleName: result.role?.name || '',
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
      logAndFailRpc(this.logger, 'getMember failed', error);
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
        email: m.account.email ?? '',
        roleName: m.role?.name || '',
      }));

      return {
        success: {
          members,
          total: members.length,
        },
      };
    } catch (error) {
      logAndFailRpc(this.logger, 'listMembersByOrgId failed', error);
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

      await this.auditLog.recordAction({
        action: 'MemberRoleChange',
        resourceType: 'Member',
        resourceId: result.id,
        organizationId: request.organizationId,
        metadata: { accountId: result.account.id, roleId: result.role.id },
      });

      return {
        success: {
          id: result.id,
          organizationId: result.organization.id,
          accountId: result.account.id,
          roleId: result.role.id,
          joinedAt: result.joinedAt?.getTime() || Date.now(),
          email: result.account.email ?? '',
          roleName: result.role.name,
        },
      };
    } catch (error) {
      logAndFailRpc(this.logger, 'updateMember failed', error);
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

      await this.auditLog.recordAction({
        action: 'MemberRemove',
        resourceType: 'Member',
        resourceId: result.id,
        organizationId: request.organizationId,
      });

      return {
        success: {
          id: result.id,
        },
      };
    } catch (error) {
      logAndFailRpc(this.logger, 'deleteMember failed', error);
    }
  }
}
