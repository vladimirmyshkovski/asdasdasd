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
import { MemberService } from './member.service';
import { getMemberServiceError } from './member.helper';
import {
  CreateMemberRequestDto,
  CreateMemberResponseDto,
  DeleteMemberResponseDto,
  GetMemberResponseDto,
  ListMembersByOrgIdResponseDto,
  UpdateMemberRequestDto,
  UpdateMemberResponseDto,
} from './dto';

/**
 * REST controller for the Member sub-resource.
 *
 * Follows the `customrole.controller.ts` REST pattern, paired with a
 * per-service `member.helper.ts` that maps gRPC error codes to
 * NestJS HTTP exceptions.
 *
 * Most routes are JWT-guarded via the class-level `@UseGuards(JwtAuthGuard)`.
 * `getMember` is intentionally `@Public()` -- member lookups by id are
 * referenced from non-authenticated contexts (e.g. invitation acceptance
 * flows, public profile rendering).
 */
@Controller('auth/members')
@ApiTags('auth/members')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  /**
   * Create a new member (add an account to an organization with a role).
   */
  @Post()
  @ApiCreatedResponse({
    description: 'Member created',
    type: CreateMemberResponseDto,
  })
  async createMember(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Body() body: Omit<CreateMemberRequestDto, 'authToken'>,
  ): Promise<CreateMemberResponseDto> {
    const { success, error } = await this.memberService.createMember(
      body.organizationId,
      body.accountId,
      body.roleId,
      user.accountId,
    );
    if (success) return { success };
    if (error) throw getMemberServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Get a member by id. Public -- no authentication required.
   */
  @Get(':id')
  @Public()
  @ApiOkResponse({
    description: 'Member retrieved by id',
    type: GetMemberResponseDto,
  })
  async getMember(@Param('id') id: string): Promise<GetMemberResponseDto> {
    const { success, error } = await this.memberService.getMember(id);
    if (success) return { success };
    if (error) throw getMemberServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * List members for an organization.
   */
  @Get()
  @ApiOkResponse({
    description: 'Members listed for organization',
    type: ListMembersByOrgIdResponseDto,
  })
  async listMembersByOrgId(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Query('organizationId') organizationId: string,
  ): Promise<ListMembersByOrgIdResponseDto> {
    const { success, error } = await this.memberService.listMembersByOrgId(
      organizationId,
      user.accountId,
    );
    if (success) return { success };
    if (error) throw getMemberServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Update a member's role.
   */
  @Patch(':id')
  @ApiOkResponse({
    description: 'Member updated',
    type: UpdateMemberResponseDto,
  })
  async updateMember(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Param('id') id: string,
    @Body() body: Omit<UpdateMemberRequestDto, 'id' | 'authToken'>,
  ): Promise<UpdateMemberResponseDto> {
    const { success, error } = await this.memberService.updateMember(
      id,
      body.roleId,
      user.accountId,
    );
    if (success) return { success };
    if (error) throw getMemberServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }

  /**
   * Delete a member by id.
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Member deleted',
    type: DeleteMemberResponseDto,
  })
  async deleteMember(
    @ApiKeyUser()
    user: { organizationId: string; accountId: string; keyId: string },
    @Param('id') id: string,
  ): Promise<DeleteMemberResponseDto> {
    const { success, error } = await this.memberService.deleteMember(
      id,
      user.accountId,
    );
    if (success) return { success };
    if (error) throw getMemberServiceError(error);
    throw new BadGatewayException('Unrecognized error!');
  }
}
