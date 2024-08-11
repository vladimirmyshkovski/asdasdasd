import { Controller, Inject, OnModuleInit } from '@nestjs/common';
import {
  CreatePublicationJoinsOrderRequest,
  CreatePublicationJoinsOrderResponse,
  CreatePublicationJoinsOrderExecutionRequest,
  CreatePublicationJoinsOrderExecutionResponse,
  CreatePublicationViewsOrderRequest,
  CreatePublicationViewsOrderResponse,
  CreatePublicationViewsOrderExecutionRequest,
  CreatePublicationViewsOrderExecutionResponse,
  CreatePublicationEmojisOrderRequest,
  CreatePublicationEmojisOrderResponse,
  CreatePublicationEmojisOrderExecutionRequest,
  CreatePublicationEmojisOrderExecutionResponse,
  PublicationActionOrderServiceClient,
  PUBLICATION_ACTION_ORDER_SERVICE_NAME,
  GetPublicationEmojisOrderByIdRequest,
  GetPublicationEmojisOrderByIdResponse,
} from '@kvads/proto/dist/target/cms/order/order.pb';
import { logger } from './order.logger';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller()
export class PublicationActionOrderService implements OnModuleInit {
  private orderGRPCService: PublicationActionOrderServiceClient;
  private readonly logger = logger;
  constructor(
    @Inject(PUBLICATION_ACTION_ORDER_SERVICE_NAME)
    private orderClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.orderGRPCService =
      this.orderClient.getService<PublicationActionOrderServiceClient>(
        PUBLICATION_ACTION_ORDER_SERVICE_NAME,
      );
  }

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderRequest,
  ): Promise<CreatePublicationJoinsOrderResponse> {
    const response = this.orderGRPCService.createPublicationJoinsOrder(request);
    const { success, error } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionRequest,
  ): Promise<CreatePublicationJoinsOrderExecutionResponse> {
    const response =
      this.orderGRPCService.createPublicationJoinsOrderExecution(request);
    const { success, error } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderRequest,
  ): Promise<CreatePublicationViewsOrderResponse> {
    const response = this.orderGRPCService.createPublicationViewsOrder(request);
    const { success, error } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionRequest,
  ): Promise<CreatePublicationViewsOrderExecutionResponse> {
    const response =
      this.orderGRPCService.createPublicationViewsOrderExecution(request);
    const { success, error } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderRequest,
  ): Promise<CreatePublicationEmojisOrderResponse> {
    console.log('request in createPublicationEmojisOrder', request);
    const response =
      this.orderGRPCService.createPublicationEmojisOrder(request);
    console.log('response', response);
    const { success, error } = await firstValueFrom(response);
    console.log('success in createPublicationEmojisOrder', success);
    console.log('error in createPublicationEmojisOrder', error);
    return { success };
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdRequest,
  ): Promise<GetPublicationEmojisOrderByIdResponse> {
    console.log('request in getPublicationEmojisOrderById', request);
    const response =
      this.orderGRPCService.getPublicationEmojisOrderById(request);
    console.log('response', response);
    const { success, error } = await firstValueFrom(response);
    console.log('success in getPublicationEmojisOrderById', success);
    console.log('error in getPublicationEmojisOrderById', error);
    return { success };
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionRequest,
  ): Promise<CreatePublicationEmojisOrderExecutionResponse> {
    const response =
      this.orderGRPCService.createPublicationEmojisOrderExecution(request);
    const { success, error } = await firstValueFrom(response);
    return { success };
  }
}
