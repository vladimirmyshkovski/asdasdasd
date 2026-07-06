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
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '@auth/decorators';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';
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
  @ApiOperation({
    summary: 'Create a new team',
    description: 'Creates a team within an organization.',
  })
  @ApiCreatedResponse({
    description: 'Team created',
    type: CreateTeamResponseDto,
  })
  async createTeam(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Body() body: CreateTeamRequestDto,
  ): Promise<CreateTeamResponseDto> {
    try {
      const response = await this.teamService.createTeam(
        body.organizationId,
        body.name,
        body.slug ?? '',
        body.isPublic ?? false,
      );
      if (response.success) return { success: response.success };
      if (response.error) throw getTeamServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: 'Get a team by id (public)',
    description:
      'Unauthenticated lookup by id — team metadata is referenced from outside auth flows.',
  })
  @ApiOkResponse({
    description: 'Team retrieved by id',
    type: GetTeamResponseDto,
  })
  async getTeam(@Param('id') id: string): Promise<GetTeamResponseDto> {
    try {
      const { success, error } = await this.teamService.getTeam(id);
      if (success) return { success };
      if (error) throw getTeamServiceError(error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: 'List teams for an organization',
    description: 'Returns all teams belonging to the given organizationId.',
  })
  @ApiOkResponse({
    description: 'Teams listed for organization',
    type: ListTeamsByOrgIdResponseDto,
  })
  async listTeamsByOrgId(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Query('organizationId') organizationId: string,
  ): Promise<ListTeamsByOrgIdResponseDto> {
    try {
      const response = await this.teamService.listTeamsByOrgId(organizationId);
      if (response.success) return { success: response.success };
      if (response.error) throw getTeamServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: "Update a team's name, slug and/or isPublic flag",
    description: 'Patches any subset of the editable team fields.',
  })
  @ApiOkResponse({
    description: 'Team updated',
    type: UpdateTeamResponseDto,
  })
  async updateTeam(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
    @Body() body: Omit<UpdateTeamRequestDto, 'id'>,
  ): Promise<UpdateTeamResponseDto> {
    try {
      const response = await this.teamService.updateTeam(
        id,
        body.name ?? '',
        body.slug,
        body.isPublic,
      );
      if (response.success) return { success: response.success };
      if (response.error) throw getTeamServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: 'Delete a team by id',
    description: 'Hard-deletes the team entity.',
  })
  @ApiOkResponse({
    description: 'Team deleted',
    type: DeleteTeamResponseDto,
  })
  async deleteTeam(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<DeleteTeamResponseDto> {
    try {
      const response = await this.teamService.deleteTeam(id);
      if (response.success) return { success: response.success };
      if (response.error) throw getTeamServiceError(response.error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof BadGatewayException) throw err;
      throw getTeamServiceError({
        code: TeamServiceErrorCode.TEAM_UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }
}
