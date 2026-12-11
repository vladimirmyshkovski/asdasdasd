import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { JwtUser } from '@auth/decorators/jwt.decorator';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { OrganizationService } from '../organization/organization.service';
import { ApikeyService } from './apikey.service';
import {
  CreateApiKeyRequestDto,
  CreateApiKeyResponseDto,
  ListApiKeysRequestDto,
  ListApiKeysResponseDto,
  RevokeApiKeyRequestDto,
  RevokeApiKeyResponseDto,
} from './dto';

/**
 * REST API for managing API keys. Endpoints are auth API-key-related but
 * the controlling auth model uses the user's own JWT (admin creating
 * keys for their org). For a request that itself uses an API key (e.g.
 * an automated system listing its own siblings), a separate endpoint
 * guarded by `ApiKeyGuard` would be required.
 */
@UseGuards(JwtAuthGuard)
@Controller('api-keys')
@ApiTags('api-keys')
@ApiBearerAuth('JWT-auth')
export class ApikeyRestController {
  constructor(
    private readonly apikeyService: ApikeyService,
    private readonly organizationService: OrganizationService,
  ) {}

  /**
   * Create an API key for a given organization.
   *
   * The plaintext key is returned ONCE in `success.plaintextKey` —
   * subsequent calls (list, get) exclude it. Store immediately; it
   * cannot be recovered.
   */
  @Post()
  @HttpCode(201)
  // Tighter than the global 100/60s default — apikey creation is a
  // sensitive operation that should be throttled aggressively to
  // bound brute-force / key-farming attempts against a single JWT.
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Create an API key for a given organization',
    description:
      'Returns the plaintext key in `success.plaintextKey` exactly ' +
      'once — subsequent calls (list, get) exclude it. Store ' +
      'immediately; it cannot be recovered.',
  })
  @ApiCreatedResponse({
    description: 'Create API key (returns plaintext ONCE)',
    type: CreateApiKeyResponseDto,
  })
  async createKey(
    @JwtUser() user: JwtUserPayload,
    @Body() body: CreateApiKeyRequestDto,
  ): Promise<CreateApiKeyResponseDto> {
    await assertPermission(
      this.organizationService,
      user.account,
      body.organizationId,
      'ApiKeyManage',
    );
    const result = await this.apikeyService.createKey(
      body.name,
      body.organizationId,
      user.account,
    );
    return { success: result };
  }

  /**
   * List API keys for an organization. Excludes the plaintext key (use
   * `keyPrefix` to identify the key in logs / UI).
   */
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({
    summary: 'List API keys for an organization',
    description:
      'Returns metadata only (`id`, `name`, `keyPrefix`, `isActive`, ' +
      '`createdAt`). Plaintext key is never returned — use `keyPrefix` ' +
      'to identify in logs / UI.',
  })
  @ApiOkResponse({
    description: 'List API keys for organization (no plaintext)',
    type: ListApiKeysResponseDto,
  })
  async listKeys(
    @JwtUser() user: JwtUserPayload,
    @Query() query: ListApiKeysRequestDto,
  ): Promise<ListApiKeysResponseDto> {
    await assertPermission(
      this.organizationService,
      user.account,
      query.organizationId,
      'ApiKeyManage',
    );
    const keys = await this.apikeyService.listKeys(query.organizationId);
    return { success: { keys } };
  }

  /**
   * Revoke (soft-delete) an API key.
   *
   * `organizationId` is required in the body as a tamper guard — the
   * path's `:id` alone isn't sufficient to verify the caller is
   * authorized to revoke a key in that org.
   */
  @Post(':id/revoke')
  @HttpCode(200)
  // Tighter than the global 100/60s default — a flood of revoke
  // requests against a guessed key prefix is an abuse vector; bound
  // it the same way we bound createKey.
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Revoke (soft-delete) an API key',
    description:
      'Sets `is_active = false`. `organizationId` is required in ' +
      'the body as a tamper guard — the path `:id` alone does not ' +
      'verify the caller is authorized to revoke a key in that org.',
  })
  @ApiOkResponse({
    description: 'Revoke API key (soft delete via is_active = false)',
    type: RevokeApiKeyResponseDto,
  })
  async revokeKey(
    @JwtUser() user: JwtUserPayload,
    @Param('id') id: string,
    @Body() body: RevokeApiKeyRequestDto,
  ): Promise<RevokeApiKeyResponseDto> {
    await assertPermission(
      this.organizationService,
      user.account,
      body.organizationId,
      'ApiKeyManage',
    );
    const result = await this.apikeyService.revokeKey(id, body.organizationId);
    return { success: result };
  }
}
