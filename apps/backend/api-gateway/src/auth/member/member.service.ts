import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';
import {
  CreateMemberResponse,
  DeleteMemberResponse,
  GetMemberResponse,
  ListMembersByOrgIdResponse,
  MemberServiceClient,
  MemberServiceErrorCode,
  UpdateMemberResponse,
} from '@proto/auth/member.pb';
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

function getMemberServiceError(error: {
  code: MemberServiceErrorCode;
  message?: string;
}): never {
  switch (error.code) {
    case MemberServiceErrorCode.MEMBER_INVALID_ARGUMENT:
      throw new BadRequestException(error.message || 'Invalid argument');
    case MemberServiceErrorCode.MEMBER_ENTITY_NOT_FOUND:
      throw new NotFoundException(error.message || 'Member not found');
    case MemberServiceErrorCode.MEMBER_FORBIDDEN:
      throw new ForbiddenException(error.message || 'Permission denied');
    case MemberServiceErrorCode.MEMBER_ALREADY_EXISTS:
      throw new ConflictException(error.message || 'Member already exists');
    case MemberServiceErrorCode.MEMBER_INTERNAL:
    case MemberServiceErrorCode.MEMBER_UNRECOGNIZED:
    default:
      throw new BadGatewayException(error.message || 'Unrecognized error');
  }
}

@Injectable()
export class MemberService implements OnModuleInit {
  private memberService: MemberServiceClient;

  constructor(@Inject('MemberService') private memberClient: ClientGrpc) {}

  onModuleInit() {
    this.memberService = withGrpcDeadline(
      this.memberClient.getService<MemberServiceClient>('MemberService'),
    );
  }

  async createMember(
    organizationId: string,
    accountId: string,
    roleId: string,
  ): Promise<CreateMemberResponse> {
    const response = this.memberService.createMember({
      organizationId,
      accountId,
      roleId,
    });
    const result = await parseGRPCResponse<CreateMemberResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getMemberServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async getMember(id: string): Promise<GetMemberResponse> {
    const response = this.memberService.getMember({ id });
    const result = await parseGRPCResponse<GetMemberResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getMemberServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async listMembersByOrgId(
    organizationId: string,
  ): Promise<ListMembersByOrgIdResponse> {
    const response = this.memberService.listMembersByOrgId({
      organizationId,
    });
    const result =
      await parseGRPCResponse<ListMembersByOrgIdResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getMemberServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async updateMember(
    id: string,
    roleId: string,
    organizationId: string,
  ): Promise<UpdateMemberResponse> {
    const response = this.memberService.updateMember({
      id,
      roleId,
      organizationId,
    });
    const result = await parseGRPCResponse<UpdateMemberResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getMemberServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  async deleteMember(
    id: string,
    organizationId: string,
  ): Promise<DeleteMemberResponse> {
    const response = this.memberService.deleteMember({ id, organizationId });
    const result = await parseGRPCResponse<DeleteMemberResponse>(response);
    if (result.success) {
      return result;
    }
    if (result.error) getMemberServiceError(result.error);
    throw new BadGatewayException('Unrecognized error!');
  }
}
