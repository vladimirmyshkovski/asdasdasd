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
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';
import {
  CheckPermissionRequestDto,
  CheckPermissionResponseDto,
  CreateOrganizationRequestDto,
  CreateOrganizationResponseDto,
  DeleteOrganizationResponseDto,
  GetOrganizationResponseDto,
  LeaveOrganizationResponseDto,
  ListOrganizationsResponseDto,
  SoftDeleteOrganizationResponseDto,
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
 * All routes are API-key-guarded via the class-level `@UseGuards(ApiKeyGuard)`.
 */
@Controller('auth/organizations')
@ApiTags('auth/organizations')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  /**
   * Create a new organization.
   * `accountId` is injected from the API key context (hidden from Swagger).
   */
  @Post()
  @ApiOperation({
    summary: 'Create a new organization',
    description:
      'accountId is injected from the API-key context (ApiKeyUser ' +
      'decorator) and not accepted from the request body.',
  })
  @ApiCreatedResponse({
    description: 'Organization created',
  })
  async createOrganization(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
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
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      const grpcCode = (err as { code?: OrganizationServiceErrorCode }).code;
      throw getOrganizationServiceError({
        code: grpcCode ?? OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Check permission — implemented as POST because the input is a
   * structured body (accountId + organizationId + permission) and the
   * operation is a non-cacheable read that may produce variable
   * results based on current membership state.
   *
   * Declared BEFORE `:id` route so the literal path takes precedence.
   */
  @Post('check-permission')
  @ApiOperation({
    summary: 'Check whether an account has a permission',
    description:
      'Implemented as POST because the input is a structured body ' +
      '(accountId + organizationId + permission) and the operation ' +
      'is a non-cacheable read.',
  })
  @ApiCreatedResponse({
    description: 'Check whether an account has a permission in an organization',
    type: CheckPermissionResponseDto,
  })
  async checkPermission(
    @Body() body: CheckPermissionRequestDto,
  ): Promise<CheckPermissionResponseDto> {
    try {
      const { success, error } =
        await this.organizationService.checkPermission(body);
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: 'Get an organization by id',
    description: 'Returns full organization details.',
  })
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
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: 'List organizations for an account',
    description:
      'Returns all organizations the given accountId is a member of.',
  })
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
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: "Update an organization's name and/or description",
    description: 'Patches any subset of editable fields.',
  })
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
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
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
  @ApiOperation({
    summary: 'Delete an organization by id',
    description: 'Hard-deletes the organization entity.',
  })
  @ApiOkResponse({
    description: 'Organization deleted',
    type: DeleteOrganizationResponseDto,
  })
  async deleteOrganization(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<DeleteOrganizationResponseDto> {
    try {
      const { success, error } =
        await this.organizationService.deleteOrganization({
          id,
        });
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Soft-delete an organization by id.
   * Safer than hard delete — Organization.isDeleted flag, recoverable.
   */
  @Post(':id/soft-delete')
  @ApiOperation({
    summary: 'Soft-delete an organization',
    description:
      'Marks the organization as deleted (isDeleted=true, deletedAt=now). ' +
      'Safer than hard delete; the org is hidden from listings but recoverable.',
  })
  @ApiOkResponse({
    description: 'Organization soft-deleted',
    type: SoftDeleteOrganizationResponseDto,
  })
  async softDeleteOrganization(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<SoftDeleteOrganizationResponseDto> {
    try {
      const { success, error } =
        await this.organizationService.softDeleteOrganization({
          organizationId: id,
          accountId: user.accountId,
        });
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }

  /**
   * Leave an organization.
   * - If the account is Owner + sole Member → org is soft-deleted.
   * - If Owner + other Members → 422 (Transfer ownership first).
   * - If regular Member → Member link removed.
   */
  @Post(':id/leave')
  @ApiOperation({
    summary: 'Leave an organization',
    description:
      'Removes the calling account from the organization. ' +
      'Owner with other active Members must transfer ownership first (422).',
  })
  @ApiOkResponse({
    description: 'Left the organization',
    type: LeaveOrganizationResponseDto,
  })
  async leaveOrganization(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<LeaveOrganizationResponseDto> {
    try {
      const { success, error } =
        await this.organizationService.leaveOrganization({
          organizationId: id,
          accountId: user.accountId,
        });
      if (success) return { success };
      if (error) throw getOrganizationServiceError(error);
      throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw getOrganizationServiceError({
        code: OrganizationServiceErrorCode.UNRECOGNIZED,
        message: err instanceof Error ? err.message : undefined,
      });
    }
  }
}
