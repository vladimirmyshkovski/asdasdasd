import { Controller, LoggerService } from '@nestjs/common';
import {
  PaymentEvmInvoiceServiceControllerMethods,
  PaymentEvmInvoiceServiceController,
  GetPaymentEvmInvoiceByIdRequest,
  GetPaymentEvmInvoiceByIdResponse,
  GetPaymentEvmInvoiceByAccountRequest,
  GetPaymentEvmInvoiceByAccountResponse,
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
    const value: number = request.amount?.value || 0;
    const success = await this.evmInvoiceService.createPaymentEvmInvoice({
      ...request,
      value,
      privateKey: '',
      address: '',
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

  async getPaymentEvmInvoiceByAccount(
    request: GetPaymentEvmInvoiceByAccountRequest,
  ): Promise<GetPaymentEvmInvoiceByAccountResponse> {
    const success = await this.evmInvoiceService.getPaymentEvmInvoiceById({
      id: request.account,
    });
    if (success) {
      return { success: { ...success } };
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
