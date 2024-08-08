import { Inject, LoggerService, OnModuleInit } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './bill.logger';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CreatePaymentEvmBillRequest,
  CreatePaymentEvmBillResponse,
  GetPaymentEvmBillByIdRequest,
  GetPaymentEvmBillByIdResponse,
  PAYMENT_EVM_BILL_SERVICE_NAME,
  PaymentEvmBillServiceController,
} from '@kvads/proto/dist/target/payment/bill/bill.pb';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable()
export class PaymentEvmBillService implements OnModuleInit {
  private readonly logger: LoggerService = logger;
  private paymentEvmBillGrpcService: PaymentEvmBillServiceController;
  constructor(
    @Inject(PAYMENT_EVM_BILL_SERVICE_NAME)
    private paymentEvmBillGrpcClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.paymentEvmBillGrpcService =
      this.paymentEvmBillGrpcClient.getService<PaymentEvmBillServiceController>(
        PAYMENT_EVM_BILL_SERVICE_NAME,
      );
  }

  async createPaymentEvmBill(
    args: CreatePaymentEvmBillRequest,
  ): Promise<CreatePaymentEvmBillResponse> {
    const response = this.paymentEvmBillGrpcService.createPaymentEvmBill(args);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      }
    }
    throw new Error();
  }

  async getPaymentEvmBillById(
    args: GetPaymentEvmBillByIdRequest,
  ): Promise<GetPaymentEvmBillByIdResponse> {
    const response = await this.paymentEvmBillGrpcService.getPaymentEvmBillById(
      args,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      }
    }
    throw new Error();
  }
}
