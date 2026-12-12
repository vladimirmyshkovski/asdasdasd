import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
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
import { Throttle } from '@nestjs/throttler';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { JwtUser } from '@auth/decorators/jwt.decorator';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { PermissionGuard } from '@auth/guards/permission.guard';
import { RequirePermission } from '@auth/decorators/require-permission.decorator';
import { OrganizationService } from '../organization/organization.service';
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
export class InvitationController {
  constructor(
    private readonly invitationService: InvitationService,
    private readonly organizationService: OrganizationService,
  ) {}

  /**
   * Create invitation
   *
   * Asserts `OrgInvite` against the body organization.
   */
  @Post()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @UseGuards(ApiKeyGuard)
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
    @ApiKeyUser() user: ApiKeyUserPayload,
  ): Promise<CreateInvitationResponseDto> {
    const { organizationId, email, roleId } = body;
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgInvite',
    );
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
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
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
   * Get an invitation by id. Requires an API key bound to the invitation
   * organization; the public flow uses `by-token/:token` instead.
   */
  @Get(':id')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @UseGuards(ApiKeyGuard)
  @ApiOperation({
    summary: 'Get an invitation by id',
    description:
      'Requires an API key bound to the invitation organization. The ' +
      'pre-auth acceptance flow uses `by-token/:token`.',
  })
  @ApiOkResponse({
    description: 'Get invitation by id',
    type: GetInvitationResponseDto,
  })
  async getInvitation(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<GetInvitationResponseDto> {
    const { success, error } = await this.invitationService.getInvitation(id);
    // 404, not 403: do not confirm that a foreign invitation id exists.
    if (success && success.organizationId !== user.organizationId) {
      throw new NotFoundException('Invitation not found');
    }
    if (success) return { success };
    throw getInvitationServiceError(
      error ?? { code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED },
    );
  }

  /**
   * List invitations by organization id
   */
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @UseGuards(ApiKeyGuard)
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
   * Accept an invitation by token.
   *
   * The invitee is not a member yet, so this route is JWT-authenticated
   * instead of org-permissioned: the emailed token is the proof. The
   * accepted invitation inserts a Member with the invited role.
   */
  @Post('accept')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Accept an invitation by token',
    description:
      'Token-based acceptance: validates the token, inserts the caller ' +
      'as a member with the invited role, and marks the invitation accepted.',
  })
  @ApiOkResponse({
    description: 'Accept invitation',
    type: AcceptInvitationResponseDto,
  })
  async acceptInvitation(
    @Body() body: AcceptInvitationRequestDto,
    @JwtUser() user: JwtUserPayload,
  ): Promise<AcceptInvitationResponseDto> {
    const { token } = body;
    const response = await this.invitationService.acceptInvitation(
      token,
      user.account,
    );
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
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(ApiKeyGuard, PermissionGuard)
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
    @ApiKeyUser() user: ApiKeyUserPayload,
  ): Promise<RevokeInvitationResponseDto> {
    const { success } = await this.invitationService.getInvitation(id);
    const organizationId = success?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgInvite',
    );
    const response = await this.invitationService.revokeInvitation(
      id,
      organizationId,
    );
    if (response.success) return { success: response.success };
    throw getInvitationServiceError(
      response.error ?? {
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
      },
    );
  }
}
