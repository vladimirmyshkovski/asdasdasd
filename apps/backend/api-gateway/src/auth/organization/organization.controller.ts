import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { OrganizationServiceErrorCode } from '@proto/auth/organization.pb';
import {
  CheckPermissionRequestDto,
  CheckPermissionResponseDto,
  CreateOrganizationRequestBodyDto,
  CreateOrganizationResponseDto,
  DeleteOrganizationResponseDto,
  GetOrganizationResponseDto,
  LeaveOrganizationResponseDto,
  ListOrganizationsResponseDto,
  SoftDeleteOrganizationResponseDto,
  UpdateOrganizationRequestBodyDto,
  UpdateOrganizationResponseDto,
} from './dto';
import { OrganizationService } from './organization.service';
import { getOrganizationServiceError } from './organization.helper';

/**
 * REST controller for the Organization sub-resource.
 *
 * No try/catch around service calls: services throw NestJS HttpException
 * via getOrganizationServiceError() helpers, and AllExceptionsFilter
 * converts them to HTTP responses with proper status codes.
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
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Create a new organization',
    description:
      'accountId is injected from the API-key context (ApiKeyUser ' +
      'decorator) and not accepted from the request body.',
  })
  @ApiCreatedResponse({
    description: 'Organization created',
    type: CreateOrganizationResponseDto,
  })
  async createOrganization(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Body() body: CreateOrganizationRequestBodyDto,
  ): Promise<CreateOrganizationResponseDto> {
    const { name, description } = body;
    const { success, error } =
      await this.organizationService.createOrganization({
        name: name ?? '',
        description: description ?? '',
        accountId: user.accountId,
      });
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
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
  // Read-like oracle polled by the UI; keep it on the read budget.
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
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
    const { success, error } =
      await this.organizationService.checkPermission(body);
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
  }

  /**
   * Get an organization by id.
   */
  @Get(':id')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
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
    const { success, error } = await this.organizationService.getOrganization({
      id,
    });
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
  }

  /**
   * List organizations for an account.
   */
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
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
    @ApiKeyUser() user: ApiKeyUserPayload,
  ): Promise<ListOrganizationsResponseDto> {
    const { success, error } = await this.organizationService.listOrganizations(
      { accountId: user.accountId },
    );
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
  }

  /**
   * Update an organization's name and/or description.
   */
  @Patch(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: "Update an organization's name and/or description",
    description: 'Patches any subset of editable fields.',
  })
  @ApiOkResponse({
    description: 'Organization updated',
    type: UpdateOrganizationResponseDto,
  })
  async updateOrganization(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
    @Body() body: UpdateOrganizationRequestBodyDto,
  ): Promise<UpdateOrganizationResponseDto> {
    await assertPermission(
      this.organizationService,
      user.accountId,
      id,
      'OrgUpdate',
    );
    const { success, error } =
      await this.organizationService.updateOrganization({
        id,
        name: body.name ?? '',
        description: body.description ?? '',
      });
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
  }

  /**
   * Delete an organization by id.
   */
  @Delete(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Delete an organization by id',
    description: 'Hard-deletes the organization entity.',
  })
  @ApiOkResponse({
    description: 'Organization deleted',
    type: DeleteOrganizationResponseDto,
  })
  async deleteOrganization(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<DeleteOrganizationResponseDto> {
    await assertPermission(
      this.organizationService,
      user.accountId,
      id,
      'OrgDelete',
    );
    const { success, error } =
      await this.organizationService.deleteOrganization({ id });
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
  }

  /**
   * Soft-delete an organization by id.
   * Safer than hard delete — Organization.isDeleted flag, recoverable.
   */
  @Post(':id/soft-delete')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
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
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<SoftDeleteOrganizationResponseDto> {
    await assertPermission(
      this.organizationService,
      user.accountId,
      id,
      'OrgDelete',
    );
    const { success, error } =
      await this.organizationService.softDeleteOrganization({
        organizationId: id,
        accountId: user.accountId,
      });
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
  }

  /**
   * Leave an organization.
   * - If the account is Owner + sole Member → org is soft-deleted.
   * - If Owner + other Members → 422 (Transfer ownership first).
   * - If regular Member → Member link removed.
   */
  @Post(':id/leave')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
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
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<LeaveOrganizationResponseDto> {
    const { success, error } = await this.organizationService.leaveOrganization(
      {
        organizationId: id,
        accountId: user.accountId,
      },
    );
    if (success) return { success };
    throw getOrganizationServiceError(
      error ?? { code: OrganizationServiceErrorCode.UNRECOGNIZED },
    );
  }
}
