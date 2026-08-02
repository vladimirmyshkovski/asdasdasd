import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '@auth/decorators';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { PermissionGuard } from '@auth/guards/permission.guard';
import { RequirePermission } from '@auth/decorators/require-permission.decorator';
import { InvitationServiceErrorCode } from '@proto/auth/invitation.pb';
import {
  AcceptInvitationRequestDto,
  AcceptInvitationResponseDto,
  CreateInvitationRequestDto,
  CreateInvitationResponseDto,
  GetInvitationByTokenResponseDto,
  GetInvitationResponseDto,
  ListInvitationsByOrgIdResponseDto,
  RevokeInvitationResponseDto,
} from './dto';
import { InvitationService } from './invitation.service';
import { getInvitationServiceError } from './invitation.helper';

@Controller('auth/invitations')
@ApiTags('auth/invitations')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
export class InvitationController {
  constructor(private readonly invitationService: InvitationService) {}

  /**
   * Create invitation
   */
  @Post()
  @ApiOperation({
    summary: 'Create an invitation',
    description:
      'Sends an invitation to an email to join the organization with the given role.',
  })
  @ApiCreatedResponse({
    description: 'Create invitation',
    type: CreateInvitationResponseDto,
  })
  async createInvitation(
    @Body() body: CreateInvitationRequestDto,
    @ApiKeyUser() _user: ApiKeyUserPayload,
  ): Promise<CreateInvitationResponseDto> {
    const { organizationId, email, roleId } = body;
    const response = await this.invitationService.createInvitation(
      organizationId,
      email,
      roleId,
    );
    if (response.success) return { success: response.success };
    throw getInvitationServiceError(
      response.error ?? {
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      },
    );
  }

  /**
   * Get invitation by token (public — no auth required)
   */
  @Get('by-token/:token')
  @Public()
  @ApiOperation({
    summary: 'Get an invitation by token (public)',
    description:
      'Token-based lookup used by the invitation-acceptance flow ' +
      'before the user is authenticated.',
  })
  @ApiOkResponse({
    description: 'Get invitation by token',
    type: GetInvitationByTokenResponseDto,
  })
  async getInvitationByToken(
    @Param('token') token: string,
  ): Promise<GetInvitationByTokenResponseDto> {
    const { success, error } =
      await this.invitationService.getInvitationByToken(token);
    if (success) return { success };
    throw getInvitationServiceError(
      error ?? { code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED },
    );
  }

  /**
   * Get invitation by id (public — no auth required)
   */
  @Get(':id')
  @Public()
  @ApiOperation({
    summary: 'Get an invitation by id (public)',
    description: 'Unauthenticated lookup by id.',
  })
  @ApiOkResponse({
    description: 'Get invitation by id',
    type: GetInvitationResponseDto,
  })
  async getInvitation(
    @Param('id') id: string,
  ): Promise<GetInvitationResponseDto> {
    const { success, error } = await this.invitationService.getInvitation(id);
    if (success) return { success };
    throw getInvitationServiceError(
      error ?? { code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED },
    );
  }

  /**
   * List invitations by organization id
   */
  @Get()
  @ApiOperation({
    summary: 'List invitations by organization id',
    description:
      'Returns all invitations belonging to the given organizationId.',
  })
  @ApiOkResponse({
    description: 'List invitations by organization id',
    type: ListInvitationsByOrgIdResponseDto,
  })
  async listInvitationsByOrgId(
    @Query('organizationId') organizationId: string,
    @ApiKeyUser() _user: ApiKeyUserPayload,
  ): Promise<ListInvitationsByOrgIdResponseDto> {
    const response =
      await this.invitationService.listInvitationsByOrgId(organizationId);
    if (response.success) return { success: response.success };
    throw getInvitationServiceError(
      response.error ?? {
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      },
    );
  }

  /**
   * Create invitation
   *
   * Requires `OrgInvite` permission — symmetric with revoking invitations.
   */
  @Post()
  @UseGuards(PermissionGuard)
  @RequirePermission('OrgInvite')
  @ApiOperation({
    summary: 'Accept an invitation by token',
    description:
      'Token-based acceptance: validates the token, marks the ' +
      'invitation accepted, and grants the user the assigned role.',
  })
  @ApiOkResponse({
    description: 'Accept invitation',
    type: AcceptInvitationResponseDto,
  })
  async acceptInvitation(
    @Body() body: AcceptInvitationRequestDto,
    @ApiKeyUser() _user: ApiKeyUserPayload,
  ): Promise<AcceptInvitationResponseDto> {
    const { token } = body;
    const response = await this.invitationService.acceptInvitation(token);
    if (response.success) return { success: response.success };
    throw getInvitationServiceError(
      response.error ?? {
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      },
    );
  }

  /**
   * Revoke invitation by id.
   *
   * Requires `OrgInvite` permission (same level that grants creating
   * invitations — symmetric for revocation).
   */
  @Delete(':id')
  @UseGuards(PermissionGuard)
  @RequirePermission('OrgInvite')
  @ApiOperation({
    summary: 'Revoke an invitation by id',
    description:
      'Requires `OrgInvite` permission — symmetric with creating ' +
      'invitations.',
  })
  @ApiOkResponse({
    description: 'Revoke invitation by id',
    type: RevokeInvitationResponseDto,
  })
  async revokeInvitation(
    @Param('id') id: string,
    @ApiKeyUser() _user: ApiKeyUserPayload,
  ): Promise<RevokeInvitationResponseDto> {
    const response = await this.invitationService.revokeInvitation(id);
    if (response.success) return { success: response.success };
    throw getInvitationServiceError(
      response.error ?? {
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      },
    );
  }
}
