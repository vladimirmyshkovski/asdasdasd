import { Controller, Inject } from '@nestjs/common';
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
} from '@kvads/proto/dist/target/cms/order/order.pb';
import { logger } from './order.logger';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller()
export class PublicationActionOrderService {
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
    const response = this.orderGRPCService.createPublicationEmojisOrder({
      ...request,
      emoji: { emoji: '' },
    });
    const { success, error } = await firstValueFrom(response);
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
