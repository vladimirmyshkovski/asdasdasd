import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  CreateTelegramAppRequestDto,
  CreateTelegramAppResponseDto,
  GetTelegramAppsByAccountRequestDto,
  GetTelegramAppsByAccountResponseDto,
  SendCodeByIdRequestDto,
} from './dtos';
import { TelegramAppService } from './app.service';
import { parseGRPCResponse } from '@kvads/common-module';
import {
  DeleteTelegramAppByIdRequest,
  GetTelegramAppByIdRequest,
  GetTelegramAppsByAccountRequest,
  GetTelegramAppsCountByAccountRequest,
  VerifyCodeByIdRequest,
} from '@proto/telegram/app.pb';
import { JwtUser } from '@auth';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';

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

@Controller('telegram/apps')
@ApiTags('telegram/apps')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
export class TelegramAppController {
  constructor(private readonly telegramAppService: TelegramAppService) {}

  /**
   * Create Telegram Account
   */
  @Post('')
  @ApiCreatedResponse({
    description: 'Returns account id (uuid)',
    type: CreateTelegramAppResponseDto,
  })
  async createTelegramApp(@Body() payload: CreateTelegramAppRequestDto) {
    const response = await this.telegramAppService.createTelegramApp(payload);
    const success = response;
    return { success };
  }

  /**
   * Get Telegram accounts by account
   */
  @Get()
  @ApiOkResponse({
    description: 'Telegram accounts',
    type: GetTelegramAppsByAccountResponseDto,
  })
  async getTelegramAppsByAccount(
    @Param() request: GetTelegramAppsByAccountRequestDto,
    @JwtUser() user: { token: string; account: string },
  ) {
    const { account: organizationId } = user;
    const success = await this.telegramAppService.getTelegramAppsByAccount({
      organizationId,
    });
    return { success };
  }

  /**
   * Send code by app id
   */
  @Post('sendCode/:id')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async sendCodeByAppId(
    @Param() request: SendCodeByIdRequestDto,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const { phoneCodeHash, isCodeViaApp } = await parseGRPCResponse(
      this.telegramAppService.sendCodeById({ ...request, organizationId }),
    );
    if (phoneCodeHash && isCodeViaApp) {
      return {};
    }
    return { error: { code: -1, message: '' } };
  }

  /**
   * Verify code by app id
   */
  @Post('verify/:id')
  @ApiOkResponse({
    description: 'Verify code by app id',
  })
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async verifyCodeById(
    @Param('id') id: string,
    @Body() body: VerifyCodeBody,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: VerifyCodeByIdRequest = { id, code: body.code, organizationId };
    return await this.telegramAppService.verifyCodeById(request);
  }

  /**
   * Delete telegram app by id
   */
  @Delete(':id')
  @ApiOkResponse({
    description: 'Delete telegram app by id',
  })
  async deleteTelegramAppById(
    @Param('id') id: string,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: DeleteTelegramAppByIdRequest = { id, organizationId };
    return await this.telegramAppService.deleteTelegramAppById(request);
  }

  /**
   * Get telegram app by id
   */
  @Get(':id')
  @ApiOkResponse({
    description: 'Get telegram app by id',
  })
  async getTelegramAppById(
    @Param('id') id: string,
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: GetTelegramAppByIdRequest = { id, organizationId };
    return await this.telegramAppService.getTelegramAppById(request);
  }

  /**
   * Get count of telegram apps for current account
   */
  @Get('count')
  @ApiOkResponse({
    description: 'Get telegram apps count by account',
  })
  async getTelegramAppsCountByAccount(
    @JwtUser() user: { token: string; account: string },
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: GetTelegramAppsByAccountRequest = { organizationId };
    return await this.telegramAppService.getTelegramAppsCountByAccount(
      request as GetTelegramAppsCountByAccountRequest,
    );
  }
}
