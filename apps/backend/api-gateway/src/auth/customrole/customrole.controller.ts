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
  CreateCustomRoleRequest,
  CreateCustomRoleResponse,
  DeleteCustomRoleResponse,
  GetCustomRoleResponse,
  ListCustomRolesByOrgIdResponse,
  UpdateCustomRoleRequest,
  UpdateCustomRoleResponse,
} from '@proto/auth/customrole.pb';
import { CustomRoleService } from './customrole.service';
import { getCustomRoleServiceError } from './customrole.helper';

/**
 * REST controller for the CustomRole sub-resource.
 *
 * Follows the `publication.controller.ts` REST pattern, paired with a
 * per-service `customrole.helper.ts` that maps gRPC error codes to
 * NestJS HTTP exceptions.
 *
 * Most routes are JWT-guarded via the class-level `@UseGuards(JwtAuthGuard)`.
 * `getCustomRole` is intentionally `@Public()` -- custom roles are referenced
 * by id from non-authenticated contexts (e.g. invitation acceptance flows).
 */
@Controller('auth/customroles')
@ApiTags('auth/customroles')
@UseGuards(JwtAuthGuard)
export class CustomRoleController {
  constructor(private readonly customRoleService: CustomRoleService) {}

  /**
   * Create a new custom role in an organization.
   */
  @Post()
  @ApiCreatedResponse({
    description: 'Custom role created',
  })
  async createCustomRole(
    @JwtUser() user: { token: string; account: string },
    @Body() body: Omit<CreateCustomRoleRequest, 'authToken'>,
  ): Promise<CreateCustomRoleResponse> {
    const { success, error } = await this.customRoleService.createCustomRole(
      body.organizationId,
      body.name,
      body.permissions ?? [],
      user.token,
    );
    if (success) return { success };
    if (error) throw getCustomRoleServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Get a custom role by id. Public -- no authentication required.
   */
  @Get(':id')
  @Public()
  @ApiOkResponse({
    description: 'Custom role retrieved by id',
  })
  async getCustomRole(@Param('id') id: string): Promise<GetCustomRoleResponse> {
    const { success, error } = await this.customRoleService.getCustomRole(id);
    if (success) return { success };
    if (error) throw getCustomRoleServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * List custom roles for an organization.
   */
  @Get()
  @ApiOkResponse({
    description: 'Custom roles listed for organization',
  })
  async listCustomRolesByOrgId(
    @JwtUser() user: { token: string; account: string },
    @Query('organizationId') organizationId: string,
  ): Promise<ListCustomRolesByOrgIdResponse> {
    const { success, error } =
      await this.customRoleService.listCustomRolesByOrgId(
        organizationId,
        user.token,
      );
    if (success) return { success };
    if (error) throw getCustomRoleServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Update a custom role's name and/or permissions.
   */
  @Patch(':id')
  @ApiOkResponse({
    description: 'Custom role updated',
  })
  async updateCustomRole(
    @JwtUser() user: { token: string; account: string },
    @Param('id') id: string,
    @Body() body: Omit<UpdateCustomRoleRequest, 'id' | 'authToken'>,
  ): Promise<UpdateCustomRoleResponse> {
    const { success, error } = await this.customRoleService.updateCustomRole(
      id,
      body.name ?? '',
      user.token,
      body.permissions,
    );
    if (success) return { success };
    if (error) throw getCustomRoleServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Delete a custom role by id.
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Custom role deleted',
  })
  async deleteCustomRole(
    @JwtUser() user: { token: string; account: string },
    @Param('id') id: string,
  ): Promise<DeleteCustomRoleResponse> {
    const { success, error } = await this.customRoleService.deleteCustomRole(
      id,
      user.token,
    );
    if (success) return { success };
    if (error) throw getCustomRoleServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }
}
