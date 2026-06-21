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
  CreateCustomRoleRequestDto,
  CreateCustomRoleResponseDto,
  DeleteCustomRoleResponseDto,
  GetCustomRoleResponseDto,
  ListCustomRolesByOrgIdResponseDto,
  UpdateCustomRoleRequestDto,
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
  constructor(private readonly customRoleService: CustomRoleService) {}

  /**
   * Create a new custom role in an organization.
   */
  @Post()
  @ApiCreatedResponse({
    description: 'Custom role created',
    type: CreateCustomRoleResponseDto,
  })
  async createCustomRole(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Body() body: CreateCustomRoleRequestDto,
  ): Promise<CreateCustomRoleResponseDto> {
    const response = await this.customRoleService.createCustomRole(
      body.organizationId,
      body.name,
      body.permissions ?? [],
    );
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Get a custom role by id. Public -- no authentication required.
   */
  @Get(':id')
  @Public()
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
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * List custom roles for an organization.
   */
  @Get()
  @ApiOkResponse({
    description: 'Custom roles listed for organization',
    type: ListCustomRolesByOrgIdResponseDto,
  })
  async listCustomRolesByOrgId(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Query('organizationId') organizationId: string,
  ): Promise<ListCustomRolesByOrgIdResponseDto> {
    const response =
      await this.customRoleService.listCustomRolesByOrgId(organizationId);
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Update a custom role's name and/or permissions.
   */
  @Patch(':id')
  @ApiOkResponse({
    description: 'Custom role updated',
    type: UpdateCustomRoleResponseDto,
  })
  async updateCustomRole(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Param('id') id: string,
    @Body() body: Omit<UpdateCustomRoleRequestDto, 'id'>,
  ): Promise<UpdateCustomRoleResponseDto> {
    const response = await this.customRoleService.updateCustomRole(
      id,
      body.name ?? '',
      body.permissions,
    );
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Delete a custom role by id.
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Custom role deleted',
    type: DeleteCustomRoleResponseDto,
  })
  async deleteCustomRole(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Param('id') id: string,
  ): Promise<DeleteCustomRoleResponseDto> {
    const response = await this.customRoleService.deleteCustomRole(id);
    if (response.success) return { success: response.success };
    if (response.error) throw getCustomRoleServiceError(response.error);
    throw new BadGatewayException('Unrecognized error!');
  }
}
