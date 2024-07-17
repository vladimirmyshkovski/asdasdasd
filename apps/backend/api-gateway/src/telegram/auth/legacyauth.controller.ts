import { ConsoleLogger, Controller, Logger, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { parseGRPCResponse } from '../../common/helpers';
import {
  SendCodeByAppIdRequest,
  SendCodeByAppIdResponse,
} from '@kvads/proto/dist/target/telegram/legacyauth.pb';
import { logger } from './auth.logger';

@Controller('telegram/auth')
@ApiTags('telegram/auth')
export class TelegramLegacyAuthController {
  private logger: Logger | ConsoleLogger = logger;
  constructor(
    private readonly telegramLegacyAuthService: TelegramLegacyAuthService,
  ) {}

  @Post('sendCode/:id')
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
}
