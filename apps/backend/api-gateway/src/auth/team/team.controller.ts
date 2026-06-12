import {
  BadGatewayException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, Public } from '../guards/jwt.guard';
import { JwtUser } from '../decorators/jwt.decorator';
import {
  CreateTeamRequest,
  CreateTeamResponse,
  DeleteTeamResponse,
  GetTeamResponse,
  ListTeamsByOrgIdResponse,
  TeamServiceErrorCode,
  UpdateTeamRequest,
  UpdateTeamResponse,
} from '@proto/auth/team.pb';
import { TeamService } from './team.service';
import { getTeamServiceError } from './team.helper';

/**
 * REST controller for the Team sub-resource.
 *
 * Follows the `customrole.controller.ts` REST pattern, paired with a
 * per-service `team.helper.ts` that maps gRPC error codes to NestJS
 * HTTP exceptions.
 *
 * Most routes are JWT-guarded via the class-level `@UseGuards(JwtAuthGuard)`.
 * `getTeam` is intentionally `@Public()` -- team metadata is referenced
 * by id from non-authenticated contexts.
 */
@Controller('auth/teams')
@ApiTags('auth/teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  /**
   * Create a new team within an organization.
   */
  @Post()
  @ApiCreatedResponse({
    description: 'Team created',
  })
  async createTeam(
    @JwtUser() user: { token: string; account: string },
    @Body() body: Omit<CreateTeamRequest, 'authToken'>,
  ): Promise<CreateTeamResponse> {
    try {
      const { success, error } = await this.teamService.createTeam(
        body.organizationId,
        body.name,
        body.slug ?? '',
        body.isPublic ?? false,
        user.token,
      );
      if (success) return { success };
      if (error) throw getTeamServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof BadGatewayException) throw err;
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Get a team by id. Public -- no authentication required.
   */
  @Get(':id')
  @Public()
  @ApiOkResponse({
    description: 'Team retrieved by id',
  })
  async getTeam(@Param('id') id: string): Promise<GetTeamResponse> {
    try {
      const { success, error } = await this.teamService.getTeam(id);
      if (success) return { success };
      if (error) throw getTeamServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof BadGatewayException) throw err;
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * List teams for an organization.
   */
  @Get()
  @ApiOkResponse({
    description: 'Teams listed for organization',
  })
  async listTeamsByOrgId(
    @JwtUser() user: { token: string; account: string },
    @Query('organizationId') organizationId: string,
  ): Promise<ListTeamsByOrgIdResponse> {
    try {
      const { success, error } = await this.teamService.listTeamsByOrgId(
        organizationId,
        user.token,
      );
      if (success) return { success };
      if (error) throw getTeamServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof BadGatewayException) throw err;
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Update a team's name, slug and/or isPublic flag.
   */
  @Patch(':id')
  @ApiOkResponse({
    description: 'Team updated',
  })
  async updateTeam(
    @JwtUser() user: { token: string; account: string },
    @Param('id') id: string,
    @Body() body: Omit<UpdateTeamRequest, 'id' | 'authToken'>,
  ): Promise<UpdateTeamResponse> {
    try {
      const { success, error } = await this.teamService.updateTeam(
        id,
        body.name ?? '',
        user.token,
        body.slug,
        body.isPublic,
      );
      if (success) return { success };
      if (error) throw getTeamServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof BadGatewayException) throw err;
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Delete a team by id.
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Team deleted',
  })
  async deleteTeam(
    @JwtUser() user: { token: string; account: string },
    @Param('id') id: string,
  ): Promise<DeleteTeamResponse> {
    try {
      const { success, error } = await this.teamService.deleteTeam(
        id,
        user.token,
      );
      if (success) return { success };
      if (error) throw getTeamServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof BadGatewayException) throw err;
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }
}
