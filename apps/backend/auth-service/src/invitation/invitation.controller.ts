import { Controller } from '@nestjs/common';
import {
  InvitationServiceController,
  InvitationServiceControllerMethods,
  CreateInvitationRequest,
  CreateInvitationResponse,
  GetInvitationRequest,
  GetInvitationResponse,
  GetInvitationByTokenRequest,
  GetInvitationByTokenResponse,
  ListInvitationsByOrgIdRequest,
  ListInvitationsByOrgIdResponse,
  AcceptInvitationRequest,
  AcceptInvitationResponse,
  RevokeInvitationRequest,
  RevokeInvitationResponse,
} from '@kvads/proto/src/target/auth/invitation.pb';
import { InvitationService } from './invitation.service';

@Controller()
@InvitationServiceControllerMethods()
export class InvitationController implements InvitationServiceController {
  constructor(private readonly invitationService: InvitationService) {}

  async createInvitation(
    request: CreateInvitationRequest,
  ): Promise<CreateInvitationResponse> {
    return this.invitationService.createInvitation(request);
  }

  async getInvitation(
    request: GetInvitationRequest,
  ): Promise<GetInvitationResponse> {
    return this.invitationService.getInvitation(request);
  }

  async getInvitationByToken(
    request: GetInvitationByTokenRequest,
  ): Promise<GetInvitationByTokenResponse> {
    return this.invitationService.getInvitationByToken(request);
  }

  async listInvitationsByOrgId(
    request: ListInvitationsByOrgIdRequest,
  ): Promise<ListInvitationsByOrgIdResponse> {
    return this.invitationService.listInvitationsByOrgId(request);
  }

  async acceptInvitation(
    request: AcceptInvitationRequest,
  ): Promise<AcceptInvitationResponse> {
    return this.invitationService.acceptInvitation(request);
  }

  async revokeInvitation(
    request: RevokeInvitationRequest,
  ): Promise<RevokeInvitationResponse> {
    return this.invitationService.revokeInvitation(request);
  }
}
