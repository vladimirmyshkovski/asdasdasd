import {
  BadGatewayException,
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt.guard';
import { JwtUser, Public } from '../decorators/jwt.decorator';
import {
  AcceptInvitationRequest,
  CreateInvitationRequest,
  InvitationServiceErrorCode,
} from '@proto/auth/invitation.pb';
import { InvitationService } from './invitation.service';
import { getInvitationServiceError } from './invitation.helper';

@Controller('auth/invitations')
@ApiTags('auth/invitations')
@UseGuards(JwtAuthGuard)
export class InvitationController {
  constructor(private readonly invitationService: InvitationService) {}

  /**
   * Create invitation
   */
  @Post()
  @ApiCreatedResponse({
    description: 'Create invitation',
  })
  async createInvitation(
    @Body() body: Omit<CreateInvitationRequest, 'authToken'>,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    try {
      const { organizationId, email, roleId } = body;
      const { success, error } = await this.invitationService.createInvitation(
        organizationId,
        email,
        roleId,
        user.token,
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
  })
  async getInvitationByToken(@Param('token') token: string): Promise<unknown> {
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
  })
  async getInvitation(@Param('id') id: string): Promise<unknown> {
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
  })
  async listInvitationsByOrgId(
    @Query('organizationId') organizationId: string,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    try {
      const { success, error } =
        await this.invitationService.listInvitationsByOrgId(
          organizationId,
          user.token,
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
  @ApiOkResponse({
    description: 'Accept invitation',
  })
  async acceptInvitation(
    @Body() body: Omit<AcceptInvitationRequest, 'authToken'>,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    try {
      const { token } = body;
      const { success, error } = await this.invitationService.acceptInvitation(
        token,
        user.token,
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
  })
  async revokeInvitation(
    @Param('id') id: string,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    try {
      const { success, error } = await this.invitationService.revokeInvitation(
        id,
        user.token,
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
