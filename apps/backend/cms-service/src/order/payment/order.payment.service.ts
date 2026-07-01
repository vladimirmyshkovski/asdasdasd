import {
  GetPaymentAmountByIdSuccessResponse,
  PAYMENT_AMOUNT_SERVICE_NAME,
  PaymentAmountServiceController,
} from '@kvads/proto/target/payment/amount/amount.pb';
import {
  CreatePaymentOperationRequest,
  CreatePaymentOperationSuccessResponse,
  GetBalanceByAccountSuccessResponse,
  PAYMENT_OPERATION_SERVICE_NAME,
  PaymentOperationServiceController,
} from '@kvads/proto/target/payment/operation/operation.pb';
import { Inject, Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

/**
 * OrderPaymentService — payment/billing operations for publication orders.
 *
 * Owns: paymentAmount gRPC client, paymentOperation gRPC client.
 * Provides: payment amount lookup, balance checking, payment amount creation,
 * and payment operation creation.
 */
@Injectable()
export class OrderPaymentService {
  private paymentAmountGRPCService: PaymentAmountServiceController;
  private paymentOperationGRPCService: PaymentOperationServiceController;

  async onModuleInit() {
    this.paymentAmountGRPCService =
      this.paymentAmountClient.getService<PaymentAmountServiceController>(
        PAYMENT_AMOUNT_SERVICE_NAME,
      );
    this.paymentOperationGRPCService =
      this.paymentOperationClient.getService<PaymentOperationServiceController>(
        PAYMENT_OPERATION_SERVICE_NAME,
      );
  }

  constructor(
    @Inject(PAYMENT_AMOUNT_SERVICE_NAME)
    private paymentAmountClient: ClientGrpc,
    @Inject(PAYMENT_OPERATION_SERVICE_NAME)
    private paymentOperationClient: ClientGrpc,
  ) {}

  async getPaymentAmountById(request: {
    id: string;
  }): Promise<GetPaymentAmountByIdSuccessResponse> {
    const { id } = request;
    const paymentAmountResponse =
      this.paymentAmountGRPCService.getPaymentAmountById({
        id,
      });

    if (paymentAmountResponse instanceof Observable) {
      const paymentAmountData = await firstValueFrom(paymentAmountResponse);
      if (paymentAmountData.success) {
        return paymentAmountData.success;
      }
      throw new Error();
    }
    throw new Error();
  }

  async getBalanceByAccount(request: {
    organizationId: string;
  }): Promise<GetBalanceByAccountSuccessResponse> {
    const { organizationId } = request;
    const response = this.paymentOperationGRPCService.getBalanceByAccount({
      organizationId,
    });
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
      if (success) {
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }

  async createPaymentOperation(
    request: CreatePaymentOperationRequest,
  ): Promise<CreatePaymentOperationSuccessResponse> {
    const response =
      await this.paymentOperationGRPCService.createPaymentOperation(request);

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (!error && success) {
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }

  async createPaymentAmount(
    value: number,
    currencyId: string,
  ): Promise<{ id: string }> {
    const amountResponse =
      await this.paymentAmountGRPCService.createPaymentAmount({
        value,
        currencyId,
      });
    if (amountResponse instanceof Observable) {
      const amountData = await firstValueFrom(amountResponse);
      if (amountData.success) {
        return { id: amountData.success.id };
      }
    }
    throw new Error();
  }
}
