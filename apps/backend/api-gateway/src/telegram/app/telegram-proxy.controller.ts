import {
  Body,
  ConsoleLogger,
  Controller,
  Logger,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsString } from 'class-validator';
import { SendCodeByIdRequestDto } from './dtos/sendCodyById.dto';
import {
  SendCodeByIdRequest,
  VerifyCodeByIdRequest,
} from '@proto/telegram/app.pb';
import { TelegramAppService } from './app.service';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { JwtUser } from '@auth/decorators';
import { PermissionGuard, RequirePermission } from '@auth';

class VerifyCodeBody {
  @ApiProperty({ example: '69746' })
  @IsString()
  code: string;
}

/**
 * Decision #1 (PR-B): proxy endpoints live under `/telegram/proxy/*`. They
 * make outbound calls to the user's Telegram account via MTProto or Bot API
 * and require a valid `sessionString` + IP binding. Tagged separately from
 * `TelegramAppController` / `TelegramChannelController` (which read/write
 * only our Gel/EdgeDB).
 *
 * This controller hosts the canonical app.proto auth flow:
 *   - POST /telegram/proxy/apps/sendCode/:id
 *   - POST /telegram/proxy/apps/verify/:id
 *
 * The legacy `/telegram/auth/*` sendCode/verify endpoints (legacyauth proto)
 * remain at their previous paths via `TelegramLegacyAuthController` until
 * all clients migrate (T2.5 audit). They are marked `@Deprecated`.
 *
 * Each proxy endpoint is also marked with `@TelegramProxy()` on the
 * telegram-service side (apps/backend/telegram-service/src/...) so
 * downstream consumers (MCP servers, schema transformers) can filter
 * internal-MTProto side-effecting methods from DB-only methods.
 *
 * Refs:
 *   docs/telegram/ARCHITECTURE_CONCERNS.md — Concern #1, Decision #1
 *   docs/telegram/ENDPOINT_TAXONOMY.md   — proxy vs own catalog
 *   apps/backend/telegram-service/src/common/decorators/telegram-proxy.decorator.ts
 */
@Controller('telegram/proxy')
@ApiTags('telegram/proxy')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TelegramProxyController {
  private readonly logger: Logger | ConsoleLogger;
  constructor(private readonly telegramAppService: TelegramAppService) {}

  /**
   * Send code by app id (MTProto proxy).
   */
  @Post('apps/sendCode/:id')
  @RequirePermission('TelegramAppUpdate')
  @ApiOperation({
    summary: 'Send verification code to Telegram account (MTProto proxy)',
    description:
      "Calls telegram.sendCode() on the user's Telegram account. Requires " +
      'a valid sessionString + IP binding. Side-effecting.',
  })
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async sendCodeByAppId(
    @Param() request: SendCodeByIdRequestDto,
    @JwtUser() user: JwtUserPayload,
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const req: SendCodeByIdRequest = { id: request.id, organizationId };
    return await this.telegramAppService.sendCodeById(req);
  }

  /**
   * Verify code by app id (MTProto proxy).
   */
  @Post('apps/verify/:id')
  @RequirePermission('TelegramAppUpdate')
  @ApiOperation({
    summary: 'Verify code and sign in to Telegram account (MTProto proxy)',
    description: "Calls telegram.signIn() on the user's Telegram account.",
  })
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async verifyCodeByAppId(
    @Param('id') id: string,
    @Body() body: VerifyCodeBody,
    @JwtUser() user: JwtUserPayload,
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: VerifyCodeByIdRequest = {
      id,
      code: body.code,
      organizationId,
    };
    return await this.telegramAppService.verifyCodeById(request);
  }
}
