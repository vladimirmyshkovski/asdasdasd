import { ConsoleLogger, Controller, Logger, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { parseGRPCResponse } from '@kvads/common-module';
import {
  SendCodeByAppIdRequest,
  SendCodeByAppIdResponse,
  VerifyCodeByAppIdRequest,
} from '@proto/telegram/auth.pb';
import { logger } from './auth.logger';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';

@Controller('telegram/auth')
@ApiTags('telegram/auth')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
export class TelegramAuthController {
  private logger: Logger | ConsoleLogger = logger;
  constructor(
    private readonly telegramLegacyAuthService: TelegramLegacyAuthService,
  ) {}

  @Post('sendCode/:id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> {
    const { phoneCodeHash, isCodeViaApp } = await parseGRPCResponse(
      this.telegramLegacyAuthService.sendCodeByAppId(request),
    );
    if (phoneCodeHash && isCodeViaApp) {
      return {};
    }
    return { error: { code: -1, message: '' } };
  }

  /**
   * Verify code by app id (legacy auth flow)
   */
  @Post('verify/:id')
  @ApiOkResponse({
    description: 'Verify code by app id (legacy)',
  })
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async verifyCodeByAppId(
    @Param('id') id: string,
    body: { code: string },
  ): Promise<unknown> {
    const request: VerifyCodeByAppIdRequest = { id, code: body.code };
    return await this.telegramLegacyAuthService.verifyCodeByAppId(request);
  }
}
