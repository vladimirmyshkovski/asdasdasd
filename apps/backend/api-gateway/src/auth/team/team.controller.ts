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
  CreateTeamRequestDto,
  CreateTeamResponseDto,
  DeleteTeamResponseDto,
  GetTeamResponseDto,
  ListTeamsByOrgIdResponseDto,
  UpdateTeamRequestDto,
  UpdateTeamResponseDto,
} from './dto';
import { TeamServiceErrorCode } from '@proto/auth/team.pb';
import { TeamService } from './team.service';
import { getTeamServiceError } from './team.helper';

/**
 * REST controller for the Team sub-resource.
 *
 * Follows the `customrole.controller.ts` REST pattern, paired with a
 * per-service `team.helper.ts` that maps gRPC error codes to NestJS
 * HTTP exceptions.
 *
 * Most routes are API-key-guarded via the class-level `@UseGuards(ApiKeyGuard)`.
 * `getTeam` is intentionally `@Public()` -- team metadata is referenced
 * by id from non-authenticated contexts.
 */
@Controller('auth/teams')
@ApiTags('auth/teams')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  /**
   * Create a new team within an organization.
   */
  @Post()
  @ApiCreatedResponse({
    description: 'Team created',
    type: CreateTeamResponseDto,
  })
  async createTeam(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Body() body: Omit<CreateTeamRequestDto, 'authToken'>,
  ): Promise<CreateTeamResponseDto> {
    try {
      const { success, error } = await this.teamService.createTeam(
        body.organizationId,
        body.name,
        body.slug ?? '',
        body.isPublic ?? false,
        user.accountId,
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
    type: GetTeamResponseDto,
  })
  async getTeam(@Param('id') id: string): Promise<GetTeamResponseDto> {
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
    type: ListTeamsByOrgIdResponseDto,
  })
  async listTeamsByOrgId(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Query('organizationId') organizationId: string,
  ): Promise<ListTeamsByOrgIdResponseDto> {
    try {
      const { success, error } = await this.teamService.listTeamsByOrgId(
        organizationId,
        user.accountId,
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
    type: UpdateTeamResponseDto,
  })
  async updateTeam(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Param('id') id: string,
    @Body() body: Omit<UpdateTeamRequestDto, 'id' | 'authToken'>,
  ): Promise<UpdateTeamResponseDto> {
    try {
      const { success, error } = await this.teamService.updateTeam(
        id,
        body.name ?? '',
        user.accountId,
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
    type: DeleteTeamResponseDto,
  })
  async deleteTeam(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Param('id') id: string,
  ): Promise<DeleteTeamResponseDto> {
    try {
      const { success, error } = await this.teamService.deleteTeam(
        id,
        user.accountId,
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
