import {
  CreatePaymentEvmInvoiceRequest,
  CreatePaymentEvmInvoiceResponse,
  GetPaymentEvmInvoiceByIdRequest,
  GetPaymentEvmInvoiceByIdResponse,
  GetPaymentEvmInvoicesByAccountRequest,
  GetPaymentEvmInvoicesByAccountResponse,
  PAYMENT_EVM_INVOICE_SERVICE_NAME,
  PaymentEvmInvoiceServiceController,
} from '@kvads/proto/dist/target/payment/invoice/invoice.pb';
import {
  Inject,
  Injectable,
  LoggerService,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { ClassLoggerDecorator as Logger } from '../../common/decorators';
import { parseGRPCResponse } from '../../common/helpers';
import { logger } from './invoice.logger';

@Logger()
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
    // this.logger.log('args in createPaymentEvmInvoice', args);
    const { success, error } = await parseGRPCResponse(
      this.paymentEvmInvoiceGrpcService.createPaymentEvmInvoice(args),
    );
    // this.logger.log('success in createPaymentEvmInvoice', success);
    // this.logger.log('error in createPaymentEvmInvoice', error);
    return { success, error };
  }

  async getPaymentEvmInvoiceById(
    args: GetPaymentEvmInvoiceByIdRequest,
  ): Promise<GetPaymentEvmInvoiceByIdResponse> {
    // this.logger.log('args in getPaymentEvmInvoiceById', args);
    const { success, error } = await parseGRPCResponse(
      this.paymentEvmInvoiceGrpcService.getPaymentEvmInvoiceById(args),
    );
    // this.logger.log('success in getPaymentEvmInvoiceById', success);
    // this.logger.log('error in getPaymentEvmInvoiceById', error);
    return { success, error };
  }

  async getPaymentEvmInvoicesByAccount(
    args: GetPaymentEvmInvoicesByAccountRequest,
  ): Promise<GetPaymentEvmInvoicesByAccountResponse> {
    // this.logger.log('args in getPaymentEvmInvoicesByAccount', args);
    const { success, error } = await parseGRPCResponse(
      this.paymentEvmInvoiceGrpcService.getPaymentEvmInvoicesByAccount(args),
    );
    // this.logger.log('success in getPaymentEvmInvoicesByAccount', success);
    // this.logger.log('error in getPaymentEvmInvoicesByAccount', error);
    return { success, error };
  }
}
