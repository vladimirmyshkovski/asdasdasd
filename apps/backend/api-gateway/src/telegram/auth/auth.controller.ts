import { Body, ConsoleLogger, Controller, Logger, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsString } from 'class-validator';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { parseGRPCResponse } from '@kvads/common-module';
import { SendCodeByAppIdRequestDto } from './dtos/sendCodyByAppId.dto';
import {
  VerifyCodeByAppIdRequest,
} from '@proto/telegram/auth.pb';
import { logger } from './auth.logger';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { JwtUser } from '@auth/decorators';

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
    @Param() request: SendCodeByAppIdRequestDto,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const { phoneCodeHash, isCodeViaApp } = await parseGRPCResponse(
      this.telegramLegacyAuthService.sendCodeByAppId({ ...request, organizationId }),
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
    @Body() body: VerifyCodeBody,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: VerifyCodeByAppIdRequest = { id, code: body.code, organizationId };
    return await this.telegramLegacyAuthService.verifyCodeByAppId(request);
  }
}
