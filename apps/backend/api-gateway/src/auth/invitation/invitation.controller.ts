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
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../guards/jwt.guard';
import { ApiKeyGuard } from '../guards/apikey.guard';
import { ApiKeyUser } from '../decorators/apikey.decorator';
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
  @ApiCreatedResponse({
    description: 'Create invitation',
    type: CreateInvitationResponseDto,
  })
  async createInvitation(
    @Body() body: Omit<CreateInvitationRequestDto, 'authToken'>,
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
  ): Promise<CreateInvitationResponseDto> {
    try {
      const { organizationId, email, roleId } = body;
      const { success, error } = await this.invitationService.createInvitation(
        organizationId,
        email,
        roleId,
        user.accountId,
      );
      if (success) return { success };
      if (error) throw getInvitationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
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
      throw new BadGatewayException('Unrecognized error!');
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
      throw new BadGatewayException('Unrecognized error!');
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
  @ApiOkResponse({
    description: 'List invitations by organization id',
    type: ListInvitationsByOrgIdResponseDto,
  })
  async listInvitationsByOrgId(
    @Query('organizationId') organizationId: string,
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
  ): Promise<ListInvitationsByOrgIdResponseDto> {
    try {
      const { success, error } =
        await this.invitationService.listInvitationsByOrgId(
          organizationId,
          user.accountId,
        );
      if (success) return { success };
      if (error) throw getInvitationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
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
  @ApiOkResponse({
    description: 'Accept invitation',
    type: AcceptInvitationResponseDto,
  })
  async acceptInvitation(
    @Body() body: Omit<AcceptInvitationRequestDto, 'authToken'>,
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
  ): Promise<AcceptInvitationResponseDto> {
    try {
      const { token } = body;
      const { success, error } = await this.invitationService.acceptInvitation(
        token,
        user.accountId,
      );
      if (success) return { success };
      if (error) throw getInvitationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Revoke invitation by id
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Revoke invitation by id',
    type: RevokeInvitationResponseDto,
  })
  async revokeInvitation(
    @Param('id') id: string,
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
  ): Promise<RevokeInvitationResponseDto> {
    try {
      const { success, error } = await this.invitationService.revokeInvitation(
        id,
        user.accountId,
      );
      if (success) return { success };
      if (error) throw getInvitationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getInvitationServiceError({
        code: InvitationServiceErrorCode.INVITATION_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }
}
