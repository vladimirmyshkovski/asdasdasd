import { Controller, LoggerService } from '@nestjs/common';
import {
  PaymentEvmInvoiceServiceControllerMethods,
  PaymentEvmInvoiceServiceController,
  GetPaymentEvmInvoiceByIdRequest,
  GetPaymentEvmInvoiceByIdResponse,
  GetPaymentEvmInvoicesByAccountRequest,
  GetPaymentEvmInvoicesByAccountResponse,
  CreatePaymentEvmInvoiceRequest,
  CreatePaymentEvmInvoiceResponse,
  PaymentEvmInvoiceServiceErrorCode,
  UpdatePaymentEvmInvoicePayedAtByIdRequest,
  UpdatePaymentEvmInvoicePayedAtByIdResponse,
} from '@kvads/proto/dist/target/payment/invoice/invoice.pb';
import { logger } from './invoice.logger';
import { PaymentEvmInvoiceService } from './invoice.service';

@Controller()
@PaymentEvmInvoiceServiceControllerMethods()
export class PaymentEvmInvoiceController
  implements PaymentEvmInvoiceServiceController
{
  private readonly logger: LoggerService = logger;
  constructor(private readonly evmInvoiceService: PaymentEvmInvoiceService) {}

  async createPaymentEvmInvoice(
    request: CreatePaymentEvmInvoiceRequest,
  ): Promise<CreatePaymentEvmInvoiceResponse> {
    console.log('request', request);
    const success = await this.evmInvoiceService.createPaymentEvmInvoice({
      ...request,
    });
    return { success };
  }

  async getPaymentEvmInvoiceById(
    request: GetPaymentEvmInvoiceByIdRequest,
  ): Promise<GetPaymentEvmInvoiceByIdResponse> {
    const success = await this.evmInvoiceService.getPaymentEvmInvoiceById(
      request,
    );
    if (success) {
      return { success: { ...success } };
    }
    return {
      error: {
        message: 'PAYMENT_INVOICE_DOES_NOT_EXISTS',
        code: PaymentEvmInvoiceServiceErrorCode.PAYMENT_INVOICE_DOES_NOT_EXISTS,
      },
    };
  }

  async getPaymentEvmInvoicesByAccount(
    request: GetPaymentEvmInvoicesByAccountRequest,
  ): Promise<GetPaymentEvmInvoicesByAccountResponse> {
    const success = await this.evmInvoiceService.getPaymentEvmInvoicesByAccount(
      {
        account: request.account,
      },
    );
    if (success) {
      return { success: { invoices: success } };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentEvmInvoiceServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async updatePaymentEvmInvoicePayedAtById(
    args: UpdatePaymentEvmInvoicePayedAtByIdRequest,
  ): Promise<UpdatePaymentEvmInvoicePayedAtByIdResponse> {
    const success =
      await this.evmInvoiceService.updatePaymentEvmInvoicePayedAtById(args);
    if (success) {
      return { success: { ...success } };
    }
    return {
      error: {
        message: 'PAYMENT_INVOICE_DOES_NOT_EXISTS',
        code: PaymentEvmInvoiceServiceErrorCode.PAYMENT_INVOICE_DOES_NOT_EXISTS,
      },
    };
  }
}
