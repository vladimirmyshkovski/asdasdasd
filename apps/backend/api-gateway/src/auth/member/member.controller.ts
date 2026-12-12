import {
  BadGatewayException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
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
import { Throttle } from '@nestjs/throttler';
import { ApiKeyGuard } from '@auth/guards/apikey.guard';
import { ApiKeyUser } from '@auth/decorators/apikey.decorator';
import { ApiKeyUserPayload } from '@auth/types/api-key-user.payload';
import { PermissionGuard } from '@auth/guards/permission.guard';
import { RequirePermission } from '@auth/decorators/require-permission.decorator';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { OrganizationService } from '../organization/organization.service';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';
import { MemberService } from './member.service';
import { getMemberServiceError } from './member.helper';
import {
  CreateMemberRequestDto,
  CreateMemberResponseDto,
  DeleteMemberResponseDto,
  GetMemberResponseDto,
  ListMembersByOrgIdResponseDto,
  UpdateMemberRequestBodyDto,
  UpdateMemberResponseDto,
} from './dto';

/**
 * REST controller for the Member sub-resource.
 *
 * Follows the `customrole.controller.ts` REST pattern, paired with a
 * per-service `member.helper.ts` that maps gRPC error codes to
 * NestJS HTTP exceptions.
 *
 * All routes are API-key-guarded via the class-level
 * `@UseGuards(ApiKeyGuard)`; `getMember` additionally requires the key's
 * organization to match the member's organization.
 */
@Controller('auth/members')
@ApiTags('auth/members')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
export class MemberController {
  constructor(
    private readonly memberService: MemberService,
    private readonly organizationService: OrganizationService,
  ) {}

  /**
   * Create a new member (add an account to an organization with a role).
   *
   * Asserts `OrgChangeRoles` against the organization in the body — the
   * API-key's bound org is only a fallback, never the target.
   */
  @Post()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Create a new member',
    description:
      'Add an account to an organization with a given role. ' +
      'Requires API-key auth (via class-level ApiKeyGuard).',
  })
  @ApiCreatedResponse({
    description: 'Member created',
    type: CreateMemberResponseDto,
  })
  async createMember(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Body() body: CreateMemberRequestDto,
  ): Promise<CreateMemberResponseDto> {
    await assertPermission(
      this.organizationService,
      user.accountId,
      body.organizationId,
      'OrgChangeRoles',
    );
    const response = await this.memberService.createMember(
      body.organizationId,
      body.accountId,
      body.roleId,
    );
    if (response.success) return { success: response.success };
    if (response.error) throw getMemberServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * Get a member by id.
   *
   * Requires an API key and same-org access — the response carries the
   * account email, role and permission list.
   */
  @Get(':id')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Get a member by id',
    description:
      'Requires an API key bound to the member organization; a member of ' +
      'another organization is reported as not found.',
  })
  @ApiOkResponse({
    description: 'Member retrieved by id',
    type: GetMemberResponseDto,
  })
  async getMember(
    @ApiKeyUser() user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<GetMemberResponseDto> {
    const { success, error } = await this.memberService.getMember(id);
    // 404, not 403: do not confirm that a foreign member id exists.
    if (success && success.organizationId !== user.organizationId) {
      throw new NotFoundException('Member not found');
    }
    if (success) return { success };
    if (error) throw getMemberServiceError(error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * List members for an organization.
   */
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({
    summary: 'List members for an organization',
    description: 'Returns all members belonging to the given organizationId.',
  })
  @ApiOkResponse({
    description: 'Members listed for organization',
    type: ListMembersByOrgIdResponseDto,
  })
  async listMembersByOrgId(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Query('organizationId') organizationId: string,
  ): Promise<ListMembersByOrgIdResponseDto> {
    const response =
      await this.memberService.listMembersByOrgId(organizationId);
    if (response.success) return { success: response.success };
    if (response.error) throw getMemberServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * Update a member's role.
   *
   * Requires `OrgChangeRoles` permission — changing a member's assigned
   * role is a role-change operation.
   */
  @Patch(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(PermissionGuard)
  @RequirePermission('OrgChangeRoles')
  @ApiOperation({
    summary: "Update a member's role",
    description:
      'Changes the role of an existing member within an organization.',
  })
  @ApiOkResponse({
    description: 'Member updated',
    type: UpdateMemberResponseDto,
  })
  async updateMember(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
    @Body() body: UpdateMemberRequestBodyDto,
  ): Promise<UpdateMemberResponseDto> {
    const { success } = await this.memberService.getMember(id);
    const organizationId = success?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgChangeRoles',
    );
    const response = await this.memberService.updateMember(
      id,
      body.roleId,
      organizationId,
    );
    if (response.success) return { success: response.success };
    if (response.error) throw getMemberServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }

  /**
   * Delete a member by id.
   *
   * Requires `OrgRemoveMember` permission (org admin / owner equivalent).
   */
  @Delete(':id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(PermissionGuard)
  @RequirePermission('OrgRemoveMember')
  @ApiOperation({
    summary: 'Delete a member by id',
    description:
      'Requires `OrgRemoveMember` permission (org admin / owner ' +
      'equivalent). Checked by PermissionGuard via auth-service ' +
      'checkPermission RPC.',
  })
  @ApiOkResponse({
    description: 'Member deleted',
    type: DeleteMemberResponseDto,
  })
  async deleteMember(
    @ApiKeyUser()
    user: ApiKeyUserPayload,
    @Param('id') id: string,
  ): Promise<DeleteMemberResponseDto> {
    const { success } = await this.memberService.getMember(id);
    const organizationId = success?.organizationId ?? '';
    await assertPermission(
      this.organizationService,
      user.accountId,
      organizationId,
      'OrgRemoveMember',
    );
    const response = await this.memberService.deleteMember(id, organizationId);
    if (response.success) return { success: response.success };
    if (response.error) throw getMemberServiceError(response.error);
    throw new BadGatewayException(UNRECOGNIZED_ERROR_MESSAGE);
  }
}
