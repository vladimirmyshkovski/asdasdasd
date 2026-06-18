import {
  BadGatewayException,
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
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
import { ApiKeyGuard } from '../guards/apikey.guard';
import { JwtUser } from '../decorators/jwt.decorator';
import { ApiKeyUser } from '../decorators/apikey.decorator';
import {
  CheckPermissionResponseDto,
  CreateOrganizationRequestDto,
  CreateOrganizationResponseDto,
  DeleteOrganizationResponseDto,
  GetOrganizationResponseDto,
  ListOrganizationsResponseDto,
  UpdateOrganizationRequestDto,
  UpdateOrganizationResponseDto,
} from './dto';
import { OrganizationServiceErrorCode } from '@proto/auth/organization.pb';
import { OrganizationService } from './organization.service';
import { getOrganizationServiceError } from './organization.helper';

/**
 * REST controller for the Organization sub-resource.
 *
 * Follows the Pattern B try/catch convention: the service may throw
 * on transport / unexpected errors, so each handler wraps the call
 * in try/catch and routes known error codes through
 * `getOrganizationServiceError`.
 *
 * All routes are JWT-guarded via the class-level `@UseGuards(JwtAuthGuard)`.
 */
@Controller('auth/organizations')
@ApiTags('auth/organizations')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  /**
   * Create a new organization.
   * `accountId` is injected from the JWT payload (hidden from Swagger).
   */
  @Post()
  @ApiCreatedResponse({
    description: 'Organization created',
  })
  async createOrganization(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Body() body: Omit<CreateOrganizationRequestDto, 'accountId'>,
  ): Promise<CreateOrganizationResponseDto> {
    try {
      const { name, description } = body;
      const { success, error } =
        await this.organizationService.createOrganization({
          name: name ?? '',
          description: description ?? '',
          accountId: user.accountId,
        });
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Check permission — must be declared BEFORE `:id` route so the
   * literal path takes precedence over the param route.
   */
  @Get('check-permission')
  @ApiOkResponse({
    description: 'Check whether an account has a permission in an organization',
    type: CheckPermissionResponseDto,
  })
  async checkPermission(
    @Query('accountId') accountId: string,
    @Query('organizationId') organizationId: string,
    @Query('permission') permission: string,
  ): Promise<CheckPermissionResponseDto> {
    try {
      const { success, error } = await this.organizationService.checkPermission(
        { accountId, organizationId, permission },
      );
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Get an organization by id.
   */
  @Get(':id')
  @ApiOkResponse({
    description: 'Organization retrieved by id',
    type: GetOrganizationResponseDto,
  })
  async getOrganization(
    @Param('id') id: string,
  ): Promise<GetOrganizationResponseDto> {
    try {
      const { success, error } = await this.organizationService.getOrganization(
        { id },
      );
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * List organizations for an account.
   */
  @Get()
  @ApiOkResponse({
    description: 'Organizations listed for account',
    type: ListOrganizationsResponseDto,
  })
  async listOrganizations(
    @Query('accountId') accountId: string,
  ): Promise<ListOrganizationsResponseDto> {
    try {
      const { success, error } =
        await this.organizationService.listOrganizations({ accountId });
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Update an organization's name and/or description.
   */
  @Patch(':id')
  @ApiOkResponse({
    description: 'Organization updated',
    type: UpdateOrganizationResponseDto,
  })
  async updateOrganization(
    @Param('id') id: string,
    @Body() body: Omit<UpdateOrganizationRequestDto, 'id'>,
  ): Promise<UpdateOrganizationResponseDto> {
    try {
      const { success, error } =
        await this.organizationService.updateOrganization({
          id,
          name: body.name ?? '',
          description: body.description ?? '',
        });
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Delete an organization by id.
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Organization deleted',
    type: DeleteOrganizationResponseDto,
  })
  async deleteOrganization(
    @JwtUser() user: { token: string; account: string },
    @Param('id') id: string,
  ): Promise<DeleteOrganizationResponseDto> {
    try {
      const { success, error } =
        await this.organizationService.deleteOrganization({
          id,
          authToken: user.token,
        });
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }
}
