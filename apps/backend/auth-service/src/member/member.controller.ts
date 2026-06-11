import { Controller } from '@nestjs/common';
import {
  MemberServiceController,
  MemberServiceControllerMethods,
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
import { MemberService } from './member.service';

@Controller()
@MemberServiceControllerMethods()
export class MemberController implements MemberServiceController {
  constructor(private readonly memberService: MemberService) {}

  async createMember(
    request: CreateMemberRequest,
  ): Promise<CreateMemberResponse> {
    return this.memberService.createMember(request);
  }

  async getMember(request: GetMemberRequest): Promise<GetMemberResponse> {
    return this.memberService.getMember(request);
  }

  async listMembersByOrgId(
    request: ListMembersByOrgIdRequest,
  ): Promise<ListMembersByOrgIdResponse> {
    return this.memberService.listMembersByOrgId(request);
  }

  async updateMember(
    request: UpdateMemberRequest,
  ): Promise<UpdateMemberResponse> {
    return this.memberService.updateMember(request);
  }

  async deleteMember(
    request: DeleteMemberRequest,
  ): Promise<DeleteMemberResponse> {
    return this.memberService.deleteMember(request);
  }
}
