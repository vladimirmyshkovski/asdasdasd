import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiKeyGuard,
  ApiKeyUser,
  PermissionGuard,
  RequirePermission,
} from '@auth';
import {
  DeleteTelegramChannelByIdRequest,
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetTelegramChannelByIdRequest,
  GetTelegramChannelsByAccountRequest,
  GetTelegramChannelsCountByAccountRequest,
} from '@proto/telegram/channel.pb';
import { TelegramChannelService } from './channel.service';
import { CreateTelegramChannelDto, UpdateTelegramChannelDto } from './dtos';

@Controller('telegram/channels')
@ApiTags('telegram/channels')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard, PermissionGuard)
export class TelegramChannelController {
  constructor(
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  /**
   * Create telegram channel
   */
  @Post()
  @RequirePermission('TelegramChannelCreate')
  @ApiOperation({
    summary: 'Create a Telegram channel',
    description:
      'Registers a Telegram channel for the API-key organization. ' +
      'Requires `TelegramChannelCreate`.',
  })
  @ApiCreatedResponse({
    description: 'Create telegram channel',
  })
  async createTelegramChannel(
    @Body() request: CreateTelegramChannelDto,
    @ApiKeyUser() user: { organizationId: string },
  ): Promise<unknown> {
    return await this.telegramChannelService.createTelegramChannel(
      request,
      user.organizationId,
    );
  }

  /**
   * Update telegram channel by id
   */
  @Patch(':id')
  @RequirePermission('TelegramChannelUpdate')
  @ApiOperation({
    summary: 'Update a Telegram channel by id',
    description:
      'Patches channel metadata. Requires `TelegramChannelUpdate` in the ' +
      'channel organization.',
  })
  @ApiOkResponse({
    description: 'Update telegram channel by id',
  })
  async updateTelegramChannelById(
    @Body() request: UpdateTelegramChannelDto,
    @ApiKeyUser() user: { organizationId: string },
  ): Promise<unknown> {
    const { organizationId } = user;
    return await this.telegramChannelService.updateTelegramChannelById({
      ...request,
      organizationId,
    });
  }

  /**
   * Delete telegram channel by id
   */
  @Delete(':id')
  @RequirePermission('TelegramChannelDelete')
  @ApiOperation({
    summary: 'Delete a Telegram channel by id',
    description:
      'Removes the channel record. Requires `TelegramChannelDelete` in the ' +
      'channel organization.',
  })
  @ApiOkResponse({
    description: 'Delete telegram channel by id',
  })
  async deleteTelegramChannelById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @ApiKeyUser() user: { organizationId: string },
  ): Promise<unknown> {
    const { organizationId } = user;
    const request: DeleteTelegramChannelByIdRequest = { id, organizationId };
    return await this.telegramChannelService.deleteTelegramChannelById(request);
  }

  /**
   * Get telegram channels by account (current API-key org)
   */
  @Get()
  @RequirePermission('TelegramChannelRead')
  @ApiOperation({
    summary: 'List Telegram channels of the API-key organization',
    description:
      'Returns every channel registered for the organization bound to the ' +
      'API key. Requires `TelegramChannelRead`.',
  })
  @ApiOkResponse({
    description: 'Get telegram channels by account',
  })
  async getTelegramChannelsByAccount(
    @ApiKeyUser()
    user: {
      organizationId: string;
      accountId: string;
      keyId: string;
    },
  ): Promise<unknown> {
    const { organizationId } = user;
    const request: GetTelegramChannelsByAccountRequest = { organizationId };
    return await this.telegramChannelService.getTelegramChannelsByAccount(
      request,
    );
  }

  /**
   * Get count of telegram channels for current account.
   * Must stay above `:id`, otherwise Express matches "count" as an id.
   */
  @Get('count')
  @RequirePermission('TelegramChannelRead')
  @ApiOperation({
    summary: 'Count Telegram channels of the API-key organization',
    description:
      'Returns the number of channels for the organization bound to the API ' +
      'key. Requires `TelegramChannelRead`.',
  })
  @ApiOkResponse({
    description: 'Get telegram channels count by account',
  })
  async getTelegramChannelsCountByAccount(
    @ApiKeyUser()
    user: {
      organizationId: string;
      accountId: string;
      keyId: string;
    },
  ): Promise<unknown> {
    const { organizationId } = user;
    const request: GetTelegramChannelsCountByAccountRequest = {
      organizationId,
    };
    return await this.telegramChannelService.getTelegramChannelsCountByAccount(
      request,
    );
  }

  /**
   * Get telegram channel by id
   */
  @Get(':id')
  @RequirePermission('TelegramChannelRead')
  @ApiOperation({
    summary: 'Get a Telegram channel by id',
    description:
      'Returns one channel of the API-key organization. Requires ' +
      '`TelegramChannelRead`.',
  })
  @ApiOkResponse({
    description: 'Get telegram channel by id',
  })
  async getTelegramChannelById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @ApiKeyUser() user: { organizationId: string },
  ): Promise<unknown> {
    const { organizationId } = user;
    const request: GetTelegramChannelByIdRequest = { id, organizationId };
    return await this.telegramChannelService.getTelegramChannelById(request);
  }

  /**
   * Get message history of a channel
   */
  @Get(':id/history')
  @RequirePermission('TelegramChannelRead')
  @ApiOperation({
    summary: 'Get message history of a Telegram channel',
    description:
      'Returns the stored message history for the channel. Requires ' +
      '`TelegramChannelRead`.',
  })
  @ApiOkResponse({
    description: 'Get message history of telegram channel',
  })
  async getMessageHistoryOfChannelByChannelId(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() request: GetMessageHistoryOfChannelByChannelIdRequest,
  ): Promise<unknown> {
    const fullRequest = { ...request, channelId: id };
    return await this.telegramChannelService.getMessageHistoryOfChannelByChannelId(
      fullRequest,
    );
  }
}
