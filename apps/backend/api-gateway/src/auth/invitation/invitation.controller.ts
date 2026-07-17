import {
  BadGatewayException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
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
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';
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
import { InvitationServiceErrorCode } from '@proto/auth/invitation.pb';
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
    @ApiKeyUser()
    _user: ApiKeyUserPayload,
  ): Promise<CreateInvitationResponseDto> {
    try {
      const { organizationId, email, roleId } = body;
      const response = await this.invitationService.createInvitation(
        organizationId,
        email,
        roleId,
      );
      if (response.success) return { success: response.success };
      if (response.error) throw getInvitationServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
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
    try {
      const { success, error } =
        await this.invitationService.getInvitationByToken(token);
      if (success) return { success };
      if (error) throw getInvitationServiceError(error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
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
    try {
      const { success, error } = await this.invitationService.getInvitation(id);
      if (success) return { success };
      if (error) throw getInvitationServiceError(error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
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
    @ApiKeyUser()
    _user: ApiKeyUserPayload,
  ): Promise<ListInvitationsByOrgIdResponseDto> {
    try {
      const response =
        await this.invitationService.listInvitationsByOrgId(organizationId);
      if (response.success) return { success: response.success };
      if (response.error) throw getInvitationServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Accept invitation
   */
  @Post('accept')
  @HttpCode(200)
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
    @ApiKeyUser()
    _user: ApiKeyUserPayload,
  ): Promise<AcceptInvitationResponseDto> {
    try {
      const { token } = body;
      const response = await this.invitationService.acceptInvitation(token);
      if (response.success) return { success: response.success };
      if (response.error) throw getInvitationServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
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
    @ApiKeyUser()
    _user: ApiKeyUserPayload,
  ): Promise<RevokeInvitationResponseDto> {
    try {
      const response = await this.invitationService.revokeInvitation(id);
      if (response.success) return { success: response.success };
      if (response.error) throw getInvitationServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }
}
