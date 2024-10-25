import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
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
  GetPublicationEmojisOrderExecutionByIdRequest,
  GetPublicationEmojisOrderExecutionByIdResponse,
  GetPublicationViewsOrderExecutionByIdRequest,
  GetPublicationViewsOrderExecutionByIdResponse,
  GetPublicationJoinsOrderExecutionByIdResponse,
  GetPublicationJoinsOrderExecutionByIdRequest,
  GetPublicationJoinsOrderByIdResponse,
  GetPublicationJoinsOrderByIdRequest,
  GetPublicationViewsOrderByIdResponse,
  GetPublicationViewsOrderByIdRequest,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse,
} from '@kvads/proto/dist/target/cms/order/order.pb';
import { logger } from './order.logger';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  CreatePaymentAmountRequest,
  CreatePaymentAmountSuccessResponse,
  PAYMENT_AMOUNT_SERVICE_NAME,
  PaymentAmountServiceClient,
} from '@kvads/proto/dist/target/payment/amount/amount.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Injectable()
export class PublicationActionOrderService implements OnModuleInit {
  private orderGRPCService: PublicationActionOrderServiceClient;
  private paymentAmountGRPCService: PaymentAmountServiceClient;
  private readonly logger = logger;
  constructor(
    @Inject(PUBLICATION_ACTION_ORDER_SERVICE_NAME)
    private orderClient: ClientGrpc,

    @Inject(PAYMENT_AMOUNT_SERVICE_NAME)
    private paymentAmountClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.orderGRPCService =
      this.orderClient.getService<PublicationActionOrderServiceClient>(
        PUBLICATION_ACTION_ORDER_SERVICE_NAME,
      );
    this.paymentAmountGRPCService =
      this.paymentAmountClient.getService<PaymentAmountServiceClient>(
        PAYMENT_AMOUNT_SERVICE_NAME,
      );
  }

  private async createPaymentAmount(
    request: CreatePaymentAmountRequest,
  ): Promise<CreatePaymentAmountSuccessResponse> {
    const response = this.paymentAmountGRPCService.createPaymentAmount(request);
    const { success } = await firstValueFrom(response);
    if (success) {
      return success;
    }
    throw new Error();
  }

  async createPublicationJoinsOrder(
    request: {
      paymentAmountValue: number;
      paymentCurrencyId: string;
    } & CreatePublicationJoinsOrderRequest,
  ): Promise<CreatePublicationJoinsOrderResponse> {
    const amount = await this.createPaymentAmount({
      value: request.paymentAmountValue,
      currencyId: request.paymentCurrencyId,
    });
    const response = this.orderGRPCService.createPublicationJoinsOrder({
      ...request,
      amountId: amount.id,
    });
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionRequest,
  ): Promise<CreatePublicationJoinsOrderExecutionResponse> {
    const response =
      this.orderGRPCService.createPublicationJoinsOrderExecution(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdRequest,
  ): Promise<GetPublicationJoinsOrderByIdResponse> {
    const response =
      this.orderGRPCService.getPublicationJoinsOrderById(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdRequest,
  ): Promise<GetPublicationJoinsOrderExecutionByIdResponse> {
    const response =
      this.orderGRPCService.getPublicationJoinsOrderExecutionById(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderRequest,
  ): Promise<CreatePublicationViewsOrderResponse> {
    const response = this.orderGRPCService.createPublicationViewsOrder(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionRequest,
  ): Promise<CreatePublicationViewsOrderExecutionResponse> {
    const response =
      this.orderGRPCService.createPublicationViewsOrderExecution(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdRequest,
  ): Promise<GetPublicationViewsOrderByIdResponse> {
    const response =
      this.orderGRPCService.getPublicationViewsOrderById(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdRequest,
  ): Promise<GetPublicationViewsOrderExecutionByIdResponse> {
    const response =
      this.orderGRPCService.getPublicationViewsOrderExecutionById(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationEmojisOrder(
    request: {
      paymentCurrencyId: string;
      paymentAmountValue: number;
    } & CreatePublicationEmojisOrderRequest,
  ): Promise<CreatePublicationEmojisOrderResponse> {
    const amount = await this.createPaymentAmount({
      value: request.paymentAmountValue,
      currencyId: request.paymentCurrencyId,
    });
    const response = this.orderGRPCService.createPublicationEmojisOrder({
      ...request,
      amountId: amount.id,
    });
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdRequest,
  ): Promise<GetPublicationEmojisOrderByIdResponse> {
    const response =
      this.orderGRPCService.getPublicationEmojisOrderById(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdRequest,
  ): Promise<GetPublicationEmojisOrderExecutionByIdResponse> {
    const response =
      this.orderGRPCService.getPublicationEmojisOrderExecutionById(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationEmojisOrderExecutionsByTelegramAppId(
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest,
  ): Promise<GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse> {
    const response =
      this.orderGRPCService.getPublicationEmojisOrderExecutionsByTelegramAppId(
        request,
      );
    const { success } = await firstValueFrom(response);
    return { success };
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionRequest,
  ): Promise<CreatePublicationEmojisOrderExecutionResponse> {
    const response =
      this.orderGRPCService.createPublicationEmojisOrderExecution(request);
    const { success } = await firstValueFrom(response);
    return { success };
  }
}
