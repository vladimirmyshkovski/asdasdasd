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
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt.guard';
import { JwtUser } from '../decorators/jwt.decorator';
import {
  CheckPermissionResponse,
  DeleteOrganizationResponse,
  GetOrganizationResponse,
  ListOrganizationsResponse,
  OrganizationServiceErrorCode,
  UpdateOrganizationRequest,
  UpdateOrganizationResponse,
} from '@proto/auth/organization.pb';
import { OrganizationService } from './organization.service';
import { getOrganizationServiceError } from './organization.helper';
import {
  CreateOrganizationRequestDto,
  CreateOrganizationResponseDto,
} from './dto/createOrganization.dto';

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
@UseGuards(JwtAuthGuard)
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
    @JwtUser() user: { token: string; account: string },
    @Body() body: Omit<CreateOrganizationRequestDto, 'accountId'>,
  ): Promise<CreateOrganizationResponseDto> {
    try {
      const { name, description } = body;
      const { success, error } =
        await this.organizationService.createOrganization({
          name: name ?? '',
          description: description ?? '',
          accountId: user.account,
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
  })
  async checkPermission(
    @Query('accountId') accountId: string,
    @Query('organizationId') organizationId: string,
    @Query('permission') permission: string,
  ): Promise<CheckPermissionResponse> {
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
  })
  async getOrganization(
    @Param('id') id: string,
  ): Promise<GetOrganizationResponse> {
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
  })
  async listOrganizations(
    @Query('accountId') accountId: string,
  ): Promise<ListOrganizationsResponse> {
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
  })
  async updateOrganization(
    @Param('id') id: string,
    @Body() body: Omit<UpdateOrganizationRequest, 'id'>,
  ): Promise<UpdateOrganizationResponse> {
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
  })
  async deleteOrganization(
    @JwtUser() user: { token: string; account: string },
    @Param('id') id: string,
  ): Promise<DeleteOrganizationResponse> {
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
