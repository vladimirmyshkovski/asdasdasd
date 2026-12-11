import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard, PermissionGuard, RequirePermission } from '@auth';
import { Throttle } from '@nestjs/throttler';
import {
  CreatePublicationEmojisOrderRequestDto,
  CreatePublicationEmojisOrderResponseDto,
  CreatePublicationJoinsOrderRequestDto,
  CreatePublicationJoinsOrderResponseDto,
  CreatePublicationViewsOrderRequestDto,
  CreatePublicationViewsOrderResponseDto,
  GetPublicationEmojisOrderByIdRequestDto,
  GetPublicationEmojisOrderByIdResponseDto,
  GetPublicationJoinsOrderByIdRequestDto,
  GetPublicationJoinsOrderByIdResponseDto,
  GetPublicationViewsOrderByIdRequestDto,
  GetPublicationViewsOrderByIdResponseDto,
} from './dto';
import { PublicationActionOrderService } from './order.service';

@Controller('cms/orders')
@ApiTags('cms/orders')
@ApiBearerAuth('api-key')
@UseGuards(ApiKeyGuard, PermissionGuard)
export class PublicationActionOrderController {
  constructor(private readonly orderService: PublicationActionOrderService) {}

  /**
   * Create publication joins order
   */
  @Post('joins')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @ApiCreatedResponse({
    description: 'Create publication joins order',
    type: CreatePublicationJoinsOrderResponseDto,
  })
  async createPublicationJoinsOrder(
    @Body() request: CreatePublicationJoinsOrderRequestDto,
  ): Promise<CreatePublicationJoinsOrderResponseDto> {
    return await this.orderService.createPublicationJoinsOrder(request);
  }

  /**
   * Get publication joins order by id
   */
  @RequirePermission('CmsPostRead')
  @Get('joins/:id')
  @ApiOkResponse({
    description: 'Get publication joins order by id',
    type: GetPublicationJoinsOrderByIdResponseDto,
  })
  async getPublicationJoinsOrderById(
    @Param() request: GetPublicationJoinsOrderByIdRequestDto,
  ): Promise<GetPublicationJoinsOrderByIdResponseDto> {
    return await this.orderService.getPublicationJoinsOrderById(request);
  }

  /**
   * Create publication views order
   */
  @Post('views')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @ApiCreatedResponse({
    description: 'Create publication views order',
    type: CreatePublicationViewsOrderResponseDto,
  })
  async createPublicationViewsOrder(
    @Body() request: CreatePublicationViewsOrderRequestDto,
  ): Promise<CreatePublicationViewsOrderResponseDto> {
    return await this.orderService.createPublicationViewsOrder(request);
  }

  /**
   * Get publication views order by id
   */
  @RequirePermission('CmsPostRead')
  @Get('views/:id')
  @ApiOkResponse({
    description: 'Get publication views order by id',
    type: GetPublicationViewsOrderByIdResponseDto,
  })
  async getPublicationViewsOrderById(
    @Param() request: GetPublicationViewsOrderByIdRequestDto,
  ): Promise<GetPublicationViewsOrderByIdResponseDto> {
    return await this.orderService.getPublicationViewsOrderById(request);
  }

  /**
   * Create publication emojis order
   */
  @Post('emojis')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @ApiCreatedResponse({
    description: 'Create publication emojis order',
    type: CreatePublicationEmojisOrderResponseDto,
  })
  async createPublicationEmojisOrder(
    @Body() request: CreatePublicationEmojisOrderRequestDto,
  ): Promise<CreatePublicationEmojisOrderResponseDto> {
    return await this.orderService.createPublicationEmojisOrder(request);
  }

  /**
   * Get publication emojis order by id
   */
  @RequirePermission('CmsPostRead')
  @Get('emojis/:id')
  @ApiOkResponse({
    description: 'Get publication emojis order by id',
    type: GetPublicationEmojisOrderByIdResponseDto,
  })
  async getPublicationEmojisOrderById(
    @Param() request: GetPublicationEmojisOrderByIdRequestDto,
  ): Promise<GetPublicationEmojisOrderByIdResponseDto> {
    return await this.orderService.getPublicationEmojisOrderById(request);
  }
}
