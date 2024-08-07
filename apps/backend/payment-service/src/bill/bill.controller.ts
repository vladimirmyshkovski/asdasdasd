import { Controller, LoggerService } from '@nestjs/common';
import {
  PaymentEvmBillServiceControllerMethods,
  PaymentEvmBillServiceController,
  GetPaymentEvmBillByIdRequest,
  GetPaymentEvmBillByIdResponse,
  GetPaymentEvmBillByAccountRequest,
  GetPaymentEvmBillByAccountResponse,
  CreatePaymentEvmBillRequest,
  CreatePaymentEvmBillResponse,
  PaymentEvmBillServiceErrorCode,
} from '@kvads/proto/dist/target/payment/bill/bill.pb';
import { logger } from './bill.logger';
import { PaymentEvmBillService } from './bill.service';

@Controller()
@PaymentEvmBillServiceControllerMethods()
export class PaymentEvmBillController
  implements PaymentEvmBillServiceController
{
  private readonly logger: LoggerService = logger;
  constructor(private readonly evmBillService: PaymentEvmBillService) {}

  async createPaymentEvmBill(
    request: CreatePaymentEvmBillRequest,
  ): Promise<CreatePaymentEvmBillResponse> {
    const value: number = request.amount?.value || 0;
    const success = await this.evmBillService.createPaymentEvmBill({
      ...request,
      value,
    });
    return { success };
  }

  async getPaymentEvmBillById(
    request: GetPaymentEvmBillByIdRequest,
  ): Promise<GetPaymentEvmBillByIdResponse> {
    const success = await this.evmBillService.getPaymentEvmBillById(request);
    if (success) {
      return { success };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentEvmBillServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getPaymentEvmBillByAccount(
    request: GetPaymentEvmBillByAccountRequest,
  ): Promise<GetPaymentEvmBillByAccountResponse> {
    const success = await this.evmBillService.getPaymentEvmBillById({
      id: request.account,
    });
    if (success) {
      return { success };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentEvmBillServiceErrorCode.UNRECOGNIZED,
      },
    };
  }
}
