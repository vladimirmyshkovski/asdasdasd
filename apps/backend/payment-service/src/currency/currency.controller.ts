import { Controller } from '@nestjs/common';
import {
  CreatePaymentCurrencyRequest,
  CreatePaymentCurrencyResponse,
  GetPaymentCurrenciesRequest,
  GetPaymentCurrenciesResponse,
  GetPaymentCurrencyByIdRequest,
  GetPaymentCurrencyByIdResponse,
  PaymentCurrencyServiceController,
  PaymentCurrencyServiceControllerMethods,
} from '@kvads/proto/dist/target/payment/currency/currency.pb';
import { PaymentCurrencyService } from './currency.service';

@Controller()
@PaymentCurrencyServiceControllerMethods()
export class PaymentCurrencyController
  implements PaymentCurrencyServiceController
{
  constructor(private readonly currencyService: PaymentCurrencyService) {}

  async createPaymentCurrency(
    request: CreatePaymentCurrencyRequest,
  ): Promise<CreatePaymentCurrencyResponse> {
    const success = await this.currencyService.createPaymentCurrency({
      chainId: '',
      decimalPlaces: 0,
      ...request,
    });
    if (success) {
      return { success };
    }
    throw Error();
  }

  async getPaymentCurrencyById(
    request: GetPaymentCurrencyByIdRequest,
  ): Promise<GetPaymentCurrencyByIdResponse> {
    const { id } = request;
    const success = await this.currencyService.getPaymentCurrencyById(request);
    if (success) {
      return { success: { id, ...success } };
    }
    throw Error();
  }

  async getPaymentCurrencies(
    request: GetPaymentCurrenciesRequest,
  ): Promise<GetPaymentCurrenciesResponse> {
    const currencies = await this.currencyService.getPaymentCurrencies(request);
    console.log('currencies in getPaymentCurrencies', currencies);
    if (currencies) {
      return { success: { currencies } };
    }
    throw Error();
  }
}
