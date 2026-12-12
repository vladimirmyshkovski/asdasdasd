import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateTelegramAppRequestDto,
  CreateTelegramAppResponseDto,
  GetTelegramAppsByAccountResponseDto,
} from './dtos';
import { TelegramAppService } from './app.service';
import {
  DeleteTelegramAppByIdRequest,
  GetTelegramAppByIdRequest,
  GetTelegramAppsByAccountRequest,
  GetTelegramAppsCountByAccountRequest,
} from '@proto/telegram/app.pb';
import { JwtUser, PermissionGuard, RequirePermission } from '@auth';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';

@Controller('telegram/apps')
@ApiTags('telegram/apps')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TelegramAppController {
  constructor(private readonly telegramAppService: TelegramAppService) {}

  /**
   * Create Telegram Account
   */
  @Post('')
  @RequirePermission('TelegramAppCreate')
  @ApiOperation({ summary: 'Create a Telegram app' })
  @ApiCreatedResponse({
    description: 'Returns account id (uuid)',
    type: CreateTelegramAppResponseDto,
  })
  async createTelegramApp(
    @Body() payload: CreateTelegramAppRequestDto,
    @JwtUser() user: JwtUserPayload,
  ) {
    // organizationId is not client-controlled: a caller with a valid JWT
    // for org A must not be able to create an app under org B.
    const response = await this.telegramAppService.createTelegramApp({
      ...payload,
      organizationId: user.account,
    });
    const success = response;
    return { success };
  }

  /**
   * Get Telegram accounts by account
   */
  @Get()
  @RequirePermission('TelegramAppRead')
  @ApiOperation({ summary: 'List Telegram apps for the current organization' })
  @ApiOkResponse({
    description: 'Telegram accounts',
    type: GetTelegramAppsByAccountResponseDto,
  })
  async getTelegramAppsByAccount(@JwtUser() user: JwtUserPayload) {
    const { account: organizationId } = user;
    const success = await this.telegramAppService.getTelegramAppsByAccount({
      organizationId,
    });
    return { success };
  }

  /**
   * Send code by app id (moved to /telegram/proxy/apps/sendCode/:id —
   * Decision #1 PR-B. See TelegramProxyController.)
   */

  /**
   * Verify code by app id (moved to /telegram/proxy/apps/verify/:id —
   * Decision #1 PR-B. See TelegramProxyController.)
   */

  /**
   * Delete telegram app by id
   */
  @Delete(':id')
  @RequirePermission('TelegramAppDelete')
  @ApiOperation({ summary: 'Delete a Telegram app by id' })
  @ApiOkResponse({
    description: 'Delete telegram app by id',
  })
  async deleteTelegramAppById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @JwtUser() user: JwtUserPayload,
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: DeleteTelegramAppByIdRequest = { id, organizationId };
    return await this.telegramAppService.deleteTelegramAppById(request);
  }

  /**
   * Get count of telegram apps for current account.
   * Must stay above `:id`, otherwise Express matches "count" as an id.
   */
  @Get('count')
  @RequirePermission('TelegramAppRead')
  @ApiOperation({ summary: 'Count Telegram apps for the current organization' })
  @ApiOkResponse({
    description: 'Get telegram apps count by account',
  })
  async getTelegramAppsCountByAccount(
    @JwtUser() user: JwtUserPayload,
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: GetTelegramAppsByAccountRequest = { organizationId };
    return await this.telegramAppService.getTelegramAppsCountByAccount(
      request as GetTelegramAppsCountByAccountRequest,
    );
  }

  /**
   * Get telegram app by id
   */
  @Get(':id')
  @RequirePermission('TelegramAppRead')
  @ApiOperation({ summary: 'Get a Telegram app by id' })
  @ApiOkResponse({
    description: 'Get telegram app by id',
  })
  async getTelegramAppById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @JwtUser() user: JwtUserPayload,
  ): Promise<unknown> {
    const { account: organizationId } = user;
    const request: GetTelegramAppByIdRequest = { id, organizationId };
    return await this.telegramAppService.getTelegramAppById(request);
  }
}
