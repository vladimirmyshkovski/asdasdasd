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
import { Throttle } from '@nestjs/throttler';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { OrganizationService } from '../organization/organization.service';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { PermissionGuard } from '@auth/guards/permission.guard';
import { RequirePermission } from '@auth/decorators/require-permission.decorator';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';
import {
  CreateCustomRoleRequestDto,
  CreateCustomRoleResponseDto,
  DeleteCustomRoleResponseDto,
  GetCustomRoleResponseDto,
  ListCustomRolesByOrgIdResponseDto,
  UpdateCustomRoleRequestBodyDto,
  UpdateCustomRoleResponseDto,
} from './dto';
import { CustomRoleService } from './customrole.service';
import { getCustomRoleServiceError } from './customrole.helper';

/**
 * REST controller for the CustomRole sub-resource.
 *
 * Follows the `publication.controller.ts` REST pattern, paired with a
 * per-service `customrole.helper.ts` that maps gRPC error codes to
 * NestJS HTTP exceptions.
 *
 * Most routes are API-key-guarded via the class-level `@UseGuards(ApiKeyGuard)`.
 * `getCustomRole` is intentionally `@Public()` -- custom roles are referenced
 * by id from non-authenticated contexts (e.g. invitation acceptance flows).
 */
@Controller('auth/customroles')
@ApiTags('auth/customroles')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
export class CustomRoleController {
  constructor(
    private readonly customRoleService: CustomRoleService,
    private readonly organizationService: OrganizationService,
  ) {}

  /**
   * Create a new custom role.
   *
   * Asserts `OrgChangeRoles` against the body organization.
   */
  @Post()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Create a custom role',
    description:
      'Creates a role with a list of permissions within an organization.',
  })
  @ApiCreatedResponse({
    description: 'Custom role created',
    type: CreateCustomRoleResponseDto,
  })
  async createCustomRole(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Body() body: CreateCustomRoleRequestDto,
  ): Promise<CreateCustomRoleResponseDto> {
    await assertPermission(
      this.organizationService,
      user.accountId,
      body.organizationId,
      'OrgChangeRoles',
    );
    const response = await this.customRoleService.createCustomRole(
      body.organizationId,
      body.name,
      body.permissions ?? [],
    );
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * Get a custom role by id. Public -- no authentication required.
   */
  @Get(':id')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Public()
  @ApiOperation({
    summary: 'Get a custom role by id (public)',
    description: 'Unauthenticated lookup by id.',
  })
  @ApiOkResponse({
    description: 'Custom role retrieved by id',
    type: GetCustomRoleResponseDto,
  })
  async getCustomRole(
    @Param('id') id: string,
  ): Promise<GetCustomRoleResponseDto> {
    const response = await this.customRoleService.getCustomRole(id);
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * List custom roles for an organization.
   */
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({
    summary: 'List custom roles for an organization',
    description: 'Returns all roles belonging to the given organizationId.',
  })
  @ApiOkResponse({
    description: 'Custom roles listed for organization',
    type: ListCustomRolesByOrgIdResponseDto,
  })
  async listCustomRolesByOrgId(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Query('organizationId') organizationId: string,
  ): Promise<ListCustomRolesByOrgIdResponseDto> {
    const response =
      await this.customRoleService.listCustomRolesByOrgId(organizationId);
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * Update a custom role's name and/or permissions.
   *
   * Requires `OrgChangeRoles` permission.
   */
  @Patch(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(PermissionGuard)
  @RequirePermission('OrgChangeRoles')
  @ApiOperation({
    summary: "Update a custom role's name and/or permissions",
    description:
      "Requires `OrgChangeRoles` permission. Modifies the role's " +
      'name and permission list.',
  })
  @ApiOkResponse({
    description: 'Custom role updated',
    type: UpdateCustomRoleResponseDto,
  })
  async updateCustomRole(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
    @Body() body: UpdateCustomRoleRequestBodyDto,
  ): Promise<UpdateCustomRoleResponseDto> {
    const { success } = await this.customRoleService.getCustomRole(id);
    const organizationId = success?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgChangeRoles',
    );
    const response = await this.customRoleService.updateCustomRole(
      id,
      body.name ?? '',
      body.permissions,
      organizationId,
    );
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * Delete a custom role by id.
   *
   * Requires `OrgChangeRoles` permission.
   */
  @Delete(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(PermissionGuard)
  @RequirePermission('OrgChangeRoles')
  @ApiOperation({
    summary: 'Delete a custom role by id',
    description: 'Requires `OrgChangeRoles` permission.',
  })
  @ApiOkResponse({
    description: 'Custom role deleted',
    type: DeleteCustomRoleResponseDto,
  })
  async deleteCustomRole(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<DeleteCustomRoleResponseDto> {
    const { success } = await this.customRoleService.getCustomRole(id);
    const organizationId = success?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgChangeRoles',
    );
    const response = await this.customRoleService.deleteCustomRole(
      id,
      organizationId,
    );
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }
}
