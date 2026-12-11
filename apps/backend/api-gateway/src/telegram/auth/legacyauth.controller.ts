import {
  Body,
  ConsoleLogger,
  Controller,
  Header,
  Logger,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { parseGRPCResponse } from '@kvads/common-module';
import { SendCodeByAppIdRequestDto } from './dtos/sendCodyByAppId.dto';
import { VerifyCodeByAppIdRequest } from '@proto/telegram/legacyauth.pb';
import { logger } from './auth.logger';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { JwtUser } from '@auth/decorators';
import { PermissionGuard, RequirePermission } from '@auth';

/**
 * Inline body DTO for verify endpoints. The id is in URL param;
 * only `code` comes from body. Avoids breaking existing clients
 * that send `{"code": "..."}` without also sending id.
 */
class VerifyCodeBody {
  @ApiProperty({ example: '69746' })
  @IsString()
  code: string;
}

@Controller('telegram/auth/legacy')
@ApiTags('telegram/auth/legacy')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TelegramLegacyAuthController {
  private logger: Logger | ConsoleLogger = logger;
  constructor(
    private readonly telegramLegacyAuthService: TelegramLegacyAuthService,
  ) {}

  /**
   * @deprecated Since 2026-08-29 (T2.5 audit fix). Use
   * `TelegramAuthController.sendCodeByAppId` at `POST telegram/auth/sendCode/:id`
   * instead — same proto path, current implementation.
   * Will be removed once all clients migrate. Tracked in
   * TASKS/103-telegram-api-gateway-readiness.md.
   */
  @Post('sendCode/:id')
  @RequirePermission('TelegramAppUpdate')
  @Header('Deprecation', 'true')
  @ApiOperation({ summary: 'Deprecated legacy sendCode', deprecated: true })
  async sendCodeByAppId(
    @Param() request: SendCodeByAppIdRequestDto,
    @JwtUser() user: JwtUserPayload,
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const { phoneCodeHash, isCodeViaApp } = await parseGRPCResponse(
      this.telegramLegacyAuthService.sendCodeByAppId({
        ...request,
        organizationId,
      }),
    );
    if (phoneCodeHash && isCodeViaApp) {
      return {};
    }
    return { error: { code: -1, message: '' } };
  }

  /**
   * Verify code by app id (legacy auth flow).
   *
   * @deprecated Since 2026-08-29 (T2.5 audit fix). Use
   * `TelegramAuthController.verifyCodeByAppId` at `POST telegram/auth/verify/:id`
   * instead — same proto path, current implementation.
   * Will be removed once all clients migrate. Tracked in
   * TASKS/103-telegram-api-gateway-readiness.md.
   */
  @Post('verify/:id')
  @RequirePermission('TelegramAppUpdate')
  @Header('Deprecation', 'true')
  @ApiOperation({ summary: 'Deprecated legacy verify', deprecated: true })
  @ApiOkResponse({
    description:
      'Verify code by app id (legacy). DEPRECATED — use telegram/auth/verify/:id instead.',
  })
  async verifyCodeByAppId(
    @Param('id') id: string,
    @Body() body: VerifyCodeBody,
    @JwtUser() user: JwtUserPayload,
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: VerifyCodeByAppIdRequest = {
      id,
      code: body.code,
      organizationId,
    };
    return await this.telegramLegacyAuthService.verifyCodeByAppId(request);
  }
}
