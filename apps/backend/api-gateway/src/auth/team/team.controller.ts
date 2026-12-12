import {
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
import { Throttle } from '@nestjs/throttler';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { OrganizationService } from '../organization/organization.service';
import { TeamServiceErrorCode } from '@proto/auth/team.pb';
import {
  CreateTeamRequestDto,
  CreateTeamResponseDto,
  DeleteTeamResponseDto,
  GetTeamResponseDto,
  ListTeamsByOrgIdResponseDto,
  UpdateTeamRequestBodyDto,
  UpdateTeamResponseDto,
} from './dto';
import { TeamService } from './team.service';
import { getTeamServiceError } from './team.helper';

/**
 * REST controller for the Team sub-resource.
 *
 * No try/catch around service calls: services throw NestJS HttpException
 * via getTeamServiceError() helper, and AllExceptionsFilter handles the
 * HTTP response with the correct status code.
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
  constructor(
    private readonly teamService: TeamService,
    private readonly organizationService: OrganizationService,
  ) {}

  /**
   * Create a new team within an organization.
   *
   * Asserts `OrgChangeRoles` against the body organization.
   */
  @Post()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Create a new team',
    description: 'Creates a team within an organization.',
  })
  @ApiCreatedResponse({
    description: 'Team created',
    type: CreateTeamResponseDto,
  })
  async createTeam(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Body() body: CreateTeamRequestDto,
  ): Promise<CreateTeamResponseDto> {
    await assertPermission(
      this.organizationService,
      user.accountId,
      body.organizationId,
      'OrgChangeRoles',
    );
    const response = await this.teamService.createTeam(
      body.organizationId,
      body.name,
      body.slug ?? '',
      body.isPublic ?? false,
      user.accountId,
    );
    if (response.success) return { success: response.success };
    throw getTeamServiceError(
      response.error ?? { code: TeamServiceErrorCode.TEAM_UNRECOGNIZED },
    );
  }

  /**
   * Get a team by id. Public -- no authentication required.
   */
  @Get(':id')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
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
    const { success, error } = await this.teamService.getTeam(id);
    if (success) return { success };
    throw getTeamServiceError(
      error ?? { code: TeamServiceErrorCode.TEAM_UNRECOGNIZED },
    );
  }

  /**
   * List teams for an organization.
   */
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({
    summary: 'List teams for an organization',
    description: 'Returns all teams belonging to the given organizationId.',
  })
  @ApiOkResponse({
    description: 'Teams listed for organization',
    type: ListTeamsByOrgIdResponseDto,
  })
  async listTeamsByOrgId(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Query('organizationId') organizationId: string,
  ): Promise<ListTeamsByOrgIdResponseDto> {
    const response = await this.teamService.listTeamsByOrgId(organizationId);
    if (response.success) return { success: response.success };
    throw getTeamServiceError(
      response.error ?? { code: TeamServiceErrorCode.TEAM_UNRECOGNIZED },
    );
  }

  /**
   * Update a team's name, slug and/or isPublic flag.
   */
  @Patch(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: "Update a team's name, slug and/or isPublic flag",
    description: 'Patches any subset of the editable team fields.',
  })
  @ApiOkResponse({
    description: 'Team updated',
    type: UpdateTeamResponseDto,
  })
  async updateTeam(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
    @Body() body: UpdateTeamRequestBodyDto,
  ): Promise<UpdateTeamResponseDto> {
    const { success } = await this.teamService.getTeam(id);
    const organizationId = success?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgChangeRoles',
    );
    const response = await this.teamService.updateTeam(
      id,
      body.name ?? '',
      body.slug,
      body.isPublic,
      organizationId,
    );
    if (response.success) return { success: response.success };
    throw getTeamServiceError(
      response.error ?? { code: TeamServiceErrorCode.TEAM_UNRECOGNIZED },
    );
  }

  /**
   * Delete a team by id.
   */
  @Delete(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Delete a team by id',
    description: 'Hard-deletes the team entity.',
  })
  @ApiOkResponse({
    description: 'Team deleted',
    type: DeleteTeamResponseDto,
  })
  async deleteTeam(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<DeleteTeamResponseDto> {
    const { success } = await this.teamService.getTeam(id);
    const organizationId = success?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgChangeRoles',
    );
    const response = await this.teamService.deleteTeam(id, organizationId);
    if (response.success) return { success: response.success };
    throw getTeamServiceError(
      response.error ?? { code: TeamServiceErrorCode.TEAM_UNRECOGNIZED },
    );
  }
}
