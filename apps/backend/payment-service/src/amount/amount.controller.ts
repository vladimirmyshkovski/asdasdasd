import { Controller } from '@nestjs/common';
import {
  CreatePaymentAmountRequest,
  CreatePaymentAmountResponse,
  GetPaymentAmountByIdRequest,
  GetPaymentAmountByIdResponse,
  PaymentAmountServiceController,
  PaymentAmountServiceControllerMethods,
} from '@kvads/proto/dist/target/payment/amount/amount.pb';
import { PaymentAmountService } from './amount.service';

@Controller()
@PaymentAmountServiceControllerMethods()
export class PaymentAmountController implements PaymentAmountServiceController {
  constructor(private readonly currencyService: PaymentAmountService) {}

  async createPaymentAmount(
    request: CreatePaymentAmountRequest,
  ): Promise<CreatePaymentAmountResponse> {
    const success = await this.currencyService.createPaymentAmount(request);
    if (success) {
      return { success };
    }
    throw Error();
  }

  async getPaymentAmountById(
    request: GetPaymentAmountByIdRequest,
  ): Promise<GetPaymentAmountByIdResponse> {
    const success = await this.currencyService.getPaymentAmountById(request);
    if (success) {
      return { success };
    }
    throw Error();
  }
}
