import { Inject, LoggerService, OnModuleInit } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './invoice.logger';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CreatePaymentEvmInvoiceRequest,
  CreatePaymentEvmInvoiceResponse,
  GetPaymentEvmInvoiceByIdRequest,
  GetPaymentEvmInvoiceByIdResponse,
  PAYMENT_EVM_INVOICE_SERVICE_NAME,
  PaymentEvmInvoiceServiceController,
} from '@kvads/proto/dist/target/payment/invoice/invoice.pb';
import { Observable, firstValueFrom } from 'rxjs';

@Injectable()
export class PaymentEvmInvoiceService implements OnModuleInit {
  private readonly logger: LoggerService = logger;
  private paymentEvmInvoiceGrpcService: PaymentEvmInvoiceServiceController;
  constructor(
    @Inject(PAYMENT_EVM_INVOICE_SERVICE_NAME)
    private paymentEvmInvoiceGrpcClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.paymentEvmInvoiceGrpcService =
      this.paymentEvmInvoiceGrpcClient.getService<PaymentEvmInvoiceServiceController>(
        PAYMENT_EVM_INVOICE_SERVICE_NAME,
      );
  }

  async createPaymentEvmInvoice(
    args: CreatePaymentEvmInvoiceRequest,
  ): Promise<CreatePaymentEvmInvoiceResponse> {
    const response =
      this.paymentEvmInvoiceGrpcService.createPaymentEvmInvoice(args);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      }
    }
    throw new Error();
  }

  async getPaymentEvmInvoiceById(
    args: GetPaymentEvmInvoiceByIdRequest,
  ): Promise<GetPaymentEvmInvoiceByIdResponse> {
    const response =
      await this.paymentEvmInvoiceGrpcService.getPaymentEvmInvoiceById(args);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      }
    }
    throw new Error();
  }
}
