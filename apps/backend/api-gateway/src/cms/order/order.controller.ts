import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import {
  CreatePublicationEmojisOrderRequest,
  CreatePublicationEmojisOrderResponse,
  CreatePublicationJoinsOrderRequest,
  CreatePublicationJoinsOrderResponse,
  CreatePublicationViewsOrderRequest,
  CreatePublicationViewsOrderResponse,
  GetPublicationEmojisOrderByIdRequest,
  GetPublicationEmojisOrderByIdResponse,
  GetPublicationJoinsOrderByIdRequest,
  GetPublicationJoinsOrderByIdResponse,
  GetPublicationViewsOrderByIdRequest,
  GetPublicationViewsOrderByIdResponse,
} from '@proto/cms/order/order.pb';
import { PublicationActionOrderService } from './order.service';

@Controller('cms/orders')
@ApiTags('cms/orders')
export class PublicationActionOrderController {
  constructor(private readonly orderService: PublicationActionOrderService) {}

  /**
   * Create publication joins order
   */
  @Post('joins')
  @ApiCreatedResponse({
    description: 'Create publication joins order',
  })
  async createPublicationJoinsOrder(
    @Body() request: CreatePublicationJoinsOrderRequest,
  ): Promise<CreatePublicationJoinsOrderResponse> {
    return await this.orderService.createPublicationJoinsOrder(
      request as CreatePublicationJoinsOrderRequest & {
        paymentAmountValue: number;
        paymentCurrencyId: string;
      },
    );
  }

  /**
   * Get publication joins order by id
   */
  @Get('joins/:id')
  @ApiOkResponse({
    description: 'Get publication joins order by id',
  })
  async getPublicationJoinsOrderById(
    @Param('id') id: string,
  ): Promise<GetPublicationJoinsOrderByIdResponse> {
    const request: GetPublicationJoinsOrderByIdRequest = { id };
    return await this.orderService.getPublicationJoinsOrderById(request);
  }

  /**
   * Create publication views order
   */
  @Post('views')
  @ApiCreatedResponse({
    description: 'Create publication views order',
  })
  async createPublicationViewsOrder(
    @Body() request: CreatePublicationViewsOrderRequest,
  ): Promise<CreatePublicationViewsOrderResponse> {
    return await this.orderService.createPublicationViewsOrder(request);
  }

  /**
   * Get publication views order by id
   */
  @Get('views/:id')
  @ApiOkResponse({
    description: 'Get publication views order by id',
  })
  async getPublicationViewsOrderById(
    @Param('id') id: string,
  ): Promise<GetPublicationViewsOrderByIdResponse> {
    const request: GetPublicationViewsOrderByIdRequest = { id };
    return await this.orderService.getPublicationViewsOrderById(request);
  }

  /**
   * Create publication emojis order
   */
  @Post('emojis')
  @ApiCreatedResponse({
    description: 'Create publication emojis order',
  })
  async createPublicationEmojisOrder(
    @Body() request: CreatePublicationEmojisOrderRequest,
  ): Promise<CreatePublicationEmojisOrderResponse> {
    return await this.orderService.createPublicationEmojisOrder(
      request as CreatePublicationEmojisOrderRequest & {
        paymentAmountValue: number;
        paymentCurrencyId: string;
      },
    );
  }

  /**
   * Get publication emojis order by id
   */
  @Get('emojis/:id')
  @ApiOkResponse({
    description: 'Get publication emojis order by id',
  })
  async getPublicationEmojisOrderById(
    @Param('id') id: string,
  ): Promise<GetPublicationEmojisOrderByIdResponse> {
    const request: GetPublicationEmojisOrderByIdRequest = { id };
    return await this.orderService.getPublicationEmojisOrderById(request);
  }
}
