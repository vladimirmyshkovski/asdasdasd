import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  CancelPublicationOrderExecutionRequest,
  CancelPublicationOrderExecutionResponse,
  CancelPublicationOrderRequest,
  CancelPublicationOrderResponse,
  CreatePublicationEmojisOrderExecutionRequest,
  CreatePublicationEmojisOrderExecutionResponse,
  CreatePublicationEmojisOrderRequest,
  CreatePublicationEmojisOrderResponse,
  CreatePublicationJoinsOrderExecutionRequest,
  CreatePublicationJoinsOrderExecutionResponse,
  CreatePublicationJoinsOrderRequest,
  CreatePublicationJoinsOrderResponse,
  CreatePublicationViewsOrderExecutionRequest,
  CreatePublicationViewsOrderExecutionResponse,
  CreatePublicationViewsOrderRequest,
  CreatePublicationViewsOrderResponse,
  GetPublicationEmojisOrderByIdRequest,
  GetPublicationEmojisOrderByIdResponse,
  GetPublicationEmojisOrderExecutionByIdRequest,
  GetPublicationEmojisOrderExecutionByIdResponse,
  GetPublicationEmojisOrderExecutionsByActorRequest,
  GetPublicationEmojisOrderExecutionsByActorResponse,
  GetPublicationJoinsOrderByIdRequest,
  GetPublicationJoinsOrderByIdResponse,
  GetPublicationJoinsOrderExecutionByIdRequest,
  GetPublicationJoinsOrderExecutionByIdResponse,
  GetPublicationViewsOrderByIdRequest,
  GetPublicationViewsOrderByIdResponse,
  GetPublicationViewsOrderExecutionByIdRequest,
  GetPublicationViewsOrderExecutionByIdResponse,
  PUBLICATION_ACTION_ORDER_SERVICE_NAME,
  PublicationActionOrderServiceClient,
  UpdatePublicationOrderExecutionRequest,
  UpdatePublicationOrderExecutionResponse,
  UpdatePublicationOrderRequest,
  UpdatePublicationOrderResponse,
} from '@proto/cms/order/order.pb';
import { logger } from './order.logger';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CreatePaymentAmountRequest,
  CreatePaymentAmountSuccessResponse,
  PAYMENT_AMOUNT_SERVICE_NAME,
  PaymentAmountServiceClient,
} from '@proto/payment/amount/amount.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { parseGRPCResponse } from '../../common/helpers';
import { wrapGrpcServiceWithMetadata } from '../../common/correlation-id';
import { getOrderServiceError } from './order.helper';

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
    this.orderGRPCService = wrapGrpcServiceWithMetadata(
      this.orderClient.getService<PublicationActionOrderServiceClient>(
        PUBLICATION_ACTION_ORDER_SERVICE_NAME,
      ),
    );
    this.paymentAmountGRPCService = wrapGrpcServiceWithMetadata(
      this.paymentAmountClient.getService<PaymentAmountServiceClient>(
        PAYMENT_AMOUNT_SERVICE_NAME,
      ),
    );
  }

  async createPaymentAmount(
    request: CreatePaymentAmountRequest,
  ): Promise<CreatePaymentAmountSuccessResponse> {
    const { success, error } = await parseGRPCResponse(
      this.paymentAmountGRPCService.createPaymentAmount(request),
    );
    if (success) return success;
    if (error) throw new Error(error.message ?? 'createPaymentAmount failed');
    throw new Error('createPaymentAmount: empty response');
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
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.createPublicationJoinsOrder({
        ...request,
        amountId: amount.id,
      }),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('createPublicationJoinsOrder: empty response');
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionRequest,
  ): Promise<CreatePublicationJoinsOrderExecutionResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.createPublicationJoinsOrderExecution(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('createPublicationJoinsOrderExecution: empty response');
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdRequest,
  ): Promise<GetPublicationJoinsOrderByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.getPublicationJoinsOrderById(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('getPublicationJoinsOrderById: empty response');
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdRequest,
  ): Promise<GetPublicationJoinsOrderExecutionByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.getPublicationJoinsOrderExecutionById(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('getPublicationJoinsOrderExecutionById: empty response');
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderRequest,
  ): Promise<CreatePublicationViewsOrderResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.createPublicationViewsOrder(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('createPublicationViewsOrder: empty response');
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionRequest,
  ): Promise<CreatePublicationViewsOrderExecutionResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.createPublicationViewsOrderExecution(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('createPublicationViewsOrderExecution: empty response');
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdRequest,
  ): Promise<GetPublicationViewsOrderByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.getPublicationViewsOrderById(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('getPublicationViewsOrderById: empty response');
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdRequest,
  ): Promise<GetPublicationViewsOrderExecutionByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.getPublicationViewsOrderExecutionById(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('getPublicationViewsOrderExecutionById: empty response');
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
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.createPublicationEmojisOrder({
        ...request,
        amountId: amount.id,
      }),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('createPublicationEmojisOrder: empty response');
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdRequest,
  ): Promise<GetPublicationEmojisOrderByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.getPublicationEmojisOrderById(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('getPublicationEmojisOrderById: empty response');
  }

  /**
   * The GraphQL order is a union of three concrete types and there is no
   * single typed lookup by id. Probe them; the first hit identifies the kind.
   * A missing order makes all three fail, so any failure means "not found".
   */
  async getPublicationOrderById(id: string) {
    const lookups = [
      ['Emojis', () => this.getPublicationEmojisOrderById({ id })],
      ['Joins', () => this.getPublicationJoinsOrderById({ id })],
      ['Views', () => this.getPublicationViewsOrderById({ id })],
    ] as const;

    for (const [kind, lookup] of lookups) {
      try {
        const { success } = await lookup();
        if (success) return { success: { ...success, kind } };
      } catch {
        continue;
      }
    }
    throw new Error('Publication order not found');
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdRequest,
  ): Promise<GetPublicationEmojisOrderExecutionByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.getPublicationEmojisOrderExecutionById(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('getPublicationEmojisOrderExecutionById: empty response');
  }

  async getPublicationEmojisOrderExecutionsByActor(
    request: GetPublicationEmojisOrderExecutionsByActorRequest,
  ): Promise<GetPublicationEmojisOrderExecutionsByActorResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.getPublicationEmojisOrderExecutionsByActor(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error(
      'getPublicationEmojisOrderExecutionsByActor: empty response',
    );
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionRequest,
  ): Promise<CreatePublicationEmojisOrderExecutionResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.createPublicationEmojisOrderExecution(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('createPublicationEmojisOrderExecution: empty response');
  }

  async updatePublicationOrder(
    request: UpdatePublicationOrderRequest,
  ): Promise<UpdatePublicationOrderResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.updatePublicationOrder(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('updatePublicationOrder: empty response');
  }

  async cancelPublicationOrder(
    request: CancelPublicationOrderRequest,
  ): Promise<CancelPublicationOrderResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.cancelPublicationOrder(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('cancelPublicationOrder: empty response');
  }

  async updatePublicationOrderExecution(
    request: UpdatePublicationOrderExecutionRequest,
  ): Promise<UpdatePublicationOrderExecutionResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.updatePublicationOrderExecution(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('updatePublicationOrderExecution: empty response');
  }

  async cancelPublicationOrderExecution(
    request: CancelPublicationOrderExecutionRequest,
  ): Promise<CancelPublicationOrderExecutionResponse> {
    const { success, error } = await parseGRPCResponse(
      this.orderGRPCService.cancelPublicationOrderExecution(request),
    );
    if (success) return { success };
    if (error) throw getOrderServiceError(error);
    throw new Error('cancelPublicationOrderExecution: empty response');
  }
}
