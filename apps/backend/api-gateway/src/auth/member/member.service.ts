import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { getLogger } from '@kvads/common-module';
import {
  MemberServiceClient,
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
  MemberServiceErrorCode,
} from '@proto/auth/auth.pb';

const logger = getLogger('MemberService');

function getMemberServiceError(error: {
  code: MemberServiceErrorCode;
  message?: string;
}): Error {
  const messages: Record<number, string> = {
    [MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT]: 'Invalid argument',
    [MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND]: 'Member not found',
    [MemberServiceErrorCode.MEMBER_FORBIDDEN]: 'Permission denied',
    [MemberServiceErrorCode.MEMBER_ALREADY_EXISTS]: 'Member already exists',
    [MemberServiceErrorCode.MEMBER_INTERNAL]: 'Internal error',
    [MemberServiceErrorCode.MEMBER_UNRECOGNIZED]: 'Unrecognized error',
  };

  const message = error.message || messages[error.code] || 'Unknown error';
  return new Error(message);
}

@Injectable()
export class MemberService implements OnModuleInit {
  private memberService: MemberServiceClient;
  private readonly logger = getLogger('MemberService');

  constructor(
    @Inject('MemberService') private memberClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.memberService =
      this.memberClient.getService<MemberServiceClient>('MemberService');
  }

  async createMember(
    organizationId: string,
    accountId: string,
    roleId: string,
    authToken: string,
  ): Promise<CreateMemberResponse> {
    try {
      const response = this.memberService.createMember({
        organizationId,
        accountId,
        roleId,
        authToken,
      });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getMemberServiceError(result.error);
      }
      throw getMemberServiceError({
        code: MemberServiceErrorCode.MEMBER_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in createMember', error);
      throw error;
    }
  }

  async getMember(id: string): Promise<GetMemberResponse> {
    try {
      const response = this.memberService.getMember({ id });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getMemberServiceError(result.error);
      }
      throw getMemberServiceError({
        code: MemberServiceErrorCode.MEMBER_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in getMember', error);
      throw error;
    }
  }

  async listMembersByOrgId(organizationId: string, authToken = ''): Promise<ListMembersByOrgIdResponse> {
    try {
      const response = this.memberService.listMembersByOrgId({ organizationId, authToken });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getMemberServiceError(result.error);
      }
      throw getMemberServiceError({
        code: MemberServiceErrorCode.MEMBER_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in listMembersByOrgId', error);
      throw error;
    }
  }

  async updateMember(id: string, roleId: string, authToken: string): Promise<UpdateMemberResponse> {
    try {
      const response = this.memberService.updateMember({ id, roleId, authToken });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getMemberServiceError(result.error);
      }
      throw getMemberServiceError({
        code: MemberServiceErrorCode.MEMBER_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in updateMember', error);
      throw error;
    }
  }

  async deleteMember(id: string, authToken: string): Promise<DeleteMemberResponse> {
    try {
      const response = this.memberService.deleteMember({ id, authToken });
      const result = await firstValueFrom(response);
      if (result.success) {
        return result;
      } else if (result.error) {
        throw getMemberServiceError(result.error);
      }
      throw getMemberServiceError({
        code: MemberServiceErrorCode.MEMBER_UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in deleteMember', error);
      throw error;
    }
  }
}